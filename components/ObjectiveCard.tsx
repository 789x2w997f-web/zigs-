
import React from 'react';
import { useUserStats } from '../services/firebase';

interface ObjectiveCardProps {
  progress: number;
  onClick?: () => void;
}

const ObjectiveCard: React.FC<ObjectiveCardProps> = ({ progress, onClick }) => {
  const { stats } = useUserStats();
  // Default to "OBJECTIVE" if no title is set
  const title = stats.objectiveTitle || "OBJECTIVE";

  return (
    <div 
      onClick={onClick}
      className="w-full rounded-2xl p-[1px] bg-gradient-to-br from-white/10 to-transparent shadow-[0_0_35px_-5px_rgba(255,69,0,0.5)] hover:shadow-[0_0_60px_-5px_rgba(255,69,0,0.7)] transition-all duration-500 ease-out relative group hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
    >
        
      <div className="bg-[#080808] rounded-2xl p-6 relative overflow-hidden h-full border border-white/5 group-hover:border-white/10 transition-colors duration-500">
        
        {/* Inner ambient light - Top Left Warm Glow - Enhanced */}
        <div className="absolute top-[-30%] left-[-10%] w-64 h-64 bg-ember/10 blur-[80px] rounded-full pointer-events-none mix-blend-screen group-hover:bg-ember/20 transition-all duration-700"></div>

        <div className="relative z-10 flex justify-between items-end mb-4">
          <div className="flex flex-col">
            <h2 className="text-xl font-display font-bold text-white tracking-widest drop-shadow-md z-10 group-hover:text-ember transition-colors duration-300 uppercase truncate max-w-[200px]">{title}</h2>
            <span className="text-[10px] text-neutral-500 font-mono tracking-[0.2em] uppercase mt-1 group-hover:text-neutral-400 transition-colors">Every Second Matters</span>
          </div>
          {/* Enhanced Percentage Glow */}
          <span className="text-4xl font-display font-bold text-ember drop-shadow-[0_0_20px_rgba(255,69,0,0.6)] tracking-tight group-hover:drop-shadow-[0_0_30px_rgba(255,69,0,0.8)] transition-all duration-300">{progress}%</span>
        </div>

        {/* Progress Bar Container */}
        <div className="relative h-4 w-full bg-neutral-900/80 rounded-full mt-3 overflow-hidden border border-white/5 shadow-inner group-hover:border-white/10 transition-colors">
          {/* Filled Bar */}
          <div 
            className="h-full bg-gradient-to-r from-orange-800 via-ember to-orange-400 relative shadow-[0_0_30px_rgba(255,69,0,0.5)] group-hover:shadow-[0_0_40px_rgba(255,69,0,0.7)] transition-all duration-500"
            style={{ width: `${progress}%` }}
          >
            {/* Edge highlight */}
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/40 blur-[2px] animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ObjectiveCard;
