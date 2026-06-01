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

export const defaultProgress: ProgressData = {
  skills: {},
  milestones: {},
  rubricScores: {},
  shopLog: [],
  portfolioEntries: [],
  weeklyNotes: [],
};

function cleanText(input: unknown, max = 2000): string {
  if (typeof input !== "string") return "";
  return input.trim().replace(/[\u0000-\u001F\u007F]/g, "").slice(0, max);
}

function cleanBooleanRecord(input: unknown): Record<string, boolean> {
  if (!input || typeof input !== "object") return {};
  const result: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    result[cleanText(key, 120)] = Boolean(value);
  }
  return result;
}

function cleanNumberRecord(input: unknown): Record<string, number> {
  if (!input || typeof input !== "object") return {};
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) {
      result[cleanText(key, 120)] = Math.max(0, Math.min(5, numeric));
    }
  }
  return result;
}

function cleanShopLog(input: unknown): ShopLogEntry[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 500).map((entry, index) => {
    const source = entry as Partial<ShopLogEntry>;
    return {
      id: cleanText(source.id, 80) || `shop-${index}`,
      date: cleanText(source.date, 20),
      hours: Number.isFinite(Number(source.hours)) ? Math.max(0, Math.min(24, Number(source.hours))) : 0,
      phase: cleanText(source.phase, 80),
      activities: cleanText(source.activities),
      lessonsLearned: cleanText(source.lessonsLearned),
      safetyIncidents: Number.isFinite(Number(source.safetyIncidents))
        ? Math.max(0, Math.min(100, Number(source.safetyIncidents)))
        : 0,
    };
  });
}

function cleanPortfolio(input: unknown): PortfolioEntry[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 500).map((entry, index) => {
    const source = entry as Partial<PortfolioEntry>;
    return {
      id: cleanText(source.id, 80) || `portfolio-${index}`,
      date: cleanText(source.date, 20),
      partName: cleanText(source.partName, 200),
      description: cleanText(source.description),
      phase: cleanText(source.phase, 80),
      hasDrawing: Boolean(source.hasDrawing),
      hasCAM: Boolean(source.hasCAM),
      hasSetupSheet: Boolean(source.hasSetupSheet),
      hasInspectionReport: Boolean(source.hasInspectionReport),
      hasPhotos: Boolean(source.hasPhotos),
      processNotes: cleanText(source.processNotes),
    };
  });
}

function cleanWeeklyNotes(input: unknown): WeeklyNote[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 500).map((entry, index) => {
    const source = entry as Partial<WeeklyNote>;
    return {
      id: cleanText(source.id, 80) || `weekly-${index}`,
      weekStart: cleanText(source.weekStart, 20),
      hoursInShop: Number.isFinite(Number(source.hoursInShop)) ? Math.max(0, Math.min(100, Number(source.hoursInShop))) : 0,
      focusAreas: cleanText(source.focusAreas),
      achievements: cleanText(source.achievements),
      nextWeekGoals: cleanText(source.nextWeekGoals),
    };
  });
}

export function sanitizeProgressData(input: unknown): ProgressData {
  if (!input || typeof input !== "object") {
    return { ...defaultProgress };
  }

  const raw = input as Partial<ProgressData>;
  return {
    skills: cleanBooleanRecord(raw.skills),
    milestones: cleanBooleanRecord(raw.milestones),
    rubricScores: cleanNumberRecord(raw.rubricScores),
    shopLog: cleanShopLog(raw.shopLog),
    portfolioEntries: cleanPortfolio(raw.portfolioEntries),
    weeklyNotes: cleanWeeklyNotes(raw.weeklyNotes),
  };
}

export function isProgressEmpty(data: ProgressData): boolean {
  return (
    Object.keys(data.skills).length === 0 &&
    Object.keys(data.milestones).length === 0 &&
    Object.keys(data.rubricScores).length === 0 &&
    data.shopLog.length === 0 &&
    data.portfolioEntries.length === 0 &&
    data.weeklyNotes.length === 0
  );
}
