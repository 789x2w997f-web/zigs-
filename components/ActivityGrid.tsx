
import React from 'react';
import { Briefcase, Dumbbell, Moon, LayoutGrid, Smile, Frown, Meh, AlertCircle, Heart } from 'lucide-react';

interface ActivityItem {
  id: string;
  label: string;
  value: string; // Display text (e.g., "0min", "Good", "Neutral")
  type: 'activities' | 'workout' | 'sleep' | 'mood';
  colorClass?: string; // Optional override for text color
}

interface ActivityGridProps {
  onNavigate?: (view: string) => void;
}

const ActivityGrid: React.FC<ActivityGridProps> = ({ onNavigate }) => {
  
  // --- HELPER LOGIC FOR ICONS ---
  
  // Mood States: Very Unpleasant, Unpleasant, Neutral, Pleasant, Very Pleasant
  const getMoodConfig = (status: string) => {
    switch (status) {
      case 'Very Unpleasant': return { icon: Frown };
      case 'Unpleasant': return { icon: AlertCircle };
      case 'Neutral': return { icon: Meh };
      case 'Pleasant': return { icon: Smile };
      case 'Very Pleasant': return { icon: Heart };
      default: return { icon: Meh };
    }
  };

  // --- MOCK DATA ---
  // In a real app, these values would come from props or a store
  const currentSleepStatus = 'Good';
  const currentMoodStatus = 'Neutral';

  const moodStyle = getMoodConfig(currentMoodStatus);
  const MoodIcon = moodStyle.icon;

  const items: ActivityItem[] = [
    { 
      id: '1', 
      label: 'Activities', 
      value: 'Manage', 
      type: 'activities' 
    },
    { 
      id: '2', 
      label: 'Workout', 
      value: '4min', 
      type: 'workout' 
    },
    { 
      id: '3', 
      label: 'Sleep', 
      value: currentSleepStatus, 
      type: 'sleep'
    },
    {
      id: '4',
      label: 'Mood',
      value: currentMoodStatus,
      type: 'mood'
    }
  ];

  const getIcon = (item: ActivityItem) => {
    // ALWAYS ORANGE (Ember) + Glow
    const className = "text-ember drop-shadow-[0_0_10px_rgba(255,69,0,0.6)] transition-all duration-300";
    
    switch (item.type) {
      case 'activities': return <LayoutGrid size={22} className={className} />;
      case 'workout': return <Dumbbell size={22} className={className} />;
      case 'sleep': return <Moon size={22} className={className} />;
      case 'mood': return <MoodIcon size={22} className={className} />;
      default: return <LayoutGrid size={22} className={className} />;
    }
  };

  const handleItemClick = (type: string) => {
    if (onNavigate) {
      onNavigate(type);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      {items.map((item) => (
        <button 
          key={item.id}
          onClick={() => handleItemClick(item.type)}
          className="flex items-center justify-between p-4 bg-surface border border-neutral-800 rounded-xl hover:bg-neutral-800 hover:border-neutral-700 transition-all duration-300 active:scale-95 group relative overflow-hidden hover:-translate-y-1 hover:shadow-lg"
        >
          {/* Subtle hover gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

          <div className="flex flex-col items-start z-10">
             <span className="text-xs font-bold font-display uppercase text-neutral-500 tracking-wider group-hover:text-neutral-300 transition-colors mb-1 duration-300">{item.label}</span>
             <span className={`text-base font-semibold font-sans ${item.colorClass || 'text-neutral-200'} transition-colors shadow-black drop-shadow-sm group-hover:text-white`}>
               {item.value}
             </span>
          </div>
          
          <div className="z-10 bg-[#0a0a0a] p-2 rounded-lg border border-white/5 shadow-inner group-hover:border-white/10 group-hover:shadow-[0_0_15px_rgba(255,69,0,0.2)] transition-all duration-300 group-hover:scale-110">
            {getIcon(item)}
          </div>
        </button>
      ))}
    </div>
  );
};

export default ActivityGrid;
