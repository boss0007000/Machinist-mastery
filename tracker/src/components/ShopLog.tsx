"use client";

import { useState } from "react";
import { ShopLogEntry } from "@/lib/storage";

interface ShopLogProps {
  entries: ShopLogEntry[];
  currentPhase: string;
  onAddEntry: (entry: ShopLogEntry) => void;
}

export default function ShopLog({ entries, currentPhase, onAddEntry }: ShopLogProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    hours: 2,
    activities: "",
    lessonsLearned: "",
    safetyIncidents: 0,
  });

  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const totalIncidents = entries.reduce((sum, e) => sum + e.safetyIncidents, 0);
  const consecutiveSafeDays = getConsecutiveSafeDays(entries);

  function getConsecutiveSafeDays(logs: ShopLogEntry[]): number {
    const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    let count = 0;
    for (const entry of sorted) {
      if (entry.safetyIncidents === 0) count++;
      else break;
    }
    return count;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onAddEntry({
      id: Date.now().toString(),
      phase: currentPhase,
      ...formData,
    });
    setFormData({
      date: new Date().toISOString().split("T")[0],
      hours: 2,
      activities: "",
      lessonsLearned: "",
      safetyIncidents: 0,
    });
    setShowForm(false);
  }

  return (
    <div className="rounded-xl border-2 border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold">🛠️ Shop Log</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          {showForm ? "Cancel" : "+ Log Session"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{totalHours}h</div>
          <div className="text-xs text-gray-500">Total Shop Time</div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{consecutiveSafeDays}</div>
          <div className="text-xs text-gray-500">Safe Sessions Streak</div>
        </div>
        <div className="text-center p-3 bg-orange-50 dark:bg-orange-950/30 rounded-lg">
          <div className="text-2xl font-bold text-orange-600">{entries.length}</div>
          <div className="text-xs text-gray-500">Sessions Logged</div>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-3 mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Hours</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Activities</label>
            <textarea
              value={formData.activities}
              onChange={(e) => setFormData({ ...formData, activities: e.target.value })}
              placeholder="What did you work on?"
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Lessons Learned</label>
            <textarea
              value={formData.lessonsLearned}
              onChange={(e) => setFormData({ ...formData, lessonsLearned: e.target.value })}
              placeholder="What did you learn or what went wrong?"
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Safety Incidents</label>
            <input
              type="number"
              min="0"
              value={formData.safetyIncidents}
              onChange={(e) => setFormData({ ...formData, safetyIncidents: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            Save Session
          </button>
        </form>
      )}

      {/* Recent entries */}
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {entries.length === 0 ? (
          <p className="text-center text-gray-400 py-4 text-sm">No sessions logged yet. Start tracking your shop time!</p>
        ) : (
          [...entries].reverse().slice(0, 10).map((entry) => (
            <div key={entry.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
              <div className="flex justify-between items-center mb-1">
                <span className="font-medium">{entry.date}</span>
                <span className="text-blue-600 font-medium">{entry.hours}h</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">{entry.activities}</p>
              {entry.lessonsLearned && (
                <p className="text-xs text-gray-500 mt-1 italic">💡 {entry.lessonsLearned}</p>
              )}
              {entry.safetyIncidents > 0 && (
                <p className="text-xs text-red-500 mt-1">⚠️ {entry.safetyIncidents} safety incident(s)</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
