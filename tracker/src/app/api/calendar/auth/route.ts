import { NextRequest, NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/calendar";
import { getRequestSession } from "@/lib/session";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = getAuthUrl();
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate auth URL. Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET env vars." },
      { status: 500 }
    );
  }
}
