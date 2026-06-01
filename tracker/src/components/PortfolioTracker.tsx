"use client";

import { useState } from "react";
import { PortfolioEntry } from "@/lib/storage";

interface PortfolioTrackerProps {
  entries: PortfolioEntry[];
  currentPhase: string;
  onAddEntry: (entry: PortfolioEntry) => void;
}

export default function PortfolioTracker({ entries, currentPhase, onAddEntry }: PortfolioTrackerProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    partName: "",
    description: "",
    hasDrawing: false,
    hasCAM: false,
    hasSetupSheet: false,
    hasInspectionReport: false,
    hasPhotos: false,
    processNotes: "",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onAddEntry({
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      phase: currentPhase,
      ...formData,
    });
    setFormData({
      partName: "",
      description: "",
      hasDrawing: false,
      hasCAM: false,
      hasSetupSheet: false,
      hasInspectionReport: false,
      hasPhotos: false,
      processNotes: "",
    });
    setShowForm(false);
  }

  function getCompleteness(entry: PortfolioEntry): number {
    const checks = [entry.hasDrawing, entry.hasCAM, entry.hasSetupSheet, entry.hasInspectionReport, entry.hasPhotos, entry.processNotes.length > 0];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }

  return (
    <div className="rounded-xl border-2 border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold">📁 Portfolio</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          {showForm ? "Cancel" : "+ Add Part"}
        </button>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        Track each part with: photo, drawing/model, CAM screenshot, tool list, setup sheet, inspection report, and process notes.
      </p>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-3 mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>
            <label className="block text-xs font-medium mb-1">Part Name</label>
            <input
              type="text"
              value={formData.partName}
              onChange={(e) => setFormData({ ...formData, partName: e.target.value })}
              placeholder="e.g., Aluminium Bracket V2"
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the part and its purpose"
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-medium">Documentation Checklist:</label>
            {[
              { key: "hasDrawing", label: "Drawing/Model" },
              { key: "hasCAM", label: "CAM Setup Screenshot" },
              { key: "hasSetupSheet", label: "Setup Sheet & Tool List" },
              { key: "hasInspectionReport", label: "Inspection Report" },
              { key: "hasPhotos", label: "Part Photos (finished + setup)" },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={formData[key as keyof typeof formData] as boolean}
                  onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
                  className="w-4 h-4 accent-purple-500"
                />
                {label}
              </label>
            ))}
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Process Notes</label>
            <textarea
              value={formData.processNotes}
              onChange={(e) => setFormData({ ...formData, processNotes: e.target.value })}
              placeholder="What failed first, what you changed, and why the final version worked"
              className="w-full px-3 py-2 border rounded-lg text-sm dark:bg-gray-700 dark:border-gray-600"
              rows={3}
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
          >
            Add to Portfolio
          </button>
        </form>
      )}

      {/* Portfolio entries */}
      <div className="space-y-3">
        {entries.length === 0 ? (
          <p className="text-center text-gray-400 py-4 text-sm">
            No portfolio entries yet. Document your first part!
          </p>
        ) : (
          [...entries].reverse().map((entry) => (
            <div key={entry.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold">{entry.partName}</h4>
                  <p className="text-xs text-gray-500">{entry.date} • {entry.phase}</p>
                </div>
                <span className="text-sm font-medium text-purple-600">{getCompleteness(entry)}%</span>
              </div>
              {entry.description && <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{entry.description}</p>}
              <div className="flex flex-wrap gap-1">
                {entry.hasDrawing && <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 rounded">📐 Drawing</span>}
                {entry.hasCAM && <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 rounded">💻 CAM</span>}
                {entry.hasSetupSheet && <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 rounded">📋 Setup</span>}
                {entry.hasInspectionReport && <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 rounded">🔍 Inspection</span>}
                {entry.hasPhotos && <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 rounded">📸 Photos</span>}
              </div>
              {entry.processNotes && (
                <p className="text-xs text-gray-500 mt-2 italic border-l-2 border-purple-300 pl-2">{entry.processNotes}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
