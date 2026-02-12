'use client';

import Header from '@/components/Header';
import HeroModern from '@/components/HeroModern';
import StatsSection from '@/components/StatsSection';
import TrendingRumors from '@/components/TrendingRumors';
import RumorCategories from '@/components/RumorCategories';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="min-h-screen bg-midnight text-white relative overflow-x-hidden selection:bg-cyan selection:text-black">

      {/* Background Grid - Global Effect */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(188,19,254,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"></div>
      </div>

      <div className="relative z-10">
        <Header />

        {/* Hero Section */}
        <HeroModern />

        {/* Stats Section */}
        <section className="relative z-20">
          <StatsSection />
        </section>

        {/* Trending Rumors */}
        <section className="relative z-20 py-10">
          <TrendingRumors />
        </section>

        {/* Rumor Categories */}
        <section className="relative z-20 py-10">
          <RumorCategories />
        </section>

        {/* Call to Action for Dashboard */}
        <section className="py-32 px-4 text-center relative z-20">
          <div className="max-w-4xl mx-auto space-y-8 glass-panel rounded-2xl px-8 py-16 border border-white/10 shadow-[0_0_50px_rgba(0,243,255,0.1)]">
            <motion.h2
              className="text-5xl md:text-6xl font-bold text-white tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7 }}
            >
              Join the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan to-violet glow-text-cyan">Anonymous</span> Conversation
            </motion.h2>

            <motion.p
              className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              Access the live feed, visualize trust scores in real-time, and contribute your voice securely through our encrypted network.
            </motion.p>

            <motion.div
              className="flex justify-center gap-6 pt-6"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <Link href="/dashboard" className="px-8 py-4 bg-cyan text-black font-bold text-lg rounded hover:shadow-[0_0_30px_rgba(0,243,255,0.6)] hover:-translate-y-1 transition-all duration-300 clip-path-polygon">
                LAUNCH DASHBOARD
              </Link>
            </motion.div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
