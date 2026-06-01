import { NextRequest, NextResponse } from "next/server";
import { getOAuth2Client } from "@/lib/calendar";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.json({ error: "No authorization code provided" }, { status: 400 });
  }

  try {
    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    // Redirect back to the app with tokens stored in a cookie
    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.set("calendar_access_token", tokens.access_token || "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 3600,
      path: "/",
    });
    if (tokens.refresh_token) {
      response.cookies.set("calendar_refresh_token", tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 30 * 24 * 3600,
        path: "/",
      });
    }
    response.cookies.set("calendar_connected", "true", {
      maxAge: 30 * 24 * 3600,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Failed to exchange authorization code" }, { status: 500 });
  }
}
