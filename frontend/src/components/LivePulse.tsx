'use client';

import { motion } from 'framer-motion';

export default function LivePulse({ label = 'LIVE' }: { label?: string }) {
  return (
    <motion.span
      className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-accent"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <span className="relative flex h-2.5 w-2.5">
        <motion.span
          className="absolute inline-flex h-full w-full rounded-full bg-accent"
          animate={{
            scale: [1, 2, 2],
            opacity: [0.8, 0, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: 'easeOut',
          }}
        />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent shadow-lg shadow-accent/50" />
      </span>
      {label}
    </motion.span>
  );
}
