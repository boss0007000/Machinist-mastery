// Local storage helpers for persisting progress data

const STORAGE_KEY = "machinist-mastery-progress";

export interface ProgressData {
  skills: Record<string, boolean>;
  milestones: Record<string, boolean>;
  rubricScores: Record<string, number>;
  shopLog: ShopLogEntry[];
  portfolioEntries: PortfolioEntry[];
  weeklyNotes: WeeklyNote[];
}

export interface ShopLogEntry {
  id: string;
  date: string;
  hours: number;
  phase: string;
  activities: string;
  lessonsLearned: string;
  safetyIncidents: number;
}

export interface PortfolioEntry {
  id: string;
  date: string;
  partName: string;
  description: string;
  phase: string;
  hasDrawing: boolean;
  hasCAM: boolean;
  hasSetupSheet: boolean;
  hasInspectionReport: boolean;
  hasPhotos: boolean;
  processNotes: string;
}

export interface WeeklyNote {
  id: string;
  weekStart: string;
  hoursInShop: number;
  focusAreas: string;
  achievements: string;
  nextWeekGoals: string;
}

const defaultProgress: ProgressData = {
  skills: {},
  milestones: {},
  rubricScores: {},
  shopLog: [],
  portfolioEntries: [],
  weeklyNotes: [],
};

export function loadProgress(): ProgressData {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore parse errors
  }
  return defaultProgress;
}

export function saveProgress(data: ProgressData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportProgress(data: ProgressData): string {
  return JSON.stringify(data, null, 2);
}

export function importProgress(json: string): ProgressData | null {
  try {
    const parsed = JSON.parse(json);
    if (parsed.skills && parsed.milestones) return parsed;
  } catch {
    // ignore
  }
  return null;
}
