
import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import AnalyticsView from './components/AnalyticsView';
import LevelsView from './components/LevelsView';
import ActivitiesView from './components/ActivitiesView';
import ObjectiveView from './components/ObjectiveView';
import MoodView from './components/MoodView';
import HistoryView from './components/HistoryView';
import BottomNav from './components/BottomNav';
import QuickLogModal from './components/QuickLogModal';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('home');
  const [showQuickLog, setShowQuickLog] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <Dashboard onNavigate={setCurrentView} />;
      case 'analytics':
        return <AnalyticsView />;
      case 'levels':
        return <LevelsView onBack={() => setCurrentView('home')} />;
      case 'activities':
        return <ActivitiesView onBack={() => setCurrentView('home')} />;
      case 'objective':
        return <ObjectiveView onBack={() => setCurrentView('home')} />;
      case 'mood':
        return <MoodView onBack={() => setCurrentView('home')} />;
      case 'history':
        return <HistoryView />;
      default:
        return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  // Views where BottomNav should be hidden to allow full immersion
  const hideNav = ['levels', 'objective', 'mood'].includes(currentView);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#140a05] via-[#050505] to-[#02050e] text-neutral-100 relative overflow-hidden font-sans selection:bg-ember/30">
      
      {/* --- SHARED ATMOSPHERIC LIGHTING --- */}
      {/* Top Warm Glow - Only show on Home/Analytics/History */}
      {!hideNav && (
        <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-[120%] h-[400px] bg-gradient-to-b from-ember/10 to-transparent blur-[80px] pointer-events-none z-0" />
      )}
      
      {/* Bottom Cool/Gloom Glow */}
      {!hideNav && (
        <div className="fixed bottom-0 left-0 w-full h-[500px] bg-gradient-to-t from-[#0ea5e9]/5 to-transparent blur-[100px] pointer-events-none z-0" />
      )}

      {/* Main View Container */}
      <main className="h-screen w-full max-w-md mx-auto relative z-10">
        {renderView()}
      </main>

      {/* Navigation - Hide on specific immersive views */}
      {!hideNav && (
        <BottomNav 
            activeTab={currentView} 
            onTabChange={setCurrentView} 
            onFabClick={() => setShowQuickLog(true)}
        />
      )}

      {/* Quick Log Modal Overlay */}
      {showQuickLog && (
        <QuickLogModal 
            onClose={() => setShowQuickLog(false)} 
            onNavigate={setCurrentView}
        />
      )}
    </div>
  );
};

export default App;
