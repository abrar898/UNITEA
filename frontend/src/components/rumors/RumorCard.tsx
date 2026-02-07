'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CardBody, CardFooter } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import TrustScore from '@/components/ui/TrustScore';
import VoteModal from './VoteModal';
import { STATE_CONFIG } from '@/lib/constants';
import { ThumbsUp, ThumbsDown, MessageSquare, Clock, Sparkles } from 'lucide-react';
import type { RumorState } from '@/lib/supabase/types';

interface RumorCardProps {
  id: string;
  content: string;
  category: string;
  state: RumorState;
  trustScore: number;
  confirmVotes: number;
  denyVotes: number;
  emergentTruth: string | null;
  createdAt: string;
  onVote?: () => void;
  onClick?: () => void;
}

export default function RumorCard({
  id,
  content,
  category,
  state,
  trustScore,
  confirmVotes,
  denyVotes,
  emergentTruth,
  createdAt,
  onVote,
  onClick,
}: RumorCardProps) {
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const totalVotes = confirmVotes + denyVotes;
  const stateConfig = STATE_CONFIG[state];

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const getStateBadge = () => {
    const variants: Record<RumorState, 'info' | 'warning' | 'success' | 'default'> = {
      NEUTRAL: 'info',
      PROBATION: 'warning',
      EMERGENT_TRUTH: 'success',
      FINALIZED: 'default',
    };

    return (
      <Badge variant={variants[state]} size="sm">
        {stateConfig.label}
      </Badge>
    );
  };

  const getBorderGradient = () => {
    if (trustScore >= 4) return 'from-primary via-primary to-accent';
    if (trustScore >= 2.5) return 'from-primary/60 via-primary/40 to-accent/40';
    return 'from-accent/60 via-accent/40 to-primary/40';
  };

  const handleVoteComplete = () => {
    setShowVoteModal(false);
    onVote?.();
  };

  return (
    <>
      <motion.div
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`relative bg-ink-lighter rounded-2xl border border-primary/10 overflow-hidden transition-all duration-300 ${isHovered ? 'border-primary/30 shadow-2xl shadow-primary/10' : ''
          } ${onClick ? 'cursor-pointer' : ''}`}
      >
        <motion.div
          className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${getBorderGradient()}`}
          animate={{
            opacity: isHovered ? 1 : 0.6,
            scaleY: isHovered ? 1.05 : 1,
          }}
          transition={{ duration: 0.3 }}
        />

        {isHovered && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}

        <CardBody className="relative z-10">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="default" size="sm" className="bg-primary/20 text-primary border-primary/30">
                {category}
              </Badge>
              {getStateBadge()}
              {emergentTruth && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                </motion.div>
              )}
            </div>
            <div className="flex items-center text-sm text-base-muted">
              <Clock className="w-3.5 h-3.5 mr-1.5" />
              {formatDate(createdAt)}
            </div>
          </div>

          <motion.p
            className="text-base-dim text-base leading-relaxed mb-6"
            animate={{
              color: isHovered ? 'var(--color-base)' : 'var(--color-base-dim)',
            }}
            transition={{ duration: 0.3 }}
          >
            {content}
          </motion.p>

          <div className="flex items-center justify-between mb-4">
            {/* TrustScore removed as requested */}

            {emergentTruth && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Badge
                  variant={
                    emergentTruth === 'CONFIRMED'
                      ? 'success'
                      : emergentTruth === 'DENIED'
                        ? 'danger'
                        : 'default'
                  }
                  className="bg-primary/20 text-primary border-primary/30"
                >
                  {emergentTruth === 'CONFIRMED'
                    ? '✓ Verified True'
                    : emergentTruth === 'DENIED'
                      ? '✗ Verified False'
                      : 'Undetermined'}
                </Badge>
              </motion.div>
            )}
          </div>
        </CardBody>

        <CardFooter className="flex items-center justify-between border-t border-primary/10 relative z-10 bg-ink-light/50">
          <div className="flex items-center gap-6 text-sm text-base-muted">
            <motion.span
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.1 }}
            >
              <ThumbsUp className="w-4 h-4 text-primary" />
              <span className="font-medium">{confirmVotes}</span>
            </motion.span>
            <motion.span
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.1 }}
            >
              <ThumbsDown className="w-4 h-4 text-accent" />
              <span className="font-medium">{denyVotes}</span>
            </motion.span>
            <motion.span
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.1 }}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="font-medium">{totalVotes}</span>
            </motion.span>
          </div>

          {state !== 'FINALIZED' && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                setShowVoteModal(true);
              }}
              className="text-primary hover:text-accent font-semibold text-sm transition-colors relative group"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10">Vote</span>
              <motion.span
                className="absolute inset-0 bg-primary/10 rounded-lg -z-0"
                initial={{ scale: 0 }}
                whileHover={{ scale: 1 }}
                transition={{ duration: 0.2 }}
              />
            </motion.button>
          )}
        </CardFooter>
      </motion.div>

      <VoteModal
        isOpen={showVoteModal}
        onClose={() => setShowVoteModal(false)}
        rumorId={id}
        rumorContent={content}
        onVoteComplete={handleVoteComplete}
      />
    </>
  );
}
