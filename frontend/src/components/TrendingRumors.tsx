'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useState } from 'react';
import Link from 'next/link';

interface RumorCardProps {
    title: string;
    content: string;
    verified: boolean;
    comments: number;
    color: string;
    index: number;
}

function RumorCard({ title, content, verified, comments, color, index }: RumorCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const rotateX = useSpring(useTransform(y, [-100, 100], [10, -10]), { stiffness: 300, damping: 30 });
    const rotateY = useSpring(useTransform(x, [-100, 100], [-10, 10]), { stiffness: 300, damping: 30 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        x.set(e.clientX - centerX);
        y.set(e.clientY - centerY);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            className="relative"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1000 }}
        >
            <motion.div
                className="relative p-6 rounded-2xl glass-card cursor-pointer overflow-hidden h-full flex flex-col justify-between"
                style={{
                    borderColor: isHovered ? color : 'rgba(255, 255, 255, 0.1)',
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d'
                }}
                whileHover={{ scale: 1.02 }}
            >
                {/* Glow effect on hover */}
                <motion.div
                    className="absolute inset-0 opacity-0 pointer-events-none"
                    style={{
                        background: `radial-gradient(circle at center, ${color}22 0%, transparent 70%)`
                    }}
                    animate={{ opacity: isHovered ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                />

                <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-4">
                        <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${verified ? 'text-emerald border-emerald/30 bg-emerald/10' : 'text-zinc-400 border-zinc-700 bg-zinc-800/30'}`}>
                            {verified ? 'Verified' : 'Unverified'}
                        </div>
                        <div className="text-zinc-500 text-xs font-mono">
                            {comments} replies
                        </div>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-3 leading-snug group-hover:text-cyan transition-colors">
                        {title}
                    </h3>

                    <p className="text-zinc-400 text-sm mb-6 line-clamp-3 leading-relaxed">
                        {content}
                    </p>

                    <div className="pt-4 border-t border-white/5 mt-auto flex items-center justify-between">
                        <div className="text-xs text-zinc-500 font-mono">
                            Trusted by {Math.floor(Math.random() * 500) + 50}
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-cyan/20 transition-colors">
                            <span className="text-lg text-white">→</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

export default function TrendingRumors() {
    const rumors = [
        {
            title: "New Student Center Opening Next Week",
            content: "Heard from multiple sources that the new student center will have a gaming lounge, study pods, and a 24/7 cafe. Can anyone confirm?",
            verified: true,
            comments: 47,
            color: "#00ffa3"
        },
        {
            title: "Professor Martinez Spotted at Local Concert",
            content: "No way! Saw Prof Martinez headbanging at the indie rock show last night. Who knew our calculus prof was so cool?",
            verified: false,
            comments: 23,
            color: "#bc13fe"
        },
        {
            title: "Free Pizza Every Friday at Library",
            content: "Library staff confirmed they're doing free pizza Fridays for students studying late. Starts this week!",
            verified: true,
            comments: 156,
            color: "#00f3ff"
        },
        {
            title: "Campus WiFi Upgrade Coming Soon",
            content: "IT department is supposedly rolling out fiber optic internet across all dorms. Finally, no more buffering!",
            verified: false,
            comments: 89,
            color: "#bc13fe"
        },
        {
            title: "Secret Underground Tunnels Discovered",
            content: "Maintenance crew found old tunnels connecting the science building to the library. Urban exploration anyone?",
            verified: false,
            comments: 234,
            color: "#00ffa3"
        },
        {
            title: "Spring Break Extended by Two Days",
            content: "Dean's office just announced spring break is extended! More time for that road trip!",
            verified: true,
            comments: 512,
            color: "#00f3ff"
        }
    ];

    return (
        <section className="py-24 px-6 relative">
            <div className="max-w-[1600px] mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="flex flex-col md:flex-row items-end justify-between mb-12 gap-6"
                >
                    <div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                            Trending <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan to-violet">Rumors</span>
                        </h2>
                        <p className="text-zinc-400 text-lg">
                            What's buzzing on campus right now
                        </p>
                    </div>
                    <Link href="/dashboard">
                        <Button className="btn-cyber-secondary">
                            View All Signals
                        </Button>
                    </Link>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rumors.map((rumor, index) => (
                        <RumorCard key={index} {...rumor} index={index} />
                    ))}
                </div>
            </div>
        </section>
    );
}

function Button({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <button className={className}>
            {children}
        </button>
    )
}
