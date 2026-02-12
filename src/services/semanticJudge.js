/**
 * Semantic Judge Service - Phase 2 Defense (Supabase)
 *
 * Analyzes vote feedback using LSI/semantic clustering.
 * Reduces vote weights for users with generic or inconsistent feedback.
 * Detects "stealth swarms" - coordinated votes with similar generic text.
 */

const { createServiceRoleClient } = require('../lib/supabase');
const clustering = require('./qra/clustering');
const lsi = require('./qra/lsi');
const constants = require('../config/constants');

function computeFinalWeight(vote) {
  const base = Number(vote.base_weight || 1);
  const semantic = Number(vote.semantic_weight || 1);
  const collusion = Number(vote.collusion_weight || 1);
  return base * semantic * collusion;
}

function calculateTrustScore(weightedConfirm, weightedDeny) {
  const total = weightedConfirm + weightedDeny;
  if (total <= 0) return constants.INITIAL_TRUST_SCORE;
  return (weightedConfirm / total) * constants.MAX_TRUST_SCORE;
}

async function fetchVotesForRumor(supabase, rumorId) {
  const { data, error } = await supabase
    .from('votes')
    .select('id, voter_token_id, vote_type, feedback, base_weight, semantic_weight, collusion_weight, final_weight')
    .eq('rumor_id', rumorId);

  if (error) {
    console.error('SemanticJudge fetch votes error:', error);
    return [];
  }

  return data || [];
}

async function recalculateRumorWeights(supabase, rumorId) {
  const { data: rumor, error: rumorError } = await supabase
    .from('rumors')
    .select('id, state, trust_score')
    .eq('id', rumorId)
    .single();

  if (rumorError || !rumor) {
    console.error('SemanticJudge rumor lookup error:', rumorError);
    return;
  }

  const votes = await fetchVotesForRumor(supabase, rumorId);

  let weightedConfirm = 0;
  let weightedDeny = 0;

  for (const vote of votes) {
    const weight = Number(vote.final_weight) || computeFinalWeight(vote);
    if (vote.vote_type === constants.VOTE_TYPES.CONFIRM) {
      weightedConfirm += weight;
    } else {
      weightedDeny += weight;
    }
  }

  const updateData = {
    weighted_confirm_votes: weightedConfirm,
    weighted_deny_votes: weightedDeny,
  };

  if (rumor.state !== constants.RUMOR_STATES.PROBATION) {
    updateData.trust_score = calculateTrustScore(weightedConfirm, weightedDeny);
  }

  const { error: updateError } = await supabase
    .from('rumors')
    .update(updateData)
    .eq('id', rumorId);

  if (updateError) {
    console.error('SemanticJudge update rumor weights error:', updateError);
  }
}

async function analyzeRumorFeedback(rumorId, supabase = createServiceRoleClient()) {
  const { data: rumor, error } = await supabase
    .from('rumors')
    .select('id')
    .eq('id', rumorId)
    .single();

  if (error || !rumor) {
    return { success: false, error: 'Rumor not found' };
  }

  const votes = await fetchVotesForRumor(supabase, rumorId);
  const feedbacks = votes.map((v) => ({
    voteId: v.id,
    feedback: v.feedback,
    voteType: v.vote_type,
    voterTokenId: v.voter_token_id,
  }));

  if (feedbacks.length < constants.MIN_CLUSTER_SIZE) {
    return {
      success: true,
      rumorId,
      analyzed: false,
      reason: `Insufficient feedback (${feedbacks.length}/${constants.MIN_CLUSTER_SIZE} required)`,
      results: feedbacks.map((f) => ({
        voteId: f.voteId,
        semanticWeight: 1.0,
        reason: 'Insufficient data',
      })),
    };
  }

  const weightedResults = clustering.assignSemanticWeights(feedbacks);

  for (const result of weightedResults) {
    const vote = votes.find((v) => v.id === result.voteId);
    if (!vote) continue;
    const semanticWeight = Number(result.semanticWeight || 1);
    const finalWeight = computeFinalWeight({
      ...vote,
      semantic_weight: semanticWeight,
    });

    const { error: updateError } = await supabase
      .from('votes')
      .update({
        semantic_weight: semanticWeight,
        final_weight: finalWeight,
      })
      .eq('id', result.voteId);

    if (updateError) {
      console.error('SemanticJudge update vote error:', updateError);
    }
  }

  await recalculateRumorWeights(supabase, rumorId);

  return {
    success: true,
    rumorId,
    analyzed: true,
    feedbackCount: feedbacks.length,
    results: weightedResults,
  };
}

async function detectStealthSwarm(rumorId, supabase = createServiceRoleClient()) {
  const votes = await fetchVotesForRumor(supabase, rumorId);
  const feedbacks = votes.map((v) => ({
    voteId: v.id,
    feedback: v.feedback,
    voteType: v.vote_type,
    voterTokenId: v.voter_token_id,
  }));

  if (feedbacks.length < constants.MIN_CLUSTER_SIZE) {
    return {
      success: true,
      detected: false,
      reason: 'Insufficient feedback for analysis',
    };
  }

  const detection = clustering.detectStealthSwarm(feedbacks);

  if (detection.detected) {
    for (const sv of detection.suspiciousVotes) {
      const vote = votes.find((v) => v.id === sv.voteId);
      if (!vote) continue;
      const semanticWeight = 0.3;
      const finalWeight = computeFinalWeight({
        ...vote,
        semantic_weight: semanticWeight,
      });

      const { error: updateError } = await supabase
        .from('votes')
        .update({
          semantic_weight: semanticWeight,
          final_weight: finalWeight,
        })
        .eq('id', sv.voteId);

      if (updateError) {
        console.error('SemanticJudge swarm update error:', updateError);
      }
    }

    await recalculateRumorWeights(supabase, rumorId);
  }

  return {
    success: true,
    rumorId,
    ...detection,
  };
}

async function judgeVote(voteId, supabase = createServiceRoleClient()) {
  const { data: vote, error } = await supabase
    .from('votes')
    .select('id, rumor_id, feedback, vote_type, base_weight, semantic_weight, collusion_weight')
    .eq('id', voteId)
    .single();

  if (error || !vote) {
    return { success: false, error: 'Vote not found' };
  }

  const votes = await fetchVotesForRumor(supabase, vote.rumor_id);
  const feedbacks = votes.map((v) => ({
    voteId: v.id,
    feedback: v.feedback,
    voteType: v.vote_type,
    voterTokenId: v.voter_token_id,
  }));

  if (feedbacks.length < 2) {
    return {
      success: true,
      voteId,
      semanticWeight: 1.0,
      reason: 'First/only vote, no comparison available',
    };
  }

  const analysis = lsi.analyzeFeedback(feedbacks);
  const voteAnalysis = analysis.find((a) => a.voteId === voteId);

  if (voteAnalysis) {
    const semanticWeight = Number(voteAnalysis.semanticWeight || 1);
    const finalWeight = computeFinalWeight({
      ...vote,
      semantic_weight: semanticWeight,
    });

    await supabase
      .from('votes')
      .update({
        semantic_weight: semanticWeight,
        final_weight: finalWeight,
      })
      .eq('id', voteId);

    return {
      success: true,
      voteId,
      semanticWeight,
      avgSimilarity: voteAnalysis.avgSimilarity,
      reason: voteAnalysis.reason,
    };
  }

  return {
    success: true,
    voteId,
    semanticWeight: 1.0,
    reason: 'Could not analyze',
  };
}

async function processProbationRumors(supabase = createServiceRoleClient()) {
  const { data: rumors, error } = await supabase
    .from('rumors')
    .select('id')
    .eq('state', constants.RUMOR_STATES.PROBATION)
    .eq('archived', false);

  if (error) {
    console.error('SemanticJudge probation query error:', error);
    return { processed: 0, details: [] };
  }

  const results = [];

  for (const rumor of rumors || []) {
    const analysis = await analyzeRumorFeedback(rumor.id, supabase);
    const swarmCheck = await detectStealthSwarm(rumor.id, supabase);

    results.push({
      rumorId: rumor.id,
      feedbackAnalyzed: analysis.feedbackCount || 0,
      swarmDetected: swarmCheck.detected,
      suspiciousVotes: swarmCheck.suspiciousVotes?.length || 0,
    });
  }

  return {
    processed: results.length,
    details: results,
  };
}

module.exports = {
  analyzeRumorFeedback,
  detectStealthSwarm,
  judgeVote,
  processProbationRumors,
  recalculateRumorWeights,
};
