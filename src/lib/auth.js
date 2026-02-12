const crypto = require('crypto');

function modPow(base, exponent, modulus) {
  if (modulus === 1n) return 0n;
  let result = 1n;
  let b = base % modulus;
  let e = exponent;
  while (e > 0n) {
    if (e % 2n === 1n) {
      result = (result * b) % modulus;
    }
    e = e / 2n;
    b = (b * b) % modulus;
  }
  return result;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function verifyAuth(tokenId, signature, supabase) {
  const { data: keyData } = await supabase
    .from('server_keys')
    .select('n, e')
    .eq('is_active', true)
    .single();

  if (!keyData) return null;

  try {
    const tokenHash = hashToken(tokenId);
    const tokenBigInt = BigInt('0x' + tokenHash);
    const sigBigInt = BigInt('0x' + signature);
    const n = BigInt('0x' + keyData.n);
    const e = BigInt('0x' + keyData.e);

    const verified = modPow(sigBigInt, e, n);
    if (verified !== tokenBigInt) return null;

    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('token_id', tokenId)
      .single();

    return user || null;
  } catch {
    return null;
  }
}

module.exports = {
  modPow,
  hashToken,
  verifyAuth,
};
