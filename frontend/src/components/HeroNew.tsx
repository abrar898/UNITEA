'use client';

import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useMousePosition } from '@/lib/hooks/useMousePosition';

export default function HeroNew() {
    const mouse = useMousePosition();
    const { scrollYProgress } = useScroll();
    const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 12, minutes: 45, seconds: 30 });

    // Parallax effects
    const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9]);

    // Mouse-reactive motion values
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const smoothMouseX = useSpring(mouseX, { damping: 50, stiffness: 200 });
    const smoothMouseY = useSpring(mouseY, { damping: 50, stiffness: 200 });

    useEffect(() => {
        mouseX.set((mouse.normalizedX - 0.5) * 50);
        mouseY.set((mouse.normalizedY - 0.5) * 50);
    }, [mouse.normalizedX, mouse.normalizedY, mouseX, mouseY]);

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                let { days, hours, minutes, seconds } = prev;

                if (seconds > 0) {
                    seconds--;
                } else if (minutes > 0) {
                    minutes--;
                    seconds = 59;
                } else if (hours > 0) {
                    hours--;
                    minutes = 59;
                    seconds = 59;
                } else if (days > 0) {
                    days--;
                    hours = 23;
                    minutes = 59;
                    seconds = 59;
                }

                return { days, hours, minutes, seconds };
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Letter-by-letter animation variants
    const letterVariants = {
        hidden: {
            opacity: 0,
            y: 50,
            rotateX: 90,
            filter: 'blur(10px)'
        },
        visible: (i: number) => ({
            opacity: 1,
            y: 0,
            rotateX: 0,
            filter: 'blur(0px)',
            transition: {
                delay: i * 0.05,
                duration: 0.5,
                ease: [0.6, 0.01, 0.05, 0.95]
            }
        })
    };

    const glitchVariants = {
        initial: { opacity: 1 },
        glitch: {
            opacity: [1, 0.8, 1, 0.9, 1],
            x: [-2, 2, -2, 2, 0],
            transition: {
                duration: 0.3,
                repeat: Infinity,
                repeatDelay: 3
            }
        }
    };

    return (
        <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
            {/* Dynamic gradient background with cursor tracking */}
            <motion.div
                className="absolute inset-0 transition-all duration-700 ease-out"
                style={{
                    background: `
            radial-gradient(
              ellipse 1000px 800px at ${mouse.normalizedX * 100}% ${mouse.normalizedY * 100}%, 
              rgba(155, 89, 182, 0.2) 0%, 
              rgba(255, 103, 0, 0.15) 30%,
              rgba(230, 57, 70, 0.1) 60%,
              transparent 80%
            )
          `,
                    opacity
                }}
            />

            {/* Floating particle network */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 rounded-full"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            background: i % 4 === 0 ? '#9B59B6' : i % 4 === 1 ? '#FF6700' : i % 4 === 2 ? '#E63946' : '#FFDD00',
                            opacity: 0.4
                        }}
                        animate={{
                            y: [0, -30, 0],
                            x: [0, Math.random() * 20 - 10, 0],
                            scale: [1, 1.5, 1],
                            opacity: [0.2, 0.6, 0.2]
                        }}
                        transition={{
                            duration: 3 + Math.random() * 2,
                            repeat: Infinity,
                            delay: Math.random() * 2,
                            ease: 'easeInOut'
                        }}
                    />
                ))}
            </div>

            {/* Network lines connecting particles */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#9B59B6" />
                        <stop offset="50%" stopColor="#FF6700" />
                        <stop offset="100%" stopColor="#E63946" />
                    </linearGradient>
                </defs>
                {[...Array(10)].map((_, i) => (
                    <motion.line
                        key={i}
                        x1={`${Math.random() * 100}%`}
                        y1={`${Math.random() * 100}%`}
                        x2={`${Math.random() * 100}%`}
                        y2={`${Math.random() * 100}%`}
                        stroke="url(#lineGradient)"
                        strokeWidth="1"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                            pathLength: [0, 1, 0],
                            opacity: [0, 0.3, 0]
                        }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            delay: i * 0.5,
                            ease: 'easeInOut'
                        }}
                    />
                ))}
            </svg>

            {/* Main content */}
            <motion.div
                style={{ scale, opacity }}
                className="relative z-10 px-4 sm:px-6 max-w-7xl mx-auto text-center"
            >
                {/* Main headline - UNITEA with letter-by-letter animation */}
                <motion.h1
                    className="text-7xl sm:text-8xl md:text-9xl lg:text-[12rem] font-black mb-6 relative"
                    initial="initial"
                    animate="glitch"
                    variants={glitchVariants}
                >
                    <div className="flex justify-center items-center gap-2 sm:gap-4">
                        {['U', 'N', 'I', 'T', 'E', 'A'].map((letter, i) => (
                            <motion.span
                                key={i}
                                custom={i}
                                initial="hidden"
                                animate="visible"
                                variants={letterVariants}
                                className="inline-block relative"
                                style={{
                                    color: '#FFFFFF',
                                    textShadow: '0 0 20px rgba(255, 103, 0, 0.5), 0 0 40px rgba(155, 89, 182, 0.3)'
                                }}
                                whileHover={{
                                    scale: 1.1,
                                    color: '#FF6700',
                                    textShadow: '0 0 30px rgba(255, 103, 0, 0.8), 0 0 60px rgba(255, 103, 0, 0.5)',
                                    transition: { duration: 0.2 }
                                }}
                            >
                                {letter}
                            </motion.span>
                        ))}
                    </div>
                </motion.h1>

                {/* Tagline with scroll-reveal and color highlights */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 1 }}
                    className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-light mb-12 leading-relaxed"
                >
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.2 }}
                        className="text-white"
                    >
                        Your{' '}
                    </motion.span>
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.4 }}
                        className="text-[#E63946] font-semibold relative inline-block"
                    >
                        Campus
                        <motion.span
                            className="absolute bottom-0 left-0 w-full h-1 bg-[#E63946]"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 1.6, duration: 0.6 }}
                        />
                    </motion.span>
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.8 }}
                        className="text-white"
                    >
                        . Your{' '}
                    </motion.span>
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2.0 }}
                        className="text-[#FFDD00] font-semibold relative inline-block"
                    >
                        Voice
                        <motion.span
                            className="absolute bottom-0 left-0 w-full h-1 bg-[#FFDD00]"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 2.2, duration: 0.6 }}
                        />
                    </motion.span>
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2.4 }}
                        className="text-white"
                    >
                        . Your{' '}
                    </motion.span>
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2.6 }}
                        className="text-[#9B59B6] font-semibold relative inline-block"
                    >
                        Story
                        <motion.span
                            className="absolute bottom-0 left-0 w-full h-1 bg-[#9B59B6]"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 2.8, duration: 0.6 }}
                        />
                    </motion.span>
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 3.0 }}
                        className="text-white"
                    >
                        .
                    </motion.span>
                </motion.div>

                {/* Next Rumor Timer - Circular animated countdown */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 3.2, duration: 0.8 }}
                    className="mb-16 relative"
                >
                    <div className="text-white/60 text-sm font-mono tracking-widest uppercase mb-6">
                        Most Discussed Rumor Resets In
                    </div>

                    <div className="flex justify-center items-center gap-4 sm:gap-8">
                        {/* Days */}
                        <motion.div
                            className="relative"
                            style={{ x: smoothMouseX, y: smoothMouseY }}
                            whileHover={{ scale: 1.1 }}
                        >
                            <motion.div
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#E63946] flex flex-col items-center justify-center relative"
                                animate={{
                                    boxShadow: [
                                        '0 0 20px rgba(230, 57, 70, 0.4)',
                                        '0 0 40px rgba(230, 57, 70, 0.8)',
                                        '0 0 20px rgba(230, 57, 70, 0.4)'
                                    ]
                                }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                <span className="text-2xl sm:text-3xl font-bold text-[#E63946]">{timeLeft.days}</span>
                                <span className="text-xs text-white/60 uppercase">Days</span>
                            </motion.div>
                        </motion.div>

                        {/* Hours */}
                        <motion.div
                            className="relative"
                            style={{ x: smoothMouseX, y: smoothMouseY }}
                            whileHover={{ scale: 1.1 }}
                        >
                            <motion.div
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#FFDD00] flex flex-col items-center justify-center"
                                animate={{
                                    boxShadow: [
                                        '0 0 20px rgba(255, 221, 0, 0.4)',
                                        '0 0 40px rgba(255, 221, 0, 0.8)',
                                        '0 0 20px rgba(255, 221, 0, 0.4)'
                                    ]
                                }}
                                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                            >
                                <span className="text-2xl sm:text-3xl font-bold text-[#FFDD00]">{timeLeft.hours}</span>
                                <span className="text-xs text-white/60 uppercase">Hours</span>
                            </motion.div>
                        </motion.div>

                        {/* Minutes */}
                        <motion.div
                            className="relative"
                            style={{ x: smoothMouseX, y: smoothMouseY }}
                            whileHover={{ scale: 1.1 }}
                        >
                            <motion.div
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#9B59B6] flex flex-col items-center justify-center"
                                animate={{
                                    boxShadow: [
                                        '0 0 20px rgba(155, 89, 182, 0.4)',
                                        '0 0 40px rgba(155, 89, 182, 0.8)',
                                        '0 0 20px rgba(155, 89, 182, 0.4)'
                                    ]
                                }}
                                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                            >
                                <span className="text-2xl sm:text-3xl font-bold text-[#9B59B6]">{timeLeft.minutes}</span>
                                <span className="text-xs text-white/60 uppercase">Mins</span>
                            </motion.div>
                        </motion.div>

                        {/* Seconds */}
                        <motion.div
                            className="relative"
                            style={{ x: smoothMouseX, y: smoothMouseY }}
                            whileHover={{ scale: 1.1 }}
                        >
                            <motion.div
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#FF6700] flex flex-col items-center justify-center"
                                animate={{
                                    boxShadow: [
                                        '0 0 20px rgba(255, 103, 0, 0.4)',
                                        '0 0 40px rgba(255, 103, 0, 0.8)',
                                        '0 0 20px rgba(255, 103, 0, 0.4)'
                                    ]
                                }}
                                transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
                            >
                                <span className="text-2xl sm:text-3xl font-bold text-[#FF6700]">{timeLeft.seconds}</span>
                                <span className="text-xs text-white/60 uppercase">Secs</span>
                            </motion.div>
                        </motion.div>
                    </div>
                </motion.div>

                {/* CTA Button - Magnetic hover with pulse */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 3.6, duration: 0.8 }}
                    className="relative inline-block"
                >
                    <motion.button
                        onClick={() => {
                            const feedSection = document.getElementById('rumor-feed');
                            feedSection?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group relative px-12 py-5 bg-[#E63946] text-white font-bold text-lg rounded-full overflow-hidden cursor-pointer"
                        whileHover={{
                            scale: 1.05,
                            boxShadow: '0 0 40px rgba(255, 103, 0, 0.8), 0 0 80px rgba(255, 103, 0, 0.4)'
                        }}
                        whileTap={{ scale: 0.95 }}
                        animate={{
                            boxShadow: [
                                '0 0 20px rgba(230, 57, 70, 0.4)',
                                '0 0 30px rgba(230, 57, 70, 0.6)',
                                '0 0 20px rgba(230, 57, 70, 0.4)'
                            ]
                        }}
                        transition={{
                            boxShadow: {
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeInOut'
                            }
                        }}
                    >
                        <motion.span
                            className="relative z-10 flex items-center gap-3"
                            animate={{
                                x: [0, 3, 0]
                            }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                ease: 'easeInOut'
                            }}
                        >
                            Post a Rumor
                            <motion.span
                                animate={{ rotate: [0, 10, 0, -10, 0] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                →
                            </motion.span>
                        </motion.span>

                        {/* Hover glow overlay */}
                        <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-[#FF6700] to-[#E63946]"
                            initial={{ opacity: 0 }}
                            whileHover={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                        />
                    </motion.button>
                </motion.div>
            </motion.div>

            {/* Floating rumor cards in background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[
                    { text: "New cafe opening?", color: "#E63946", x: "10%", y: "20%" },
                    { text: "Exam postponed!", color: "#FFDD00", x: "80%", y: "30%" },
                    { text: "Free pizza at library", color: "#9B59B6", x: "15%", y: "70%" },
                    { text: "Prof spotted at mall", color: "#FF6700", x: "85%", y: "65%" }
                ].map((rumor, i) => (
                    <motion.div
                        key={i}
                        className="absolute px-6 py-3 rounded-lg border-2 backdrop-blur-sm bg-black/20 text-sm font-medium"
                        style={{
                            left: rumor.x,
                            top: rumor.y,
                            borderColor: rumor.color,
                            color: rumor.color
                        }}
                        initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                        animate={{
                            opacity: [0.3, 0.6, 0.3],
                            scale: [0.9, 1, 0.9],
                            rotate: [-5, 5, -5],
                            y: [0, -20, 0]
                        }}
                        transition={{
                            duration: 4 + i,
                            repeat: Infinity,
                            delay: i * 0.5,
                            ease: 'easeInOut'
                        }}
                        whileHover={{
                            scale: 1.1,
                            opacity: 1,
                            transition: { duration: 0.2 }
                        }}
                    >
                        {rumor.text}
                    </motion.div>
                ))}
            </div>

            {/* Scroll indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 4, duration: 1 }}
                className="absolute bottom-12 flex flex-col items-center text-white/40 z-10"
            >
                <motion.span
                    className="text-xs font-mono tracking-widest uppercase mb-4"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                >
                    Scroll to Explore
                </motion.span>
                <motion.div
                    animate={{ y: [0, 12, 0] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                    className="w-px h-16 bg-gradient-to-b from-[#9B59B6] via-[#FF6700] to-transparent"
                />
            </motion.div>
        </section>
    );
}
