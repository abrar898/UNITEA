'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface CategoryProps {
    name: string;
    icon: string;
    count: number;
    color: string;
    size: 'small' | 'medium' | 'large';
    index: number;
}

function CategoryCard({ name, icon, count, color, size, index }: CategoryProps) {
    const [isHovered, setIsHovered] = useState(false);

    const sizeClasses = {
        small: 'col-span-1 row-span-1 h-40',
        medium: 'col-span-1 md:col-span-2 row-span-1 h-40',
        large: 'col-span-1 md:col-span-2 row-span-2 h-96'
    };

    return (
        <motion.div
            className={`relative ${sizeClasses[size]} rounded-2xl overflow-hidden cursor-pointer`}
            initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: index * 0.1, duration: 0.6, type: 'spring' }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <motion.div
                className="absolute inset-0 border-2 backdrop-blur-md bg-black/30 rounded-2xl p-6 flex flex-col justify-between"
                style={{ borderColor: color }}
                whileHover={{
                    scale: 1.05,
                    rotate: isHovered ? 2 : 0,
                    boxShadow: `0 0 40px ${color}60, 0 0 80px ${color}30`
                }}
                animate={{
                    boxShadow: [
                        `0 0 20px ${color}20`,
                        `0 0 30px ${color}40`,
                        `0 0 20px ${color}20`
                    ]
                }}
                transition={{
                    boxShadow: {
                        duration: 3,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }
                }}
            >
                {/* Background glow */}
                <motion.div
                    className="absolute inset-0 opacity-0"
                    style={{
                        background: `radial-gradient(circle at center, ${color}30 0%, transparent 70%)`
                    }}
                    animate={{
                        opacity: isHovered ? 0.6 : 0
                    }}
                    transition={{ duration: 0.3 }}
                />

                {/* Content */}
                <div className="relative z-10">
                    <motion.div
                        className="text-6xl mb-4"
                        animate={{
                            scale: isHovered ? 1.2 : 1,
                            rotate: isHovered ? 10 : 0
                        }}
                        transition={{ duration: 0.3 }}
                    >
                        {icon}
                    </motion.div>

                    <h3 className="text-2xl font-bold text-white mb-2">
                        {name}
                    </h3>

                    <motion.div
                        className="text-sm font-semibold"
                        style={{ color }}
                        animate={{
                            textShadow: isHovered
                                ? `0 0 20px ${color}80`
                                : `0 0 10px ${color}40`
                        }}
                    >
                        {count.toLocaleString()} rumors
                    </motion.div>
                </div>

                {/* Hover arrow */}
                <motion.div
                    className="relative z-10 flex items-center gap-2 text-white font-semibold"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{
                        opacity: isHovered ? 1 : 0,
                        x: isHovered ? 0 : -10
                    }}
                    transition={{ duration: 0.3 }}
                >
                    Explore
                    <motion.span
                        animate={{
                            x: isHovered ? [0, 5, 0] : 0
                        }}
                        transition={{
                            duration: 1,
                            repeat: isHovered ? Infinity : 0
                        }}
                    >
                        →
                    </motion.span>
                </motion.div>

                {/* Animated border glow */}
                <motion.div
                    className="absolute inset-0 rounded-2xl"
                    style={{
                        background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
                        backgroundSize: '200% 100%'
                    }}
                    animate={{
                        backgroundPosition: isHovered ? ['0% 0%', '200% 0%'] : '0% 0%'
                    }}
                    transition={{
                        duration: 2,
                        repeat: isHovered ? Infinity : 0,
                        ease: 'linear'
                    }}
                />
            </motion.div>
        </motion.div>
    );
}

export default function RumorCategories() {
    const categories = [
        { name: 'Events', icon: '🎉', count: 234, color: '#E63946', size: 'large' as const },
        { name: 'Academic', icon: '📚', count: 456, color: '#FFDD00', size: 'small' as const },
        { name: 'Social', icon: '💬', count: 789, color: '#9B59B6', size: 'small' as const },
        { name: 'Campus Life', icon: '🏫', count: 567, color: '#FF6700', size: 'medium' as const },
        { name: 'Food & Dining', icon: '🍕', count: 345, color: '#E63946', size: 'small' as const },
        { name: 'Sports', icon: '⚽', count: 123, color: '#FFDD00', size: 'small' as const },
        { name: 'Housing', icon: '🏠', count: 234, color: '#9B59B6', size: 'medium' as const },
    ];

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `
            linear-gradient(rgba(155, 89, 182, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(155, 89, 182, 0.1) 1px, transparent 1px)
          `,
                    backgroundSize: '50px 50px'
                }} />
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
                            backgroundImage: [
                                'linear-gradient(90deg, #E63946 0%, #FFDD00 50%, #9B59B6 100%)',
                                'linear-gradient(90deg, #9B59B6 0%, #E63946 50%, #FFDD00 100%)',
                                'linear-gradient(90deg, #FFDD00 0%, #9B59B6 50%, #E63946 100%)',
                                'linear-gradient(90deg, #E63946 0%, #FFDD00 50%, #9B59B6 100%)',
                            ],
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    >
                        Explore by Category
                    </motion.h2>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto">
                        Dive into the topics that matter to you
                    </p>
                </motion.div>

                {/* Asymmetrical grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 auto-rows-auto">
                    {categories.map((category, index) => (
                        <CategoryCard key={index} {...category} index={index} />
                    ))}
                </div>
            </div>

            {/* Floating decorative elements */}
            {[...Array(5)].map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full"
                    style={{
                        left: `${10 + i * 20}%`,
                        top: `${20 + i * 15}%`,
                        background: i % 2 === 0 ? '#9B59B6' : '#FF6700',
                        opacity: 0.3
                    }}
                    animate={{
                        y: [0, -30, 0],
                        scale: [1, 1.5, 1],
                        opacity: [0.2, 0.5, 0.2]
                    }}
                    transition={{
                        duration: 4 + i,
                        repeat: Infinity,
                        delay: i * 0.5,
                        ease: 'easeInOut'
                    }}
                />
            ))}
        </section>
    );
}
