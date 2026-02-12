'use client';

import { motion, useInView, useSpring, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

interface CounterProps {
    value: number;
    label: string;
    suffix?: string;
    color: string;
}

function Counter({ value, label, suffix = '', color }: CounterProps) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });
    const spring = useSpring(0, { mass: 0.8, stiffness: 75, damping: 15 });
    const display = useTransform(spring, (current) => Math.round(current).toLocaleString());

    useEffect(() => {
        if (isInView) {
            spring.set(value);
        }
    }, [isInView, value, spring]);

    return (
        <div ref={ref} className="text-center group">
            <motion.div
                className={`text-5xl md:text-6xl font-bold mb-2 font-mono ${color} drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]`}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5 }}
            >
                <motion.span>{display}</motion.span>{suffix}
            </motion.div>
            <motion.div
                className="text-sm uppercase tracking-[0.2em] text-zinc-500 group-hover:text-white transition-colors duration-300"
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : {}}
                transition={{ delay: 0.2, duration: 0.5 }}
            >
                {label}
            </motion.div>
        </div>
    );
}

export default function StatsSection() {
    return (
        <section className="py-24 relative overflow-hidden">
            {/* Background Decorative */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle_at_center,rgba(0,243,255,0.03),transparent_70%)] pointer-events-none" />

            <div className="max-w-[1600px] mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { value: 1247, label: "Active Nodes", suffix: "+", color: "text-cyan" },
                        { value: 89, label: "Trust Score", suffix: "%", color: "text-violet" },
                        { value: 5891, label: "Daily Signals", suffix: "", color: "text-emerald" }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            className="glass-panel p-10 rounded-2xl border border-white/5 hover:border-cyan/30 transition-all duration-500 hover:transform hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(0,243,255,0.1)]"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1, duration: 0.6 }}
                        >
                            <Counter {...stat} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
