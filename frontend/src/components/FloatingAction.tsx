'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Plus, X } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import CreateRumorModal from '@/components/rumors/CreateRumorModal';

interface FloatingActionProps {
  onRumorCreated?: () => void;
}

export default function FloatingAction({ onRumorCreated }: FloatingActionProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { isAuthenticated } = useAuthStore();

  const handleClick = () => {
    if (isAuthenticated) {
      setShowCreate(true);
    }
  };

  return (
    <>
      <motion.div
        className="fixed bottom-8 right-8 z-50"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        <motion.button
          onClick={handleClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative w-16 h-16 rounded-full bg-gradient-to-br from-primary via-primary to-accent shadow-2xl shadow-primary/40 flex items-center justify-center overflow-hidden group"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          animate={{
            boxShadow: [
              '0 0 20px rgba(107, 76, 190, 0.4)',
              '0 0 40px rgba(107, 76, 190, 0.6)',
              '0 0 20px rgba(107, 76, 190, 0.4)',
            ],
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
            ease: 'easeInOut',
          }}
          aria-label="Post a rumor"
        >
          {/* Animated background glow */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-accent to-primary opacity-0 group-hover:opacity-100"
            animate={{
              rotate: isHovered ? 360 : 0,
            }}
            transition={{ duration: 1, ease: 'linear' }}
          />

          {/* Tea cup icon that morphs to plus */}
          <AnimatePresence mode="wait">
            {isHovered ? (
              <motion.div
                key="plus"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={{ duration: 0.3 }}
                className="relative z-10"
              >
                <Plus className="w-7 h-7 text-ink" strokeWidth={3} />
              </motion.div>
            ) : (
              <motion.div
                key="coffee"
                initial={{ scale: 0, rotate: 90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: -90 }}
                transition={{ duration: 0.3 }}
                className="relative z-10"
              >
                <Coffee className="w-7 h-7 text-ink" strokeWidth={2} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pulsing ring effect */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-accent/30"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.6, 0, 0.6],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
              ease: 'easeOut',
            }}
          />
        </motion.button>

        {/* Tooltip */}
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="absolute right-20 top-1/2 -translate-y-1/2 bg-ink-lighter px-4 py-2 rounded-lg border border-primary/20 shadow-xl"
          >
            <p className="text-sm font-medium text-base whitespace-nowrap">
              {isAuthenticated ? 'Post a Rumor' : 'Login to Post'}
            </p>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full w-0 h-0 border-t-8 border-t-transparent border-l-8 border-l-ink-lighter border-b-8 border-b-transparent" />
          </motion.div>
        )}
      </motion.div>

      <CreateRumorModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onRumorCreated={onRumorCreated}
      />
    </>
  );
}
