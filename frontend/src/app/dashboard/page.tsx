'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import NeonFeed from '@/components/rumors/NeonFeed';
import NeonCommentSection from '@/components/rumors/NeonCommentSection';
import NeonSidebar from '@/components/NeonSidebar';
import FloatingAction from '@/components/FloatingAction';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

export default function Dashboard() {
    const [selectedRumorId, setSelectedRumorId] = useState<string | null>(null);
    const [showMobileSidebar, setShowMobileSidebar] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="min-h-screen bg-black text-white relative flex flex-col overflow-hidden selection:bg-cyan selection:text-black">

            {/* Ambient Background - Dynamic */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-0 w-[80vw] h-[80vh] bg-violet/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-0 right-0 w-[60vw] h-[60vh] bg-cyan/5 rounded-full blur-[100px] animate-pulse delay-1000" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"></div>
            </div>

            <Header />

            <main className="flex-1 w-full max-w-[1600px] mx-auto pt-24 px-4 sm:px-6 lg:px-8 relative z-10 flex gap-8 h-[calc(100vh-6rem)]">

                {/* Main Feed Area */}
                <motion.div
                    layout
                    className={`flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 pr-2 ${selectedRumorId ? 'lg:mr-[400px]' : ''} transition-all duration-500 ease-spring`}
                >
                    <div className="max-w-3xl mx-auto pb-20">

                        {/* Dashboard Title / Welcome */}
                        <div className="mb-8 flex justify-between items-start">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold tracking-tighter text-white mb-2">
                                    Live <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan to-violet">Feed</span>
                                </h1>
                                <p className="text-zinc-500 font-light text-sm md:text-base">
                                    Real-time rumor intelligence and community verification.
                                </p>
                            </div>

                            {/* Mobile Sidebar Toggle */}
                            <button
                                onClick={() => setShowMobileSidebar(true)}
                                className="xl:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors"
                            >
                                <Menu size={24} />
                            </button>
                        </div>

                        <div key={refreshKey}>
                            <NeonFeed
                                onSelectRumor={setSelectedRumorId}
                                selectedRumorId={selectedRumorId}
                            />
                        </div>
                    </div>
                </motion.div>

                {/* Right Sidebar (Desktop) - Hides when comments are open or on small screens */}
                <AnimatePresence mode="popLayout">
                    {!selectedRumorId && (
                        <motion.aside
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="hidden xl:block w-80 shrink-0 overflow-y-auto pb-20 scrollbar-none"
                        >
                            <NeonSidebar />
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* Mobile Sidebar Drawer */}
                <AnimatePresence>
                    {showMobileSidebar && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowMobileSidebar(false)}
                                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 xl:hidden"
                            />
                            <motion.aside
                                initial={{ x: '100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed inset-y-0 right-0 w-80 bg-obsidian border-l border-white/10 shadow-2xl z-50 p-6 overflow-y-auto xl:hidden"
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-lg font-bold text-white">Dashboard</h2>
                                    <button onClick={() => setShowMobileSidebar(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>
                                <NeonSidebar />
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>

                {/* Comment Panel Overlay/Sidebar */}
                <AnimatePresence>
                    {selectedRumorId && (
                        <motion.aside
                            initial={{ x: '100%', opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '100%', opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 right-0 w-full sm:w-[400px] bg-obsidian/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-50 lg:z-40 pt-20"
                        >
                            <NeonCommentSection
                                rumorId={selectedRumorId}
                                onClose={() => setSelectedRumorId(null)}
                            />
                        </motion.aside>
                    )}
                </AnimatePresence>

            </main>

            <FloatingAction onRumorCreated={() => setRefreshKey(k => k + 1)} />

        </div>
    );
}
