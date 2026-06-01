import { NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/calendar";

export async function GET() {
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
