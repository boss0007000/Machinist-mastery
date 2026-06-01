"use client";

import { Phase } from "@/lib/plan-data";

interface PhaseCardProps {
  phase: Phase;
  skills: Record<string, boolean>;
  milestones: Record<string, boolean>;
  onToggleSkill: (id: string) => void;
  onToggleMilestone: (id: string) => void;
  isActive: boolean;
}

export default function PhaseCard({
  phase,
  skills,
  milestones,
  onToggleSkill,
  onToggleMilestone,
  isActive,
}: PhaseCardProps) {
  const completedSkills = phase.skills.filter((s) => skills[s.id]).length;
  const completedMilestones = phase.milestones.filter((m) => milestones[m.id]).length;
  const totalItems = phase.skills.length + phase.milestones.length;
  const completedItems = completedSkills + completedMilestones;
  const progress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  return (
    <div
      className={`rounded-xl border-2 p-6 transition-all ${
        isActive
          ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 shadow-lg"
          : progress === 100
          ? "border-green-500 bg-green-50 dark:bg-green-950/30"
          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold">{phase.period}</h3>
          <p className="text-sm text-gray-500">{phase.dateRange}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</div>
          <p className="text-xs text-gray-500">complete</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4">
        <div
          className="h-3 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-500 to-green-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Core Objective */}
      <p className="font-medium text-gray-700 dark:text-gray-300 mb-4">
        🎯 {phase.coreObjective}
      </p>

      {/* Month emphasis */}
      <div className="mb-4">
        <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2">Monthly Focus:</h4>
        <div className="space-y-1">
          {phase.months.map((month) => (
            <div key={month.label} className="text-sm pl-3 border-l-2 border-blue-300">
              <span className="font-medium">{month.label}:</span> {month.focus}
            </div>
          ))}
        </div>
      </div>

      {/* Milestones */}
      <div className="mb-4">
        <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2">
          🏆 Milestones ({completedMilestones}/{phase.milestones.length})
        </h4>
        <div className="space-y-2">
          {phase.milestones.map((milestone) => (
            <label
              key={milestone.id}
              className="flex items-start gap-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
            >
              <input
                type="checkbox"
                checked={milestones[milestone.id] || false}
                onChange={() => onToggleMilestone(milestone.id)}
                className="mt-1 w-5 h-5 rounded accent-green-500"
              />
              <div>
                <span className={`font-medium ${milestones[milestone.id] ? "line-through text-gray-400" : ""}`}>
                  {milestone.title}
                </span>
                <p className="text-xs text-gray-500">{milestone.description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div>
        <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-2">
          🔧 Skills ({completedSkills}/{phase.skills.length})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
          {phase.skills.map((skill) => (
            <label
              key={skill.id}
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded transition-colors text-sm"
            >
              <input
                type="checkbox"
                checked={skills[skill.id] || false}
                onChange={() => onToggleSkill(skill.id)}
                className="w-4 h-4 rounded accent-blue-500"
              />
              <span className={skills[skill.id] ? "line-through text-gray-400" : ""} title={skill.description}>
                {skill.name}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
