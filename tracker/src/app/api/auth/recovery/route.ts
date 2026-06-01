import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { setRecoveryGrant } from "@/lib/session";

function hashCode(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for") ?? "unknown";
  const ip = forwarded.split(",")[0].trim();
  const limit = checkRateLimit(`recovery:${ip}`, 5, 300);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  const expectedHash = process.env.TRACKER_RECOVERY_CODE_HASH;
  if (!expectedHash) {
    return NextResponse.json({ error: "Recovery is not configured" }, { status: 500 });
  }

  try {
    const body = (await request.json()) as { code?: string };
    const providedCode = body.code?.trim() ?? "";

    if (!providedCode) {
      return NextResponse.json({ error: "Recovery code is required" }, { status: 400 });
    }

    const valid = crypto.timingSafeEqual(Buffer.from(hashCode(providedCode)), Buffer.from(expectedHash));

    if (!valid) {
      return NextResponse.json({ error: "Invalid recovery code" }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    await setRecoveryGrant(response);
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
