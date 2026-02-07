'use client';

import Header from '@/components/Header';
import HeroNew from '@/components/HeroNew';
import StatsSection from '@/components/StatsSection';
import TrendingRumors from '@/components/TrendingRumors';
import RumorCategories from '@/components/RumorCategories';
import Footer from '@/components/Footer';
import CursorGlow from '@/components/CursorGlow';
import Button from '@/components/ui/Button';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-charcoal text-white relative overflow-x-hidden">
      <CursorGlow />

      {/* Noise overlay for texture */}
      <div className="noise-overlay" />

      <Header />

      {/* Hero Section - Full viewport height */}
      <HeroNew />

      {/* Stats Section - Animated counters */}
      <StatsSection />

      {/* Trending Rumors - Floating cards with 3D effects */}
      <TrendingRumors />

      {/* Rumor Categories - Asymmetrical grid */}
      <RumorCategories />

      {/* Call to Action for Dashboard */}
      <section className="py-24 px-4 text-center relative z-10">
        <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-400 to-accent animate-gradient">
                Join the Anonymous Conversation
            </h2>
            <p className="text-xl text-white/60">
                Access the full live feed, visualize trust scores, and contribute your voice securely.
            </p>
            <div className="flex justify-center gap-4">
                <Link href="/dashboard">
                    <Button size="lg" className="px-12 py-6 text-lg rounded-full">
                        Launch Dashboard
                    </Button>
                </Link>
            </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
