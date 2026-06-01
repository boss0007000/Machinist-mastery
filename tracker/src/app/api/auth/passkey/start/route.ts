import { NextResponse } from "next/server";
import { createAuthenticationOptions } from "@/lib/passkey";
import { getOwnerId, setFlowCookie } from "@/lib/session";

export async function POST() {
  try {
    const options = await createAuthenticationOptions(getOwnerId());
    const response = NextResponse.json({ options });
    await setFlowCookie(response, {
      sub: getOwnerId(),
      type: "auth",
      challenge: options.challenge,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to start passkey sign-in" },
      { status: 400 }
    );
  }
}
