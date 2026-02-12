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
    } else {
      // Maybe trigger login or show tooltip
    }
  };

  return (
    <>
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-2 group">
        {/* Tooltip */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: -10, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex items-center gap-2 mb-2 mr-2 absolute right-full top-1/2 -translate-y-1/2 whitespace-nowrap"
            >
              <div className="w-2 h-2 rounded-full bg-cyan animate-pulse shadow-[0_0_5px_#00f3ff]" />
              <p className="text-xs font-bold text-white tracking-widest uppercase">
                {isAuthenticated ? 'Broadcast Signal' : 'Login Required'}
              </p>
              {/* Arrow */}
              <div className="absolute right-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-black/80 border-t border-r border-white/10 rotate-45 transform" />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={handleClick}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative w-16 h-16 rounded-full bg-cyan shadow-[0_0_30px_rgba(0,243,255,0.4)] flex items-center justify-center overflow-hidden hover:shadow-[0_0_50px_rgba(0,243,255,0.6)] hover:bg-white transition-all duration-300"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Post a rumor"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan to-white opacity-0 hover:opacity-100 transition-opacity duration-300" />

          <AnimatePresence mode="wait">
            {isHovered ? (
              <motion.div
                key="plus"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="z-10"
              >
                <Plus className="w-8 h-8 text-black" strokeWidth={3} />
              </motion.div>
            ) : (
              <motion.div
                key="coffee"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="z-10"
              >
                <Coffee className="w-8 h-8 text-black" strokeWidth={2.5} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      <CreateRumorModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onRumorCreated={onRumorCreated}
      />
    </>
  );
}
