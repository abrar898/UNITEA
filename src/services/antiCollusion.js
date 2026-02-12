/**
 * Anti-Collusion Service (Supabase)
 *
 * Detects coordinated voting behavior between users and reduces
 * their vote weights accordingly.
 */

const { createServiceRoleClient } = require('../lib/supabase');
const constants = require('../config/constants');
const { recalculateRumorWeights } = require('./semanticJudge');

function buildCorrelationMatrix(votes) {
  const votesByRumor = new Map();
  for (const vote of votes) {
    if (!votesByRumor.has(vote.rumor_id)) {
      votesByRumor.set(vote.rumor_id, []);
    }
    votesByRumor.get(vote.rumor_id).push(vote);
  }

  const pairStats = new Map();

  for (const rumorVotes of votesByRumor.values()) {
    for (let i = 0; i < rumorVotes.length; i += 1) {
      for (let j = i + 1; j < rumorVotes.length; j += 1) {
        const a = rumorVotes[i];
        const b = rumorVotes[j];
        const user1 = a.voter_token_id;
        const user2 = b.voter_token_id;
        const key = user1 < user2 ? `${user1}|${user2}` : `${user2}|${user1}`;

        if (!pairStats.has(key)) {
          pairStats.set(key, { user1, user2, sharedVotes: 0, agreementCount: 0 });
        }

        const entry = pairStats.get(key);
        entry.sharedVotes += 1;
        if (a.vote_type === b.vote_type) {
          entry.agreementCount += 1;
        }
      }
    }
  }

  const correlations = [];
  for (const entry of pairStats.values()) {
    if (entry.sharedVotes < constants.MIN_SHARED_VOTES) continue;
    const correlation = (entry.agreementCount / entry.sharedVotes) * 2 - 1;
    correlations.push({ ...entry, correlation });
  }

  return correlations;
}

function computeCollusionScores(correlations) {
  const userMap = new Map();

  for (const c of correlations) {
    const add = (user, other, correlation) => {
      if (!userMap.has(user)) {
        userMap.set(user, { total: 0, count: 0, high: 0 });
      }
      const entry = userMap.get(user);
      entry.total += Math.abs(correlation);
      entry.count += 1;
      if (correlation > constants.CORRELATION_THRESHOLD) {
        entry.high += 1;
      }
    };

    add(c.user1, c.user2, c.correlation);
    add(c.user2, c.user1, c.correlation);
  }

  const scores = new Map();
  for (const [user, entry] of userMap.entries()) {
    const avg = entry.count > 0 ? entry.total / entry.count : 0;
    const collusionScore = Math.min(1, avg * (1 + entry.high * 0.2));
    scores.set(user, collusionScore);
  }

  return scores;
}

async function runCollusionAnalysis(supabase = createServiceRoleClient()) {
  const { data: votes, error } = await supabase
    .from('votes')
    .select('id, rumor_id, voter_token_id, vote_type, base_weight, semantic_weight, collusion_weight');

  if (error) {
    console.error('AntiCollusion fetch votes error:', error);
    return { rumorsProcessed: 0, details: [] };
  }

  const correlations = buildCorrelationMatrix(votes || []);
  const collusionScores = computeCollusionScores(correlations);

  const rumorsTouched = new Set();
  let updatedVotes = 0;

  for (const vote of votes || []) {
    const collusionScore = collusionScores.get(vote.voter_token_id) || 0;
    const collusionWeight = 1 / (1 + collusionScore);
    const base = Number(vote.base_weight || 1);
    const semantic = Number(vote.semantic_weight || 1);
    const finalWeight = base * semantic * collusionWeight;

    const { error: updateError } = await supabase
      .from('votes')
      .update({
        collusion_weight: collusionWeight,
        final_weight: finalWeight,
      })
      .eq('id', vote.id);

    if (updateError) {
      console.error('AntiCollusion update vote error:', updateError);
    } else {
      updatedVotes += 1;
      rumorsTouched.add(vote.rumor_id);
    }
  }

  for (const rumorId of rumorsTouched) {
    await recalculateRumorWeights(supabase, rumorId);
  }

  return {
    rumorsProcessed: rumorsTouched.size,
    updatedVotes,
  };
}

async function getStats(supabase = createServiceRoleClient()) {
  const { data: votes, error } = await supabase
    .from('votes')
    .select('rumor_id, voter_token_id, vote_type');

  if (error) {
    console.error('AntiCollusion stats error:', error);
    return {
      totalUserPairs: 0,
      highlyCorrelatedPairs: 0,
      detectedRings: 0,
      largestRingSize: 0,
      averageCorrelation: '0',
    };
  }

  const correlations = buildCorrelationMatrix(votes || []);
  const highlyCorrelated = correlations.filter(
    (c) => c.correlation > constants.CORRELATION_THRESHOLD
  );

  const avgCorrelation = correlations.length > 0
    ? correlations.reduce((sum, c) => sum + c.correlation, 0) / correlations.length
    : 0;

  return {
    totalUserPairs: correlations.length,
    highlyCorrelatedPairs: highlyCorrelated.length,
    detectedRings: 0,
    largestRingSize: 0,
    averageCorrelation: avgCorrelation.toFixed(3),
  };
}

module.exports = {
  runCollusionAnalysis,
  getStats,
};
