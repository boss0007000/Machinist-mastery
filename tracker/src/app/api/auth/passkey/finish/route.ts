import { NextRequest, NextResponse } from "next/server";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { verifyAuthentication } from "@/lib/passkey";
import { clearFlowCookie, getFlowFromRequest, getOwnerId, setSessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const flow = await getFlowFromRequest(request);
    if (!flow || flow.type !== "auth") {
      return NextResponse.json({ error: "Missing auth challenge" }, { status: 400 });
    }

    const body = (await request.json()) as { credential?: AuthenticationResponseJSON };
    if (!body.credential) {
      return NextResponse.json({ error: "Credential response is required" }, { status: 400 });
    }

    const verified = await verifyAuthentication(getOwnerId(), flow.challenge, body.credential);
    if (!verified) {
      return NextResponse.json({ error: "Passkey verification failed" }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    await setSessionCookie(response, { sub: getOwnerId(), authMethod: "passkey" });
    clearFlowCookie(response);
    return response;
  } catch {
    return NextResponse.json({ error: "Passkey verification failed" }, { status: 401 });
  }
}
