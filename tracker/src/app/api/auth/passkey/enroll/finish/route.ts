import { NextRequest, NextResponse } from "next/server";
import type { RegistrationResponseJSON } from "@simplewebauthn/server";
import { verifyRegistration } from "@/lib/passkey";
import {
  clearFlowCookie,
  clearRecoveryGrant,
  getFlowFromRequest,
  getOwnerId,
  getRequestSession,
  hasRecoveryGrant,
  setSessionCookie,
} from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getRequestSession(request);
  const recoveryGrant = await hasRecoveryGrant(request);

  if (!session && !recoveryGrant) {
    return NextResponse.json({ error: "Enrollment requires passkey session or recovery grant" }, { status: 401 });
  }

  try {
    const flow = await getFlowFromRequest(request);
    if (!flow || flow.type !== "register") {
      return NextResponse.json({ error: "Missing registration challenge" }, { status: 400 });
    }

    const body = (await request.json()) as { credential?: RegistrationResponseJSON };
    if (!body.credential) {
      return NextResponse.json({ error: "Credential response is required" }, { status: 400 });
    }

    const verified = await verifyRegistration(getOwnerId(), flow.challenge, body.credential);
    if (!verified) {
      return NextResponse.json({ error: "Passkey registration failed" }, { status: 400 });
    }

    const response = NextResponse.json({ ok: true });
    await setSessionCookie(response, { sub: getOwnerId(), authMethod: "passkey" });
    clearFlowCookie(response);
    clearRecoveryGrant(response);
    return response;
  } catch {
    return NextResponse.json({ error: "Passkey registration failed" }, { status: 400 });
  }
}
