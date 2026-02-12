/**
 * Retroactive Audit Service - Phase 3 Defense (Supabase)
 *
 * Runs periodically to:
 * 1. Determine "Emergent Truth" for mature rumors
 * 2. Reward users who aligned with truth (+trust)
 * 3. Penalize users who opposed truth (-trust)
 * 4. Apply forgetting factor to old impacts
 */

const { createServiceRoleClient } = require('../lib/supabase');
const constants = require('../config/constants');

function determineEmergentTruth(rumor) {
  const weightedConfirm = Number(rumor.weighted_confirm_votes || 0);
  const weightedDeny = Number(rumor.weighted_deny_votes || 0);
  const total = weightedConfirm + weightedDeny;

  if (total === 0) return 'UNDETERMINED';

  const confirmRatio = weightedConfirm / total;
  if (confirmRatio > 0.6) return 'CONFIRMED';
  if (confirmRatio < 0.4) return 'DENIED';
  return 'UNDETERMINED';
}

function clampTrust(score) {
  return Math.max(constants.MIN_TRUST_SCORE, Math.min(constants.MAX_TRUST_SCORE, score));
}

function computeFinalWeight(vote) {
  const base = Number(vote.base_weight || 1);
  const semantic = Number(vote.semantic_weight || 1);
  const collusion = Number(vote.collusion_weight || 1);
  return base * semantic * collusion;
}

async function auditRumor(rumor, supabase) {
  const emergentTruth = determineEmergentTruth(rumor);
  const now = new Date().toISOString();
  const newState = emergentTruth === 'UNDETERMINED'
    ? constants.RUMOR_STATES.FINALIZED
    : constants.RUMOR_STATES.EMERGENT_TRUTH;

  await supabase
    .from('rumors')
    .update({
      emergent_truth: emergentTruth,
      state: newState,
      state_changed_at: now,
      finalized_at: now,
    })
    .eq('id', rumor.id);

  const { data: votes, error: votesError } = await supabase
    .from('votes')
    .select('id, voter_token_id, vote_type, final_weight, base_weight, semantic_weight, collusion_weight')
    .eq('rumor_id', rumor.id);

  if (votesError) {
    console.error('RetroactiveAudit fetch votes error:', votesError);
    return { success: false, error: 'Failed to fetch votes' };
  }

  if (!votes || votes.length === 0) {
    return {
      success: true,
      rumorId: rumor.id,
      emergentTruth,
      usersUpdated: 0,
      rewarded: 0,
      penalized: 0,
    };
  }

  let correctVoteType = null;
  if (emergentTruth === 'CONFIRMED') correctVoteType = constants.VOTE_TYPES.CONFIRM;
  if (emergentTruth === 'DENIED') correctVoteType = constants.VOTE_TYPES.DENY;

  const trustUpdates = new Map();
  let rewarded = 0;
  let penalized = 0;

  for (const vote of votes) {
    if (emergentTruth === 'UNDETERMINED') {
      await supabase
        .from('votes')
        .update({ audited: true, aligned_with_truth: null, audited_at: now })
        .eq('id', vote.id);
      continue;
    }

    const aligned = vote.vote_type === correctVoteType;
    const weight = Number(vote.final_weight) || computeFinalWeight(vote);
    const delta = aligned
      ? constants.TRUST_REWARD * weight
      : -constants.TRUST_PENALTY * weight;

    if (aligned) rewarded += 1;
    else penalized += 1;

    if (!trustUpdates.has(vote.voter_token_id)) {
      trustUpdates.set(vote.voter_token_id, { delta: 0, correct: 0, incorrect: 0 });
    }
    const entry = trustUpdates.get(vote.voter_token_id);
    entry.delta += delta;
    if (aligned) entry.correct += 1;
    else entry.incorrect += 1;

    await supabase
      .from('votes')
      .update({ audited: true, aligned_with_truth: aligned, audited_at: now })
      .eq('id', vote.id);
  }

  const tokenIds = Array.from(trustUpdates.keys());
  if (tokenIds.length > 0) {
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('token_id, trust_score, correct_votes, incorrect_votes')
      .in('token_id', tokenIds);

    if (usersError) {
      console.error('RetroactiveAudit fetch users error:', usersError);
    } else {
      for (const user of users || []) {
        const update = trustUpdates.get(user.token_id);
        if (!update) continue;
        const newScore = clampTrust(Number(user.trust_score || 0) + update.delta);
        const newCorrect = Number(user.correct_votes || 0) + update.correct;
        const newIncorrect = Number(user.incorrect_votes || 0) + update.incorrect;

        await supabase
          .from('users')
          .update({
            trust_score: newScore,
            correct_votes: newCorrect,
            incorrect_votes: newIncorrect,
          })
          .eq('token_id', user.token_id);
      }
    }
  }

  return {
    success: true,
    rumorId: rumor.id,
    emergentTruth,
    usersUpdated: trustUpdates.size,
    rewarded,
    penalized,
  };
}

async function runAuditCycle(supabase = createServiceRoleClient()) {
  const cutoff = new Date(Date.now() - constants.CONSENSUS_WINDOW_HOURS * 60 * 60 * 1000).toISOString();

  const { data: rumors, error } = await supabase
    .from('rumors')
    .select('id, weighted_confirm_votes, weighted_deny_votes, state, created_at')
    .eq('archived', false)
    .neq('state', constants.RUMOR_STATES.FINALIZED)
    .lte('created_at', cutoff);

  if (error) {
    console.error('RetroactiveAudit pending rumors error:', error);
    return { processed: 0, confirmed: 0, denied: 0, undetermined: 0, totalRewarded: 0, totalPenalized: 0, details: [] };
  }

  const results = {
    processed: 0,
    confirmed: 0,
    denied: 0,
    undetermined: 0,
    totalRewarded: 0,
    totalPenalized: 0,
    details: [],
  };

  for (const rumor of rumors || []) {
    const auditResult = await auditRumor(rumor, supabase);
    if (!auditResult.success) continue;

    results.processed += 1;
    if (auditResult.emergentTruth === 'CONFIRMED') results.confirmed += 1;
    else if (auditResult.emergentTruth === 'DENIED') results.denied += 1;
    else results.undetermined += 1;

    results.totalRewarded += auditResult.rewarded || 0;
    results.totalPenalized += auditResult.penalized || 0;
    results.details.push({
      rumorId: rumor.id,
      emergentTruth: auditResult.emergentTruth,
      rewarded: auditResult.rewarded,
      penalized: auditResult.penalized,
    });
  }

  if (results.processed > 0) {
    await supabase.from('audit_logs').insert({
      audit_type: 'retroactive_audit',
      rumors_processed: results.processed,
      users_rewarded: results.totalRewarded,
      users_penalized: results.totalPenalized,
      duration_ms: null,
      success: true,
      details: results,
    });
  }

  return results;
}

async function applyTrustDecay(supabase = createServiceRoleClient()) {
  const { data: users, error } = await supabase
    .from('users')
    .select('token_id, trust_score');

  if (error) {
    console.error('RetroactiveAudit trust decay fetch error:', error);
    return { success: false, usersUpdated: 0 };
  }

  let updated = 0;
  const mean = constants.INITIAL_TRUST_SCORE;

  for (const user of users || []) {
    const oldScore = Number(user.trust_score || mean);
    const newScore = mean + (oldScore - mean) * constants.FORGETTING_FACTOR;

    if (Math.abs(newScore - oldScore) > 0.001) {
      await supabase
        .from('users')
        .update({ trust_score: newScore })
        .eq('token_id', user.token_id);
      updated += 1;
    }
  }

  return { success: true, usersUpdated: updated };
}

module.exports = {
  determineEmergentTruth,
  auditRumor,
  runAuditCycle,
  applyTrustDecay,
};
