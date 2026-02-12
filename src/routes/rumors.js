/**
 * Rumor Routes (Supabase-backed)
 *
 * Endpoints:
 * - GET  /rumors
 * - POST /rumors
 * - GET  /rumors/:id
 * - POST /rumors/:id/vote
 * - GET  /rumors/:id/vote
 * - GET  /rumors/:id/comments
 * - POST /rumors/:id/comments
 */

const express = require('express');
const { createServiceRoleClient } = require('../lib/supabase');
const { verifyAuth } = require('../lib/auth');
const gatekeeper = require('../services/gatekeeper');

const router = express.Router();

// GET /rumors
router.get('/', async (req, res) => {
  try {
    const supabase = createServiceRoleClient();
    const {
      state,
      category,
      sortBy = 'newest',
      limit = '50',
      offset = '0',
      mine = 'false',
    } = req.query;

    const parsedLimit = Math.min(parseInt(limit, 10) || 50, 100);
    const parsedOffset = parseInt(offset, 10) || 0;

    let query = supabase
      .from('rumors')
      .select('*')
      .eq('archived', false);

    if (state) query = query.eq('state', state);
    if (category) query = query.eq('category', category);

    if (mine === 'true') {
      const tokenId = req.headers['x-token-id'];
      const signature = req.headers['x-signature'];
      if (tokenId && signature) {
        const user = await verifyAuth(tokenId, signature, supabase);
        if (user) {
          query = query.eq('author_token_id', tokenId);
        }
      }
    }

    if (sortBy === 'oldest') {
      query = query.order('created_at', { ascending: true });
    } else if (sortBy === 'trustScore') {
      query = query.order('trust_score', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    query = query.range(parsedOffset, parsedOffset + parsedLimit - 1);

    const { data: rumors, error } = await query;
    if (error) {
      console.error('List rumors error:', error);
      return res.status(500).json({ success: false, error: 'Failed to fetch rumors' });
    }

    const rumorIds = (rumors || []).map((r) => r.id);
    let commentCounts = {};
    if (rumorIds.length > 0) {
      const { data: commentRows, error: commentError } = await supabase
        .from('comments')
        .select('rumor_id')
        .in('rumor_id', rumorIds);

      if (commentError) {
        console.error('Fetch comment counts error:', commentError);
      } else if (commentRows) {
        commentCounts = commentRows.reduce((acc, row) => {
          acc[row.rumor_id] = (acc[row.rumor_id] || 0) + 1;
          return acc;
        }, {});
      }
    }

    return res.json({
      success: true,
      count: rumors?.length || 0,
      rumors: (rumors || []).map((r) => ({
        id: r.id,
        content: r.content,
        category: r.category,
        state: r.state,
        trust_score: r.frozen_trust_score ?? r.trust_score,
        confirm_votes: r.confirm_votes,
        deny_votes: r.deny_votes,
        emergent_truth: r.emergent_truth,
        created_at: r.created_at,
        comment_count: commentCounts[r.id] || 0,
      })),
    });
  } catch (error) {
    console.error('List rumors error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /rumors
router.post('/', async (req, res) => {
  try {
    const tokenId = req.headers['x-token-id'];
    const signature = req.headers['x-signature'];

    if (!tokenId || !signature) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const supabase = createServiceRoleClient();
    const user = await verifyAuth(tokenId, signature, supabase);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid authentication' });
    }

    const { content, category } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length < 10) {
      return res.status(400).json({ success: false, error: 'Content must be at least 10 characters' });
    }

    if (content.length > 2000) {
      return res.status(400).json({ success: false, error: 'Content must be less than 2000 characters' });
    }

    const { data: rumor, error } = await supabase
      .from('rumors')
      .insert({
        content: content.trim(),
        author_token_id: tokenId,
        category: category || 'general',
      })
      .select()
      .single();

    if (error) {
      console.error('Create rumor error:', error);
      return res.status(500).json({ success: false, error: 'Failed to create rumor' });
    }

    await supabase
      .from('users')
      .update({
        rumors_posted: user.rumors_posted + 1,
        last_active_at: new Date().toISOString(),
      })
      .eq('token_id', tokenId);

    return res.status(201).json({
      success: true,
      rumor: {
        id: rumor.id,
        content: rumor.content,
        category: rumor.category,
        state: rumor.state,
        trust_score: rumor.trust_score,
        created_at: rumor.created_at,
      },
    });
  } catch (error) {
    console.error('Create rumor error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /rumors/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = createServiceRoleClient();

    const { data: rumor, error } = await supabase
      .from('rumors')
      .select('*')
      .eq('id', id)
      .eq('archived', false)
      .single();

    if (error || !rumor) {
      return res.status(404).json({ success: false, error: 'Rumor not found' });
    }

    const { count: voteCount } = await supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('rumor_id', id);

    return res.json({
      success: true,
      rumor: {
        id: rumor.id,
        content: rumor.content,
        category: rumor.category,
        state: rumor.state,
        trust_score: rumor.frozen_trust_score ?? rumor.trust_score,
        frozen_trust_score: rumor.frozen_trust_score,
        confirm_votes: rumor.confirm_votes,
        deny_votes: rumor.deny_votes,
        weighted_confirm_votes: Number(rumor.weighted_confirm_votes).toFixed(3),
        weighted_deny_votes: Number(rumor.weighted_deny_votes).toFixed(3),
        emergent_truth: rumor.emergent_truth,
        created_at: rumor.created_at,
        state_changed_at: rumor.state_changed_at,
        finalized_at: rumor.finalized_at,
      },
      voteStats: {
        total: voteCount || 0,
        confirm: rumor.confirm_votes,
        deny: rumor.deny_votes,
        confirmPercent:
          (voteCount || 0) > 0
            ? ((rumor.confirm_votes / (voteCount || 1)) * 100).toFixed(1) + '%'
            : '0%',
      },
    });
  } catch (error) {
    console.error('Get rumor error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /rumors/:id/vote
router.post('/:id/vote', async (req, res) => {
  try {
    const rumorId = req.params.id;
    const tokenId = req.headers['x-token-id'];
    const signature = req.headers['x-signature'];

    if (!tokenId || !signature) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const supabase = createServiceRoleClient();
    const user = await verifyAuth(tokenId, signature, supabase);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid authentication' });
    }

    const { voteType, feedback } = req.body;

    if (!voteType || !['CONFIRM', 'DENY'].includes(voteType)) {
      return res.status(400).json({ success: false, error: 'voteType must be CONFIRM or DENY' });
    }

    if (!feedback || typeof feedback !== 'string' || feedback.trim().length < 10) {
      return res.status(400).json({ success: false, error: 'Feedback must be at least 10 characters' });
    }

    if (feedback.length > 500) {
      return res.status(400).json({ success: false, error: 'Feedback must be less than 500 characters' });
    }

    const { data: rumor } = await supabase
      .from('rumors')
      .select('*')
      .eq('id', rumorId)
      .single();

    if (!rumor || rumor.archived) {
      return res.status(404).json({ success: false, error: 'Rumor not found' });
    }

    if (rumor.author_token_id === tokenId) {
      return res.status(403).json({ success: false, error: 'Cannot vote on your own rumor' });
    }

    if (rumor.state === 'FINALIZED' || rumor.state === 'EMERGENT_TRUTH') {
      return res.status(400).json({ success: false, error: 'Cannot vote on finalized rumors' });
    }

    const { data: existingVote } = await supabase
      .from('votes')
      .select('id')
      .eq('rumor_id', rumorId)
      .eq('voter_token_id', tokenId)
      .single();

    if (existingVote) {
      return res.status(400).json({ success: false, error: 'You have already voted on this rumor' });
    }

    const baseWeight = Number(user.trust_score) / 5.0;

    const { data: vote, error: voteError } = await supabase
      .from('votes')
      .insert({
        rumor_id: rumorId,
        voter_token_id: tokenId,
        vote_type: voteType,
        feedback: feedback.trim(),
        base_weight: baseWeight,
        final_weight: baseWeight,
      })
      .select()
      .single();

    if (voteError) {
      console.error('Vote insert error:', voteError);
      return res.status(500).json({ success: false, error: 'Failed to record vote' });
    }

    await supabase.from('vote_timestamps').insert({ rumor_id: rumorId });

    const updateData = {};
    if (voteType === 'CONFIRM') {
      updateData.confirm_votes = rumor.confirm_votes + 1;
      updateData.weighted_confirm_votes = Number(rumor.weighted_confirm_votes) + baseWeight;
    } else {
      updateData.deny_votes = rumor.deny_votes + 1;
      updateData.weighted_deny_votes = Number(rumor.weighted_deny_votes) + baseWeight;
    }

    if (rumor.state !== 'PROBATION') {
      const newTotal =
        Number(rumor.weighted_confirm_votes) +
        Number(rumor.weighted_deny_votes) +
        baseWeight;
      const newConfirm =
        voteType === 'CONFIRM'
          ? Number(rumor.weighted_confirm_votes) + baseWeight
          : Number(rumor.weighted_confirm_votes);
      updateData.trust_score = newTotal > 0 ? (newConfirm / newTotal) * 5 : 2.5;
    }

    await supabase.from('rumors').update(updateData).eq('id', rumorId);

    await supabase
      .from('users')
      .update({
        total_votes: user.total_votes + 1,
        last_active_at: new Date().toISOString(),
      })
      .eq('token_id', tokenId);

    const gatekeeperResult = await gatekeeper.processVote(rumorId, supabase);
    const probationTriggered = gatekeeperResult.success && gatekeeperResult.action === 'PROBATION_TRIGGERED';

    return res.status(201).json({
      success: true,
      vote: {
        id: vote.id,
        voteType: vote.vote_type,
        weight: baseWeight.toFixed(3),
      },
      rumorState: probationTriggered ? 'PROBATION' : rumor.state,
      probationTriggered,
    });
  } catch (error) {
    console.error('Vote error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /rumors/:id/vote
router.get('/:id/vote', async (req, res) => {
  try {
    const rumorId = req.params.id;
    const supabase = createServiceRoleClient();

    const { data: rumor } = await supabase
      .from('rumors')
      .select('confirm_votes, deny_votes, weighted_confirm_votes, weighted_deny_votes')
      .eq('id', rumorId)
      .single();

    if (!rumor) {
      return res.status(404).json({ success: false, error: 'Rumor not found' });
    }

    const { data: votes } = await supabase
      .from('votes')
      .select('*')
      .eq('rumor_id', rumorId)
      .order('created_at', { ascending: false });

    return res.json({
      success: true,
      rumorId,
      total: votes?.length || 0,
      breakdown: {
        confirm: rumor.confirm_votes,
        deny: rumor.deny_votes,
        weightedConfirm: Number(rumor.weighted_confirm_votes).toFixed(3),
        weightedDeny: Number(rumor.weighted_deny_votes).toFixed(3),
      },
      votes: (votes || []).map((v) => ({
        id: v.id,
        voteType: v.vote_type,
        feedback: v.feedback,
        baseWeight: Number(v.base_weight).toFixed(3),
        semanticWeight: Number(v.semantic_weight).toFixed(3),
        collusionWeight: Number(v.collusion_weight).toFixed(3),
        finalWeight: Number(v.final_weight).toFixed(3),
        createdAt: v.created_at,
        audited: v.audited,
        alignedWithTruth: v.aligned_with_truth,
      })),
    });
  } catch (error) {
    console.error('Get votes error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /rumors/:id/comments
router.get('/:id/comments', async (req, res) => {
  try {
    const supabase = createServiceRoleClient();
    const { id } = req.params;

    const { data: rumor } = await supabase
      .from('rumors')
      .select('id, archived')
      .eq('id', id)
      .single();

    if (!rumor || rumor.archived) {
      return res.status(404).json({ success: false, error: 'Rumor not found' });
    }

    const { data: comments, error } = await supabase
      .from('comments')
      .select(
        `
        id,
        content,
        created_at,
        token_id:author_token_id
      `
      )
      .eq('rumor_id', id)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Fetch comments error:', error);
      return res.status(500).json({ success: false, error: 'Failed to fetch comments' });
    }

    return res.json({
      success: true,
      comments: (comments || []).map((c) => {
        return {
          id: c.id,
          content: c.content,
          author: 'Anonymous',
          createdAt: c.created_at,
        };
      }),
    });
  } catch (error) {
    console.error('Fetch comments error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /rumors/:id/comments
router.post('/:id/comments', async (req, res) => {
  try {
    const tokenId = req.headers['x-token-id'];
    const signature = req.headers['x-signature'];

    if (!tokenId || !signature) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const supabase = createServiceRoleClient();
    const user = await verifyAuth(tokenId, signature, supabase);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid authentication' });
    }

    const { content } = req.body;
    const { id } = req.params;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Content is required' });
    }

    const { data: rumor } = await supabase
      .from('rumors')
      .select('author_token_id, archived')
      .eq('id', id)
      .single();

    if (!rumor || rumor.archived) {
      return res.status(404).json({ success: false, error: 'Rumor not found' });
    }

    if (rumor.author_token_id === tokenId) {
      return res.status(403).json({ success: false, error: 'Cannot comment on your own rumor' });
    }

    const { data: recentComments } = await supabase
      .from('comments')
      .select('content')
      .eq('author_token_id', tokenId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (recentComments) {
      const isDuplicate = recentComments.some(
        (c) => c.content.toLowerCase().trim() === content.toLowerCase().trim()
      );
      if (isDuplicate) {
        return res.status(400).json({
          success: false,
          error: 'You have already posted a similar comment recently.',
        });
      }
    }

    const { data: existingComment, error: existingCommentError } = await supabase
      .from('comments')
      .select('id')
      .eq('rumor_id', id)
      .eq('author_token_id', tokenId)
      .limit(1);

    if (existingCommentError) {
      console.error('Check existing comment error:', existingCommentError);
      return res.status(500).json({ success: false, error: 'Failed to validate comment' });
    }

    if (existingComment && existingComment.length > 0) {
      return res.status(400).json({ success: false, error: 'You have already commented on this rumor' });
    }

    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        rumor_id: id,
        author_token_id: tokenId,
        content: content.trim(),
      })
      .select('id, content, created_at')
      .single();

    if (error) {
      console.error('Create comment error:', error);
      return res.status(500).json({ success: false, error: 'Failed to create comment' });
    }

    return res.json({
      success: true,
      comment: {
        id: comment.id,
        content: comment.content,
        author: 'Anonymous',
        createdAt: comment.created_at,
      },
    });
  } catch (error) {
    console.error('Create comment error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
