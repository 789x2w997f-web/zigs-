
import React, { useState } from 'react';
import { X, Dumbbell, Calendar, Heart, Check, Flame, Zap, Activity, Plus } from 'lucide-react';
import { updateUserStat, useUserStats } from '../services/firebase';

interface QuickLogModalProps {
  onClose: () => void;
  onNavigate: (view: string) => void;
}

const QuickLogModal: React.FC<QuickLogModalProps> = ({ onClose, onNavigate }) => {
  const [loggedMessage, setLoggedMessage] = useState<string | null>(null);
  const { stats } = useUserStats();

  const handleQuickWorkout = (type: string, xp: number) => {
    // Update stats
    updateUserStat({
      xp: (stats.xp || 0) + xp,
      history: [
        {
            id: Date.now().toString(),
            date: 'Today',
            title: `Quick Set: ${type}`,
            status: 'complete',
            xpEarned: xp,
            efficiency: 100
        },
        ...(stats.history || [])
      ]
    });
    
    // Show feedback
    setLoggedMessage(`+${xp} XP`);
    setTimeout(() => {
        setLoggedMessage(null);
        onClose();
    }, 1500);
  };

  const handleMood = (score: number) => {
     // Log mood (simulated logic for demo, usually goes to MoodView data)
     // Give a small XP boost for mindfulness
     updateUserStat({
        xp: (stats.xp || 0) + 10,
     });
     setLoggedMessage("Mood Logged");
     setTimeout(() => {
        setLoggedMessage(null);
        onClose();
     }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col justify-end animate-in fade-in duration-200">
      
      {/* Close Area (Top) */}
      <div className="flex-1" onClick={onClose} />

      {/* Modal Content */}
      <div className="bg-[#121212] border-t border-white/10 rounded-t-3xl p-6 pb-12 shadow-[0_-10px_50px_-10px_rgba(255,69,0,0.15)] relative animate-in slide-in-from-bottom-full duration-300">
        
        {/* Close Button */}
        <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 bg-neutral-900 rounded-full text-neutral-500 hover:text-white transition-colors"
        >
            <X size={20} />
        </button>

        <h2 className="text-xl font-display font-bold text-white mb-6 flex items-center gap-2">
            <Zap className="text-ember fill-ember" size={20} />
            QUICK LOG
        </h2>

        {loggedMessage ? (
            <div className="h-64 flex flex-col items-center justify-center animate-in zoom-in duration-300">
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4 border border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                    <Check size={40} className="text-emerald-500" strokeWidth={3} />
                </div>
                <span className="text-2xl font-display font-bold text-white tracking-widest uppercase">{loggedMessage}</span>
            </div>
        ) : (
            <div className="space-y-6">
                
                {/* 1. Quick Workout Section */}
                <div>
                    <h3 className="text-xs text-neutral-500 font-mono uppercase tracking-widest mb-3">Physical Reps</h3>
                    <div className="grid grid-cols-3 gap-3">
                        <button 
                            onClick={() => handleQuickWorkout('Pushups', 25)}
                            className="bg-[#1a1a1a] p-4 rounded-2xl border border-white/5 hover:bg-neutral-800 active:scale-95 transition-all flex flex-col items-center gap-2 group"
                        >
                            <Dumbbell size={24} className="text-red-500 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-white mt-1">Pushups</span>
                            <span className="text-[9px] text-neutral-500 font-mono">+25 XP</span>
                        </button>
                        <button 
                            onClick={() => handleQuickWorkout('Situps', 20)}
                            className="bg-[#1a1a1a] p-4 rounded-2xl border border-white/5 hover:bg-neutral-800 active:scale-95 transition-all flex flex-col items-center gap-2 group"
                        >
                            <Activity size={24} className="text-orange-500 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-white mt-1">Situps</span>
                            <span className="text-[9px] text-neutral-500 font-mono">+20 XP</span>
                        </button>
                        <button 
                            onClick={() => handleQuickWorkout('Squats', 30)}
                            className="bg-[#1a1a1a] p-4 rounded-2xl border border-white/5 hover:bg-neutral-800 active:scale-95 transition-all flex flex-col items-center gap-2 group"
                        >
                            <Flame size={24} className="text-yellow-500 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-white mt-1">Squats</span>
                            <span className="text-[9px] text-neutral-500 font-mono">+30 XP</span>
                        </button>
                    </div>
                </div>

                {/* 2. Mood Section */}
                <div>
                    <h3 className="text-xs text-neutral-500 font-mono uppercase tracking-widest mb-3">Current State</h3>
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((score) => (
                            <button
                                key={score}
                                onClick={() => handleMood(score)}
                                className={`flex-1 h-12 rounded-xl font-bold font-display text-lg transition-all active:scale-95 border ${
                                    score >= 4 ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-500 hover:bg-emerald-900/40' :
                                    score === 3 ? 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:bg-neutral-700' :
                                    'bg-red-900/20 border-red-500/30 text-red-500 hover:bg-red-900/40'
                                }`}
                            >
                                {score}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 3. Future Activity */}
                <div>
                    <h3 className="text-xs text-neutral-500 font-mono uppercase tracking-widest mb-3">Plan Ahead</h3>
                    <button 
                        onClick={() => { onClose(); onNavigate('activities'); }}
                        className="w-full bg-[#1a1a1a] p-4 rounded-2xl border border-white/5 hover:bg-neutral-800 active:scale-95 transition-all flex items-center justify-between group"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20">
                                <Calendar size={20} />
                            </div>
                            <div className="text-left">
                                <span className="block text-sm font-bold text-white group-hover:text-blue-400 transition-colors">Schedule Session</span>
                                <span className="block text-[10px] text-neutral-500">Deep Work, Meeting, or Custom</span>
                            </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-500">
                            <Plus size={16} />
                        </div>
                    </button>
                </div>

            </div>
        )}
      </div>
    </div>
  );
};

export default QuickLogModal;
