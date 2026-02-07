'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import RumorFeed from '@/components/rumors/RumorFeed';
import CommentSection from '@/components/rumors/CommentSection';
import Sidebar from '@/components/Sidebar';
import CursorGlow from '@/components/CursorGlow';
import FloatingAction from '@/components/FloatingAction';

export default function Dashboard() {
    const [selectedRumorId, setSelectedRumorId] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    return (
        <div className="h-screen bg-charcoal text-white relative flex flex-col overflow-hidden">
            <CursorGlow />
            <div className="noise-overlay" />
            <Header />

            {/* Main Content Area - padded for header */}
            <main className="flex-1 flex w-full relative z-10 overflow-hidden pt-20">

                {/* Left Column: Comments */}
                <aside className={`
            fixed inset-y-0 left-0 top-20 w-full sm:w-96 lg:w-80 xl:w-96 bg-charcoal lg:static z-40 lg:z-auto transition-transform duration-300 border-r border-white/5 lg:backdrop-blur-none
            ${selectedRumorId ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
                    {selectedRumorId && (
                        <button
                            onClick={() => setSelectedRumorId(null)}
                            className="lg:hidden absolute top-4 right-4 p-2 text-white/50 hover:text-white z-50 bg-black/20 rounded-full"
                        >
                            ✕
                        </button>
                    )}
                    <CommentSection rumorId={selectedRumorId} />
                </aside>

                {/* Center Column: Feed */}
                <section className="flex-1 overflow-y-auto scrollbar-hide w-full lg:min-w-0" onClick={() => setSelectedRumorId(null)}>
                    {/* On mobile clicking outside comments closes them - captured by section click if overlay desired, but simple logic for now */}
                    <div className="max-w-2xl mx-auto py-8 px-4" onClick={e => e.stopPropagation()}>
                        <div className="mb-8 text-center lg:text-left">
                            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent inline-block">
                                Community Feed
                            </h1>
                            <p className="text-white/40 mt-2 text-sm">
                                Tap a rumor to view discussion
                            </p>
                        </div>
                        <RumorFeed key={refreshKey} onSelectRumor={setSelectedRumorId} />
                    </div>
                </section>

                {/* Right Column: User Sidebar */}
                <aside className="hidden xl:block w-80 border-l border-white/5 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-white/10">
                    <Sidebar />
                </aside>
            </main>

            <FloatingAction onRumorCreated={() => setRefreshKey(k => k + 1)} />
        </div>
    );
}
