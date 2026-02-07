import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import crypto from 'crypto';

function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
    if (modulus === 1n) return 0n;
    let result = 1n;
    base = base % modulus;
    while (exponent > 0n) {
        if (exponent % 2n === 1n) {
            result = (result * base) % modulus;
        }
        exponent = exponent / 2n;
        base = (base * base) % modulus;
    }
    return result;
}

function hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
}

async function verifyAuth(tokenId: string, signature: string, supabase: any) {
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

        return user;
    } catch {
        return null;
    }
}

export async function GET(request: NextRequest) {
    try {
        const tokenId = request.headers.get('x-token-id');
        const signature = request.headers.get('x-signature');

        if (!tokenId || !signature) {
            return NextResponse.json(
                { success: false, error: 'Authentication required' },
                { status: 401 }
            );
        }

        const supabase = createServiceRoleClient();
        const user = await verifyAuth(tokenId, signature, supabase);

        if (!user) {
            return NextResponse.json(
                { success: false, error: 'Invalid authentication' },
                { status: 401 }
            );
        }

        return NextResponse.json({
            success: true,
            user: {
                username: user.username,
                trustScore: user.trust_score,
                rumorsPosted: user.rumors_posted,
                totalVotes: user.total_votes,
                createdAt: user.created_at
            }
        });

    } catch (error) {
        console.error('Me endpoint error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
