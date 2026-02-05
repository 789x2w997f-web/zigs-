
import React, { useState } from 'react';
import { ChevronLeft, Calendar, CheckCircle2, XCircle, Trophy, TrendingUp, History, Filter } from 'lucide-react';
import { useUserStats } from '../services/firebase';

const HistoryView: React.FC = () => {
  const { stats } = useUserStats();
  const [filter, setFilter] = useState<'all' | 'complete' | 'failed'>('all');

  const historyData = stats.history || [];

  const filteredData = historyData.filter(item => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  const totalXP = historyData.reduce((acc, curr) => acc + curr.xpEarned, 0);
  const successRate = historyData.length > 0 
    ? Math.round((historyData.filter(i => i.status === 'complete').length / historyData.length) * 100)
    : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10';
      case 'failed': return 'text-red-500 border-red-500/30 bg-red-500/10';
      case 'partial': return 'text-amber-500 border-amber-500/30 bg-amber-500/10';
      default: return 'text-neutral-500 border-neutral-500/30 bg-neutral-500/10';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] relative overflow-hidden font-sans">
       {/* Background Atmosphere */}
       <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-b from-emerald-900/10 to-transparent pointer-events-none rounded-full blur-[100px]"></div>

      {/* Header */}
      <div className="px-6 pt-12 pb-4 flex justify-between items-center z-10 shrink-0">
          <div>
            <h2 className="text-xs text-emerald-500 font-bold tracking-widest uppercase mb-0.5">Beltion</h2>
            <h1 className="text-2xl font-display font-bold text-white tracking-wide flex items-center gap-2">
              <History className="text-white" size={24} />
              LOGS
            </h1>
          </div>
          
          <div className="flex gap-2">
            <button 
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${filter === 'all' ? 'bg-white text-black border-white' : 'bg-transparent text-neutral-500 border-neutral-800'}`}
            >
                All
            </button>
            <button 
                onClick={() => setFilter(filter === 'complete' ? 'all' : 'complete')}
                className={`p-2 rounded-lg border transition-all ${filter === 'complete' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' : 'bg-transparent border-neutral-800 text-neutral-500'}`}
            >
                <CheckCircle2 size={14} />
            </button>
          </div>
      </div>

      {/* Summary Cards */}
      <div className="px-6 grid grid-cols-2 gap-4 mb-6 z-10 shrink-0">
        <div className="bg-[#121212] p-4 rounded-2xl border border-white/5 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-10">
                <Trophy size={40} className="text-emerald-500" />
             </div>
             <div className="relative z-10">
                <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest mb-1">Total XP Earned</p>
                <p className="text-2xl font-display font-bold text-white">{totalXP.toLocaleString()}</p>
             </div>
        </div>
        <div className="bg-[#121212] p-4 rounded-2xl border border-white/5 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 p-3 opacity-10">
                <TrendingUp size={40} className="text-emerald-500" />
             </div>
             <div className="relative z-10">
                <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest mb-1">Success Rate</p>
                <p className="text-2xl font-display font-bold text-white">{successRate}%</p>
             </div>
        </div>
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto px-6 pb-40 no-scrollbar z-10">
        <div className="relative border-l border-white/10 ml-3 space-y-6 pb-6">
            {filteredData.length === 0 ? (
                <div className="pl-8 pt-4 text-neutral-600 font-mono text-xs uppercase tracking-widest">
                    No logs found.
                </div>
            ) : (
                filteredData.map((item) => {
                    const colors = getStatusColor(item.status);
                    
                    return (
                        <div key={item.id} className="relative pl-8 group animate-in slide-in-from-bottom-4 duration-500">
                            {/* Timeline Node */}
                            <div className={`
                                absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full border-2 bg-[#0a0a0a] z-10
                                ${item.status === 'complete' ? 'border-emerald-500' : item.status === 'failed' ? 'border-red-500' : 'border-amber-500'}
                            `}></div>

                            <div className="bg-[#121212] rounded-xl border border-white/5 p-4 hover:border-white/10 transition-colors group-hover:bg-[#161616]">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">{item.date}</span>
                                        <h3 className="text-white font-bold text-base font-display tracking-wide">{item.title}</h3>
                                    </div>
                                    <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${colors}`}>
                                        {item.status}
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between mt-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] text-neutral-500 font-mono uppercase">XP Gained</span>
                                            <span className={`text-sm font-bold font-mono ${item.status === 'failed' ? 'text-neutral-600' : 'text-white'}`}>
                                                {item.xpEarned > 0 ? '+' : ''}{item.xpEarned}
                                            </span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[9px] text-neutral-500 font-mono uppercase">Efficiency</span>
                                            <span className={`text-sm font-bold font-mono ${item.efficiency >= 90 ? 'text-emerald-400' : 'text-neutral-400'}`}>
                                                {item.efficiency}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                {item.notes && (
                                    <div className="mt-3 pt-3 border-t border-white/5">
                                        <p className="text-xs text-neutral-400 italic">"{item.notes}"</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })
            )}
        </div>
        
        {/* Footer text */}
        <div className="text-center mt-6">
            <span className="text-[9px] font-mono text-neutral-600 uppercase tracking-widest">End of Log</span>
        </div>
      </div>
    </div>
  );
};

export default HistoryView;
