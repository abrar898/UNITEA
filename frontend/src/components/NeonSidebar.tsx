'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Activity, Shield, Zap } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import type { Rumor } from '@/lib/supabase/types';

export default function NeonSidebar() {
    const [trending, setTrending] = useState<Rumor[]>([]);
    const [categories, setCategories] = useState<[string, number][]>([]);
    const { tokenId, signature, isAuthenticated, user } = useAuthStore();
    const [userStats, setUserStats] = useState<any>(null);

    useEffect(() => {
        // Fetch generic stats
        fetch('/api/rumors?sortBy=trending&limit=5')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setTrending(data.rumors || []);
                    // Calculate categories from trending for now, or fetch separate endpoint if exists
                    const cats: Record<string, number> = {};
                    (data.rumors || []).forEach((r: Rumor) => {
                        cats[r.category] = (cats[r.category] || 0) + 1;
                    });
                    setCategories(Object.entries(cats).sort((a, b) => b[1] - a[1]));
                }
            });

        if (isAuthenticated) {
            // Fetch user stats if needed, or use store if available
            // For now mocking or using store if we had it there
            fetch('/api/auth/me', {
                headers: { 'x-token-id': tokenId!, 'x-signature': signature! }
            }).then(res => res.json()).then(data => {
                if (data.success) setUserStats(data.user);
            });
        }
    }, [isAuthenticated, tokenId, signature]);

    return (
        <aside className="space-y-6">

            {/* User Stats Card */}
            {isAuthenticated && userStats && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-gradient-to-br from-cyan/10 to-violet/10 border border-white/10 rounded-xl p-6 relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-cyan/20 blur-[50px] rounded-full group-hover:bg-cyan/30 transition-colors" />

                    <div className="flex items-center gap-3 mb-4 relative z-10">
                        <div className="p-2 bg-black/40 rounded-lg border border-white/10 text-cyan">
                            <Shield size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-sm uppercase tracking-wider">Identity</h3>
                            <p className="text-[10px] text-zinc-400 font-mono">
                                {userStats.trustScore >= 4 ? 'Verified Node' : 'Anonymous Node'}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 relative z-10">
                        <div className="bg-black/40 rounded-lg p-3 border border-white/5 text-center">
                            <div className="text-xl font-bold text-white">{userStats.trustScore.toFixed(1)}</div>
                            <div className="text-[10px] text-zinc-500 uppercase">Trust Score</div>
                        </div>
                        <div className="bg-black/40 rounded-lg p-3 border border-white/5 text-center">
                            <div className="text-xl font-bold text-white">{userStats.rumorsPosted || 0}</div>
                            <div className="text-[10px] text-zinc-500 uppercase">Signals</div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Trending */}
            <div className="bg-white/5 border border-white/5 rounded-xl p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-4 text-violet-400">
                    <TrendingUp size={16} />
                    <h3 className="text-sm font-bold uppercase tracking-wider">Trending Now</h3>
                </div>
                <div className="space-y-4">
                    {trending.slice(0, 4).map((rumor, i) => (
                        <div key={rumor.id} className="group cursor-pointer">
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-[10px] text-zinc-500 font-mono">#{i + 1}</span>
                                <span className="text-[10px] text-cyan opacity-0 group-hover:opacity-100 transition-opacity">View</span>
                            </div>
                            <p className="text-sm text-zinc-300 group-hover:text-white transition-colors line-clamp-2 leading-relaxed">
                                {rumor.content}
                            </p>
                            <div className="w-full h-[1px] bg-white/5 mt-3 group-last:hidden" />
                        </div>
                    ))}
                    {trending.length === 0 && <p className="text-xs text-zinc-600">No active signals.</p>}
                </div>
            </div>

            {/* Network Status / Categories */}
            <div className="bg-white/5 border border-white/5 rounded-xl p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 mb-4 text-emerald-400">
                    <Activity size={16} />
                    <h3 className="text-sm font-bold uppercase tracking-wider">Network Activity</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                    {categories.map(([cat, count]) => (
                        <div key={cat} className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded-full text-xs text-zinc-300">
                            <span>{cat}</span>
                            <span className="text-emerald-500 font-mono text-[10px]">{count}</span>
                        </div>
                    ))}
                    {categories.length === 0 && <p className="text-xs text-zinc-600">System quiet.</p>}
                </div>
            </div>

        </aside>
    );
}
