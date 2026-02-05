
import React from 'react';
import { Clock, Trophy } from 'lucide-react';
import { useUserStats } from '../services/firebase';
import ObjectiveCard from './ObjectiveCard';
import StatCard from './StatCard';
import ActivityGrid from './ActivityGrid';
import Header from './Header';

interface DashboardProps {
  onNavigate?: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { stats } = useUserStats();

  return (
    <div className="flex flex-col h-full px-5 pt-6 pb-24 relative overflow-hidden">
      
      {/* Shared Header Component - Slide in from top */}
      <div className="animate-in fade-in slide-in-from-top-8 duration-700 ease-out">
        <Header streak={stats.streak} onRankClick={() => onNavigate && onNavigate('levels')} />
      </div>

      {/* Main Content Stack - Flex grow to fill space without scroll */}
      <div className="flex flex-col gap-4 flex-1 z-10">
          
          {/* Objective Card - Slide up with delay */}
          <div className="shrink-0 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100 ease-out backward-fill">
            <ObjectiveCard 
                progress={stats.objectiveProgress} 
                onClick={() => onNavigate && onNavigate('objective')} 
            />
          </div>

          {/* Stats Row - Slide up with more delay */}
          <div className="flex gap-4 shrink-0 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 ease-out backward-fill">
              <StatCard 
                  icon={Trophy} 
                  value={`${stats.xp}`}
                  subValue={`/ ${stats.xpTarget} XP`}
                  accentColor="text-cyan-400"
                  valueColor="text-white"
                  glowColor="cyan"
                  hasNotification={true}
              />
              <StatCard 
                  icon={Clock} 
                  value={`${stats.timerRemainingMin}`}
                  subValue="min REMAINING"
                  accentColor="text-gold"
                  valueColor="text-white"
                  glowColor="gold"
                  hasNotification={true}
              />
          </div>

          {/* Activity Grid - Fills remaining space, last to enter */}
          <div className="flex-1 min-h-0 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 ease-out backward-fill">
            <ActivityGrid onNavigate={onNavigate} />
          </div>
      </div>
    </div>
  );
};

export default Dashboard;
