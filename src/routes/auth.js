/**
 * Authentication Routes (Supabase-backed)
 *
 * Endpoints:
 * - GET  /auth/public-key
 * - POST /auth/blind-sign
 * - POST /auth/register
 * - POST /auth/login
 * - GET  /auth/me
 * - POST /auth/verify
 */

const express = require('express');
const NodeRSA = require('node-rsa');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { createServiceRoleClient } = require('../lib/supabase');
const { modPow, hashToken, verifyAuth } = require('../lib/auth');

const router = express.Router();

const VALID_EMAIL_DOMAINS = ['university.edu', 'uni.edu', 'student.edu', 'edu.pk'];

function isValidUniversityEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const emailLower = email.toLowerCase().trim();
  return VALID_EMAIL_DOMAINS.some(
    (domain) => emailLower.endsWith('@' + domain) || emailLower.endsWith('.' + domain)
  );
}

function hashEmail(email) {
  return crypto
    .createHash('sha256')
    .update(email.toLowerCase().trim())
    .digest('hex');
}

// GET /auth/public-key
router.get('/public-key', async (req, res) => {
  try {
    const supabase = createServiceRoleClient();

    const { data: existingKey } = await supabase
      .from('server_keys')
      .select('n, e')
      .eq('is_active', true)
      .single();

    if (existingKey) {
      return res.json({
        success: true,
        publicKey: { n: existingKey.n, e: existingKey.e },
      });
    }

    const key = new NodeRSA({ b: 2048 });
    const keyPair = key.keyPair;

    const keyData = {
      private_key: key.exportKey('pkcs1-private-pem'),
      public_key: key.exportKey('pkcs1-public-pem'),
      n: keyPair.n.toString(16),
      e: keyPair.e.toString(16),
      is_active: true,
    };

    const { error } = await supabase.from('server_keys').insert(keyData);
    if (error) {
      console.error('Error storing keys:', error);
      return res.status(500).json({ success: false, error: 'Failed to generate keys' });
    }

    return res.json({
      success: true,
      publicKey: { n: keyData.n, e: keyData.e },
    });
  } catch (error) {
    console.error('Public key error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /auth/blind-sign
router.post('/blind-sign', async (req, res) => {
  try {
    const { blindedToken, email } = req.body;

    if (!blindedToken || typeof blindedToken !== 'string') {
      return res.status(400).json({ success: false, error: 'blindedToken is required' });
    }

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, error: 'email is required' });
    }

    if (!/^[0-9a-fA-F]+$/.test(blindedToken)) {
      return res.status(400).json({ success: false, error: 'blindedToken must be hex' });
    }

    if (!isValidUniversityEmail(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email domain. Must be a valid university email.',
      });
    }

    const supabase = createServiceRoleClient();
    const emailHash = hashEmail(email);

    const { data: existingEmail } = await supabase
      .from('approved_emails')
      .select('id')
      .eq('email_hash', emailHash)
      .single();

    if (existingEmail) {
      return res.status(400).json({
        success: false,
        error: 'This email has already been used to register.',
      });
    }

    const { data: keyData } = await supabase
      .from('server_keys')
      .select('private_key')
      .eq('is_active', true)
      .single();

    if (!keyData) {
      return res.status(500).json({ success: false, error: 'Server keys not initialized' });
    }

    const key = new NodeRSA();
    key.importKey(keyData.private_key, 'pkcs1-private-pem');
    const keyPair = key.keyPair;

    const blindedBigInt = BigInt('0x' + blindedToken);
    const n = BigInt('0x' + keyPair.n.toString(16));
    const d = BigInt('0x' + keyPair.d.toString(16));

    const blindedSignature = modPow(blindedBigInt, d, n);

    await supabase.from('approved_emails').insert({ email_hash: emailHash });

    return res.json({
      success: true,
      blindedSignature: blindedSignature.toString(16),
    });
  } catch (error) {
    console.error('Blind sign error:', error);
    return res.status(500).json({ success: false, error: 'Failed to sign token' });
  }
});

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { tokenId, signature, email, username, password } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, error: 'Email is required' });
    }
    if (!username || typeof username !== 'string') {
      return res.status(400).json({ success: false, error: 'Username is required' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Password is required' });
    }
    if (!tokenId || typeof tokenId !== 'string') {
      return res.status(400).json({ success: false, error: 'tokenId is required' });
    }
    if (!signature || typeof signature !== 'string') {
      return res.status(400).json({ success: false, error: 'signature is required' });
    }

    const emailRegex = /^[^\s@]+@(university\.edu|uni\.edu|student\.edu|edu\.pk)$/i;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid university email format' });
    }

    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return res.status(400).json({
        success: false,
        error: 'Username must be 3-20 characters (letters, numbers, underscore only)',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    }

    const supabase = createServiceRoleClient();

    const { data: keyData } = await supabase
      .from('server_keys')
      .select('n, e')
      .eq('is_active', true)
      .single();

    if (!keyData) {
      return res.status(500).json({ success: false, error: 'Server keys not initialized' });
    }

    const tokenHash = hashToken(tokenId);
    const tokenBigInt = BigInt('0x' + tokenHash);
    const sigBigInt = BigInt('0x' + signature);
    const n = BigInt('0x' + keyData.n);
    const e = BigInt('0x' + keyData.e);

    const verified = modPow(sigBigInt, e, n);
    if (verified !== tokenBigInt) {
      return res.status(401).json({ success: false, error: 'Invalid signature' });
    }

    const { data: existingUsername } = await supabase
      .from('users')
      .select('id')
      .eq('username', username)
      .single();
    if (existingUsername) {
      return res.status(400).json({ success: false, error: 'Username already taken' });
    }

    const { data: existingEmail } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();
    if (existingEmail) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    const { data: existingToken } = await supabase
      .from('users')
      .select('id')
      .eq('token_id', tokenId)
      .single();
    if (existingToken) {
      return res.status(400).json({ success: false, error: 'Token already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        token_id: tokenId,
        signature,
        username,
        email,
        password_hash: passwordHash,
        trust_score: 2.5,
      })
      .select()
      .single();

    if (error || !newUser) {
      console.error('Registration error:', error);
      return res.status(500).json({ success: false, error: 'Failed to register user' });
    }

    return res.json({
      success: true,
      user: {
        tokenId: newUser.token_id,
        username: newUser.username,
        email: newUser.email,
        trustScore: newUser.trust_score,
        createdAt: newUser.created_at,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || typeof username !== 'string') {
      return res.status(400).json({ success: false, error: 'Username is required' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ success: false, error: 'Password is required' });
    }

    const supabase = createServiceRoleClient();

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, token_id, signature, username, email, password_hash, trust_score, created_at, total_votes, correct_votes, rumors_posted')
      .eq('username', username)
      .single();

    if (userError || !user) {
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }

    if (!user.password_hash) {
      return res.status(401).json({ success: false, error: 'Password not set for this account' });
    }

    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({ success: false, error: 'Invalid username or password' });
    }

    return res.json({
      success: true,
      user: {
        tokenId: user.token_id,
        signature: user.signature,
        username: user.username,
        email: user.email,
        trustScore: user.trust_score,
        totalVotes: user.total_votes,
        correctVotes: user.correct_votes,
        rumorsPosted: user.rumors_posted,
        memberSince: user.created_at,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// GET /auth/me
router.get('/me', async (req, res) => {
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

    return res.json({
      success: true,
      user: {
        username: user.username,
        trustScore: user.trust_score,
        rumorsPosted: user.rumors_posted,
        totalVotes: user.total_votes,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error('Me error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// POST /auth/verify
router.post('/verify', async (req, res) => {
  try {
    const { tokenId, signature } = req.body;
    if (!tokenId || !signature) {
      return res.status(400).json({ success: false, error: 'tokenId and signature are required' });
    }

    const supabase = createServiceRoleClient();
    const user = await verifyAuth(tokenId, signature, supabase);

    return res.json({
      success: true,
      valid: !!user,
      registered: !!user,
      user: user
        ? {
            tokenId: user.token_id,
            trustScore: user.trust_score,
            memberSince: user.created_at,
          }
        : null,
    });
  } catch (error) {
    console.error('Verify error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

module.exports = router;
