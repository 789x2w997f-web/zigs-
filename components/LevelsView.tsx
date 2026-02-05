
import React, { useEffect, useRef } from 'react';
import { Lock, Star, ChevronUp, Crown, Zap, ChevronLeft, Gem, Moon } from 'lucide-react';
import { useUserStats } from '../services/firebase';

// --- CONFIGURATION ---
const PALETTE = {
  mainBg: '#050505',   // Dark page background
  // Island Defaults (Fallback)
  islandBorder: '#7dd3fc', 
  
  // Zone Colors
  red: '#ef4444',      
  orange: '#f97316',   
  gold: '#eab308',     
  vanilla: '#fef3c7',
  
  textMuted: '#94a3b8'
};

const ZONES_CONFIG = [
  {
    id: 'gardner',
    title: 'GARDNER',
    color: PALETTE.vanilla,
    bg: '#1c1917', // Dark Stone
    borderColor: '#78716c',
    icon: Crown,
    levels: [
      { id: 16, label: 'Omniscient', xp: 100000, displayXp: '100k' }
    ]
  },
  {
    id: 'sovereign',
    title: 'SOVEREIGN',
    color: '#d8b4fe', // Purple-300
    bg: '#3b0764', // Deep Purple
    borderColor: '#a855f7', // Purple-500
    icon: Gem,
    levels: [
      { id: 15, label: 'Apex III', xp: 50000, displayXp: '50k' },
      { id: 14, label: 'Apex II', xp: 40000, displayXp: '40k' },
      { id: 13, label: 'Apex I', xp: 30000, displayXp: '30k' }
    ]
  },
  {
    id: 'sage',
    title: 'SAGE',
    color: PALETTE.gold,
    bg: '#251a00', // Deep Gold/Brown
    borderColor: '#eab308',
    icon: Star,
    levels: [
      { id: 12, label: 'Orchestrator III', xp: 20000, displayXp: '20k' },
      { id: 11, label: 'Orchestrator II', xp: 17000, displayXp: '17k' },
      { id: 10, label: 'Orchestrator I', xp: 15000, displayXp: '15k' }
    ]
  },
  {
    id: 'adept',
    title: 'ADEPT',
    color: PALETTE.orange,
    bg: '#2b0f00', // Deep Orange/Brown
    borderColor: '#f97316',
    icon: Zap,
    levels: [
      { id: 9, label: 'Wise III', xp: 10000, displayXp: '10k' },
      { id: 8, label: 'Wise II', xp: 8500, displayXp: '8.5k' },
      { id: 7, label: 'Wise I', xp: 7000, displayXp: '7k' }
    ]
  },
  {
    id: 'seeker',
    title: 'SEEKER',
    color: PALETTE.red,
    bg: '#003049', // REQUESTED: Deep Space Blue
    borderColor: '#7dd3fc', // Light Blue Border to match previous screenshot style
    icon: ChevronUp,
    levels: [
      { id: 6, label: 'Awakened III', xp: 4500, displayXp: '4.5k' },
      { id: 5, label: 'Awakened II', xp: 3500, displayXp: '3.5k' },
      { id: 4, label: 'Awakened I', xp: 2500, displayXp: '2.5k' }
    ]
  },
  {
    id: 'sleeper',
    title: 'SLEEPER',
    color: '#94a3b8', // Slate-400
    bg: '#020617', // Slate-950 (Darkest Blue/Grey)
    borderColor: '#334155', // Slate-700
    icon: Moon,
    levels: [
      { id: 3, label: 'Prisoner III', xp: 1500, displayXp: '1.5k' },
      { id: 2, label: 'Prisoner II', xp: 1000, displayXp: '1k' },
      { id: 1, label: 'Prisoner I', xp: 500, displayXp: '500' }
    ]
  }
];

// --- COMPONENTS ---

const PathSegment = ({ color, isActive, isLast }: { color: string, isActive: boolean, isLast: boolean }) => {
  if (isLast) return null;
  return (
    <div 
      className="w-0.5 h-16 mx-auto my-2"
      style={{ 
        borderLeft: `2px dashed ${isActive ? color : '#334155'}`, 
        opacity: isActive ? 0.8 : 0.3
      }}
    />
  );
};

const Node = ({ level, color, isLast, status, activeRef }: any) => {
  const isLocked = status === 'locked';
  const isActive = status === 'active';
  const isCompleted = status === 'completed';

  // Styles based on status
  const circleStyle: React.CSSProperties = {
    borderColor: color,
    backgroundColor: isActive || isCompleted ? color : 'transparent',
    color: isActive || isCompleted ? '#050505' : color, // Dark text on active/completed
    boxShadow: isActive ? `0 0 25px ${color}80` : 'none',
  };

  return (
    <div ref={isActive ? activeRef : null} className="flex flex-col items-center">
      
      {/* Node Circle */}
      <div 
        className={`
          w-16 h-16 rounded-full border-[3px] flex items-center justify-center 
          transition-all duration-300 relative z-10 
          ${isActive ? 'scale-110' : 'scale-100'}
        `}
        style={circleStyle}
      >
        {isLocked ? (
          <Lock size={20} className="opacity-60" />
        ) : (
          <span className="font-display font-bold text-2xl">{level.id}</span>
        )}
      </div>

      {/* XP Badge */}
      <div className="mt-3 bg-black/40 border border-white/10 px-3 py-1 rounded-full backdrop-blur-sm">
        <span className="text-[10px] font-mono font-bold text-neutral-400 tracking-wider">
          {level.displayXp} XP
        </span>
      </div>

      {/* Connection Line */}
      <PathSegment color={color} isActive={isCompleted} isLast={isLast} />
    </div>
  );
};

const LevelsView = ({ onBack }: { onBack: () => void }) => {
  const { stats } = useUserStats();
  const activeRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to active level
  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  // Determine global active level ID
  const allLevels = ZONES_CONFIG.flatMap(z => z.levels).sort((a,b) => a.id - b.id);
  const highestCompleted = allLevels.filter(l => stats.xp >= l.xp).pop();
  const nextActiveId = highestCompleted ? highestCompleted.id + 1 : 1;

  return (
    <div 
      className="h-full w-full flex flex-col relative overflow-hidden font-sans"
      style={{ backgroundColor: PALETTE.mainBg }}
    >
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 w-full z-50 p-6 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <button onClick={onBack} className="pointer-events-auto flex items-center gap-2 text-white/70 hover:text-white transition-colors">
          <ChevronLeft size={20} />
          <span className="font-display font-bold text-xs tracking-widest uppercase">Return</span>
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto w-full py-24 px-4 no-scrollbar">
         <div className="flex flex-col items-center gap-16 pb-20">
            
            {ZONES_CONFIG.map((zone) => (
               <div key={zone.id} className="flex flex-col items-center w-full max-w-xs">
                  
                  {/* Floating Header */}
                  <div className="flex items-center gap-3 mb-[-14px] z-20 bg-[#050505] px-6 py-1 border-x-2 border-t-2 border-transparent relative rounded-t-xl">
                      {/* Decorative Lines beside header */}
                      <div className="absolute left-0 bottom-1/2 w-4 h-[2px]" style={{ backgroundColor: zone.color }}></div>
                      <div className="absolute right-0 bottom-1/2 w-4 h-[2px]" style={{ backgroundColor: zone.color }}></div>
                      
                      <span className="font-display font-bold text-lg tracking-[0.2em] uppercase" style={{ color: zone.color }}>
                        {zone.title}
                      </span>
                  </div>

                  {/* Island Container */}
                  <div 
                    className="relative w-full border-[3px] flex flex-col items-center py-16 px-6 shadow-2xl rounded-[3rem]"
                    style={{ 
                        // Linear gradient for depth
                        background: `linear-gradient(160deg, ${zone.bg}, #050505)`, 
                        borderColor: zone.borderColor,
                        // Strong colored glow + inset depth
                        boxShadow: `0 0 50px -10px ${zone.color}40, inset 0 0 20px -5px ${zone.bg}`
                    }}
                  >
                     {/* Internal highlight at top */}
                     <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-white/20 blur-[1px]"></div>

                     {zone.levels.map((level, idx) => {
                        let status = 'locked';
                        if (stats.xp >= level.xp) status = 'completed';
                        else if (level.id === nextActiveId) status = 'active';

                        return (
                           <Node 
                              key={level.id}
                              level={level}
                              color={zone.color}
                              status={status}
                              isLast={idx === zone.levels.length - 1}
                              activeRef={activeRef}
                           />
                        );
                     })}
                  </div>
               </div>
            ))}

            {/* Origin Footer */}
            <div className="text-center opacity-40">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#7dd3fc]">Origin</span>
            </div>

         </div>
      </div>
    </div>
  );
};

export default LevelsView;
