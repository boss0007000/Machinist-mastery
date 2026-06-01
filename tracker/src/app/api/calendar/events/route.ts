import { NextRequest, NextResponse } from "next/server";
import { getCalendarEvents, findFreeSlots, suggestShopSessions } from "@/lib/calendar";
import { getRequestSession } from "@/lib/session";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accessToken = request.cookies.get("calendar_access_token")?.value;
  const refreshToken = request.cookies.get("calendar_refresh_token")?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: "Not authenticated with Google Calendar" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const days = parseInt(searchParams.get("days") || "7");

  try {
    const now = new Date();
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const events = await getCalendarEvents(
      accessToken,
      refreshToken,
      now.toISOString(),
      endDate.toISOString()
    );

    const freeSlots = findFreeSlots(events, now, endDate);
    const suggestions = suggestShopSessions(freeSlots);

    return NextResponse.json({
      events: events.map((e) => ({
        summary: e.summary,
        start: e.start,
        end: e.end,
      })),
      freeSlots,
      suggestedShopSessions: suggestions,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch calendar events" }, { status: 500 });
  }
}
