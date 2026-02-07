'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface LetterRevealProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  trigger?: 'mount' | 'scroll';
}

export default function LetterReveal({
  text,
  className = '',
  delay = 0,
  duration = 0.6,
  as: Tag = 'span',
  trigger = 'mount',
}: LetterRevealProps) {
  const [isVisible, setIsVisible] = useState(trigger === 'mount');
  const letters = text.split('');

  useEffect(() => {
    if (trigger === 'scroll') {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        },
        { threshold: 0.1 }
      );

      const element = document.getElementById(`letter-reveal-${text.slice(0, 5)}`);
      if (element) observer.observe(element);

      return () => {
        if (element) observer.unobserve(element);
      };
    }
  }, [trigger, text]);

  return (
    <Tag
      id={`letter-reveal-${text.slice(0, 5)}`}
      className={className}
      style={{ display: 'inline-block' }}
    >
      {letters.map((letter, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: 30, rotateX: -90, filter: 'blur(10px)' }}
          animate={
            isVisible
              ? {
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  filter: 'blur(0px)',
                }
              : {}
          }
          transition={{
            delay: delay + i * 0.03,
            duration,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {letter === ' ' ? '\u00A0' : letter}
        </motion.span>
      ))}
    </Tag>
  );
}


