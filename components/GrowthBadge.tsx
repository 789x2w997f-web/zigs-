import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface GrowthBadgeProps {
  percentage: number;
}

const GrowthBadge: React.FC<GrowthBadgeProps> = ({ percentage }) => {
  // Logic:
  // Crash (<-20%): #820014
  // Loss (-19% to -0.1%): #FF4D4F
  // Neutral (0%): #8C8C8C
  // Gain (+0.1% to +19%): #389E0D
  // Mooning (>20%): #135200

  let color = '#8C8C8C';
  let bgColor = 'rgba(140, 140, 140, 0.15)'; // 15% opacity
  let Icon = Minus;

  if (percentage <= -20) {
    color = '#820014'; // Blood Red
    bgColor = 'rgba(130, 0, 20, 0.25)'; // Slightly higher for crash
    Icon = ArrowDownRight;
  } else if (percentage < 0) {
    color = '#FF4D4F'; // Soft Red
    bgColor = 'rgba(255, 77, 79, 0.15)';
    Icon = ArrowDownRight;
  } else if (percentage === 0) {
    color = '#8C8C8C'; // Steel Grey
    bgColor = 'rgba(140, 140, 140, 0.15)';
    Icon = Minus;
  } else if (percentage < 20) {
    color = '#389E0D'; // Emerald Green
    bgColor = 'rgba(56, 158, 13, 0.15)';
    Icon = ArrowUpRight;
  } else {
    color = '#135200'; // Deep Neon Green
    bgColor = 'rgba(19, 82, 0, 0.25)';
    Icon = ArrowUpRight;
  }

  return (
    <div 
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md backdrop-blur-md border border-white/5 shadow-sm"
      style={{ 
        backgroundColor: bgColor,
        borderColor: `${color}20` // Subtle border using the color
      }}
    >
      <Icon size={14} style={{ color }} strokeWidth={3} />
      <span 
        className="text-xs font-mono font-bold tracking-wide"
        style={{ color }}
      >
        {percentage > 0 ? '+' : ''}{percentage}%
      </span>
    </div>
  );
};

export default GrowthBadge;