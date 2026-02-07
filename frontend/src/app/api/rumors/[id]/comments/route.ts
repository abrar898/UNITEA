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

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = createServiceRoleClient();
        const { id } = params;

        const { data: comments, error } = await supabase
            .from('comments')
            .select(`
        id,
        content,
        created_at,
        token_id:author_token_id,
        users:author_token_id (
          username,
          trust_score
        )
      `)
            .eq('rumor_id', id)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Fetch comments error:', error);
            return NextResponse.json(
                { success: false, error: 'Failed to fetch comments' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            comments: comments.map((c: any) => {
                const user = Array.isArray(c.users) ? c.users[0] : c.users;
                return {
                    id: c.id,
                    content: c.content,
                    author: user?.username || 'Anonymous',
                    trustScore: user?.trust_score,
                    createdAt: c.created_at
                };
            })
        });

    } catch (error) {
        console.error('Fetch comments error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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

        const { content } = await request.json();
        const { id } = params;

        if (!content || !content.trim()) {
            return NextResponse.json(
                { success: false, error: 'Content is required' },
                { status: 400 }
            );
        }

        // Similarity/Spam Check: Check for recent duplicate comments by same user
        const { data: recentComments } = await supabase
            .from('comments')
            .select('content')
            .eq('author_token_id', tokenId)
            .order('created_at', { ascending: false })
            .limit(5);

        if (recentComments) {
            const isDuplicate = recentComments.some((c: any) =>
                c.content.toLowerCase().trim() === content.toLowerCase().trim()
            );
            if (isDuplicate) {
                return NextResponse.json(
                    { success: false, error: 'You have already posted a similar comment recently.' },
                    { status: 400 }
                );
            }
        }

        const { data: comment, error } = await supabase
            .from('comments')
            .insert({
                rumor_id: id,
                author_token_id: tokenId,
                content: content.trim()
            })
            .select(`
        id,
        content,
        created_at
      `)
            .single();

        if (error) {
            console.error('Create comment error:', error);
            return NextResponse.json(
                { success: false, error: 'Failed to create comment' },
                { status: 500 }
            );
        }

        // Optionally update user stats or rumor engagement here

        return NextResponse.json({
            success: true,
            comment: {
                id: comment.id,
                content: comment.content,
                author: user.username || 'You',
                createdAt: comment.created_at
            }
        });

    } catch (error) {
        console.error('Create comment error:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
