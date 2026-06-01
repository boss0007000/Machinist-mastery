"use client";

import { useState, useEffect, useCallback } from "react";
import { phases, rubricCategories, resources } from "@/lib/plan-data";
import {
  loadProgress,
  saveProgress,
  loadCloudProgress,
  saveCloudProgress,
  ProgressData,
  ShopLogEntry,
  PortfolioEntry,
  exportProgress,
  importProgress,
} from "@/lib/storage";
import { isProgressEmpty } from "@/lib/progress-types";
import PhaseCard from "@/components/PhaseCard";
import RubricTracker from "@/components/RubricTracker";
import CalendarPanel from "@/components/CalendarPanel";
import ShopLog from "@/components/ShopLog";
import PortfolioTracker from "@/components/PortfolioTracker";

type Tab = "roadmap" | "calendar" | "rubric" | "shop-log" | "portfolio" | "resources";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("roadmap");
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress());
  const [calendarConnected] = useState(
    typeof document !== "undefined" && document.cookie.includes("calendar_connected=true")
  );
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState<"idle" | "syncing" | "synced">("idle");
  const [showImportPrompt, setShowImportPrompt] = useState(false);

  useEffect(() => {
    const localProgress = loadProgress();

    async function hydrateFromCloud() {
      try {
        const cloud = await loadCloudProgress();
        if (cloud.progress) {
          setProgress(cloud.progress);
          saveProgress(cloud.progress);
        } else if (!isProgressEmpty(localProgress)) {
          setShowImportPrompt(true);
        }
      } catch {
        setCloudSyncError("Cloud sync unavailable, using local backup data.");
      }
    }

    void hydrateFromCloud();
  }, []);

  const save = useCallback((data: ProgressData) => {
    setProgress(data);
    saveProgress(data);
    setCloudSyncError(null);
    setCloudStatus("syncing");

    void saveCloudProgress(data)
      .then(() => setCloudStatus("synced"))
      .catch(() => {
        setCloudStatus("idle");
        setCloudSyncError("Could not sync to cloud. Your changes are still saved locally.");
      });
  }, []);

  async function importLocalToCloud() {
    setCloudSyncError(null);
    setCloudStatus("syncing");

    try {
      await saveCloudProgress(progress);
      setShowImportPrompt(false);
      setCloudStatus("synced");
    } catch {
      setCloudStatus("idle");
      setCloudSyncError("Failed to import local data to cloud.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    window.location.href = "/auth/passkey";
  }

  function toggleSkill(id: string) {
    const updated = { ...progress, skills: { ...progress.skills, [id]: !progress.skills[id] } };
    save(updated);
  }

  function toggleMilestone(id: string) {
    const updated = { ...progress, milestones: { ...progress.milestones, [id]: !progress.milestones[id] } };
    save(updated);
  }

  function updateRubricScore(id: string, score: number) {
    const updated = { ...progress, rubricScores: { ...progress.rubricScores, [id]: score } };
    save(updated);
  }

  function addShopLogEntry(entry: ShopLogEntry) {
    const updated = { ...progress, shopLog: [...progress.shopLog, entry] };
    save(updated);
  }

  function addPortfolioEntry(entry: PortfolioEntry) {
    const updated = { ...progress, portfolioEntries: [...progress.portfolioEntries, entry] };
    save(updated);
  }

  function handleExport() {
    const json = exportProgress(progress);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `machinist-mastery-progress-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = importProgress(ev.target?.result as string);
        if (result) {
          save(result);
          alert("Progress imported successfully!");
        } else {
          alert("Invalid file format");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  const totalSkills = phases.reduce((sum, p) => sum + p.skills.length, 0);
  const completedSkills = Object.values(progress.skills).filter(Boolean).length;
  const totalMilestones = phases.reduce((sum, p) => sum + p.milestones.length, 0);
  const completedMilestones = Object.values(progress.milestones).filter(Boolean).length;
  const overallProgress = Math.round(((completedSkills + completedMilestones) / (totalSkills + totalMilestones)) * 100);

  function getCurrentPhase(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    if (year === 2026 && month >= 5 && month <= 7) return "summer-2026";
    if (year === 2026 && month >= 8 && month <= 11) return "autumn-2026";
    if (year === 2027 && month >= 0 && month <= 4) return "spring-2027";
    if (year === 2027 && month >= 5 && month <= 7) return "summer-2027";
    if (year === 2027 && month >= 8 && month <= 11) return "autumn-2027";
    if (year === 2028 && month >= 0 && month <= 4) return "spring-2028";

    return "summer-2026";
  }

  const currentPhaseId = getCurrentPhase();

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "roadmap", label: "Roadmap", icon: "🗺️" },
    { id: "calendar", label: "Calendar", icon: "📅" },
    { id: "shop-log", label: "Shop Log", icon: "🛠️" },
    { id: "rubric", label: "Rubric", icon: "📊" },
    { id: "portfolio", label: "Portfolio", icon: "📁" },
    { id: "resources", label: "Resources", icon: "📚" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ⚙️ Machinist Mastery Tracker
              </h1>
              <p className="text-sm text-gray-500">Two-Year CNC Mastery Plan • Chico State AMAR</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">{overallProgress}%</div>
              <p className="text-xs text-gray-500">
                {completedSkills}/{totalSkills} skills • {completedMilestones}/{totalMilestones} milestones
              </p>
              <button onClick={handleLogout} className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 mt-1">
                Sign out
              </button>
            </div>
          </div>

          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-3">
            <div
              className="h-2 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>

          <nav className="flex gap-1 mt-4 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>

          {(showImportPrompt || cloudSyncError || cloudStatus === "syncing" || cloudStatus === "synced") && (
            <div className="mt-3 text-xs space-y-1">
              {showImportPrompt && (
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <span>Local progress found. Import it once to cloud sync?</span>
                  <button onClick={importLocalToCloud} className="px-2 py-1 border rounded hover:bg-amber-50 dark:hover:bg-amber-950/30">
                    Import now
                  </button>
                </div>
              )}
              {cloudStatus === "syncing" && <p className="text-blue-600">Syncing to cloud…</p>}
              {cloudStatus === "synced" && <p className="text-green-600">Cloud sync complete.</p>}
              {cloudSyncError && <p className="text-red-600">{cloudSyncError}</p>}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === "roadmap" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">📍 Your Mastery Roadmap</h2>
              <div className="flex gap-2">
                <button onClick={handleExport} className="px-3 py-1.5 text-xs border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  Export Progress
                </button>
                <button onClick={handleImport} className="px-3 py-1.5 text-xs border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  Import Progress
                </button>
              </div>
            </div>
            {phases.map((phase) => (
              <PhaseCard
                key={phase.id}
                phase={phase}
                skills={progress.skills}
                milestones={progress.milestones}
                onToggleSkill={toggleSkill}
                onToggleMilestone={toggleMilestone}
                isActive={phase.id === currentPhaseId}
              />
            ))}
          </div>
        )}

        {activeTab === "calendar" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">📅 Schedule & Shop Time</h2>
            <p className="text-gray-500">
              Connect your Google Calendar to see your schedule and get suggestions for when to be in the shop.
              The system will find free slots and help you book consistent practice time.
            </p>
            <CalendarPanel isConnected={calendarConnected} />
          </div>
        )}

        {activeTab === "rubric" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">📊 Self-Assessment</h2>
            <p className="text-gray-500">
              Rate yourself honestly each week. Green-light threshold is 22/30 for several consecutive weeks.
              This rubric is based on OSHA, Haas setup/programming, and NIMS competency standards.
            </p>
            <RubricTracker
              categories={rubricCategories}
              scores={progress.rubricScores}
              onScoreChange={updateRubricScore}
            />
          </div>
        )}

        {activeTab === "shop-log" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">🛠️ Shop Time Log</h2>
            <p className="text-gray-500">
              Log every session. Track hours, activities, lessons learned, and safety.
              Target: 4-8 hours per week minimum.
            </p>
            <ShopLog
              entries={progress.shopLog}
              currentPhase={currentPhaseId}
              onAddEntry={addShopLogEntry}
            />
          </div>
        )}

        {activeTab === "portfolio" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">📁 Part Portfolio</h2>
            <p className="text-gray-500">
              Document every serious part. Each entry should include: photo, drawing, CAM setup,
              tool list, setup sheet, inspection report, and process notes.
            </p>
            <PortfolioTracker
              entries={progress.portfolioEntries}
              currentPhase={currentPhaseId}
              onAddEntry={addPortfolioEntry}
            />
          </div>
        )}

        {activeTab === "resources" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">📚 Study Resources</h2>
            <p className="text-gray-500">
              Prioritized resources from the mastery plan. Follow this order for maximum learning efficiency.
            </p>
            <div className="rounded-xl border-2 border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900">
              <div className="space-y-3">
                {resources.map((r, i) => (
                  <div key={i} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                    <span className={`px-2 py-1 text-xs rounded-full font-medium whitespace-nowrap ${
                      r.priority === "Daily" ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" :
                      r.priority === "Weekly" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" :
                      "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                    }`}>
                      {r.priority}
                    </span>
                    <div>
                      <p className="font-medium text-sm">{r.name}</p>
                      <p className="text-xs text-gray-500">{r.use}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 dark:border-gray-800 mt-12 py-6 text-center text-sm text-gray-400">
        <p>Machinist Mastery Tracker • Based on the Two-Year CNC Mastery Plan for Chico State AMAR</p>
        <p className="mt-1">Summer 2026 → Spring 2028 • Become the machinist God 🔧</p>
      </footer>
    </div>
  );
}
