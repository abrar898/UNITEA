'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

interface AnimatedCounterProps {
    end: number;
    duration?: number;
    label: string;
    color: string;
}

function AnimatedCounter({ end, duration = 2, label, color }: AnimatedCounterProps) {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });

    useEffect(() => {
        if (!isInView) return;

        let startTime: number | null = null;
        const animate = (currentTime: number) => {
            if (startTime === null) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);

            setCount(Math.floor(progress * end));

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [isInView, end, duration]);

    return (
        <motion.div
            ref={ref}
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
        >
            <motion.div
                className="text-5xl sm:text-6xl md:text-7xl font-black mb-2"
                style={{ color }}
                animate={{
                    textShadow: [
                        `0 0 20px ${color}40`,
                        `0 0 40px ${color}80`,
                        `0 0 20px ${color}40`
                    ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
            >
                {count.toLocaleString()}+
            </motion.div>
            <div className="text-white/60 text-sm sm:text-base font-medium uppercase tracking-wider">
                {label}
            </div>
        </motion.div>
    );
}

export default function StatsSection() {
    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#9B59B6]/5 to-transparent" />

            <div className="max-w-7xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
                        The Numbers Speak
                    </h2>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto">
                        Real-time engagement from students across campus
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
                    <AnimatedCounter end={1247} label="Active Rumors" color="#E63946" />
                    <AnimatedCounter end={342} label="Verified Events" color="#FFDD00" />
                    <AnimatedCounter end={5891} label="Users Online" color="#9B59B6" />
                </div>
            </div>
        </section>
    );
}
