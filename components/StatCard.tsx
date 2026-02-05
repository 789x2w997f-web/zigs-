import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  subValue?: string;
  label?: string;
  accentColor?: string; // e.g. 'text-cyan-400'
  valueColor?: string; // e.g. 'text-ember'
  glowColor?: 'cyan' | 'gold' | 'ember';
  hasNotification?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
    icon: Icon, 
    value, 
    subValue, 
    accentColor = 'text-white',
    valueColor = 'text-white',
    glowColor = 'cyan',
    hasNotification = false
}) => {
    
  // Map glow colors to specific atmospheric styles
  const themeStyles = {
    cyan: {
      shadow: "shadow-[0_0_30px_-5px_rgba(34,211,238,0.4)] hover:shadow-[0_0_45px_-5px_rgba(34,211,238,0.6)]",
      border: "border-cyan-500/30 hover:border-cyan-400/50",
      gloomGradient: "from-cyan-900/[0.15] to-transparent",
      iconBg: "bg-cyan-500/10",
      highlight: "bg-cyan-400"
    },
    gold: {
      shadow: "shadow-[0_0_30px_-5px_rgba(255,215,0,0.4)] hover:shadow-[0_0_45px_-5px_rgba(255,215,0,0.6)]",
      border: "border-yellow-500/30 hover:border-yellow-400/50",
      gloomGradient: "from-yellow-900/[0.15] to-transparent",
      iconBg: "bg-yellow-500/10",
      highlight: "bg-yellow-400"
    },
    ember: {
      shadow: "shadow-[0_0_30px_-5px_rgba(255,69,0,0.4)] hover:shadow-[0_0_45px_-5px_rgba(255,69,0,0.6)]",
      border: "border-orange-500/30 hover:border-orange-400/50",
      gloomGradient: "from-orange-900/[0.15] to-transparent",
      iconBg: "bg-ember/10",
      highlight: "bg-ember"
    }
  };

  const theme = themeStyles[glowColor] || themeStyles.cyan;

  return (
    <div className={`flex-1 bg-[#0c0c0c] rounded-2xl p-4 flex flex-col justify-between min-h-[140px] relative transition-all duration-300 ease-out group border ${theme.border} ${theme.shadow} hover:-translate-y-1 hover:scale-[1.02] cursor-pointer active:scale-[0.98]`}>
        
        {/* Inner Gloom Gradient - Adds the colored atmosphere inside the card */}
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.gloomGradient} rounded-2xl pointer-events-none opacity-100 transition-opacity duration-500 group-hover:opacity-100`}></div>
        
        {/* Subtle noise texture or glass sheen overlay */}
        <div className="absolute inset-0 bg-white/[0.02] rounded-2xl pointer-events-none group-hover:bg-white/[0.04] transition-colors"></div>

        {/* Notification Dot */}
        {hasNotification && (
            <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-ember shadow-[0_0_10px_#FF4500] z-20 animate-pulse"></div>
        )}

        {/* Text Content - Top */}
        <div className="flex flex-col z-10 relative">
            <div className={`text-4xl font-display font-bold tracking-tight leading-none ${valueColor} drop-shadow-lg transition-transform duration-300 group-hover:scale-[1.05] origin-left`}>
                {value}
            </div>
            {subValue && (
                 <div className="mt-2 text-[10px] font-mono font-medium text-neutral-500 tracking-wider uppercase opacity-80 group-hover:text-neutral-300 transition-colors">
                    {subValue}
                 </div>
            )}
        </div>

        {/* Icon - Bottom Left & Smaller */}
        <div className={`self-start p-3 rounded-xl border border-white/5 ${accentColor} ${theme.iconBg} group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 ease-out shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] backdrop-blur-md relative z-10`}>
            <Icon size={24} strokeWidth={1.5} className="drop-shadow-[0_0_10px_currentColor]" />
        </div>
    </div>
  );
};

export default StatCard;