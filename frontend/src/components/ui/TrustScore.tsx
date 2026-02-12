'use client';

import { getTrustScoreColor, getTrustScoreLabel } from '@/lib/constants';

interface TrustScoreProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function TrustScore({ score, showLabel = false, size = 'md' }: TrustScoreProps) {
  const color = getTrustScoreColor(score);
  const label = getTrustScoreLabel(score);

  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const percentage = (score / 5) * 100;

  // Determine bar color based on score
  let barColorClass = 'bg-laser'; // Default Low
  if (score >= 4) barColorClass = 'bg-emerald shadow-[0_0_10px_#00ffa3]';
  else if (score >= 3) barColorClass = 'bg-cyan shadow-[0_0_10px_#00f3ff]';
  else if (score >= 2) barColorClass = 'bg-violet shadow-[0_0_10px_#bc13fe]';

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1 font-mono">
        <span className={`font-bold ${color} ${sizes[size]}`}>
          {score.toFixed(1)}
        </span>
        <span className="text-zinc-600 text-xs">/5</span>
      </div>

      {showLabel && (
        <span className={`text-xs font-bold uppercase tracking-wide ${color}`}>{label}</span>
      )}

      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden min-w-[80px] border border-white/5">
        <div
          className={`h-full transition-all duration-500 rounded-full ${barColorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
