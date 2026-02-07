'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useScrollProgress } from '@/lib/hooks/useScrollProgress';
import { useMousePosition } from '@/lib/hooks/useMousePosition';
import LetterReveal from './LetterReveal';
import MagneticButton from './MagneticButton';
import LivePulse from './LivePulse';
import ParticleBackground from './ParticleBackground';

export default function Hero() {
  const scrollProgress = useScrollProgress();
  const mouse = useMousePosition();
  const { scrollYProgress } = useScroll();

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  const parallaxX = useTransform(
    scrollYProgress,
    [0, 1],
    [(mouse.normalizedX - 0.5) * 30, (mouse.normalizedX - 0.5) * 10]
  );
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    [(mouse.normalizedY - 0.5) * 20, (mouse.normalizedY - 0.5) * 5]
  );

  const headline = 'The whispers are real.';
  const subheadline = 'Truth emerges from the shadows of campus.';

  return (
    <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden z-0">
      <ParticleBackground />
      
      {/* Animated gradient background responding to cursor */}
      <motion.div
        className="absolute inset-0 transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(ellipse 800px 600px at ${mouse.normalizedX * 100}% ${mouse.normalizedY * 100}%, rgba(107, 76, 190, 0.15) 0%, rgba(243, 162, 97, 0.08) 40%, transparent 70%)`,
          opacity,
        }}
      />

      {/* Scanline effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"
          style={{
            top: useTransform(scrollYProgress, [0, 1], ['0%', '100%']),
            animation: 'scanline 8s linear infinite',
          }}
        />
      </div>

      {/* Top signal indicator */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="mb-8 relative z-10"
      >
        <LivePulse label="CAMPUS FEED ACTIVE" />
      </motion.div>

      {/* Main headline — letter-by-letter reveal */}
      <motion.div
        style={{ x: parallaxX, y: parallaxY, scale, opacity }}
        className="relative z-10 px-4 sm:px-6"
      >
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-bold text-base text-center leading-[1.1] max-w-6xl mx-auto">
          <LetterReveal
            text={headline}
            delay={0.5}
            duration={0.8}
            as="span"
            className="block mb-4"
          />
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.5, duration: 1 }}
            className="block text-accent"
          >
            <LetterReveal
              text={subheadline}
              delay={2.8}
              duration={0.6}
              as="span"
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-light"
            />
          </motion.span>
        </h1>
      </motion.div>

      {/* Tagline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 4, duration: 1 }}
        className="mt-12 text-base-dim text-sm md:text-base font-mono tracking-[0.2em] text-center px-4 relative z-10 uppercase"
      >
        Anonymous • Trusted • Decentralized
      </motion.p>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 4.5, duration: 0.8, type: 'spring', stiffness: 100 }}
        className="mt-12 relative z-10"
      >
        <MagneticButton
          onClick={() => {
            const feedSection = document.getElementById('rumor-feed');
            feedSection?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="group relative px-10 py-4 bg-gradient-to-r from-primary to-accent text-ink font-semibold text-lg rounded-full overflow-hidden transition-all hover:shadow-2xl hover:shadow-primary/40"
          strength={0.5}
        >
          <motion.span
            className="relative z-10 flex items-center gap-3"
            whileHover={{ scale: 1.05 }}
          >
            <span>Join the Conversation</span>
            <motion.span
              animate={{ x: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            >
              →
            </motion.span>
          </motion.span>
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-accent to-primary opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ mixBlendMode: 'overlay' }}
          />
        </MagneticButton>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 5.5, duration: 1 }}
        className="absolute bottom-12 flex flex-col items-center text-base-muted"
      >
        <motion.span
          className="text-xs font-mono tracking-widest uppercase mb-4"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          Scroll
        </motion.span>
        <motion.div
          animate={{ y: [0, 12, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className="w-px h-12 bg-gradient-to-b from-primary via-accent to-transparent"
        />
      </motion.div>

      {/* Floating accent elements */}
      <motion.div
        className="absolute top-20 left-10 w-2 h-2 rounded-full bg-accent opacity-60"
        animate={{
          y: [0, -20, 0],
          x: [0, 10, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 4,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute bottom-32 right-16 w-3 h-3 rounded-full bg-primary opacity-40"
        animate={{
          y: [0, 15, 0],
          x: [0, -8, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 5,
          ease: 'easeInOut',
          delay: 1,
        }}
      />
    </section>
  );
}
