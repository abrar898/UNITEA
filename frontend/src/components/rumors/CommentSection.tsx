'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, AlertCircle, MessageSquare } from 'lucide-react';
import Button from '@/components/ui/Button';
import Captcha from '@/components/ui/Captcha';
import { useAuthStore } from '@/lib/store';
import { signPayload } from '@/lib/identity';

interface Comment {
    id: string;
    content: string;
    author: string;
    createdAt: string;
    trustScore?: number;
}

interface CommentSectionProps {
    rumorId: string | null;
}

export default function CommentSection({ rumorId }: CommentSectionProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [captchaValid, setCaptchaValid] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { isAuthenticated, tokenId, signature, privateKey, fingerprint, publicKeyJwk } = useAuthStore();

    const fetchComments = async () => {
        if (!rumorId) return;
        try {
            const res = await fetch(`/api/rumors/${rumorId}/comments`);
            const data = await res.json();
            if (data.success) {
                setComments(data.comments);
            }
        } catch (error) {
            console.error('Failed to fetch comments', error);
        }
    };

    useEffect(() => {
        if (!rumorId) {
            setComments([]);
            return;
        }
        fetchComments();
    }, [rumorId]);

    const handlePostComment = async () => {
        if (!rumorId) return;
        if (!isAuthenticated) {
            setError('Login required');
            return;
        }
        if (!newComment.trim()) {
            setError('Comment cannot be empty');
            return;
        }
        if (!captchaValid) {
            setError('Invalid Captcha');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const clientTimestamp = new Date().toISOString();
            let clientSignature: string | null = null;
            if (privateKey && fingerprint) {
                clientSignature = await signPayload(
                    privateKey,
                    `${rumorId}|${newComment.trim()}|${clientTimestamp}`
                );
            }

            const res = await fetch(`/api/rumors/${rumorId}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-token-id': tokenId!,
                    'x-signature': signature!
                },
                body: JSON.stringify({
                    content: newComment,
                    clientPublicKey: publicKeyJwk || undefined,
                    clientFingerprint: fingerprint || undefined,
                    clientSignature: clientSignature || undefined,
                    clientTimestamp
                })
            });
            const data = await res.json();

            if (data.success) {
                setComments(prev => [...prev, data.comment]); // Append to end or prepend? Prepending usually better for simple lists, but chat usually appends.
                setNewComment('');
                setCaptchaValid(false); // Reset captcha on success
            } else {
                setError(data.error || 'Failed to post');
            }
        } catch (err) {
            setError('Failed to post');
        } finally {
            setIsLoading(false);
        }
    };

    if (!rumorId) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-ink/60 p-8 text-center bg-void border-r border-ember/40 hidden lg:flex">
                <div className="p-4 rounded-full bg-ember/20 mb-4">
                    <MessageSquare size={32} className="text-flare" />
                </div>
                <p className="text-sm">Select a rumor from the feed<br />to join the discussion</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-void border-r border-ember/40">
            <div className="p-4 border-b border-ember/40 bg-void/90 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between">
                <h3 className="font-semibold text-ink flex items-center gap-2 text-sm uppercase tracking-wide">
                    <MessageSquare size={16} />
                    Discussion
                </h3>
                <span className="text-xs text-ink/60">{comments.length} comments</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-ember/40 scrollbar-track-transparent">
                {comments.map((comment, index) => (
                    <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 rounded-lg bg-void-light border border-ember/40 hover:border-flare transition-all group"
                    >
                        <div className="flex flex-col gap-1 mb-2">
                            <span className="text-xs font-mono text-ink/70 group-hover:text-flare transition-colors break-words">
                                {comment.author}
                            </span>
                            <span className="text-[10px] text-ink/50">
                                {new Date(comment.createdAt).toLocaleString([], {
                                    year: 'numeric',
                                    month: 'short',
                                    day: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                        <p className="text-sm text-ink/80 leading-relaxed font-light">{comment.content}</p>
                    </motion.div>
                ))}
                {comments.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-ink/60">
                        <p>No comments yet</p>
                        <p className="text-xs">Be the first to break the silence</p>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-ember/40 bg-void">
                {error && (
                    <div className="mb-3 p-2 bg-red-500/10 border border-red-500/20 rounded flex items-center gap-2 text-red-400 text-xs">
                        <AlertCircle size={12} />
                        {error}
                    </div>
                )}

                <div className="relative">
                    <textarea
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        placeholder={isAuthenticated ? "Add to the discussion..." : "Login to comment"}
                        disabled={!isAuthenticated}
                        className="w-full bg-void-light border border-ember/40 rounded-lg p-3 text-ink text-sm focus:border-flare outline-none resize-none h-20 mb-3 placeholder:text-ink/40 disabled:opacity-50 transition-all focus:bg-void-light"
                        maxLength={500}
                    />
                </div>

                {isAuthenticated ? (
                    <div className="space-y-3">
                        <div className="transform scale-90 origin-left">
                            <Captcha key={comments.length} onVerify={setCaptchaValid} />
                        </div>

                        <Button
                            onClick={handlePostComment}
                            disabled={!newComment.trim() || !captchaValid || isLoading}
                            isLoading={isLoading}
                            className="w-full"
                        >
                            <Send size={16} className="mr-2" />
                            Post Comment
                        </Button>
                    </div>
                ) : (
                    <Button variant="secondary" className="w-full opacity-50 cursor-not-allowed">
                        Login to Comment
                    </Button>
                )}
            </div>
        </div>
    );
}
