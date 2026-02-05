import React from 'react';
import { Flame } from 'lucide-react';

interface HeaderProps {
  streak: number;
  onRankClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ streak, onRankClick }) => {
  return (
    <header className="flex justify-between items-center mb-6 shrink-0 z-10 relative">
      {/* Left: App Title */}
      <div className="flex flex-col w-1/3">
        <h1 className="text-xl font-display font-bold text-white tracking-widest drop-shadow-md group cursor-default">
          BELTION
          <span className="block h-0.5 w-0 bg-ember group-hover:w-8 transition-all duration-500"></span>
        </h1>
      </div>
      
      {/* Center: Status/Rank - Centered Absolutely - CLICKABLE */}
      <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 pointer-events-auto">
        <button 
          onClick={onRankClick}
          className="group relative px-6 py-2 transition-all duration-300 hover:scale-105 active:scale-95"
        >
          {/* Rank Glow Effect */}
          <div className="absolute inset-0 bg-white/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          {/* Removed border box styling, kept text styling */}
          <span className="text-2xl font-display font-bold text-white tracking-[0.2em] drop-shadow-[0_0_15px_rgba(255,255,255,0.6)] animate-pulse group-hover:text-ember transition-colors">
            SAGE
          </span>
        </button>
      </div>
      
      {/* Right: Controls */}
      <div className="flex items-center gap-3 w-1/3 justify-end">
          {/* Streak Counter */}
          <div className="flex items-center gap-1.5 bg-[#0a0a0a] border border-ember/40 px-2.5 py-1 rounded-full shadow-[0_0_15px_-5px_rgba(255,69,0,0.6)] hover:shadow-[0_0_20px_-2px_rgba(255,69,0,0.8)] hover:scale-105 transition-all duration-300 cursor-default">
            <Flame size={14} className="text-ember fill-ember drop-shadow-[0_0_8px_rgba(255,69,0,1)] animate-pulse" />
            <span className="text-sm font-display font-bold text-white">{streak}</span>
          </div>
          
          {/* Mood Emoji - Glowing & Colorful */}
          <button className="w-9 h-9 flex items-center justify-center bg-[#1a1a1a] rounded-full border border-white/5 shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:bg-neutral-800 transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]">
            <span className="text-lg drop-shadow-[0_0_12px_rgba(168,85,247,0.8)] filter contrast-125">😶‍🌫️</span>
          </button>
      </div>
    </header>
  );
};

export default Header;