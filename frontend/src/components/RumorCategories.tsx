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
        small: 'col-span-1 row-span-1 h-48',
        medium: 'col-span-1 md:col-span-2 row-span-1 h-48',
        large: 'col-span-1 md:col-span-2 row-span-2 h-96'
    };

    return (
        <motion.div
            className={`relative ${sizeClasses[size]} group`}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: index * 0.05, duration: 0.5 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div
                className={`absolute inset-0 rounded-3xl p-6 flex flex-col justify-between transition-all duration-500 overflow-hidden border border-white/5 bg-white/5 backdrop-blur-md ${isHovered ? 'shadow-[0_0_30px_rgba(0,0,0,0.3)] border-white/20' : ''}`}
            >
                {/* Background Gradient Hover */}
                <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `linear-gradient(135deg, ${color}15 0%, transparent 100%)` }}
                />

                {/* Content */}
                <div className="relative z-10 flex flex-col h-full justify-between">
                    <div className="flex justify-between items-start">
                        <div className={`p-3 rounded-2xl bg-black/20 text-4xl group-hover:scale-110 transition-transform duration-300`}>
                            {icon}
                        </div>
                        <div className="px-3 py-1 rounded-full bg-black/20 border border-white/5 text-xs text-zinc-400 font-mono">
                            {count}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-white mb-1 group-hover:translate-x-1 transition-transform duration-300">
                            {name}
                        </h3>
                        <div className="h-1 w-12 rounded-full opacity-50 group-hover:w-full transition-all duration-500" style={{ backgroundColor: color }} />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default function RumorCategories() {
    const categories: { name: string; icon: string; count: number; color: string; size: 'small' | 'medium' | 'large' }[] = [
        { name: 'Events', icon: '🎉', count: 234, color: '#00f3ff', size: 'large' },
        { name: 'Academic', icon: '📚', count: 456, color: '#bc13fe', size: 'small' },
        { name: 'Social', icon: '💬', count: 789, color: '#00ffa3', size: 'small' },
        { name: 'Campus Life', icon: '🏫', count: 567, color: '#ff0055', size: 'medium' },
        { name: 'Food & Dining', icon: '🍕', count: 345, color: '#00f3ff', size: 'small' },
        { name: 'Sports', icon: '⚽', count: 123, color: '#bc13fe', size: 'small' },
        { name: 'Housing', icon: '🏠', count: 234, color: '#00ffa3', size: 'medium' },
    ];

    return (
        <section className="py-24 relative overflow-hidden">
            <div className="max-w-[1600px] mx-auto px-6 relative z-10">
                <div className="mb-16">
                    <motion.h2
                        className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tighter"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        Explore <span className="text-zinc-500">by Category</span>
                    </motion.h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-auto">
                    {categories.map((category, index) => (
                        <CategoryCard key={index} {...category} index={index} />
                    ))}
                </div>
            </div>
        </section>
    );
}
