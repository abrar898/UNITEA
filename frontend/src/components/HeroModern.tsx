'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function HeroModern() {
    return (
        <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden py-20">

            {/* Background Lighting Effects */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[100vh] bg-[radial-gradient(circle_at_center,rgba(5,5,17,0)_0%,rgba(5,5,17,1)_100%)] z-10" />
                <div className="hidden md:block absolute top-[30%] left-[20%] w-[500px] h-[500px] bg-cyan/10 blur-[100px] rounded-full animate-float-slow" />
                <div className="hidden md:block absolute bottom-[20%] right-[20%] w-[600px] h-[600px] bg-violet/10 blur-[120px] rounded-full animate-float-slower" />
                {/* Mobile Optimised Blobs */}
                <div className="md:hidden absolute top-[10%] left-[10%] w-[200px] h-[200px] bg-cyan/10 blur-[60px] rounded-full" />
                <div className="md:hidden absolute bottom-[10%] right-[10%] w-[200px] h-[200px] bg-violet/10 blur-[60px] rounded-full" />
            </div>

            <div className="relative z-10 w-full max-w-[1600px] mx-auto px-4 flex flex-col items-center text-center">

                {/* Top Badge */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="mb-8"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse"></span>
                        <span className="text-[10px] sm:text-xs font-medium tracking-[0.2em] text-cyan uppercase">
                            The Anonymous Network
                        </span>
                    </div>
                </motion.div>

                {/* Main Title - Massive Composition */}
                <motion.div
                    className="relative mb-6 select-none w-full"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.2 }}
                >
                    <h1 className="text-[18vw] sm:text-[15vw] leading-[0.8] font-black tracking-tighter text-white mix-blend-overlay opacity-20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 blur-sm pointer-events-none">
                        UNITEA
                    </h1>
                    <h1 className="text-[15vw] sm:text-[120px] md:text-[160px] lg:text-[200px] leading-[0.8] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-gray-200 to-gray-500 relative z-10 break-all">
                        UNI<span className="text-transparent bg-clip-text bg-gradient-to-br from-cyan via-blue-500 to-violet">TEA</span>
                    </h1>
                </motion.div>

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-base sm:text-lg md:text-2xl text-slate-400 font-light max-w-2xl mx-auto mb-10 px-4"
                >
                    Your campus, unfiltered. <br className="hidden md:block" />
                    <span className="text-white font-normal">Connect, share, and verify</span> rumors in real-time.
                </motion.p>

                {/* CTAs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="flex flex-col sm:flex-row gap-4 w-full max-w-md mx-auto justify-center px-4"
                >
                    <Link
                        href="/dashboard"
                        className="group relative flex items-center justify-center px-8 py-4 bg-cyan text-midnight font-bold text-lg tracking-wide overflow-hidden rounded-lg transition-transform hover:scale-105 active:scale-95"
                    >
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                        <span className="relative z-10">ENTER FEED</span>
                    </Link>

                    <Link
                        href="/about"
                        className="flex items-center justify-center px-8 py-4 bg-transparent border border-white/20 text-white font-medium text-lg tracking-wide rounded-lg hover:bg-white/5 transition-colors active:scale-95"
                    >
                        LEARN MORE
                    </Link>
                </motion.div>

                {/* Bottom Floating Stats or Indicators */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className="mt-20 grid grid-cols-3 gap-4 sm:gap-8 md:gap-20 border-t border-white/5 pt-8 w-full max-w-3xl px-4"
                >
                    {[
                        { label: 'Users Online', value: '4.2k' },
                        { label: 'Daily Rumors', value: '150+' },
                        { label: 'Campuses', value: '12' },
                    ].map((stat, i) => (
                        <div key={i} className="text-center">
                            <div className="text-xl sm:text-2xl md:text-3xl font-bold text-white font-mono">{stat.value}</div>
                            <div className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-widest mt-1">{stat.label}</div>
                        </div>
                    ))}
                </motion.div>

            </div>
        </section>
    );
}
