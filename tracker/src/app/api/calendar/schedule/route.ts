import { NextRequest, NextResponse } from "next/server";
import { createShopTimeEvent } from "@/lib/calendar";
import { getRequestSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accessToken = request.cookies.get("calendar_access_token")?.value;
  const refreshToken = request.cookies.get("calendar_refresh_token")?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: "Not authenticated with Google Calendar" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { startTime, endTime, summary, description } = body;

    if (!startTime || !endTime) {
      return NextResponse.json({ error: "startTime and endTime are required" }, { status: 400 });
    }

    const event = await createShopTimeEvent(
      accessToken,
      refreshToken,
      startTime,
      endTime,
      summary,
      description
    );

    return NextResponse.json({ event });
  } catch {
    return NextResponse.json({ error: "Failed to create calendar event" }, { status: 500 });
  }
}
