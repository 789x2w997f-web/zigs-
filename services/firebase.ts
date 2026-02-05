
import { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, updateDoc, setDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { UserStats, MegaObjective, HistoryEntry } from '../types';

// --- FIREBASE CONFIGURATION ---
// Replace with actual keys for cross-device sync
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "SENDER_ID",
  appId: "APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- LOCAL STORAGE KEYS ---
const STORAGE_KEY = 'beltion_user_stats';
const EVENT_KEY = 'beltion_stats_update';

// --- DEFAULTS ---
const DEFAULT_OBJECTIVES: MegaObjective[] = [
    { id: 1, title: "Phase 1: Foundation", status: 'completed', description: "Core architecture & DB setup" },
    { id: 2, title: "Phase 2: MVP Launch", status: 'in-progress', description: "Beta release to 50 users" },
    { id: 3, title: "Phase 3: Monetization", status: 'locked', description: "Implement Stripe & tiers" },
    { id: 4, title: "Phase 4: Scale", status: 'locked', description: "Marketing push to 1k users" },
];

const DEFAULT_HISTORY: HistoryEntry[] = [
  { id: '1', date: 'Yesterday', title: 'Deep Work Protocol', status: 'complete', xpEarned: 450, efficiency: 92, notes: 'Completed all blocks.' },
  { id: '2', date: 'Oct 22', title: 'System Architecture', status: 'partial', xpEarned: 200, efficiency: 65, notes: 'Interrupted by meetings.' },
  { id: '3', date: 'Oct 21', title: 'Rest & Recovery', status: 'complete', xpEarned: 150, efficiency: 100 },
];

const INITIAL_STATS: UserStats = {
    xp: 150,
    xpTarget: 1000,
    timerRemainingMin: 50,
    streak: 4,
    objectiveProgress: 37,
    objectiveTitle: "PROJECT TITAN",
    megaObjectives: DEFAULT_OBJECTIVES,
    history: DEFAULT_HISTORY
};

/**
 * Hook to fetch real-time user stats.
 * Uses Firestore if authenticated, otherwise falls back to localStorage with event listeners for reactivity.
 */
export const useUserStats = () => {
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    
    // 1. FIREBASE MODE
    if (user) {
      const userDocRef = doc(db, 'userStats', user.uid);
      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setStats(docSnap.data() as UserStats);
        } else {
            // Initialize doc if missing
            setDoc(userDocRef, INITIAL_STATS);
            setStats(INITIAL_STATS);
        }
        setLoading(false);
      }, (error) => {
        console.error("Firestore read failed:", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } 
    
    // 2. LOCAL STORAGE MODE (Offline/Demo)
    else {
      // Load initial
      const loadLocal = () => {
          try {
              const stored = localStorage.getItem(STORAGE_KEY);
              if (stored) {
                  setStats(JSON.parse(stored));
              } else {
                  // If new user, save defaults
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATS));
                  setStats(INITIAL_STATS);
              }
          } catch (e) {
              console.error("Local storage read failed", e);
              setStats(INITIAL_STATS);
          }
          setLoading(false);
      };

      loadLocal();

      // Listen for updates from other components
      const handleLocalUpdate = () => loadLocal();
      window.addEventListener(EVENT_KEY, handleLocalUpdate);
      // Listen for updates from other tabs
      window.addEventListener('storage', handleLocalUpdate);

      return () => {
          window.removeEventListener(EVENT_KEY, handleLocalUpdate);
          window.removeEventListener('storage', handleLocalUpdate);
      };
    }
  }, []);

  return { stats, loading };
};

/**
 * Updates a specific field in the user stats.
 * Persists to Firestore or LocalStorage and triggers UI updates.
 */
export const updateUserStat = async (updates: Partial<UserStats>) => {
  const user = auth.currentUser;

  if (user) {
    const userDocRef = doc(db, 'userStats', user.uid);
    await updateDoc(userDocRef, updates);
  } else {
    // Local Storage Logic
    try {
        const currentStored = localStorage.getItem(STORAGE_KEY);
        const currentStats = currentStored ? JSON.parse(currentStored) : INITIAL_STATS;
        
        const newStats = { ...currentStats, ...updates };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newStats));
        
        // Dispatch event to notify hooks
        window.dispatchEvent(new Event(EVENT_KEY));
    } catch (e) {
        console.error("Failed to save to local storage", e);
    }
  }
};

export { db, auth };
