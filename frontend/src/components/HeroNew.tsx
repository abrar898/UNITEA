'use client';

import { motion } from 'framer-motion';
import Button from '@/components/ui/Button';
import Link from 'next/link';

export default function HeroNew() {
  return (
    <section className="relative overflow-hidden min-h-screen flex items-center pt-20">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-cyan/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-violet/10 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-16 items-center">

          {/* Text Content */}
          <div className="space-y-8">
            <motion.div
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-cyan/30 bg-cyan/5 backdrop-blur-sm shadow-[0_0_20px_rgba(0,243,255,0.2)]"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan"></span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan">Live Campus Signal</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-6xl sm:text-7xl lg:text-8xl font-bold leading-[0.9] tracking-tighter text-white">
                UNI<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan to-violet animate-gradient-flow">TEA</span>
              </h1>
              <p className="mt-6 text-xl sm:text-2xl text-zinc-400 font-light max-w-xl border-l-2 border-cyan/50 pl-6">
                Rumor intelligence, <span className="text-white font-medium">distilled</span>.
              </p>
            </motion.div>

            <motion.p
              className="text-lg text-zinc-500 max-w-lg leading-relaxed"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              A decentralized network for anonymous campus reports. Verified by the crowd, scored by trust, secured by cryptography.
            </motion.p>

            <motion.div
              className="flex flex-wrap items-center gap-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
            >
              <Link href="/dashboard" className="btn-cyber-primary">
                Enter the Feed
              </Link>
              <button className="btn-cyber-secondary">
                How it Works
              </button>
            </motion.div>

            {/* Mini Stats Grid */}
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-8 border-t border-white/5"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.4 }}
            >
              {[
                { label: 'Active Nodes', value: '1.2k', color: 'text-cyan' },
                { label: 'Verified Reports', value: '38k', color: 'text-violet' },
                { label: 'Trust Index', value: '4.6', color: 'text-emerald' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white/5 rounded-lg p-4 border border-white/5 hover:border-white/10 transition-colors">
                  <div className={`text-3xl font-bold ${stat.color} font-mono`}>{stat.value}</div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500 mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Visual/Dashboard Preview */}
          <motion.div
            className="relative perspective-[1000px]"
            initial={{ opacity: 0, rotateX: 10, scale: 0.9 }}
            whileInView={{ opacity: 1, rotateX: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            {/* Main Holographic Panel */}
            <div className="glass-panel rounded-2xl p-1 border border-cyan/20 shadow-[0_0_50px_rgba(0,243,255,0.15)] relative z-20 transform-gpu rotate-y-[-5deg] rotate-x-[5deg]">
              <div className="bg-obsidian/80 rounded-xl overflow-hidden relative min-h-[500px] flex flex-col">

                {/* Panel Header */}
                <div className="h-10 border-b border-white/10 flex items-center justify-between px-4 bg-white/5">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                    <div className="w-3 h-3 rounded-full bg-green-500/50" />
                  </div>
                  <div className="text-[10px] font-mono text-cyan/70 uppercase">Live Feed // Secure</div>
                </div>

                {/* Panel Body */}
                <div className="p-6 space-y-4 flex-1 overflow-hidden relative">

                  {/* Fake Code / Data Stream Background */}
                  <div className="absolute inset-0 opacity-10 pointer-events-none p-4 font-mono text-[10px] text-cyan overflow-hidden leading-tight">
                    {Array.from({ length: 20 }).map((_, i) => (
                      <div key={i}>{`> verifying_hash: ${Math.random().toString(16).slice(2)}... [OK]`}</div>
                    ))}
                  </div>

                  {/* List Items */}
                  {[
                    { title: 'Library extended hours confirmed', status: 'VERIFIED', color: 'bg-emerald/20 text-emerald border-emerald/50' },
                    { title: 'New construction on North Quad', status: 'TRACKING', color: 'bg-cyan/20 text-cyan border-cyan/50' },
                    { title: 'Suspected WiFi outage in Dorm A', status: 'UNVERIFIED', color: 'bg-laser/10 text-laser border-laser/50' },
                  ].map((item, i) => (
                    <motion.div
                      key={i}
                      className="relative bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors backdrop-blur-md"
                      initial={{ x: 50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.5 + (i * 0.1) }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${item.color}`}>
                          {item.status}
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono">T-{i * 12}m</div>
                      </div>
                      <h3 className="text-sm font-medium text-white">{item.title}</h3>
                    </motion.div>
                  ))}

                  {/* Trust Graph Representation */}
                  <div className="mt-8 bg-black/40 rounded-lg p-4 border border-white/5">
                    <div className="flex justify-between text-[10px] text-zinc-500 uppercase mb-2">
                      <span>Trust Velocity</span>
                      <span>Real-time</span>
                    </div>
                    <div className="flex gap-1 h-20 items-end">
                      {[40, 60, 45, 70, 85, 60, 75, 50, 65, 90, 80, 95].map((h, i) => (
                        <motion.div
                          key={i}
                          className="flex-1 bg-cyan/50 hover:bg-cyan transition-colors rounded-sm"
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ delay: 0.8 + (i * 0.05), duration: 0.5 }}
                        />
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Decorative Behind Elements */}
            <div className="absolute -top-10 -right-10 w-full h-full border border-violet/30 rounded-2xl z-0 transform translate-x-4 translate-y-4" />
            <div className="absolute -bottom-10 -left-10 w-full h-full border border-cyan/30 rounded-2xl z-0 transform -translate-x-4 -translate-y-4" />

          </motion.div>

        </div>
      </div>
    </section>
  );
}
