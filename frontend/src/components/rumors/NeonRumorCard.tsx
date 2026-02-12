'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Share2, MoreHorizontal, ShieldCheck, ShieldAlert, Zap } from 'lucide-react';

import VoteModal from './VoteModal';
import type { RumorState } from '@/lib/supabase/types';

interface NeonRumorCardProps {
    id: string;
    content: string;
    category: string;
    state: RumorState;
    trustScore: number;
    confirmVotes: number;
    denyVotes: number;
    emergentTruth: string | null;
    createdAt: string;
    commentCount?: number;
    isAuthor?: boolean;
    onVote?: () => void;
    onClick?: () => void;
    isSelected?: boolean;
}

export default function NeonRumorCard({
    id,
    content,
    category,
    state,
    trustScore,
    confirmVotes,
    denyVotes,
    emergentTruth,
    createdAt,
    commentCount = 0,
    isAuthor,
    onVote,
    onClick,
    isSelected
}: NeonRumorCardProps) {
    const [showVoteModal, setShowVoteModal] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const totalVotes = confirmVotes + denyVotes;
    const timeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "y";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "mo";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m";
        return Math.floor(seconds) + "s";
    };

    const getGlowColor = () => {
        if (emergentTruth === 'CONFIRMED') return 'shadow-[0_0_30px_rgba(0,255,163,0.3)] border-emerald-500/50';
        if (emergentTruth === 'DENIED') return 'shadow-[0_0_30px_rgba(255,0,85,0.3)] border-rose-500/50';
        if (trustScore > 4.0) return 'shadow-[0_0_30px_rgba(0,243,255,0.25)] border-cyan-500/50';
        return 'hover:shadow-[0_0_20px_rgba(188,19,254,0.2)] border-white/10';
    };

    const getTrustBarColor = () => {
        if (trustScore >= 4) return 'bg-cyan shadow-[0_0_10px_#00f3ff]';
        if (trustScore >= 2.5) return 'bg-violet shadow-[0_0_10px_#bc13fe]';
        return 'bg-pink-600';
    };

    return (
        <>
            <motion.div
                layoutId={`card-${id}`}
                onClick={onClick}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`
          relative group overflow-hidden rounded-xl border backdrop-blur-md transition-all duration-500
          ${getGlowColor()}
          ${isSelected ? 'bg-white/10 ring-1 ring-cyan/50' : 'bg-black/40 hover:bg-black/60'}
        `}
            >
                {/* Animated Gradient Border Overlay */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-transparent via-cyan/5 to-transparent skew-x-12 translate-x-[-100%] group-hover:animate-shine pointer-events-none" />

                <div className="p-6 relative z-10">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-2 items-center">
                            <span className="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border border-white/10 text-zinc-400">
                                {category}
                            </span>
                            {emergentTruth === 'CONFIRMED' && (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded border border-emerald-400/20">
                                    <ShieldCheck size={12} /> VERIFIED
                                </span>
                            )}
                            {emergentTruth === 'DENIED' && (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-400/10 px-2 py-1 rounded border border-rose-400/20">
                                    <ShieldAlert size={12} /> DEBUNKED
                                </span>
                            )}
                        </div>
                        <span className="text-zinc-500 text-xs font-mono">{timeAgo(createdAt)}</span>
                    </div>

                    {/* Content */}
                    <div className="mb-6">
                        <h3 className={`text-lg md:text-xl font-medium leading-relaxed text-slate-100 group-hover:text-white transition-colors ${content.length < 50 ? 'text-2xl font-light' : ''}`}>
                            {content}
                        </h3>
                    </div>

                    {/* Footer / Stats */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <div className="flex items-center gap-6">

                            {/* Trust Score Indicator */}
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] uppercase text-zinc-500 font-bold tracking-wider">Trust Score</span>
                                <div className="flex items-center gap-2">
                                    <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${getTrustBarColor()} transition-all duration-500`}
                                            style={{ width: `${(trustScore / 5) * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-mono text-cyan">{trustScore.toFixed(1)}</span>
                                </div>
                            </div>

                        </div>

                        <div className="flex items-center gap-3">
                            <button className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors text-xs group/btn">
                                <MessageSquare size={14} className="group-hover/btn:text-cyan transition-colors" />
                                <span>{commentCount}</span>
                            </button>

                            {!isAuthor && state !== 'FINALIZED' && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowVoteModal(true); }}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-cyan/20 hover:text-cyan border border-white/10 hover:border-cyan/50 transition-all text-xs font-bold uppercase tracking-wide"
                                >
                                    <Zap size={12} />
                                    Vote
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            <VoteModal
                isOpen={showVoteModal}
                onClose={() => setShowVoteModal(false)}
                rumorId={id}
                rumorContent={content}
                onVoteComplete={() => {
                    setShowVoteModal(false);
                    onVote?.();
                }}
            />
        </>
    );
}
