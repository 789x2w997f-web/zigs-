
export interface MegaObjective {
  id: number;
  title: string;
  status: 'locked' | 'in-progress' | 'completed';
  description: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  title: string;
  status: 'complete' | 'failed' | 'partial';
  xpEarned: number;
  efficiency: number; // 0-100%
  notes?: string;
}

export interface UserStats {
  xp: number;
  xpTarget: number;
  timerRemainingMin: number;
  streak: number;
  objectiveProgress: number; // 0-100
  objectiveTitle?: string;
  megaObjectives?: MegaObjective[];
  history?: HistoryEntry[];
}

export interface ActivityLog {
  id: string;
  type: 'work' | 'workout' | 'sleep' | 'other';
  durationMin: number;
  label: string;
}

export interface AnalyticsData {
  name: string;
  minutes: number;
}
