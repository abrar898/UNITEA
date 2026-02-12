/**
 * Gatekeeper Service - Phase 1 Defense (Supabase)
 *
 * Monitors vote velocity to detect potential swarm attacks.
 * When suspicious activity is detected, triggers PROBATION state
 * and freezes the rumor's trust score.
 */

const { createServiceRoleClient } = require('../lib/supabase');
const meanBisector = require('./qra/meanBisector');
const constants = require('../config/constants');

async function getVoteCountsLastWindow(supabase, windowMinutes) {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  const { data: rows, error } = await supabase
    .from('vote_timestamps')
    .select('rumor_id')
    .gte('created_at', since);

  if (error) {
    console.error('Gatekeeper vote_timestamps error:', error);
    return { counts: {}, windowMinutes };
  }

  const counts = {};
  for (const row of rows || []) {
    counts[row.rumor_id] = (counts[row.rumor_id] || 0) + 1;
  }

  return { counts, windowMinutes };
}

async function getHistoricalVelocities(supabase) {
  const { counts, windowMinutes } = await getVoteCountsLastWindow(
    supabase,
    constants.VELOCITY_WINDOW_MINUTES
  );

  return Object.values(counts).map((count) => count / windowMinutes);
}

async function checkVelocity(rumorId, supabase = createServiceRoleClient()) {
  const { data: rumor, error } = await supabase
    .from('rumors')
    .select('id, state, trust_score')
    .eq('id', rumorId)
    .single();

  if (error || !rumor) {
    return { success: false, error: 'Rumor not found' };
  }

  const { counts, windowMinutes } = await getVoteCountsLastWindow(
    supabase,
    constants.VELOCITY_WINDOW_MINUTES
  );
  const currentVelocity = (counts[rumorId] || 0) / windowMinutes;
  const historicalVelocities = await getHistoricalVelocities(supabase);

  const detection = meanBisector.detectVelocityAnomaly(
    currentVelocity,
    historicalVelocities
  );

  return {
    success: true,
    rumorId,
    currentVelocity,
    threshold: detection.threshold,
    isAnomaly: detection.isAnomaly,
    confidence: detection.confidence,
    reason: detection.reason,
    currentState: rumor.state,
    trustScore: rumor.trust_score,
  };
}

async function processVote(rumorId, supabase = createServiceRoleClient()) {
  const velocityCheck = await checkVelocity(rumorId, supabase);

  if (!velocityCheck.success) {
    return velocityCheck;
  }

  if (
    velocityCheck.isAnomaly &&
    velocityCheck.currentState === constants.RUMOR_STATES.NEUTRAL &&
    velocityCheck.confidence > 0.3
  ) {
    const now = new Date().toISOString();
    const { error } = await supabase
      .from('rumors')
      .update({
        state: constants.RUMOR_STATES.PROBATION,
        frozen_trust_score: velocityCheck.trustScore,
        state_changed_at: now,
      })
      .eq('id', rumorId);

    if (error) {
      console.error('Gatekeeper PROBATION update error:', error);
      return { success: false, error: 'Failed to update rumor state' };
    }

    return {
      success: true,
      rumorId,
      action: 'PROBATION_TRIGGERED',
      previousState: constants.RUMOR_STATES.NEUTRAL,
      newState: constants.RUMOR_STATES.PROBATION,
      velocity: velocityCheck.currentVelocity,
      threshold: velocityCheck.threshold,
      confidence: velocityCheck.confidence,
      frozenTrustScore: velocityCheck.trustScore,
    };
  }

  return {
    success: true,
    rumorId,
    action: 'NORMAL',
    state: velocityCheck.currentState,
    velocity: velocityCheck.currentVelocity,
    threshold: velocityCheck.threshold,
    isAnomaly: velocityCheck.isAnomaly,
  };
}

async function scanAllRumors(supabase = createServiceRoleClient()) {
  const { data: rumors, error } = await supabase
    .from('rumors')
    .select('id, state, trust_score')
    .eq('archived', false)
    .eq('state', constants.RUMOR_STATES.NEUTRAL);

  if (error) {
    console.error('Gatekeeper scan rumors error:', error);
    return [];
  }

  const { counts, windowMinutes } = await getVoteCountsLastWindow(
    supabase,
    constants.VELOCITY_WINDOW_MINUTES
  );
  const historicalVelocities = await getHistoricalVelocities(supabase);

  return (rumors || []).map((rumor) => {
    const currentVelocity = (counts[rumor.id] || 0) / windowMinutes;
    const detection = meanBisector.detectVelocityAnomaly(
      currentVelocity,
      historicalVelocities
    );

    return {
      rumorId: rumor.id,
      state: rumor.state,
      trustScore: rumor.trust_score,
      velocity: currentVelocity,
      threshold: detection.threshold,
      isAnomaly: detection.isAnomaly,
      confidence: detection.confidence,
    };
  });
}

async function autoProcessRumors(supabase = createServiceRoleClient()) {
  const scan = await scanAllRumors(supabase);
  const triggered = [];

  for (const result of scan) {
    if (result.isAnomaly && result.confidence > 0.3) {
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('rumors')
        .update({
          state: constants.RUMOR_STATES.PROBATION,
          frozen_trust_score: result.trustScore,
          state_changed_at: now,
        })
        .eq('id', result.rumorId);

      if (!error) {
        triggered.push({
          rumorId: result.rumorId,
          velocity: result.velocity,
          confidence: result.confidence,
        });
      }
    }
  }

  return {
    scanned: scan.length,
    triggered: triggered.length,
    details: triggered,
  };
}

async function getStats(supabase = createServiceRoleClient()) {
  const { data: rumors, error } = await supabase
    .from('rumors')
    .select('id, state')
    .eq('archived', false);

  if (error) {
    console.error('Gatekeeper stats error:', error);
    return {
      totalActiveRumors: 0,
      neutralRumors: 0,
      probationRumors: 0,
      averageVelocity: '0',
      currentThreshold: '0',
    };
  }

  const { counts, windowMinutes } = await getVoteCountsLastWindow(
    supabase,
    constants.VELOCITY_WINDOW_MINUTES
  );
  const velocities = Object.values(counts).map((count) => count / windowMinutes);
  const thresholdAnalysis = meanBisector.calculateThreshold(velocities);

  return {
    totalActiveRumors: (rumors || []).length,
    neutralRumors: (rumors || []).filter((r) => r.state === constants.RUMOR_STATES.NEUTRAL).length,
    probationRumors: (rumors || []).filter((r) => r.state === constants.RUMOR_STATES.PROBATION).length,
    averageVelocity: velocities.length > 0
      ? (velocities.reduce((a, b) => a + b, 0) / velocities.length).toFixed(4)
      : '0',
    currentThreshold: (thresholdAnalysis.upperThreshold * constants.VELOCITY_MULTIPLIER).toFixed(4),
  };
}

module.exports = {
  checkVelocity,
  processVote,
  scanAllRumors,
  autoProcessRumors,
  getStats,
};
