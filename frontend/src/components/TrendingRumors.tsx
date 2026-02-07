'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useState } from 'react';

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
            initial={{ opacity: 0, y: 50, rotate: -5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={handleMouseLeave}
            style={{
                perspective: 1000
            }}
        >
            <motion.div
                className="relative p-6 rounded-2xl border-2 backdrop-blur-md bg-black/40 cursor-pointer overflow-hidden"
                style={{
                    borderColor: color,
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d'
                }}
                whileHover={{
                    scale: 1.05,
                    boxShadow: `0 0 40px ${color}60, 0 0 80px ${color}30`
                }}
                animate={{
                    y: [0, -10, 0],
                }}
                transition={{
                    y: {
                        duration: 3 + index * 0.5,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }
                }}
            >
                {/* Glow effect on hover */}
                <motion.div
                    className="absolute inset-0 opacity-0"
                    style={{
                        background: `radial-gradient(circle at center, ${color}20 0%, transparent 70%)`
                    }}
                    animate={{
                        opacity: isHovered ? 0.5 : 0
                    }}
                    transition={{ duration: 0.3 }}
                />

                {/* Content */}
                <div className="relative z-10">
                    <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold text-white flex-1 pr-4">
                            {title}
                        </h3>
                        {verified && (
                            <motion.div
                                className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold"
                                style={{
                                    backgroundColor: `${color}30`,
                                    color: color,
                                    border: `1px solid ${color}`
                                }}
                                animate={{
                                    boxShadow: [
                                        `0 0 10px ${color}40`,
                                        `0 0 20px ${color}80`,
                                        `0 0 10px ${color}40`
                                    ]
                                }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                ✓ Verified
                            </motion.div>
                        )}
                    </div>

                    <p className="text-white/70 text-sm mb-4 line-clamp-2">
                        {content}
                    </p>

                    {/* Hover reveal - quick summary */}
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{
                            opacity: isHovered ? 1 : 0,
                            height: isHovered ? 'auto' : 0
                        }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="pt-4 border-t border-white/10 flex items-center gap-4 text-sm">
                            <span className="text-white/60">
                                💬 {comments} comments
                            </span>
                            <motion.button
                                className="ml-auto px-4 py-2 rounded-lg font-semibold text-sm"
                                style={{
                                    backgroundColor: color,
                                    color: '#0A0A0A'
                                }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                View Details
                            </motion.button>
                        </div>
                    </motion.div>
                </div>

                {/* Shimmer effect */}
                <motion.div
                    className="absolute inset-0 opacity-0"
                    style={{
                        background: `linear-gradient(90deg, transparent, ${color}20, transparent)`,
                        backgroundSize: '200% 100%'
                    }}
                    animate={{
                        backgroundPosition: isHovered ? ['0% 0%', '200% 0%'] : '0% 0%',
                        opacity: isHovered ? [0, 0.5, 0] : 0
                    }}
                    transition={{
                        backgroundPosition: {
                            duration: 1.5,
                            repeat: isHovered ? Infinity : 0,
                            ease: 'linear'
                        }
                    }}
                />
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
            color: "#E63946"
        },
        {
            title: "Professor Martinez Spotted at Local Concert",
            content: "No way! Saw Prof Martinez headbanging at the indie rock show last night. Who knew our calculus prof was so cool?",
            verified: false,
            comments: 23,
            color: "#FFDD00"
        },
        {
            title: "Free Pizza Every Friday at Library",
            content: "Library staff confirmed they're doing free pizza Fridays for students studying late. Starts this week!",
            verified: true,
            comments: 156,
            color: "#9B59B6"
        },
        {
            title: "Campus WiFi Upgrade Coming Soon",
            content: "IT department is supposedly rolling out fiber optic internet across all dorms. Finally, no more buffering!",
            verified: false,
            comments: 89,
            color: "#FF6700"
        },
        {
            title: "Secret Underground Tunnels Discovered",
            content: "Maintenance crew found old tunnels connecting the science building to the library. Urban exploration anyone?",
            verified: false,
            comments: 234,
            color: "#E63946"
        },
        {
            title: "Spring Break Extended by Two Days",
            content: "Dean's office just announced spring break is extended! More time for that road trip!",
            verified: true,
            comments: 512,
            color: "#FFDD00"
        }
    ];

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute inset-0">
                <motion.div
                    className="absolute top-20 left-10 w-64 h-64 rounded-full blur-3xl opacity-20"
                    style={{ background: '#9B59B6' }}
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.1, 0.2, 0.1]
                    }}
                    transition={{ duration: 8, repeat: Infinity }}
                />
                <motion.div
                    className="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl opacity-20"
                    style={{ background: '#FF6700' }}
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.1, 0.2, 0.1]
                    }}
                    transition={{ duration: 10, repeat: Infinity, delay: 2 }}
                />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <motion.h2
                        className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4"
                        animate={{
                            textShadow: [
                                '0 0 20px rgba(230, 57, 70, 0.3)',
                                '0 0 40px rgba(230, 57, 70, 0.5)',
                                '0 0 20px rgba(230, 57, 70, 0.3)'
                            ]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        Trending Rumors
                    </motion.h2>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto">
                        What's buzzing on campus right now
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {rumors.map((rumor, index) => (
                        <RumorCard key={index} {...rumor} index={index} />
                    ))}
                </div>

                {/* View All Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="text-center mt-16"
                >
                    <motion.button
                        className="px-10 py-4 rounded-full font-bold text-lg border-2 border-[#9B59B6] text-[#9B59B6] hover:bg-[#9B59B6] hover:text-white transition-colors"
                        whileHover={{
                            scale: 1.05,
                            boxShadow: '0 0 40px rgba(155, 89, 182, 0.6)'
                        }}
                        whileTap={{ scale: 0.95 }}
                    >
                        Explore All Rumors →
                    </motion.button>
                </motion.div>
            </div>
        </section>
    );
}
