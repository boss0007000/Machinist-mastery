// Storage helpers for local fallback + cloud persistence

import { defaultProgress, isProgressEmpty, sanitizeProgressData } from "@/lib/progress-types";

export type { ProgressData, ShopLogEntry, PortfolioEntry, WeeklyNote } from "@/lib/progress-types";

const STORAGE_KEY = "machinist-mastery-progress";

export interface CloudProgressResponse {
  progress: import("@/lib/progress-types").ProgressData | null;
  updatedAt: string | null;
}

export function loadProgress(): import("@/lib/progress-types").ProgressData {
  if (typeof window === "undefined") return { ...defaultProgress };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return sanitizeProgressData(JSON.parse(stored));
  } catch {
    // ignore parse/storage errors
  }
  return { ...defaultProgress };
}

export function saveProgress(data: import("@/lib/progress-types").ProgressData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeProgressData(data)));
}

export async function loadCloudProgress(): Promise<CloudProgressResponse> {
  const response = await fetch("/api/state", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to load cloud progress");
  }

  const parsed = (await response.json()) as CloudProgressResponse;
  return {
    progress: parsed.progress ? sanitizeProgressData(parsed.progress) : null,
    updatedAt: parsed.updatedAt ?? null,
  };
}

export async function saveCloudProgress(data: import("@/lib/progress-types").ProgressData): Promise<void> {
  const sanitized = sanitizeProgressData(data);
  const response = await fetch("/api/state", {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ progress: sanitized }),
  });

  if (!response.ok) {
    throw new Error("Failed to save cloud progress");
  }
}

export function clearLocalProgress(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function hasLocalProgress(): boolean {
  return !isProgressEmpty(loadProgress());
}

export function exportProgress(data: import("@/lib/progress-types").ProgressData): string {
  return JSON.stringify(sanitizeProgressData(data), null, 2);
}

export function importProgress(json: string): import("@/lib/progress-types").ProgressData | null {
  try {
    return sanitizeProgressData(JSON.parse(json));
  } catch {
    return null;
  }
}
