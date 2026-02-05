
import React from 'react';
import { Home, PieChart, Plus, Settings, History } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onFabClick: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, onFabClick }) => {
  
  const getButtonClass = (tabName: string) => {
    const isActive = activeTab === tabName;
    return `p-2 rounded-full transition-all duration-300 ${
      isActive 
        ? 'text-ember bg-white/10 scale-110 drop-shadow-[0_0_8px_rgba(255,69,0,0.4)]' 
        : 'text-neutral-500 hover:text-white hover:bg-white/5'
    }`;
  };

  return (
    <div 
      className="fixed bottom-0 left-0 w-full z-50 pt-2 px-6 bg-gradient-to-b from-[#1c1c1c] via-[#121212] to-black border-t border-white/10 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.8)]"
      style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
    >
      {/* Top edge highlight for 3D effect */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="flex justify-between items-center max-w-md mx-auto h-16 relative">
        <button 
          onClick={() => onTabChange('home')}
          className={getButtonClass('home')}
        >
          <Home size={24} />
        </button>
        
        <button 
          onClick={() => onTabChange('analytics')}
          className={getButtonClass('analytics')}
        >
          <PieChart size={24} />
        </button>
        
        {/* Main Action Button - Triggers Quick Log */}
        <button 
          onClick={onFabClick}
          className="relative -top-6 bg-gradient-to-b from-ember to-orange-700 text-black p-4 rounded-2xl shadow-[0_8px_25px_-5px_rgba(255,69,0,0.5)] hover:shadow-[0_10px_35px_-5px_rgba(255,69,0,0.7)] hover:scale-105 active:scale-95 transition-all border border-white/20 ring-4 ring-[#0a0a0a]/50"
        >
          <Plus size={28} strokeWidth={3} />
        </button>

        <button 
          onClick={() => onTabChange('history')}
          className={getButtonClass('history')}
        >
          <History size={24} />
        </button>
        
        <button 
          onClick={() => onTabChange('settings')}
          className={getButtonClass('settings')}
        >
          <Settings size={24} />
        </button>
      </div>
    </div>
  );
};

export default BottomNav;
