
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Calendar as CalendarIcon, Camera, X, Check, AlertTriangle, ScanLine } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  type: 'gym' | 'work' | 'other';
  date: string;
  startTime: string; // HH:mm
  durationMinutes: number;
  xp: number;
  isPenalty?: boolean;
}

interface ActivitiesViewProps {
  onBack: () => void;
}

// --- MOCK DATA ---
const MOCK_EVENTS: CalendarEvent[] = [
  { id: '1', title: 'Gym', type: 'gym', date: '2024-10-15', startTime: '10:00', durationMinutes: 60, xp: 50 },
  { id: '2', title: 'Study', type: 'work', date: '2024-10-15', startTime: '13:00', durationMinutes: 120, xp: -100, isPenalty: true },
  { id: '3', title: 'Gym', type: 'gym', date: '2024-10-17', startTime: '18:00', durationMinutes: 45, xp: 50 },
  { id: '4', title: 'Deep Work', type: 'work', date: '2024-10-18', startTime: '09:00', durationMinutes: 180, xp: 150 },
  { id: '5', title: 'Run', type: 'gym', date: '2024-10-14', startTime: '07:00', durationMinutes: 30, xp: 30 },
  // Events for Week View visualization
  { id: '6', title: 'Study', type: 'work', date: '2024-10-16', startTime: '11:00', durationMinutes: 90, xp: -100, isPenalty: true },
];

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// Extended hours to ensure full coverage up to midnight
const HOURS = ['6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM', '12 AM'];
const ROW_HEIGHT = 48; 

const ActivitiesView: React.FC<ActivitiesViewProps> = ({ onBack }) => {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [activeEvent, setActiveEvent] = useState<boolean>(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  // Camera State
  const videoRef = useRef<HTMLVideoElement>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'success' | 'fail'>('idle');

  // Randomize active event on mount (50% chance)
  useEffect(() => {
    setActiveEvent(Math.random() > 0.5);
  }, []);

  // --- CAMERA LOGIC ---
  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
    setVerifyStatus('idle');
  };

  const takePicture = () => {
    setVerifying(true);
    // Simulate verification delay
    setTimeout(() => {
      setVerifying(false);
      setVerifyStatus('success');
      // Close camera after success message
      setTimeout(() => {
        stopCamera();
        setActiveEvent(false); // Clear the active event
      }, 2000);
    }, 1500);
  };

  // --- RENDER HELPERS ---

  const renderMonthView = () => {
    // Simplified 30-day grid for demo
    const days = Array.from({ length: 30 }, (_, i) => i + 1);
    
    return (
      <div className="grid grid-cols-7 gap-1 mt-4 mb-2">
        {WEEK_DAYS.map(day => (
          <div key={day} className="text-center text-[10px] text-neutral-500 font-mono py-1">{day}</div>
        ))}
        
        {/* Empty cells for offset (assuming month starts on Tuesday) */}
        <div className="h-16 bg-transparent"></div>
        <div className="h-16 bg-transparent"></div>

        {days.map(day => {
          const dateStr = `2024-10-${day.toString().padStart(2, '0')}`;
          const dayEvents = MOCK_EVENTS.filter(e => e.date === dateStr);
          const isToday = day === 15;

          return (
            <div 
              key={day} 
              className={`
                h-16 rounded-lg border flex flex-col items-center py-1 relative overflow-hidden
                ${isToday 
                  ? 'bg-neutral-800 border-ember/50 shadow-[0_0_10px_rgba(255,69,0,0.2)]' 
                  : 'bg-[#121212] border-white/5 text-neutral-400'}
              `}
            >
              <span className={`text-xs font-bold mb-1 ${isToday ? 'text-ember' : ''}`}>{day}</span>
              <div className="flex flex-col gap-1 w-full px-1">
                {dayEvents.slice(0, 3).map(ev => (
                   <div key={ev.id} className="flex items-center gap-1 w-full">
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${ev.type === 'gym' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                      <span className="text-[7px] font-mono uppercase text-neutral-300 truncate leading-none">{ev.title}</span>
                   </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    // Total height calculation to force page scroll
    // (HOURS.length) * ROW_HEIGHT
    const totalHeight = HOURS.length * ROW_HEIGHT;

    return (
      <div className="flex mt-4 border border-white/5 rounded-xl bg-[#080808] relative">
        {/* Time Column */}
        <div className="w-10 shrink-0 border-r border-white/5 bg-[#0c0c0c] flex flex-col z-20">
          {/* Header Spacer */}
          <div className="h-8 border-b border-white/5 bg-[#0c0c0c] shrink-0"></div>
          
          {/* Times */}
          <div className="flex flex-col pb-0">
              {HOURS.map((hour, i) => (
                <div key={hour} className="border-b border-white/5 text-[8px] text-neutral-500 font-mono flex items-center justify-center relative box-border" style={{ height: ROW_HEIGHT }}>
                  <span className="-translate-y-1/2 absolute top-0 bg-[#0c0c0c] px-0.5">{hour}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Grid Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Days Header */}
          <div className="h-8 border-b border-white/5 bg-[#0c0c0c] grid grid-cols-7 shrink-0">
             {WEEK_DAYS.map((day, i) => (
                <div key={day} className="border-r border-white/5 flex flex-col items-center justify-center last:border-r-0">
                  <span className={`text-[8px] font-bold ${i === 2 ? 'text-ember' : 'text-neutral-500'}`}>{day.charAt(0)}</span>
                  <span className={`text-[8px] leading-none ${i === 2 ? 'text-white font-bold' : 'text-neutral-600'}`}>{13 + i}</span>
                </div>
             ))}
          </div>

          {/* Grid Body */}
          <div className="relative">
             {/* Background Grid Lines (Horizontal) */}
             <div className="flex flex-col">
                {HOURS.map((h, i) => (
                   <div key={i} className="border-b border-white/5 w-full box-border" style={{ height: ROW_HEIGHT }}></div>
                ))}
             </div>
             
             {/* Vertical Lines */}
             <div className="absolute inset-0 z-0 grid grid-cols-7 h-full pointer-events-none">
                {Array.from({ length: 7 }).map((_, i) => (
                   <div key={i} className="border-r border-white/5 h-full last:border-r-0"></div>
                ))}
             </div>

             {/* Events Layer */}
             <div className="absolute inset-0 z-10 grid grid-cols-7 h-full pointer-events-none">
                {/* Tue 10 AM Event (Index 2, Row 2) */}
                <div className="col-start-3 relative h-full">
                    <div 
                        className="absolute w-[90%] left-[5%] bg-ember/20 border border-ember rounded text-[8px] p-1 text-ember flex flex-col items-center justify-center pointer-events-auto"
                        style={{ top: ROW_HEIGHT * 2, height: ROW_HEIGHT / 2 }} // 10AM start, 1hr duration (assuming row is 2hr)
                    >
                        <span className="font-bold truncate w-full text-center">Gym</span>
                    </div>
                </div>

                {/* Wed 11 AM Event (Index 3, Row 2.5) */}
                <div className="col-start-4 relative h-full">
                    <div 
                        className="absolute w-[90%] left-[5%] bg-red-900/20 border border-red-500 rounded text-[8px] p-1 text-red-500 flex flex-col items-center justify-center pointer-events-auto"
                        style={{ top: ROW_HEIGHT * 2.5, height: ROW_HEIGHT * 0.75 }} // 11AM start
                    >
                        <span className="font-bold truncate w-full text-center">Study</span>
                    </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  if (isCameraOpen) {
    return (
      <div className="fixed inset-0 z-[60] bg-black flex flex-col">
         {/* Camera Viewfinder */}
         <div className="relative flex-1 bg-black overflow-hidden">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="absolute inset-0 w-full h-full object-cover"
            />
            
            {/* Overlay UI */}
            <div className="absolute inset-0 border-[40px] border-black/50 pointer-events-none"></div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <ScanLine size={250} className="text-white/30 animate-pulse" strokeWidth={1} />
            </div>

            <button 
              onClick={stopCamera} 
              className="absolute top-6 right-6 p-2 bg-black/50 rounded-full text-white z-20 backdrop-blur-md"
            >
              <X size={24} />
            </button>
            
            <div className="absolute bottom-12 w-full flex flex-col items-center gap-6 z-20">
              <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-mono uppercase tracking-widest border border-white/10">
                Verify: Deep Work Session
              </div>
              
              <button 
                onClick={takePicture}
                disabled={verifying}
                className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-all ${verifying ? 'scale-90 opacity-50' : 'active:scale-95'}`}
              >
                <div className="w-16 h-16 bg-white rounded-full"></div>
              </button>
            </div>

            {/* Verification Status Overlay */}
            {verifying && (
               <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-30">
                  <div className="w-16 h-16 border-4 border-t-ember border-white/10 rounded-full animate-spin mb-4"></div>
                  <span className="text-white font-display text-xl tracking-widest animate-pulse">VERIFYING OBJECT</span>
               </div>
            )}
            
            {verifyStatus === 'success' && (
               <div className="absolute inset-0 bg-emerald-900/90 flex flex-col items-center justify-center z-40 animate-in fade-in zoom-in duration-300">
                  <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(16,185,129,0.5)]">
                     <Check size={48} className="text-black" strokeWidth={4} />
                  </div>
                  <h2 className="text-3xl font-display font-bold text-white tracking-widest mb-2">VERIFIED</h2>
                  <p className="text-emerald-300 font-mono text-lg">+75 XP GAINED</p>
               </div>
            )}
         </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] relative overflow-hidden">
        {/* Background Atmosphere */}
        <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-b from-ember/10 to-transparent pointer-events-none"></div>

        {/* Header */}
        <div className="px-6 pt-12 pb-4 flex justify-between items-center z-10 shrink-0">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="p-2 bg-[#1a1a1a] rounded-lg text-neutral-400 hover:text-white transition-colors border border-white/5">
                <ChevronLeft size={20} />
              </button>
              <div>
                <h2 className="text-xs text-ember font-bold tracking-widest uppercase mb-0.5">Beltion</h2>
                <h1 className="text-2xl font-display font-bold text-white tracking-wide">ACTIVITIES</h1>
              </div>
            </div>
            {/* View Toggle removed from here */}
        </div>

        {/* Content Scrollable - Increased bottom padding to ensure scrollability past nav */}
        <div className="flex-1 overflow-y-auto px-6 pb-40 no-scrollbar z-10 flex flex-col gap-6">
            
            {/* 1. Check-In / Upcoming Section */}
            <div>
               {activeEvent ? (
                 // ACTIVE EVENT STATE - URGENT
                 <div className="w-full rounded-2xl overflow-hidden border border-ember/50 relative shadow-[0_0_20px_rgba(255,69,0,0.15)] group">
                    {/* Topper - Urgent Message */}
                    <div className="bg-black/80 backdrop-blur-md p-4 border-b border-ember/20 flex items-center gap-3 relative z-10">
                         <div className="p-1.5 bg-ember/20 rounded-md text-ember animate-pulse shadow-[0_0_10px_rgba(255,69,0,0.4)]">
                            <AlertTriangle size={16} strokeWidth={2.5} />
                         </div>
                         <span className="text-white text-sm font-bold tracking-wide">
                            Check in now to keep your commitment.
                         </span>
                    </div>

                    <button 
                      onClick={startCamera}
                      className="w-full relative bg-gradient-to-br from-[#1a0505] to-black p-6 flex items-center justify-between hover:bg-orange-950/20 transition-all duration-300"
                    >
                       <div className="absolute inset-0 bg-ember/5 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                       <div className="flex items-center gap-4 relative z-10">
                          <div className="w-12 h-12 rounded-full bg-ember flex items-center justify-center text-black shadow-[0_0_15px_rgba(255,69,0,0.6)] animate-pulse">
                             <Camera size={24} />
                          </div>
                          <div className="text-left">
                             <h4 className="text-white font-bold font-display tracking-wider text-lg">DEEP WORK</h4>
                             <p className="text-ember text-xs font-mono font-bold uppercase">75 XP Reward</p>
                          </div>
                       </div>
                       
                       <div className="flex flex-col items-end relative z-10">
                          <span className="text-white font-mono font-bold text-sm bg-neutral-900/80 px-2 py-1 rounded border border-white/10">Active</span>
                       </div>
                    </button>
                 </div>
               ) : (
                 // NO ACTIVE EVENT STATE - Standard
                 <div className="rounded-2xl border border-white/5 overflow-hidden bg-[#0f0f0f] shadow-lg">
                    {/* Topper - No Check-ins (Matches screenshot) */}
                    <div className="bg-[#161616] p-4 border-b border-white/5 flex items-center gap-3">
                       <div className="p-1.5 bg-neutral-800 rounded-md text-neutral-500">
                          <CalendarIcon size={16} />
                       </div>
                       <span className="text-neutral-400 text-sm font-medium">No check-ins required now.</span>
                    </div>
                    
                    {/* Upcoming Details */}
                    <div className="p-5 relative">
                       <div className="absolute top-4 right-4 flex gap-2 opacity-50">
                          <span className="text-lg grayscale">💀</span>
                          <span className="text-lg grayscale">⏰</span>
                       </div>
                       
                       <div className="mb-3 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#161616] border border-white/5 border-l-2 border-l-ember shadow-[0_4px_12px_-4px_rgba(0,0,0,0.5)]">
                          <span className="text-neutral-500 text-[9px] font-mono uppercase tracking-widest">UPCOMING:</span>
                          <span className="text-ember text-base font-display font-bold tracking-widest drop-shadow-[0_0_6px_rgba(255,69,0,0.4)]">2 HOURS</span>
                       </div>
                       
                       <h4 className="text-white font-bold text-lg mb-3">Deep Work Session</h4>
                       
                       <div className="space-y-1.5">
                          <div className="flex items-center gap-3">
                             <span className="text-neutral-500 text-xs w-14 font-mono">REWARD</span>
                             <div className="h-px bg-white/5 flex-1"></div>
                             <span className="text-emerald-500 text-xs font-bold">+75 XP</span>
                          </div>
                          <div className="flex items-center gap-3">
                             <span className="text-neutral-500 text-xs w-14 font-mono">PENALTY</span>
                             <div className="h-px bg-white/5 flex-1"></div>
                             <span className="text-red-500 text-xs font-bold">-200 XP</span>
                          </div>
                       </div>
                    </div>
                 </div>
               )}
            </div>

            {/* 2. Calendar Widget */}
            <div className="bg-[#0f0f0f] rounded-2xl p-4 border border-white/5 shadow-2xl relative">
                <div className="flex justify-between items-center mb-4 pl-1">
                    {/* Title */}
                    <span className="text-white font-display font-bold tracking-widest text-lg">
                      {viewMode === 'month' ? 'OCTOBER 2024' : 'OCT 14 - 20'}
                    </span>
                    
                    {/* View Toggle - Moved Inside Calendar */}
                    <div className="flex bg-[#161616] p-0.5 rounded-lg border border-white/5">
                        <button 
                          onClick={() => setViewMode('month')}
                          className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'month' ? 'bg-ember text-black shadow-md' : 'text-neutral-500 hover:text-white'}`}
                        >
                          Month
                        </button>
                        <button 
                          onClick={() => setViewMode('week')}
                          className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${viewMode === 'week' ? 'bg-ember text-black shadow-md' : 'text-neutral-500 hover:text-white'}`}
                        >
                          Week
                        </button>
                    </div>
                </div>
                
                {viewMode === 'month' ? renderMonthView() : renderWeekView()}
            </div>
        </div>
        
    </div>
  );
};

export default ActivitiesView;
