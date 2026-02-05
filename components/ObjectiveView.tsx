
import React, { useState, useEffect } from 'react';
import { ChevronLeft, Lock, Edit, CheckCircle, Clock, AlertTriangle, X, Save, Plus, Trash2, ShieldAlert } from 'lucide-react';
import { useUserStats, updateUserStat } from '../services/firebase';
import { MegaObjective } from '../types';

interface ObjectiveViewProps {
  onBack: () => void;
}

const ObjectiveView: React.FC<ObjectiveViewProps> = ({ onBack }) => {
  const { stats } = useUserStats();
  
  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  
  // Delete Confirmation State
  const [objectiveToDelete, setObjectiveToDelete] = useState<number | null>(null);
  const [deleteCountdown, setDeleteCountdown] = useState(10);

  // Local Temp State for Editing
  const [tempTitle, setTempTitle] = useState(stats.objectiveTitle || "OBJECTIVE");
  const [localObjectives, setLocalObjectives] = useState<MegaObjective[]>([]);

  // Sync local state with loaded stats when initialized or stats change (and not editing)
  useEffect(() => {
    if (stats.objectiveTitle) {
        setTempTitle(stats.objectiveTitle);
    }
    if (stats.megaObjectives) {
        setLocalObjectives(stats.megaObjectives);
    }
  }, [stats, isEditing]);

  // Timer for Delete Countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (objectiveToDelete !== null && deleteCountdown > 0) {
        interval = setInterval(() => {
            setDeleteCountdown((prev) => prev - 1);
        }, 1000);
    }
    return () => clearInterval(interval);
  }, [objectiveToDelete, deleteCountdown]);

  // Handle "Unlock" action
  const handleUnlockEdit = () => {
    if (confirmText === 'CHANGE OBJECTIVES') {
      setIsEditing(true);
      setShowConfirmation(false);
      setConfirmText('');
      // Explicitly set local state again to ensure freshness
      setLocalObjectives(stats.megaObjectives || []);
    }
  };

  // --- OBJECTIVE MANAGEMENT HANDLERS ---
  
  const handleAddObjective = () => {
      const newId = Date.now();
      const newObj: MegaObjective = {
          id: newId,
          title: "",
          description: "New operational requirement",
          status: 'locked'
      };
      setLocalObjectives([...localObjectives, newObj]);
  };

  const initiateRemoveObjective = (id: number) => {
      setObjectiveToDelete(id);
      setDeleteCountdown(10);
  };

  const confirmRemoveObjective = () => {
      if (objectiveToDelete !== null) {
        setLocalObjectives(localObjectives.filter(obj => obj.id !== objectiveToDelete));
        setObjectiveToDelete(null);
      }
  };

  const cancelRemoveObjective = () => {
      setObjectiveToDelete(null);
      setDeleteCountdown(10);
  };

  const handleUpdateObjective = (id: number, field: keyof MegaObjective, value: string) => {
      setLocalObjectives(localObjectives.map(obj => 
          obj.id === id ? { ...obj, [field]: value } : obj
      ));
  };

  const cycleStatus = (id: number) => {
      if (!isEditing) return;
      const statuses: ('locked' | 'in-progress' | 'completed')[] = ['locked', 'in-progress', 'completed'];
      setLocalObjectives(localObjectives.map(obj => {
          if (obj.id === id) {
              const currentIdx = statuses.indexOf(obj.status);
              const nextStatus = statuses[(currentIdx + 1) % statuses.length];
              return { ...obj, status: nextStatus };
          }
          return obj;
      }));
  };

  // Handle Save action
  const handleSave = async () => {
    // In a real app, this writes to Firebase
    // For the demo to feel responsive even if updateDoc is mocked:
    // We update the stats directly via the hook logic (simulated)
    await updateUserStat({ 
        objectiveTitle: tempTitle,
        megaObjectives: localObjectives 
    });
    
    // Force local state update simulation for the demo if offline
    // (In production, onSnapshot would handle this)
    stats.objectiveTitle = tempTitle;
    stats.megaObjectives = localObjectives;
    
    setIsEditing(false);
  };
  
  // Mock Data configuration for the view
  const daysLeft = 42;
  const deadlineDate = "DEC 31, 2024";

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] relative overflow-hidden font-sans">
      {/* Background Atmosphere */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-ember/5 to-transparent pointer-events-none z-0"></div>
      
      {/* Dynamic Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-20"></div>

      {/* Header */}
      <div className="px-6 pt-12 pb-4 flex justify-between items-center z-10 shrink-0">
          <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group">
            <div className="p-1.5 rounded-lg border border-white/5 bg-[#1a1a1a] group-hover:border-white/20 transition-colors shadow-lg">
                 <ChevronLeft size={18} />
            </div>
            <span className="font-display font-bold text-xs tracking-widest uppercase group-hover:text-ember transition-colors">Return</span>
          </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-40 no-scrollbar z-10 flex flex-col gap-8">
        
        {/* Main Title & Progress */}
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <span className="w-1.5 h-1.5 bg-ember rounded-full animate-pulse shadow-[0_0_8px_#FF4500]"></span>
                    <h2 className="text-xs text-ember font-mono font-bold tracking-widest uppercase">Current Mission</h2>
                </div>
                
                {isEditing ? (
                  <div className="relative">
                      <input 
                        type="text" 
                        value={tempTitle}
                        onChange={(e) => setTempTitle(e.target.value)}
                        className="w-full bg-transparent text-3xl font-display font-bold text-white tracking-wide leading-tight uppercase border-b-2 border-ember focus:outline-none focus:border-white transition-colors placeholder-neutral-700 py-2"
                        placeholder="ENTER MISSION NAME"
                        autoFocus
                      />
                      <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-ember font-mono uppercase tracking-widest pointer-events-none animate-pulse">EDITING</span>
                  </div>
                ) : (
                  <h1 className="text-4xl font-display font-bold text-white tracking-wide leading-none uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] break-words">
                      {stats.objectiveTitle || "OBJECTIVE"}
                  </h1>
                )}
            </div>

            {/* Progress Card */}
            <div className="w-full bg-[#121212] rounded-3xl p-6 border border-white/5 relative overflow-hidden shadow-[0_0_40px_-10px_rgba(255,69,0,0.15)] group">
                 {/* Internal Gradient Glow */}
                 <div className="absolute inset-0 bg-gradient-to-br from-ember/5 via-transparent to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-500"></div>
                 
                 <div className="relative z-10">
                     <div className="flex justify-between items-end mb-5">
                         <div className="flex flex-col">
                            <span className="text-neutral-500 text-[10px] font-mono uppercase tracking-widest mb-1">Completion Status</span>
                            <div className="flex items-baseline gap-1">
                                 <span className="text-6xl font-display font-bold text-white tracking-tighter drop-shadow-md">{stats.objectiveProgress}%</span>
                            </div>
                         </div>
                         <div className="text-right flex flex-col items-end">
                            <span className="text-neutral-500 text-[10px] font-mono uppercase block mb-2">{deadlineDate}</span>
                            <div className="flex items-center gap-2 text-ember font-bold bg-[#1a0505] px-3 py-1.5 rounded-lg border border-ember/20 shadow-[0_0_15px_-5px_rgba(255,69,0,0.3)]">
                                <Clock size={14} className="animate-pulse" />
                                <span className="text-xs tracking-wider">{daysLeft} DAYS LEFT</span>
                            </div>
                         </div>
                     </div>

                     {/* Bar */}
                     <div className="w-full h-4 bg-black/50 rounded-full overflow-hidden border border-white/5 box-border p-[2px]">
                        <div 
                            className="h-full rounded-full bg-gradient-to-r from-orange-900 via-ember to-yellow-500 shadow-[0_0_20px_rgba(255,69,0,0.5)] relative"
                            style={{ width: `${stats.objectiveProgress}%` }}
                        >
                            <div className="absolute right-0 top-0 h-full w-1 bg-white/50 blur-[2px]"></div>
                        </div>
                     </div>
                 </div>
            </div>
        </div>

        {/* Mega Objectives List */}
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
            <div className="flex justify-between items-end mb-5 px-1">
                <h3 className="text-lg font-display font-bold text-white tracking-widest flex items-center gap-2">
                    MEGA OBJECTIVES
                </h3>
                <span className="text-[9px] text-neutral-400 font-mono uppercase bg-neutral-900 px-2 py-1 rounded border border-white/5">
                    {localObjectives.filter(o => o.status === 'completed').length} / {localObjectives.length} DONE
                </span>
            </div>
            
            <div className="relative">
                {/* Vertical Connector Line */}
                <div className="absolute left-[27px] top-6 bottom-6 w-0.5 bg-neutral-800 -z-10"></div>

                <div className="space-y-4">
                    {localObjectives.map((obj) => (
                        <div 
                            key={obj.id}
                            className={`
                                relative p-5 rounded-2xl border flex items-center gap-5 group overflow-hidden transition-all duration-300
                                ${isEditing 
                                    ? 'bg-[#1a1a1a] border-white/20' 
                                    : obj.status === 'locked' 
                                        ? 'bg-[#0f0f0f]/80 border-white/5 opacity-70 grayscale' 
                                        : obj.status === 'completed'
                                            ? 'bg-emerald-950/10 border-emerald-500/20'
                                            : 'bg-[#161616] border-ember/30 shadow-[0_0_20px_-5px_rgba(255,69,0,0.15)]'
                                }
                            `}
                        >
                            {/* Status Icon / Cycle Button */}
                            <button 
                                onClick={() => cycleStatus(obj.id)}
                                disabled={!isEditing}
                                className={`
                                    w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0 shadow-lg relative z-10 transition-all
                                    ${obj.status === 'completed' ? 'bg-emerald-500 text-black border-emerald-400' : 
                                      obj.status === 'locked' ? 'bg-[#1a1a1a] border-neutral-700 text-neutral-600' :
                                      'bg-black border-ember text-ember'
                                    }
                                    ${isEditing ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}
                                `}
                            >
                                {obj.status === 'completed' ? <CheckCircle size={20} strokeWidth={3} /> :
                                 obj.status === 'locked' ? <Lock size={16} /> :
                                 <div className="w-3 h-3 bg-ember rounded-full shadow-[0_0_10px_#FF4500] animate-pulse"></div>
                                }
                            </button>
                            
                            {/* Content Area */}
                            <div className="flex-1 relative z-10 min-w-0">
                                {isEditing ? (
                                    <div className="flex flex-col gap-2">
                                        <input 
                                            type="text" 
                                            value={obj.title}
                                            onChange={(e) => handleUpdateObjective(obj.id, 'title', e.target.value)}
                                            placeholder="Objective Title"
                                            className="bg-black/50 border border-white/10 rounded px-2 py-1 text-sm font-bold font-display uppercase text-white focus:border-ember focus:outline-none w-full"
                                        />
                                        <input 
                                            type="text" 
                                            value={obj.description}
                                            onChange={(e) => handleUpdateObjective(obj.id, 'description', e.target.value)}
                                            placeholder="Details..."
                                            className="bg-black/50 border border-white/10 rounded px-2 py-1 text-[10px] font-mono uppercase text-neutral-400 focus:border-ember focus:outline-none w-full"
                                        />
                                    </div>
                                ) : (
                                    <>
                                        <h4 className={`font-bold text-sm tracking-wide font-display uppercase ${obj.status === 'locked' ? 'text-neutral-500' : 'text-white'}`}>
                                            {obj.title}
                                        </h4>
                                        <p className="text-[10px] text-neutral-500 font-mono mt-1 uppercase tracking-wider truncate">
                                            {obj.description}
                                        </p>
                                    </>
                                )}
                            </div>

                            {/* Delete Button (Edit Mode Only) */}
                            {isEditing && (
                                <button 
                                    onClick={() => initiateRemoveObjective(obj.id)}
                                    className="p-2 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 hover:text-red-400 transition-colors border border-red-500/20 z-10"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}

                            {/* Active Indicator (View Mode) */}
                            {!isEditing && obj.status === 'in-progress' && (
                                <div className="absolute right-0 top-0 bottom-0 w-1 bg-ember"></div>
                            )}
                        </div>
                    ))}

                    {/* Add Button (Edit Mode Only) */}
                    {isEditing && (
                        <button 
                            onClick={handleAddObjective}
                            className="w-full py-4 rounded-2xl border border-emerald-500/30 bg-emerald-900/10 hover:bg-emerald-900/20 text-emerald-500 flex items-center justify-center gap-2 group transition-all duration-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                        >
                            <div className="p-1 rounded bg-emerald-500/20 group-hover:bg-emerald-500 text-emerald-500 group-hover:text-black transition-colors">
                                <Plus size={16} strokeWidth={3} />
                            </div>
                            <span className="font-display font-bold tracking-widest uppercase text-xs">Add Objective</span>
                        </button>
                    )}
                </div>
            </div>
        </div>

        {/* Change Objectives / Save Button */}
        <div className="mt-2 flex justify-center pb-8 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            {isEditing ? (
                 <button 
                    onClick={handleSave}
                    className="relative group overflow-hidden px-8 py-4 bg-ember/10 rounded-xl border border-ember/50 hover:bg-ember/20 hover:border-ember transition-all duration-300 w-full shadow-[0_0_30px_rgba(255,69,0,0.3)]"
                 >
                    <div className="flex items-center justify-center gap-3">
                        <Save size={18} className="text-ember animate-bounce" />
                        <span className="text-xs font-display font-bold text-ember tracking-[0.2em] uppercase">
                            Commit New Protocol
                        </span>
                    </div>
                 </button>
            ) : (
                <button 
                    onClick={() => setShowConfirmation(true)}
                    className="relative group overflow-hidden px-8 py-4 bg-transparent rounded-xl border border-white/10 hover:border-white/30 transition-all duration-300 active:scale-95"
                >
                    <div className="absolute inset-0 bg-white/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    
                    <div className="relative flex items-center gap-3">
                        <Edit size={16} className="text-neutral-500 group-hover:text-ember transition-colors" />
                        <span className="text-xs font-display font-bold text-neutral-400 group-hover:text-white tracking-[0.2em] uppercase transition-colors">
                            Change Objectives
                        </span>
                    </div>
                </button>
            )}
        </div>

      </div>

      {/* CONFIRMATION MODAL (EDIT MODE UNLOCK) */}
      {showConfirmation && (
        <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-[#121212] border border-red-500/30 rounded-3xl p-6 shadow-[0_0_50px_-10px_rgba(220,38,38,0.2)] relative overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50"></div>
                
                <button 
                    onClick={() => { setShowConfirmation(false); setConfirmText(''); }} 
                    className="absolute top-4 right-4 text-neutral-500 hover:text-white transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="flex flex-col items-center text-center gap-4 mb-6 mt-2">
                    <div className="p-4 bg-red-900/10 rounded-full border border-red-500/20 text-red-500 shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                        <AlertTriangle size={28} />
                    </div>
                    <div>
                        <h3 className="text-xl font-display font-bold text-white uppercase tracking-wider">Confirm Resolve</h3>
                        <p className="text-neutral-400 text-xs mt-3 leading-relaxed font-medium">
                            Changing your path requires conviction.<br/>To proceed, type the confirmation phrase below exactly.
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-black/50 p-3 rounded-xl border border-white/10 text-center select-none">
                        <span className="font-mono font-bold text-red-500 tracking-[0.2em] text-xs">CHANGE OBJECTIVES</span>
                    </div>

                    <input 
                        type="text" 
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        placeholder="TYPE PHRASE HERE..."
                        className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl px-4 py-4 text-center text-white font-mono text-sm focus:border-red-500 focus:shadow-[0_0_15px_rgba(220,38,38,0.2)] focus:outline-none transition-all uppercase placeholder-neutral-700"
                    />

                    <button 
                        onClick={handleUnlockEdit}
                        disabled={confirmText !== 'CHANGE OBJECTIVES'}
                        className={`w-full py-4 rounded-xl font-display font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                            confirmText === 'CHANGE OBJECTIVES' 
                            ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:bg-red-500 hover:scale-[1.02]' 
                            : 'bg-neutral-800 text-neutral-600 cursor-not-allowed'
                        }`}
                    >
                        {confirmText === 'CHANGE OBJECTIVES' ? <Lock size={14} className="text-white/50" /> : <Lock size={14} />}
                        Unlock Protocol
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL (10s TIMER) */}
      {objectiveToDelete !== null && (
        <div className="absolute inset-0 z-[60] bg-black/95 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-[#0a0a0a] border border-red-600/50 rounded-3xl p-8 shadow-[0_0_80px_-20px_rgba(220,38,38,0.5)] relative overflow-hidden flex flex-col items-center text-center">
                
                {/* Background Pulse Animation */}
                <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none"></div>

                <div className="mb-6 relative">
                    <div className="absolute inset-0 bg-red-500/30 blur-xl rounded-full animate-pulse"></div>
                    <ShieldAlert size={64} className="text-red-500 relative z-10" />
                </div>
                
                <h3 className="text-2xl font-display font-bold text-white uppercase tracking-widest mb-2">
                    Abort Objective?
                </h3>
                <p className="text-neutral-400 text-xs font-mono mb-8 uppercase tracking-wide leading-relaxed max-w-[250px]">
                    Quitting becomes a habit. <br/>
                    Are you certain you want to remove this directive?
                </p>

                {/* Countdown Timer Display */}
                <div className="mb-8 font-mono text-5xl font-bold tabular-nums text-red-500 drop-shadow-[0_0_15px_rgba(220,38,38,0.8)]">
                    {deleteCountdown > 0 ? `00:${deleteCountdown.toString().padStart(2, '0')}` : "00:00"}
                </div>

                <div className="flex flex-col gap-3 w-full">
                    <button 
                        onClick={confirmRemoveObjective}
                        disabled={deleteCountdown > 0}
                        className={`w-full py-4 rounded-xl font-display font-bold tracking-[0.2em] uppercase transition-all duration-300 border ${
                            deleteCountdown > 0 
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-600 cursor-not-allowed' 
                            : 'bg-red-600 border-red-500 text-white shadow-[0_0_30px_rgba(220,38,38,0.5)] hover:scale-[1.02] hover:bg-red-500'
                        }`}
                    >
                        {deleteCountdown > 0 ? "Wait to Confirm" : "Yes, Delete It"}
                    </button>
                    
                    <button 
                        onClick={cancelRemoveObjective}
                        className="w-full py-3 rounded-xl font-display font-bold tracking-[0.2em] uppercase text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default ObjectiveView;
