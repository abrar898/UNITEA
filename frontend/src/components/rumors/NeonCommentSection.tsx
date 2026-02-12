'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, AlertCircle, X, Hash } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { signPayload } from '@/lib/identity';
import Captcha from '@/components/ui/Captcha';

interface Comment {
    id: string;
    content: string;
    author: string;
    createdAt: string;
    trustScore?: number;
}

interface NeonCommentSectionProps {
    rumorId: string | null;
    onClose: () => void;
}

export default function NeonCommentSection({ rumorId, onClose }: NeonCommentSectionProps) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [captchaValid, setCaptchaValid] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { isAuthenticated, tokenId, signature, privateKey, fingerprint, publicKeyJwk } = useAuthStore();
    const bottomRef = useRef<HTMLDivElement>(null);

    const fetchComments = async () => {
        if (!rumorId) return;
        try {
            const res = await fetch(`/api/rumors/${rumorId}/comments`);
            const data = await res.json();
            if (data.success) {
                setComments(data.comments);
                scrollToBottom();
            }
        } catch (error) {
            console.error('Failed to fetch comments', error);
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    useEffect(() => {
        if (!rumorId) {
            setComments([]);
            return;
        }
        fetchComments();
    }, [rumorId]);

    const handlePostComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!rumorId) return;
        if (!isAuthenticated) return setError('Login required');
        if (!newComment.trim()) return setError('Comment cannot be empty');
        if (!captchaValid) return setError('Please verify captcha');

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
                setComments(prev => [...prev, data.comment]);
                setNewComment('');
                setCaptchaValid(false);
                scrollToBottom();
            } else {
                setError(data.error || 'Failed to post');
            }
        } catch (err) {
            setError('Failed to post');
        } finally {
            setIsLoading(false);
        }
    };

    if (!rumorId) return null;

    return (
        <div className="h-full flex flex-col bg-obsidian border-l border-white/5 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/5 backdrop-blur-md">
                <div className="flex items-center gap-2">
                    <Hash className="text-cyan w-5 h-5" />
                    <h3 className="font-bold text-white tracking-wide">DISCUSSION</h3>
                    <span className="bg-white/10 text-xs px-2 py-0.5 rounded-full text-zinc-400">{comments.length}</span>
                </div>
                <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors"
                >
                    <X size={18} />
                </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {comments.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-2 opacity-50">
                        <div className="w-12 h-12 rounded-full border border-zinc-700 flex items-center justify-center">
                            <Hash className="w-5 h-5" />
                        </div>
                        <p className="text-sm">No comments yet</p>
                    </div>
                ) : (
                    comments.map((comment) => (
                        <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white/5 border border-white/5 rounded-lg p-3 hover:border-white/10 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-[10px] font-mono text-cyan truncate max-w-[120px]">
                                    {comment.author}
                                </span>
                                <span className="text-[10px] text-zinc-500">
                                    {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed font-light break-words">
                                {comment.content}
                            </p>
                        </motion.div>
                    ))
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-sm">
                {error && (
                    <div className="mb-2 flex items-center gap-2 text-rose-500 text-xs bg-rose-500/10 p-2 rounded border border-rose-500/20">
                        <AlertCircle size={12} />
                        {error}
                    </div>
                )}

                {isAuthenticated ? (
                    <form onSubmit={handlePostComment} className="space-y-3">
                        <div className="relative">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Type your message..."
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50 transition-all placeholder:text-zinc-600"
                            />
                            <button
                                type="submit"
                                disabled={!newComment.trim() || isLoading}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-cyan text-black rounded hover:bg-cyan/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send size={14} />
                            </button>
                        </div>
                        {/* Compact Captcha */}
                        {!captchaValid && (
                            <div className="scale-90 origin-left -ml-2">
                                <Captcha onVerify={setCaptchaValid} />
                            </div>
                        )}
                    </form>
                ) : (
                    <div className="text-center p-4 bg-white/5 rounded-lg border border-dashed border-white/10">
                        <p className="text-xs text-zinc-400 mb-2">Join the conversation</p>
                        <button className="text-xs px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded transition-colors uppercase font-bold tracking-wide">
                            Login to Comment
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
