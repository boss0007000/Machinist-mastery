import { NextRequest, NextResponse } from "next/server";
import { createRegistrationOptions } from "@/lib/passkey";
import { getOwnerId, getRequestSession, hasRecoveryGrant, setFlowCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getRequestSession(request);
  const recoveryGrant = await hasRecoveryGrant(request);

  if (!session && !recoveryGrant) {
    return NextResponse.json({ error: "Enrollment requires passkey session or recovery grant" }, { status: 401 });
  }

  try {
    const options = await createRegistrationOptions(getOwnerId());
    const response = NextResponse.json({ options });
    await setFlowCookie(response, {
      sub: getOwnerId(),
      type: "register",
      challenge: options.challenge,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to start passkey enrollment" }, { status: 400 });
  }
}
