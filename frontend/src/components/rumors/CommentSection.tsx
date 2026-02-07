'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, AlertCircle, MessageSquare } from 'lucide-react';
import Button from '@/components/ui/Button';
import Captcha from '@/components/ui/Captcha';
import { useAuthStore } from '@/lib/store';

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
    const { isAuthenticated, tokenId, signature } = useAuthStore();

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
            const res = await fetch(`/api/rumors/${rumorId}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-token-id': tokenId!,
                    'x-signature': signature!
                },
                body: JSON.stringify({ content: newComment })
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
            <div className="h-full flex flex-col items-center justify-center text-white/40 p-8 text-center bg-[#0A0A0A] border-r border-[#9B59B6]/10 hidden lg:flex">
                <div className="p-4 rounded-full bg-[#9B59B6]/5 mb-4">
                    <MessageSquare size={32} className="text-[#9B59B6]/40" />
                </div>
                <p className="text-sm">Select a rumor from the feed<br />to join the discussion</p>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-[#0A0A0A] border-r border-[#9B59B6]/10">
            <div className="p-4 border-b border-[#9B59B6]/10 bg-[#0A0A0A] backdrop-blur-md sticky top-0 z-10 flex items-center justify-between">
                <h3 className="font-bold text-[#9B59B6] flex items-center gap-2 text-sm uppercase tracking-wide">
                    <MessageSquare size={16} />
                    Discussion
                </h3>
                <span className="text-xs text-white/30">{comments.length} comments</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-[#9B59B6]/20 scrollbar-track-transparent">
                {comments.map((comment, index) => (
                    <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 rounded-lg bg-[#ffffff]/5 border border-[#ffffff]/5 hover:border-[#9B59B6]/30 transition-all group"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-mono text-[#9B59B6]/70 group-hover:text-[#9B59B6] transition-colors">{comment.author}</span>
                            <span className="text-[10px] text-white/20">{new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-sm text-white/80 leading-relaxed font-light">{comment.content}</p>
                    </motion.div>
                ))}
                {comments.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-white/20">
                        <p>No comments yet</p>
                        <p className="text-xs">Be the first to break the silence</p>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-[#9B59B6]/10 bg-[#0A0A0A]">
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
                        className="w-full bg-[#ffffff]/5 border border-[#ffffff]/10 rounded-lg p-3 text-white text-sm focus:border-[#9B59B6] outline-none resize-none h-20 mb-3 placeholder:text-white/20 disabled:opacity-50 transition-all focus:bg-[#ffffff]/10"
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
