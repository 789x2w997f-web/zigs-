
import React, { useState } from 'react';
import { ChevronLeft, Frown, AlertCircle, Meh, Smile, Heart, Plus, Hash, X, Check, Activity, Zap } from 'lucide-react';

interface MoodEntry {
  id: string;
  score: 1 | 2 | 3 | 4 | 5;
  note: string;
  timestamp: string;
  tags: string[];
}

interface MoodViewProps {
  onBack: () => void;
}

const MOOD_LEVELS = [
  { score: 1, label: 'Drained', icon: Frown, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  { score: 2, label: 'Anxious', icon: AlertCircle, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  { score: 3, label: 'Neutral', icon: Meh, color: 'text-neutral-400', bg: 'bg-neutral-500/10', border: 'border-neutral-500/20' },
  { score: 4, label: 'Good', icon: Smile, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { score: 5, label: 'Sovereign', icon: Heart, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
] as const;

const AVAILABLE_TAGS = ['Work', 'Training', 'Sleep', 'Social', 'Diet', 'Focus'];

// Mock Data
const INITIAL_ENTRIES: MoodEntry[] = [
    { id: '1', score: 4, note: 'Great workout session', timestamp: '10:30 AM', tags: ['Training', 'Focus'] },
    { id: '2', score: 2, note: 'Zoom fatigue', timestamp: 'Yesterday', tags: ['Work'] },
    { id: '3', score: 5, note: 'Hit a flow state', timestamp: 'Yesterday', tags: ['Work', 'Focus'] },
];

const MoodView: React.FC<MoodViewProps> = ({ onBack }) => {
  const [entries, setEntries] = useState<MoodEntry[]>(INITIAL_ENTRIES);
  const [selectedScore, setSelectedScore] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isLogging, setIsLogging] = useState(false);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(prev => prev.filter(t => t !== tag));
    } else {
      setSelectedTags(prev => [...prev, tag]);
    }
  };

  const handleSave = () => {
    if (selectedScore) {
      const newEntry: MoodEntry = {
        id: Date.now().toString(),
        score: selectedScore as 1|2|3|4|5,
        note: note || 'No note',
        timestamp: 'Just Now',
        tags: selectedTags
      };
      setEntries([newEntry, ...entries]);
      // Reset
      setSelectedScore(null);
      setNote('');
      setSelectedTags([]);
      setIsLogging(false);
    }
  };

  const getMoodConfig = (score: number) => MOOD_LEVELS.find(m => m.score === score) || MOOD_LEVELS[2];

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] relative overflow-hidden font-sans">
        {/* Background Atmosphere */}
        <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none"></div>

        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex justify-between items-center z-10 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="p-2 bg-[#1a1a1a] rounded-lg text-neutral-400 hover:text-white transition-colors border border-white/5">
                <ChevronLeft size={20} />
              </button>
              <div>
                <h2 className="text-xs text-purple-400 font-bold tracking-widest uppercase mb-0.5">Beltion</h2>
                <h1 className="text-2xl font-display font-bold text-white tracking-wide">PSYCHE</h1>
              </div>
            </div>
            
            <div className="bg-[#1a1a1a] px-3 py-1 rounded-full border border-white/5 flex items-center gap-2">
                <Activity size={14} className="text-purple-400" />
                <span className="text-[10px] font-mono font-bold text-white">AVG: 3.8</span>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-40 no-scrollbar z-10 flex flex-col gap-6">
            
            {/* 1. Log New Mood Card */}
            <div className={`
                rounded-2xl border transition-all duration-500 overflow-hidden relative
                ${isLogging ? 'bg-[#161616] border-purple-500/30 shadow-[0_0_30px_-5px_rgba(168,85,247,0.2)]' : 'bg-[#0f0f0f] border-white/5'}
            `}>
                {!isLogging ? (
                    // COLLAPSED STATE
                    <button 
                        onClick={() => setIsLogging(true)}
                        className="w-full p-6 flex items-center justify-between group hover:bg-white/5 transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20 group-hover:scale-110 transition-transform duration-300">
                                <Zap size={24} className="text-purple-400 fill-purple-400/20" />
                            </div>
                            <div className="text-left">
                                <h3 className="text-lg font-bold text-white font-display tracking-wide">LOG STATE</h3>
                                <p className="text-xs text-neutral-500 font-mono">Check in to track volatility.</p>
                            </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-neutral-400 group-hover:text-white group-hover:border-white/30">
                            <Plus size={16} />
                        </div>
                    </button>
                ) : (
                    // EXPANDED LOGGING STATE
                    <div className="p-6 animate-in slide-in-from-top-4 fade-in duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-widest font-mono">Current Resonance</h3>
                            <button onClick={() => setIsLogging(false)} className="text-neutral-500 hover:text-white"><X size={16} /></button>
                        </div>

                        {/* Mood Selector */}
                        <div className="flex justify-between gap-1 mb-8">
                            {MOOD_LEVELS.map((m) => {
                                const isSelected = selectedScore === m.score;
                                return (
                                    <button
                                        key={m.score}
                                        onClick={() => setSelectedScore(m.score as any)}
                                        className={`
                                            flex-1 flex flex-col items-center gap-2 py-3 rounded-xl transition-all duration-300
                                            ${isSelected 
                                                ? `${m.bg} ${m.border} border shadow-[0_0_15px_-5px_rgba(0,0,0,0.5)] scale-110 z-10` 
                                                : 'bg-[#1a1a1a] border border-transparent hover:bg-[#222] opacity-60 hover:opacity-100'
                                            }
                                        `}
                                    >
                                        <m.icon 
                                            size={24} 
                                            className={`transition-colors ${isSelected ? m.color : 'text-neutral-400'}`} 
                                        />
                                        <span className={`text-[9px] font-bold uppercase tracking-wider ${isSelected ? 'text-white' : 'text-neutral-600'}`}>
                                            {m.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Note & Tags (Only show if score selected) */}
                        {selectedScore && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-4">
                                <div>
                                    <input 
                                        type="text" 
                                        placeholder="Add context..."
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-purple-500/50 transition-colors"
                                    />
                                </div>
                                
                                <div>
                                    <div className="flex flex-wrap gap-2">
                                        {AVAILABLE_TAGS.map(tag => (
                                            <button
                                                key={tag}
                                                onClick={() => handleTagToggle(tag)}
                                                className={`
                                                    px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide border transition-all
                                                    ${selectedTags.includes(tag)
                                                        ? 'bg-purple-500/20 border-purple-500/40 text-purple-200'
                                                        : 'bg-[#1a1a1a] border-white/5 text-neutral-500 hover:text-neutral-300'
                                                    }
                                                `}
                                            >
                                                #{tag}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button 
                                    onClick={handleSave}
                                    className="w-full py-3 bg-white text-black font-bold font-display uppercase tracking-widest rounded-xl hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2 mt-2"
                                >
                                    <Check size={16} />
                                    Commit Log
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* 2. Recent Entries List */}
            <div>
                <h3 className="text-neutral-500 text-xs font-mono uppercase tracking-widest mb-4 pl-1">Recent Entries</h3>
                
                <div className="relative border-l border-white/10 ml-4 space-y-6 pb-4">
                    {entries.map((entry, i) => {
                        const config = getMoodConfig(entry.score);
                        const isRecent = i === 0;

                        return (
                            <div key={entry.id} className="relative pl-8 group">
                                {/* Timeline Node */}
                                <div className={`
                                    absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full border-2 bg-[#0a0a0a] transition-colors duration-300
                                    ${config.border.replace('20', '80').replace('border-', 'border-')}
                                    ${isRecent ? 'shadow-[0_0_10px_rgba(255,255,255,0.3)] bg-white' : ''}
                                `}></div>

                                {/* Entry Card */}
                                <div className="bg-[#121212] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors shadow-sm">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <config.icon size={16} className={config.color} />
                                            <span className={`text-xs font-bold uppercase tracking-wide ${config.color}`}>
                                                {config.label}
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-neutral-500 font-mono">{entry.timestamp}</span>
                                    </div>
                                    
                                    <p className="text-neutral-300 text-sm mb-3 font-medium leading-relaxed">
                                        {entry.note}
                                    </p>

                                    {entry.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {entry.tags.map(tag => (
                                                <span key={tag} className="text-[9px] text-neutral-500 bg-[#1a1a1a] px-1.5 py-0.5 rounded border border-white/5 font-mono">
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

        </div>
    </div>
  );
};

export default MoodView;
