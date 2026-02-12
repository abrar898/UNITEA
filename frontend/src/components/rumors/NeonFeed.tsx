'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NeonRumorCard from './NeonRumorCard';
import { RefreshCw, Filter, Search } from 'lucide-react';
import type { Rumor } from '@/lib/supabase/types';
import { useAuthStore } from '@/lib/store';
import { RUMOR_STATES, CATEGORIES } from '@/lib/constants';

type RumorWithMeta = Rumor & {
    commentCount?: number;
    comment_count?: number;
    isAuthor?: boolean;
    is_author?: boolean;
    trustScore?: number;
    confirmVotes?: number;
    denyVotes?: number;
    emergentTruth?: string | null;
    createdAt?: string;
};

interface NeonFeedProps {
    onSelectRumor: (rumorId: string) => void;
    selectedRumorId: string | null;
}

export default function NeonFeed({ onSelectRumor, selectedRumorId }: NeonFeedProps) {
    const [rumors, setRumors] = useState<RumorWithMeta[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [filter, setFilter] = useState({
        state: '',
        category: '',
        sortBy: 'newest',
        search: '',
    });
    const { tokenId, signature, isAuthenticated } = useAuthStore();

    const fetchRumors = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (filter.state) params.set('state', filter.state);
            if (filter.category) params.set('category', filter.category);
            if (filter.search) params.set('search', filter.search);
            params.set('sortBy', filter.sortBy);

            const headers: HeadersInit = {};
            if (isAuthenticated && tokenId && signature) {
                headers['x-token-id'] = tokenId;
                headers['x-signature'] = signature;
            }

            const response = await fetch(`/api/rumors?${params}`, { headers });
            const data = await response.json();

            if (data.success) {
                const normalized: RumorWithMeta[] = (data.rumors || []).map((r: any) => ({
                    ...r,
                    created_at: r.created_at ?? r.createdAt,
                    trust_score: r.trust_score ?? r.trustScore,
                    frozen_trust_score: r.frozen_trust_score ?? r.frozenTrustScore,
                    confirm_votes: r.confirm_votes ?? r.confirmVotes ?? 0,
                    deny_votes: r.deny_votes ?? r.denyVotes ?? 0,
                    emergent_truth: r.emergent_truth ?? r.emergentTruth ?? null,
                    commentCount: r.commentCount ?? r.comment_count ?? 0,
                    isAuthor: r.isAuthor ?? r.is_author ?? false,
                }));
                setRumors(normalized);
            }
        } catch (error) {
            console.error('Failed to fetch rumors:', error);
        } finally {
            setIsLoading(false);
        }
    }, [filter, isAuthenticated, tokenId, signature]);

    useEffect(() => {
        fetchRumors();
    }, [fetchRumors]);

    return (
        <div className="space-y-6">
            {/* Controls Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5 backdrop-blur-sm sticky top-20 z-30">

                {/* Search */}
                <div className="relative w-full md:w-64 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-cyan transition-colors" />
                    <input
                        type="text"
                        placeholder="Search rumors..."
                        value={filter.search}
                        onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-cyan/50 transition-all placeholder:text-zinc-600"
                    />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                    <select
                        value={filter.category}
                        onChange={(e) => setFilter({ ...filter, category: e.target.value })}
                        className="bg-black/40 text-zinc-300 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-cyan/50 focus:outline-none cursor-pointer hover:bg-white/5 transition-colors"
                    >
                        <option value="">All Categories</option>
                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>

                    <select
                        value={filter.sortBy}
                        onChange={(e) => setFilter({ ...filter, sortBy: e.target.value })}
                        className="bg-black/40 text-zinc-300 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-cyan/50 focus:outline-none cursor-pointer hover:bg-white/5 transition-colors"
                    >
                        <option value="newest">Newest</option>
                        <option value="top">Top Rated</option>
                        <option value="trending">Trending</option>
                    </select>

                    <button
                        onClick={fetchRumors}
                        className="p-2 bg-cyan/10 text-cyan border border-cyan/30 rounded-lg hover:bg-cyan/20 transition-all active:scale-95"
                    >
                        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Feed Grid */}
            <div className="grid grid-cols-1 gap-6 pb-20">
                <AnimatePresence mode="popLayout">
                    {rumors.map((rumor, i) => (
                        <motion.div
                            key={rumor.id}
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ delay: i * 0.05, duration: 0.4 }}
                        >
                            <NeonRumorCard
                                id={rumor.id}
                                content={rumor.content}
                                category={rumor.category}
                                state={rumor.state}
                                trustScore={Number(rumor.frozen_trust_score ?? rumor.trust_score)}
                                confirmVotes={rumor.confirm_votes}
                                denyVotes={rumor.deny_votes}
                                emergentTruth={rumor.emergent_truth}
                                createdAt={rumor.created_at}
                                commentCount={rumor.commentCount ?? rumor.comment_count ?? 0}
                                isAuthor={rumor.isAuthor ?? rumor.is_author}
                                onVote={fetchRumors}
                                onClick={() => onSelectRumor(selectedRumorId === rumor.id ? '' : rumor.id)}
                                isSelected={selectedRumorId === rumor.id}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>

                {rumors.length === 0 && !isLoading && (
                    <div className="text-center py-20 opacity-50">
                        <p className="text-xl font-light text-zinc-500">No rumors found in the void.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
