"use client";

import { RubricCategory } from "@/lib/plan-data";

interface RubricTrackerProps {
  categories: RubricCategory[];
  scores: Record<string, number>;
  onScoreChange: (id: string, score: number) => void;
}

export default function RubricTracker({ categories, scores, onScoreChange }: RubricTrackerProps) {
  const totalScore = Object.values(scores).reduce((sum, s) => sum + s, 0);
  const maxScore = categories.length * 10;
  const scaledScore = Math.round((totalScore / maxScore) * 30);
  const isGreenLight = scaledScore >= 22;

  return (
    <div className="rounded-xl border-2 border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold">Instructor-Trust Rubric</h3>
        <div className="text-right">
          <div className={`text-3xl font-bold ${isGreenLight ? "text-green-500" : "text-orange-500"}`}>
            {scaledScore}/30
          </div>
          <p className="text-xs text-gray-500">
            {isGreenLight ? "✅ Green-light threshold!" : "Target: 22/30 for green-light"}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const score = scores[cat.id] || 0;
          const level = score <= 3 ? "poor" : score <= 6 ? "acceptable" : "trusted";

          return (
            <div key={cat.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">{cat.name}</span>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    level === "trusted"
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                      : level === "acceptable"
                      ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
                      : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                  }`}
                >
                  {level}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={score}
                onChange={(e) => onScoreChange(cat.id, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>{cat.poor}</span>
                <span>{cat.trusted}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
