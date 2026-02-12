'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CardBody, CardFooter } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import TrustScore from '@/components/ui/TrustScore';
import VoteModal from './VoteModal';
import { STATE_CONFIG } from '@/lib/constants';
import { MessageSquare, Clock, Sparkles, BarChart3 } from 'lucide-react';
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
  commentCount?: number;
  isAuthor?: boolean;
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
  commentCount = 0,
  isAuthor,
  onVote,
  onClick,
}: RumorCardProps) {
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const totalVotes = confirmVotes + denyVotes;
  const stateConfig = STATE_CONFIG[state];

  const formatDate = (date: string) => {
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return 'Unknown';
    return d.toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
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
        className={`relative bg-void-light rounded-2xl border border-ember/50 overflow-hidden transition-all duration-300 ${isHovered ? 'border-flare shadow-[0_24px_60px_rgba(255,26,26,0.4)]' : ''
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
            className="absolute inset-0 bg-gradient-to-r from-ink/5 via-transparent to-clay/10 pointer-events-none"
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
            <div className="flex items-center gap-4 text-sm text-ink/60">
              <div className="flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                {formatDate(createdAt)}
              </div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-1.5 rounded-full bg-ink/10 overflow-hidden flex items-end">
                  <div
                    className="w-full bg-flare transition-all"
                    style={{ height: `${Math.max(0, Math.min(100, (trustScore / 5) * 100))}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-ink/70">{trustScore.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <motion.p
            className="text-ink/80 text-base leading-relaxed mb-6"
            animate={{
              color: isHovered ? 'var(--color-ink)' : 'var(--color-base-dim)',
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

        <CardFooter className="flex items-center justify-between border-t border-ember/40 relative z-10 bg-void-lighter">
          <div className="flex items-center gap-6 text-sm text-ink/60">
            <motion.span
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.1 }}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="font-medium">{totalVotes} votes</span>
            </motion.span>
            <motion.span
              className="flex items-center gap-1.5"
              whileHover={{ scale: 1.1 }}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="font-medium">{commentCount} comments</span>
            </motion.span>
          </div>

          {state !== 'FINALIZED' && !isAuthor && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                setShowVoteModal(true);
              }}
              className="text-ink hover:text-flare font-semibold text-sm transition-colors relative group"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10">Vote</span>
              <motion.span
                className="absolute inset-0 bg-ember/20 rounded-lg -z-0"
                initial={{ scale: 0 }}
                whileHover={{ scale: 1 }}
                transition={{ duration: 0.2 }}
              />
            </motion.button>
          )}

          {isAuthor && (
            <span className="text-[10px] uppercase tracking-wider font-bold text-ink/50 bg-ink/5 px-2 py-1 rounded">Your Post</span>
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
