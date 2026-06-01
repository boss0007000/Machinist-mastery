// Google Calendar integration utilities
// Uses OAuth2 for user authentication and calendar access

import { google } from "googleapis";

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events",
];

export function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/api/calendar/callback"
  );
}

export function getAuthUrl() {
  const oauth2Client = getOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
  });
}

export async function getCalendarEvents(
  accessToken: string,
  refreshToken: string,
  timeMin?: string,
  timeMax?: string
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const now = new Date();
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin: timeMin || now.toISOString(),
    timeMax: timeMax || weekFromNow.toISOString(),
    singleEvents: true,
    orderBy: "startTime",
  });

  return response.data.items || [];
}

export async function createShopTimeEvent(
  accessToken: string,
  refreshToken: string,
  startTime: string,
  endTime: string,
  summary: string,
  description?: string
) {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const event = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: summary || "🔧 Shop Time - Machinist Mastery",
      description: description || "Scheduled practice time for CNC mastery progression.",
      start: { dateTime: startTime },
      end: { dateTime: endTime },
      colorId: "9", // Blueberry color
      reminders: {
        useDefault: false,
        overrides: [
          { method: "popup", minutes: 30 },
        ],
      },
    },
  });

  return event.data;
}

export interface FreeSlot {
  start: string;
  end: string;
  duration: number; // minutes
}

export function findFreeSlots(
  events: Array<{ start?: { dateTime?: string | null; date?: string | null }; end?: { dateTime?: string | null; date?: string | null } }>,
  startDate: Date,
  endDate: Date,
  preferredStartHour: number = 8,
  preferredEndHour: number = 20,
  minimumSlotMinutes: number = 60
): FreeSlot[] {
  const freeSlots: FreeSlot[] = [];

  // Get busy times from events
  const busyTimes = events
    .filter((e) => e.start && e.end)
    .map((e) => ({
      start: new Date(e.start?.dateTime || e.start?.date || ""),
      end: new Date(e.end?.dateTime || e.end?.date || ""),
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  // Iterate through each day in the range
  const current = new Date(startDate);
  while (current <= endDate) {
    const dayStart = new Date(current);
    dayStart.setHours(preferredStartHour, 0, 0, 0);
    const dayEnd = new Date(current);
    dayEnd.setHours(preferredEndHour, 0, 0, 0);

    // Find free slots within this day
    let slotStart = dayStart;

    const dayBusy = busyTimes.filter(
      (b) => b.start < dayEnd && b.end > dayStart
    );

    for (const busy of dayBusy) {
      if (slotStart < busy.start) {
        const duration = (busy.start.getTime() - slotStart.getTime()) / 60000;
        if (duration >= minimumSlotMinutes) {
          freeSlots.push({
            start: slotStart.toISOString(),
            end: busy.start.toISOString(),
            duration,
          });
        }
      }
      if (busy.end > slotStart) {
        slotStart = busy.end;
      }
    }

    // Check remaining time after last event
    if (slotStart < dayEnd) {
      const duration = (dayEnd.getTime() - slotStart.getTime()) / 60000;
      if (duration >= minimumSlotMinutes) {
        freeSlots.push({
          start: slotStart.toISOString(),
          end: dayEnd.toISOString(),
          duration,
        });
      }
    }

    current.setDate(current.getDate() + 1);
  }

  return freeSlots;
}

export function suggestShopSessions(
  freeSlots: FreeSlot[],
  targetHoursPerWeek: number = 8,
  sessionLengthMinutes: number = 120
): FreeSlot[] {
  // Pick the best slots for shop time
  // Prefer longer slots and spread across different days
  const targetMinutes = targetHoursPerWeek * 60;
  let scheduledMinutes = 0;
  const suggestions: FreeSlot[] = [];
  const usedDays = new Set<string>();

  // Sort by duration descending to prefer longer blocks
  const sorted = [...freeSlots].sort((a, b) => b.duration - a.duration);

  for (const slot of sorted) {
    if (scheduledMinutes >= targetMinutes) break;

    const day = slot.start.split("T")[0];
    // Prefer spreading across days
    if (usedDays.has(day) && scheduledMinutes > 0) continue;

    const sessionDuration = Math.min(slot.duration, sessionLengthMinutes);
    suggestions.push({
      start: slot.start,
      end: new Date(
        new Date(slot.start).getTime() + sessionDuration * 60000
      ).toISOString(),
      duration: sessionDuration,
    });
    scheduledMinutes += sessionDuration;
    usedDays.add(day);
  }

  return suggestions;
}
