
import React, { useState, useMemo } from 'react';
import { ChevronDown, ArrowUpRight, ArrowDownRight, ArrowRight, ChevronLeft, ChevronRight, Calendar, Info, AlertTriangle, X, Briefcase, Dumbbell, Zap, Smartphone, Settings, Check, Instagram, Youtube, Twitter, Hash, Monitor, Clock, Heart, Activity, Bike, Moon, Smile, Cloud, Sun, FileText, Archive } from 'lucide-react';
import AnalyticsChart from './AnalyticsChart';

// --- TYPES ---
type MetricType = 'XP' | 'ScreenTime' | 'Workout' | 'Sleep' | 'Mood' | 'Activities';

interface DayData {
    name: string;
    total: number;
    // Dynamic fields
    [key: string]: any; 
}

interface FilterItem {
    id: string;
    name: string;
    isActive: boolean; 
    category: string; 
}

// --- HELPERS ---
const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
};

const getStartOfWeek = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay(); // 0 is Sunday
    // Adjust to Monday start (1)
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
};

const getEndOfWeek = (d: Date) => {
    const start = getStartOfWeek(d);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return end;
};

// --- MOCK DATA ---
const INITIAL_APPS: FilterItem[] = [
    { id: '1', name: 'Instagram', isActive: true, category: 'social' }, 
    { id: '2', name: 'TikTok', isActive: true, category: 'entertainment' },
    { id: '3', name: 'Notion', isActive: false, category: 'utility' }, 
    { id: '4', name: 'YouTube', isActive: true, category: 'entertainment' },
    { id: '5', name: 'X / Twitter', isActive: true, category: 'social' },
    { id: '6', name: 'Safari', isActive: true, category: 'browsing' },
];

const INITIAL_WORKOUTS: FilterItem[] = [
    { id: 'w1', name: 'Heavy Lifting', isActive: true, category: 'strength' },
    { id: 'w2', name: 'Running', isActive: true, category: 'cardio' },
    { id: 'w3', name: 'Yoga', isActive: true, category: 'flexibility' },
    { id: 'w4', name: 'Calisthenics', isActive: true, category: 'strength' },
    { id: 'w5', name: 'Cycling', isActive: true, category: 'cardio' },
    { id: 'w6', name: 'Stretching', isActive: false, category: 'flexibility' },
];

const INITIAL_SLEEP: FilterItem[] = [
    { id: 's1', name: 'Deep Sleep', isActive: true, category: 'deep' },
    { id: 's2', name: 'Light Sleep', isActive: true, category: 'light' },
    { id: 's3', name: 'REM Sleep', isActive: true, category: 'rem' },
];

const INITIAL_PRODUCTIVITY: FilterItem[] = [
    { id: 'p1', name: 'Deep Work', isActive: true, category: 'deepWork' },
    { id: 'p2', name: 'Meetings', isActive: true, category: 'meetings' },
    { id: 'p3', name: 'Admin / Misc', isActive: true, category: 'admin' },
];

// --- HELPER LOGIC ---
const getTrendVisuals = (percentage: number) => {
    let color = '#8C8C8C'; 
    if (percentage <= -20) color = '#820014';       
    else if (percentage <= -10) color = '#CF1322';  
    else if (percentage < 0) color = '#FF4D4F';     
    else if (percentage === 0) color = '#8C8C8C';   
    else if (percentage < 10) color = '#52C41A';    
    else if (percentage < 20) color = '#389E0D';    
    else color = '#135200';                         

    const Icon = percentage > 0 ? ArrowUpRight : (percentage < 0 ? ArrowDownRight : ArrowRight);

    return { color, Icon };
};

// --- SUB-COMPONENTS ---

// Calendar Picker Modal
const CalendarPickerModal = ({ 
    currentDate, 
    onSelect, 
    onClose 
}: { 
    currentDate: Date, 
    onSelect: (d: Date) => void, 
    onClose: () => void 
}) => {
    const [viewDate, setViewDate] = useState(new Date(currentDate));

    // Generate Month Grid
    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay(); // 0 Sun
    
    // Adjust for Monday start
    const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; 
    const daysInMonth = getDaysInMonth(viewDate.getFullYear(), viewDate.getMonth());
    
    const days = Array.from({ length: 42 }, (_, i) => {
        const dayNum = i - startOffset + 1;
        if (dayNum > 0 && dayNum <= daysInMonth) return dayNum;
        return null;
    });

    const changeMonth = (delta: number) => {
        const newDate = new Date(viewDate);
        newDate.setMonth(newDate.getMonth() + delta);
        setViewDate(newDate);
    };

    const handleDayClick = (day: number) => {
        const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        onSelect(newDate);
        onClose();
    };

    return (
        <div className="absolute inset-0 z-[70] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200 rounded-3xl">
             <div className="w-full max-w-sm bg-[#121212] border border-white/10 rounded-2xl p-4 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white/5 rounded-lg text-neutral-400">
                        <ChevronLeft size={20} />
                    </button>
                    <span className="font-display font-bold text-white tracking-widest uppercase">
                        {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white/5 rounded-lg text-neutral-400">
                        <ChevronRight size={20} />
                    </button>
                </div>
                
                <div className="grid grid-cols-7 gap-1 mb-2">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                        <div key={i} className="text-center text-[10px] font-mono text-neutral-500 font-bold">{d}</div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {days.map((day, i) => {
                        if (!day) return <div key={i}></div>;
                        const isSelected = 
                            day === currentDate.getDate() && 
                            viewDate.getMonth() === currentDate.getMonth() && 
                            viewDate.getFullYear() === currentDate.getFullYear();
                        
                        return (
                            <button 
                                key={i}
                                onClick={() => handleDayClick(day)}
                                className={`
                                    h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-all
                                    ${isSelected 
                                        ? 'bg-ember text-black shadow-[0_0_15px_rgba(255,69,0,0.5)]' 
                                        : 'text-neutral-400 hover:bg-white/5 hover:text-white'}
                                `}
                            >
                                {day}
                            </button>
                        );
                    })}
                </div>

                <button onClick={onClose} className="w-full mt-4 py-3 bg-neutral-800 rounded-xl text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors">
                    Cancel
                </button>
             </div>
        </div>
    );
};

// Filter Config Modal
const FilterConfigModal = ({ 
    metric,
    items, 
    onToggle, 
    onClose 
}: { 
    metric: MetricType,
    items: FilterItem[], 
    onToggle: (id: string) => void, 
    onClose: () => void 
}) => {
    if (metric === 'Mood') return null; 

    const getLabels = () => {
        switch (metric) {
            case 'ScreenTime': return { title: 'App Filters', sub: 'Select UNPRODUCTIVE apps (Included)' };
            case 'Workout': return { title: 'Workout Filters', sub: 'Select WORKOUTS to include' };
            case 'Sleep': return { title: 'Sleep Stages', sub: 'Select STAGES to include' };
            case 'Activities': return { title: 'Work Filters', sub: 'Select CATEGORIES to include' };
            default: return { title: 'Filters', sub: 'Select items' };
        }
    };
    
    const { title, sub } = getLabels();

    return (
        <div className="absolute inset-0 bg-black/95 backdrop-blur-md z-[60] flex flex-col p-6 animate-in fade-in duration-200 rounded-3xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">
                        {title}
                    </h3>
                    <p className="text-neutral-500 text-xs font-mono mt-1">
                        {sub}
                    </p>
                </div>
                <button 
                    onClick={onClose}
                    className="p-2 bg-neutral-900 rounded-full hover:bg-neutral-800 border border-white/10 transition-colors"
                >
                    <X size={20} className="text-white" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
                {items.map(item => {
                    const isActive = item.isActive;
                    const label = isActive ? 'INCLUDED' : 'HIDDEN';
                    
                    let activeColor = 'text-neutral-200 bg-neutral-800 border-neutral-700';
                    if (metric === 'ScreenTime') activeColor = 'text-teal-400 bg-teal-500/20 border-teal-500/50';
                    else if (metric === 'Workout') activeColor = 'text-red-400 bg-red-500/20 border-red-500/50';
                    else if (metric === 'Sleep') activeColor = 'text-violet-400 bg-violet-500/20 border-violet-500/50';
                    else if (metric === 'Activities') activeColor = 'text-pink-400 bg-pink-500/20 border-pink-500/50';
                    
                    const inactiveColor = 'text-neutral-500 bg-neutral-800 border-white/5';

                    return (
                        <div key={item.id} className="flex items-center justify-between p-4 bg-[#121212] rounded-xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${isActive ? 'bg-white/10 text-white' : 'bg-neutral-800 text-neutral-500'}`}>
                                    {metric === 'ScreenTime' ? (
                                        item.category === 'social' ? <Hash size={18} /> :
                                        item.category === 'entertainment' ? <Youtube size={18} /> :
                                        item.category === 'browsing' ? <Monitor size={18} /> : <Briefcase size={18} />
                                    ) : metric === 'Workout' ? (
                                        item.category === 'strength' ? <Dumbbell size={18} /> :
                                        item.category === 'cardio' ? <Activity size={18} /> : <Heart size={18} />
                                    ) : metric === 'Activities' ? (
                                        item.category === 'deepWork' ? <Zap size={18} /> :
                                        item.category === 'meetings' ? <Briefcase size={18} /> : <Archive size={18} />
                                    ) : (
                                        <Moon size={18} />
                                    )}
                                </div>
                                <span className={`font-bold ${isActive ? 'text-neutral-200' : 'text-neutral-500'}`}>{item.name}</span>
                            </div>
                            <button 
                                onClick={() => onToggle(item.id)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all uppercase ${
                                    isActive ? activeColor : inactiveColor
                                }`}
                            >
                                {label}
                            </button>
                        </div>
                    );
                })}
            </div>
             <div className="mt-6 pt-6 border-t border-white/10">
                <button onClick={onClose} className="w-full py-3 bg-white text-black font-bold font-display uppercase tracking-widest rounded-xl hover:bg-neutral-200 transition-colors">
                    Done
                </button>
            </div>
        </div>
    );
};

const MetricSelector = ({ active, onSelect, onClose }: { active: MetricType, onSelect: (m: MetricType) => void, onClose: () => void }) => {
    return (
        <div className="absolute top-16 left-6 z-50 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl p-2 w-52 animate-in fade-in slide-in-from-top-2 duration-200">
            {[
                { id: 'XP', label: 'XP Gained', icon: Zap },
                { id: 'Activities', label: 'Activities', icon: Briefcase },
                { id: 'ScreenTime', label: 'Screen Time', icon: Smartphone },
                { id: 'Workout', label: 'Workout', icon: Dumbbell },
                { id: 'Sleep', label: 'Sleep', icon: Moon },
                { id: 'Mood', label: 'Mood', icon: Smile }
            ].map((opt) => (
                <button
                    key={opt.id}
                    onClick={() => { onSelect(opt.id as MetricType); onClose(); }}
                    className={`flex items-center gap-3 w-full p-3 rounded-lg text-sm font-bold transition-colors ${
                        active === opt.id 
                            ? 'bg-white/10 text-white' 
                            : 'text-neutral-500 hover:text-white hover:bg-white/5'
                    }`}
                >
                    <opt.icon size={16} className={active === opt.id ? 'text-ember' : ''} />
                    {opt.label}
                </button>
            ))}
        </div>
    );
};

const TickerHeader = ({ 
    metric, 
    setMetric, 
    toggleConfig,
    dataSeed // Pass seed to animate/change values slightly if needed
}: { 
    metric: MetricType, 
    setMetric: (m: MetricType) => void,
    toggleConfig: () => void,
    dataSeed: string
}) => {
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);

    // Generate pseudo-random values based on date seed to make it feel alive
    // Simple hash function for variation
    const hash = dataSeed.split('').reduce((a,b)=>a+b.charCodeAt(0),0);
    const varPerc = (hash % 20) - 10; // -10 to +10 variance

    const config = {
        XP: { 
            label: 'XP Gained', 
            value: 2450 + (hash % 500), 
            sub: 'Vol.', 
            color: 'text-blue-500', 
            bg: 'bg-blue-900/20 border-blue-500/20', 
            icon: ArrowUpRight,
            trend: 12 + Math.floor(varPerc)
        },
        ScreenTime: { 
            label: 'Screen Time', 
            value: `4h ${32 + (hash % 20)}m`, 
            sub: 'Avg.', 
            color: 'text-teal-400', 
            bg: 'bg-teal-900/20 border-teal-500/20', 
            icon: ArrowUpRight,
            trend: -5 + Math.floor(varPerc)
        },
        Workout: { 
            label: 'Workout', 
            value: `5h ${40 + (hash % 15)}m`, 
            sub: 'Total', 
            color: 'text-red-500', 
            bg: 'bg-red-900/20 border-red-500/20', 
            icon: ArrowUpRight,
            trend: 8 + Math.floor(varPerc)
        },
        Sleep: {
            label: 'Sleep Duration',
            value: `7h ${12 + (hash % 30)}m`,
            sub: 'Avg.',
            color: 'text-violet-400',
            bg: 'bg-violet-900/20 border-violet-500/20',
            icon: ArrowUpRight,
            trend: 4 + Math.floor(varPerc)
        },
        Activities: {
            label: 'Productivity',
            value: `6h ${15 + (hash % 45)}m`,
            sub: 'Total',
            color: 'text-pink-500',
            bg: 'bg-pink-900/20 border-pink-500/20',
            icon: ArrowUpRight,
            trend: 5 + Math.floor(varPerc)
        },
        Mood: {
            label: 'Avg Mood',
            value: (7.2 + (varPerc / 20)).toFixed(1),
            sub: 'Score',
            color: 'text-cyan-400',
            bg: 'bg-cyan-900/20 border-cyan-500/20',
            icon: ArrowUpRight,
            trend: 1 + Math.floor(varPerc)
        }
    }[metric];

    const { color: trendColor, Icon: TrendIcon } = getTrendVisuals(config.trend);
    const displayValue = metric === 'XP' ? `+${config.value.toLocaleString()}` : config.value;

    return (
        <div className="flex flex-col gap-1 mb-2 relative">
            <div className="flex items-center justify-between">
                <button 
                    onClick={() => setIsSelectorOpen(!isSelectorOpen)}
                    className="flex items-center gap-2 group self-start hover:text-white transition-colors"
                >
                    <span className="text-sm font-display font-bold text-neutral-400 group-hover:text-white tracking-widest uppercase flex items-center gap-1 transition-colors">
                        {config.label} <ChevronDown size={14} />
                    </span>
                </button>
                
                {metric !== 'Mood' && metric !== 'XP' && (
                    <button 
                        onClick={toggleConfig}
                        className="p-1.5 bg-neutral-800 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-700 transition-colors border border-white/5"
                    >
                        <Settings size={14} />
                    </button>
                )}
            </div>

            {isSelectorOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsSelectorOpen(false)} />
                    <MetricSelector active={metric} onSelect={setMetric} onClose={() => setIsSelectorOpen(false)} />
                </>
            )}
            
            <div className="flex items-end gap-3 mt-1">
                <span className="text-5xl font-mono font-bold text-white tracking-tighter tabular-nums drop-shadow-md">
                    {displayValue}
                </span>
                <div 
                    className="flex items-center gap-1 mb-2 px-2 py-0.5 rounded border transition-colors duration-300"
                    style={{
                        borderColor: `${trendColor}40`, 
                        backgroundColor: `${trendColor}1A`, 
                    }}
                >
                    <TrendIcon size={14} style={{ color: trendColor }} />
                    <span 
                        className="text-xs font-mono font-bold"
                        style={{ color: trendColor }}
                    >
                        {config.trend > 0 ? '+' : ''}{config.trend}%
                    </span>
                </div>
            </div>
            <span className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest mt-1">
                Last 30 Days {config.sub}
            </span>
        </div>
    );
};

const DayDetailModal = ({ data, metric, onClose }: { data: DayData, metric: MetricType, onClose: () => void }) => {
    const XP_ACTIVITIES = {
        work: { label: 'Deep Work', icon: Briefcase, color: '#1864AB' },
        workout: { label: 'Workout', icon: Dumbbell, color: '#339AF0' },
        focus: { label: 'Focus', icon: Zap, color: '#A5D8FF' },
    };

    const ST_ACTIVITIES = {
        social: { label: 'Social Media', icon: Hash, color: '#087F5B' }, 
        entertainment: { label: 'Entertainment', icon: Youtube, color: '#20C997' }, 
        browsing: { label: 'Browsing', icon: Monitor, color: '#63E6BE' }, 
    };

    const WO_ACTIVITIES = {
        strength: { label: 'Strength', icon: Dumbbell, color: '#C92A2A' }, 
        cardio: { label: 'Cardio', icon: Activity, color: '#FA5252' }, 
        flexibility: { label: 'Flexibility', icon: Heart, color: '#FF8787' }, 
    };

    const SLEEP_ACTIVITIES = {
        deep: { label: 'Deep Sleep', icon: Moon, color: '#364FC7' },
        rem: { label: 'REM', icon: Cloud, color: '#7950F2' },
        light: { label: 'Light Sleep', icon: Sun, color: '#E599F7' },
    };

    const ACT_ACTIVITIES = {
        deepWork: { label: 'Deep Work', icon: Zap, color: '#ec4899' },
        meetings: { label: 'Meetings', icon: Briefcase, color: '#be185d' },
        admin: { label: 'Admin', icon: Archive, color: '#fbcfe8' },
    };

    const MOOD_ACTIVITIES = {
        score: { label: 'Mood Score', icon: Smile, color: '#22d3ee' }
    };

    const ACTIVITIES = metric === 'XP' ? XP_ACTIVITIES : 
                       metric === 'ScreenTime' ? ST_ACTIVITIES : 
                       metric === 'Sleep' ? SLEEP_ACTIVITIES :
                       metric === 'Activities' ? ACT_ACTIVITIES :
                       metric === 'Mood' ? MOOD_ACTIVITIES : WO_ACTIVITIES;

    const formattedTotal = metric === 'XP' ? `${data.total} XP` : 
                           metric === 'Mood' ? `${data.total}/10` :
                           `${Math.floor(data.total / 60)}h ${data.total % 60}m`;

    return (
        <div className="absolute inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col p-6 animate-in fade-in duration-200 rounded-3xl">
             <div className="flex justify-between items-start mb-8">
                <div>
                    <h3 className="text-3xl font-display font-bold text-white uppercase tracking-wide">{data.name} Breakdown</h3>
                    <p className="text-neutral-500 font-mono text-sm mt-1">Total: <span className="text-white">{formattedTotal}</span></p>
                </div>
                <button 
                    onClick={onClose}
                    className="p-2 bg-neutral-900 rounded-full hover:bg-neutral-800 border border-white/10 transition-colors"
                >
                    <X size={20} className="text-white" />
                </button>
            </div>

            <div className="space-y-4 overflow-y-auto flex-1 no-scrollbar">
                {Object.entries(ACTIVITIES).map(([key, config]) => {
                    const value = (data as any)[key] || (metric === 'Mood' ? data.total : 0);
                    if (value === 0 && metric !== 'Mood') return null;
                    
                    const percent = metric === 'Mood' ? (value * 10) : Math.round((value / data.total) * 100);
                    const formattedValue = metric === 'XP' ? `${value} XP` : 
                                           metric === 'Mood' ? `${value}` : `${value} min`;
                    
                    return (
                        <div key={key} className="bg-[#121212] p-4 rounded-2xl border border-white/5 flex items-center gap-4">
                            <div 
                                className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/5"
                                style={{ backgroundColor: `${config.color}15`, color: config.color }}
                            >
                                <config.icon size={20} />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between mb-2">
                                    <span className="font-bold text-neutral-200">{config.label}</span>
                                    <span className="text-neutral-400 text-xs font-mono">{percent}%</span>
                                </div>
                                <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full rounded-full transition-all duration-500 ease-out"
                                        style={{ 
                                            width: `${percent}%`,
                                            backgroundColor: config.color,
                                            boxShadow: `0 0 10px ${config.color}40`
                                        }}
                                    />
                                </div>
                                <div className="text-right mt-1.5 text-xs text-neutral-500 font-mono">
                                    {formattedValue}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const NavigationControls = ({ 
    label, 
    onPrev, 
    onNext,
    onCalendar 
}: { 
    label: string, 
    onPrev: () => void, 
    onNext: () => void,
    onCalendar: () => void
}) => (
    <div className="flex items-center justify-between mt-6 px-1">
        <button onClick={onPrev} className="text-neutral-600 hover:text-white transition-colors p-1 bg-white/5 rounded-full"><ChevronLeft size={20} /></button>
        <div className="flex items-center gap-3 text-sm font-bold font-mono text-neutral-300 uppercase tracking-wider">
            {label}
        </div>
        <button onClick={onNext} className="text-neutral-600 hover:text-white transition-colors p-1 bg-white/5 rounded-full"><ChevronRight size={20} /></button>
        <button 
            onClick={onCalendar}
            className="ml-4 p-2 bg-[#1a1a1a] rounded-lg hover:bg-[#252525] transition-colors border border-white/5 group"
        >
            <Calendar size={16} className="text-ember group-hover:text-orange-400 transition-colors" />
        </button>
    </div>
);

const RangeSelector = ({ active, setActive }: { active: string, setActive: (r: string) => void }) => {
    const ranges = ['1W', '1M', '6M', '1Y', 'ALL'];
    return (
        <div className="grid grid-cols-5 gap-1 mt-6 bg-[#0E0E0E] p-1.5 rounded-xl border border-white/5">
            {ranges.map((r) => (
                <button
                    key={r}
                    onClick={() => setActive(r)}
                    className={`
                        text-[10px] font-bold py-2 rounded-lg transition-all font-mono
                        ${active === r 
                            ? 'bg-[#1F1F1F] text-white shadow-sm border border-white/10' 
                            : 'text-neutral-600 hover:text-neutral-400'}
                    `}
                >
                    {r}
                </button>
            ))}
        </div>
    );
};

// ... SovereigntyScore, MoodCorrelation, LostTime, SovereigntyInfoPage, HardNumbers 
// (Assuming these stay relatively same but abbreviated for XML clarity, need to ensure full content is returned)

const SovereigntyScore = ({ onClick }: { onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="w-full text-left bg-gradient-to-br from-[#1c1c1c] via-[#151515] to-[#0a0a0a] p-5 rounded-3xl border border-yellow-500/30 shadow-[0_0_40px_-10px_rgba(255,215,0,0.15)] relative overflow-hidden flex flex-col justify-between h-36 group transition-all duration-500 hover:border-yellow-500/50 hover:shadow-[0_0_50px_-5px_rgba(255,215,0,0.25)] active:scale-[0.98]"
    >
         <div className="absolute top-[-40%] right-[-40%] w-48 h-48 bg-yellow-500/20 blur-[60px] rounded-full pointer-events-none group-hover:bg-yellow-500/30 transition-all duration-700 mix-blend-screen"></div>
         <div className="flex justify-between items-start z-10 w-full">
            <span className="text-[10px] text-neutral-400 font-display font-bold tracking-widest uppercase w-20 leading-tight group-hover:text-yellow-100/90 transition-colors">Sovereignty Score</span>
            <ArrowUpRight size={14} className="text-neutral-700 group-hover:text-yellow-500 transition-colors" />
        </div>
        <div className="flex items-baseline gap-2 z-10 mt-1">
            <span className="text-4xl font-display font-bold text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.6)]">1.8</span>
            <span className="text-[10px] font-mono text-yellow-500/80 uppercase font-bold tracking-wider">Sovereign</span>
        </div>
        <div className="mt-auto w-full z-10 flex flex-col">
            <div className="relative w-full h-0 mb-2"> 
                <div 
                    className="absolute bottom-0 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-yellow-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] transition-all duration-1000"
                    style={{ left: '78%' }} 
                ></div>
            </div>
            <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden flex relative ring-1 ring-white/5">
                <div className="w-[35%] h-full bg-neutral-800"></div>
                <div className="w-[30%] h-full bg-gradient-to-r from-orange-900 to-yellow-600"></div>
                <div className="w-[15%] h-full bg-yellow-400 shadow-[0_0_15px_#FFD700]"></div>
            </div>
        </div>
    </button>
);

const MoodCorrelation = () => (
    <div className="bg-gradient-to-br from-[#1c1c1c] via-[#151515] to-[#0a0a0a] p-5 rounded-3xl border border-orange-500/30 shadow-[0_0_40px_-10px_rgba(249,115,22,0.15)] flex flex-col justify-between h-36 relative overflow-hidden group hover:border-orange-500/50 hover:shadow-[0_0_50px_-5px_rgba(249,115,22,0.25)] transition-all duration-500">
        <div className="absolute bottom-[-30%] left-[-30%] w-48 h-48 bg-orange-500/10 blur-[60px] rounded-full pointer-events-none group-hover:bg-orange-500/20 transition-all duration-700 mix-blend-screen"></div>
        <span className="text-[10px] text-neutral-400 font-display font-bold tracking-widest uppercase w-24 leading-tight z-10 group-hover:text-orange-100/90 transition-colors">Mood Correlation</span>
        <div className="z-10 flex flex-col mt-2">
            <span className="text-4xl font-display font-bold text-orange-400 drop-shadow-[0_0_20px_rgba(249,115,22,0.5)]">+22%</span>
            <p className="text-[11px] text-neutral-400 leading-tight mt-1 font-medium group-hover:text-neutral-300 transition-colors">increase in mood when you run.</p>
        </div>
        <div className="h-1.5 w-24 bg-neutral-900 rounded-full mt-auto mb-1 overflow-hidden z-10 ring-1 ring-white/5">
            <div className="h-full w-full bg-gradient-to-r from-orange-600 to-amber-500 shadow-[0_0_15px_rgba(249,115,22,0.8)]"></div>
        </div>
    </div>
);

const LostTime = () => (
    <div className="bg-gradient-to-r from-[#1c0505] to-[#0f0505] p-5 rounded-3xl border border-red-500/30 shadow-[0_0_40px_-10px_rgba(220,38,38,0.15)] flex items-center gap-5 relative overflow-hidden group hover:border-red-500/50 hover:shadow-[0_0_50px_-5px_rgba(220,38,38,0.3)] transition-all duration-500">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(220,38,38,0.1),transparent_70%)] pointer-events-none group-hover:opacity-150 transition-opacity"></div>
        <div className="p-3 bg-[#2a0505] rounded-full border border-red-500/40 text-red-500 shrink-0 z-10 shadow-[0_0_25px_rgba(220,38,38,0.3)] group-hover:scale-110 transition-transform duration-300">
            <AlertTriangle size={24} strokeWidth={2} />
        </div>
        <div className="flex flex-col z-10">
            <span className="text-[10px] font-display font-bold text-red-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_8px_rgba(220,38,38,0.5)]">Memento Mori</span>
            <p className="text-sm text-neutral-400 leading-relaxed font-medium">
                You have spent <strong className="text-white font-bold group-hover:text-red-100 transition-colors">14 days</strong> of your life scrolling since Jan 1st.
            </p>
        </div>
    </div>
);

const SovereigntyInfoPage = ({ onClose }: { onClose: () => void }) => (
    <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="w-full max-w-sm bg-[#121212] rounded-3xl border border-yellow-500/20 p-6 shadow-[0_0_50px_-10px_rgba(255,215,0,0.15)] relative">
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-neutral-900/50 rounded-full hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
            >
                <X size={18} />
            </button>
            <div className="mb-6">
                <h3 className="text-xl font-display font-bold text-yellow-500 uppercase tracking-wide flex items-center gap-2">
                    <Zap size={18} className="fill-yellow-500" />
                    Sovereignty Formula
                </h3>
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">v2.1.0 // Classified</span>
            </div>
             <div className="bg-[#0a0a0a] rounded-xl p-4 border border-white/5 font-mono text-sm text-center mb-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none"></div>
                <div className="relative z-10 flex flex-col gap-2 items-center justify-center py-2">
                   <div className="text-neutral-400 text-xs mb-1">Score Calculation</div>
                   <div className="flex items-center gap-2 text-lg font-bold">
                        <span className="text-yellow-500">S</span>
                        <span className="text-neutral-600">=</span>
                        <div className="flex flex-col items-center">
                            <span className="border-b border-neutral-700 px-2 pb-1 text-emerald-400">Vol <span className="text-neutral-600">×</span> Focus</span>
                            <span className="pt-1 text-red-400">Entropy <span className="text-xs text-neutral-600">+ 1</span></span>
                        </div>
                   </div>
                </div>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed font-medium">
                Your agency is calculated by dividing your <span className="text-emerald-400">Intentional Action</span> (Deep Work, Exercise) by your <span className="text-red-400">Digital Decay</span> (Social Media, Doomscrolling).
            </p>
        </div>
    </div>
);

const HardNumbers = ({ metric }: { metric: MetricType }) => {
    let data;
    if (metric === 'XP') {
        data = [
            { label: 'Total Vol', value: '12.4k' },
            { label: 'Daily Avg', value: '420 XP' }, 
            { label: 'Peak (Day)', value: '850 XP' }
        ];
    } else if (metric === 'ScreenTime') {
        data = [
            { label: 'Total Time', value: '31h 20m' },
            { label: 'Daily Avg', value: '4h 28m' }, 
            { label: 'Peak (Day)', value: '6h 12m' }
        ];
    } else if (metric === 'Workout') {
        data = [
            { label: 'Total Time', value: '5h 40m' },
            { label: 'Daily Avg', value: '48m' },
            { label: 'Peak (Day)', value: '1h 30m' }
        ];
    } else if (metric === 'Sleep') {
        data = [
            { label: 'Avg Duration', value: '7h 12m' },
            { label: 'Avg Deep', value: '1h 45m' },
            { label: 'Quality', value: '88%' }
        ];
    } else if (metric === 'Activities') {
        data = [
            { label: 'Deep Work', value: '24h 10m' },
            { label: 'Daily Avg', value: '5h 12m' },
            { label: 'Focus Score', value: '82%' }
        ];
    } else {
        data = [
            { label: 'Avg Mood', value: '7.2' },
            { label: 'Best Day', value: 'Fri' },
            { label: 'Stability', value: 'High' }
        ];
    }

    return (
        <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-white/5">
            {data.map((stat, i) => (
                <div key={i} className="bg-[#121212]/50 p-3 rounded-xl border border-white/5 flex flex-col shadow-sm">
                    <span className="text-[9px] text-neutral-500 uppercase tracking-wider font-semibold mb-1">{stat.label}</span>
                    <span className="text-sm font-mono font-bold text-neutral-200">{stat.value}</span>
                </div>
            ))}
        </div>
    );
};

// --- MAIN ANALYTICS VIEW ---

const AnalyticsView: React.FC = () => {
  const [metric, setMetric] = useState<MetricType>('XP');
  const [range, setRange] = useState('1W');
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);
  const [showSovereigntyInfo, setShowSovereigntyInfo] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  
  // Date Navigation State
  const [referenceDate, setReferenceDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  // App Config State (for Screen Time)
  const [apps, setApps] = useState<FilterItem[]>(INITIAL_APPS);
  // Workout Config State (for Workout)
  const [workouts, setWorkouts] = useState<FilterItem[]>(INITIAL_WORKOUTS);
  // Sleep Config State
  const [sleepStages, setSleepStages] = useState<FilterItem[]>(INITIAL_SLEEP);
  // Activities Config State
  const [activityFilters, setActivityFilters] = useState<FilterItem[]>(INITIAL_PRODUCTIVITY);

  // Date Logic Handlers
  const handleNavDate = (direction: -1 | 1) => {
      const newDate = new Date(referenceDate);
      if (range === '1W') {
          newDate.setDate(newDate.getDate() + (direction * 7));
      } else if (range === '1M') {
          newDate.setMonth(newDate.getMonth() + direction);
      } else {
          // For longer ranges, assume moving by 1 month for simplicity in demo
           newDate.setMonth(newDate.getMonth() + direction);
      }
      setReferenceDate(newDate);
  };

  const navLabel = useMemo(() => {
      if (range === '1W') {
          const start = getStartOfWeek(referenceDate);
          const end = getEndOfWeek(referenceDate);
          return `${formatDate(start)} — ${formatDate(end)}`;
      }
      if (range === '1M') {
          return referenceDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
      }
      return range; // Simplification for other ranges
  }, [range, referenceDate]);

  // Derived Seed for Data Randomization
  const dateSeed = useMemo(() => referenceDate.toISOString().split('T')[0] + range, [referenceDate, range]);

  const handleDayClick = (data: any) => {
      setSelectedDay(data as DayData);
  };

  const toggleConfigItem = (id: string) => {
      if (metric === 'ScreenTime') {
          setApps(prev => prev.map(app => 
              app.id === id ? { ...app, isActive: !app.isActive } : app
          ));
      } else if (metric === 'Workout') {
          setWorkouts(prev => prev.map(w => 
              w.id === id ? { ...w, isActive: !w.isActive } : w
          ));
      } else if (metric === 'Sleep') {
          setSleepStages(prev => prev.map(s => 
              s.id === id ? { ...s, isActive: !s.isActive } : s
          ));
      } else if (metric === 'Activities') {
          setActivityFilters(prev => prev.map(a => 
              a.id === id ? { ...a, isActive: !a.isActive } : a
          ));
      }
  };

  // Calculate Multipliers for Graph
  const categoryMultipliers = useMemo(() => {
      const multipliers: Record<string, number> = {};
      const calcRatio = (items: FilterItem[], cat: string) => {
          const catItems = items.filter(i => i.category === cat);
          if (catItems.length === 0) return 1;
          const activeItems = catItems.filter(i => i.isActive);
          return activeItems.length / catItems.length;
      };

      if (metric === 'ScreenTime') {
          ['social', 'entertainment', 'browsing'].forEach(cat => {
              multipliers[cat] = calcRatio(apps, cat);
          });
      } else if (metric === 'Workout') {
           ['strength', 'cardio', 'flexibility'].forEach(cat => {
               multipliers[cat] = calcRatio(workouts, cat);
           });
      } else if (metric === 'Sleep') {
          ['deep', 'light', 'rem'].forEach(cat => {
              multipliers[cat] = calcRatio(sleepStages, cat);
          });
      } else if (metric === 'Activities') {
          ['deepWork', 'meetings', 'admin'].forEach(cat => {
              multipliers[cat] = calcRatio(activityFilters, cat);
          });
      }
      return multipliers;
  }, [metric, apps, workouts, sleepStages, activityFilters]);

  const getCurrentItems = () => {
      switch(metric) {
          case 'ScreenTime': return apps;
          case 'Workout': return workouts;
          case 'Sleep': return sleepStages;
          case 'Activities': return activityFilters;
          default: return [];
      }
  };

  return (
    <div className="relative h-full w-full bg-gradient-to-b from-[#1e1e1e] via-[#121212] to-black">
        
        {/* SCROLLABLE CONTENT AREA */}
        <div className="h-full w-full overflow-y-auto no-scrollbar px-5 pt-8 pb-32">
            
            {/* CHART CONTAINER */}
            <div className="bg-gradient-to-b from-[#1a1a1a] to-[#0f0f0f] p-6 rounded-3xl border border-white/5 shadow-2xl mb-8 relative">
                <TickerHeader 
                    metric={metric} 
                    setMetric={setMetric} 
                    toggleConfig={() => setShowConfig(true)}
                    dataSeed={dateSeed}
                />
                
                <div className="mt-8 mb-4">
                    <AnalyticsChart 
                        range={range} 
                        metric={metric}
                        onDataClick={handleDayClick}
                        categoryMultipliers={categoryMultipliers} 
                        dateSeed={dateSeed}
                    />
                </div>

                <NavigationControls 
                    label={navLabel} 
                    onPrev={() => handleNavDate(-1)} 
                    onNext={() => handleNavDate(1)} 
                    onCalendar={() => setShowCalendar(true)}
                />
                
                <RangeSelector active={range} setActive={setRange} />
                
                <HardNumbers metric={metric} />

                {selectedDay && (
                    <DayDetailModal data={selectedDay} metric={metric} onClose={() => setSelectedDay(null)} />
                )}
                
                {showConfig && metric !== 'XP' && metric !== 'Mood' && (
                    <FilterConfigModal 
                        metric={metric}
                        items={getCurrentItems()} 
                        onToggle={toggleConfigItem} 
                        onClose={() => setShowConfig(false)} 
                    />
                )}
            </div>

            {/* LOWER DATA ISLANDS */}
            <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                    <SovereigntyScore onClick={() => setShowSovereigntyInfo(true)} />
                    <MoodCorrelation />
                </div>
                <LostTime />
            </div>
        </div>

        {/* FULL PAGE OVERLAYS */}
        {showSovereigntyInfo && (
            <SovereigntyInfoPage onClose={() => setShowSovereigntyInfo(false)} />
        )}

        {showCalendar && (
            <CalendarPickerModal 
                currentDate={referenceDate}
                onSelect={(d) => setReferenceDate(d)}
                onClose={() => setShowCalendar(false)}
            />
        )}
    </div>
  );
};

export default AnalyticsView;
