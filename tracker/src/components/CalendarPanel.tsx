"use client";

import { useState, useEffect } from "react";
import { FreeSlot } from "@/lib/calendar";

interface CalendarPanelProps {
  isConnected: boolean;
}

interface CalendarEvent {
  summary: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
}

interface CalendarData {
  events: CalendarEvent[];
  freeSlots: FreeSlot[];
  suggestedShopSessions: FreeSlot[];
}

export default function CalendarPanel({ isConnected }: CalendarPanelProps) {
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(false);
  const [scheduling, setScheduling] = useState<string | null>(null);

  useEffect(() => {
    if (isConnected) {
      fetchEvents();
    }
  }, [isConnected]);

  async function fetchEvents() {
    setLoading(true);
    try {
      const res = await fetch("/api/calendar/events?days=7");
      if (res.ok) {
        const data = await res.json();
        setCalendarData(data);
      }
    } catch {
      // silently fail
    }
    setLoading(false);
  }

  async function connectCalendar() {
    try {
      const res = await fetch("/api/calendar/auth");
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      alert("Failed to connect to Google Calendar. Make sure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set.");
    }
  }

  async function scheduleSession(slot: FreeSlot) {
    setScheduling(slot.start);
    try {
      const res = await fetch("/api/calendar/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startTime: slot.start,
          endTime: slot.end,
          summary: "🔧 Shop Time - Machinist Mastery",
          description: `${Math.round(slot.duration)} min scheduled practice session.\n\nFocus on current phase goals and skills.`,
        }),
      });
      if (res.ok) {
        await fetchEvents();
      }
    } catch {
      alert("Failed to schedule session");
    }
    setScheduling(null);
  }

  function formatTime(dateStr: string) {
    return new Date(dateStr).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  if (!isConnected) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 p-8 text-center">
        <div className="text-4xl mb-4">📅</div>
        <h3 className="text-xl font-bold mb-2">Connect Your Calendar</h3>
        <p className="text-gray-500 mb-4">
          Link your Google Calendar to automatically find free time and schedule shop sessions.
        </p>
        <button
          onClick={connectCalendar}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Connect Google Calendar
        </button>
        <p className="text-xs text-gray-400 mt-3">
          Requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-gray-200 dark:border-gray-700 p-6 bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold">📅 Shop Time Scheduler</h3>
        <span className="text-sm text-green-600 font-medium">✓ Calendar Connected</span>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Loading calendar data...</div>
      ) : calendarData ? (
        <div className="space-y-6">
          {/* Suggested sessions */}
          {calendarData.suggestedShopSessions.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-3">
                🎯 Suggested Shop Sessions This Week
              </h4>
              <div className="space-y-2">
                {calendarData.suggestedShopSessions.map((session) => (
                  <div
                    key={session.start}
                    className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800"
                  >
                    <div>
                      <p className="font-medium text-sm">{formatTime(session.start)}</p>
                      <p className="text-xs text-gray-500">{Math.round(session.duration)} min session</p>
                    </div>
                    <button
                      onClick={() => scheduleSession(session)}
                      disabled={scheduling === session.start}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      {scheduling === session.start ? "Scheduling..." : "Schedule"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming events */}
          <div>
            <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-3">
              📋 Your Week
            </h4>
            {calendarData.events.length > 0 ? (
              <div className="space-y-1">
                {calendarData.events.slice(0, 10).map((event, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 text-sm rounded hover:bg-gray-50 dark:hover:bg-gray-800">
                    <span className="text-gray-400">
                      {formatTime(event.start.dateTime || event.start.date || "")}
                    </span>
                    <span className="font-medium">{event.summary || "Busy"}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No events this week – wide open for shop time!</p>
            )}
          </div>

          {/* Available slots */}
          <div>
            <h4 className="font-semibold text-sm text-gray-600 dark:text-gray-400 mb-3">
              ⏰ Available Slots ({calendarData.freeSlots.length} found)
            </h4>
            <div className="max-h-40 overflow-y-auto space-y-1">
              {calendarData.freeSlots.slice(0, 10).map((slot, i) => (
                <div key={i} className="flex items-center justify-between text-sm p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800">
                  <span>{formatTime(slot.start)} – {Math.round(slot.duration)} min</span>
                  <button
                    onClick={() => scheduleSession(slot)}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                  >
                    Book
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-gray-500">Unable to load calendar data.</p>
      )}
    </div>
  );
}
