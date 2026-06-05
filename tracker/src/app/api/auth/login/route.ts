import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { getOwnerId, setSessionCookie } from "@/lib/session";

// Uses PBKDF2-SHA256 (100 000 iterations) so brute-force is expensive.
// Generate TRACKER_PASSWORD_HASH with:
//   node -e "const c=require('crypto');console.log(c.pbkdf2Sync('YOUR_PASSWORD','machinist-mastery',100000,32,'sha256').toString('hex'))"
function hashPassword(value: string): string {
  return crypto.pbkdf2Sync(value, "machinist-mastery", 100000, 32, "sha256").toString("hex");
}

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for") ?? "unknown";
  const ip = forwarded.split(",")[0].trim();
  const limit = checkRateLimit(`login:${ip}`, 10, 300);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  const expectedHash = process.env.TRACKER_PASSWORD_HASH;
  if (!expectedHash) {
    return NextResponse.json({ error: "Authentication is not configured" }, { status: 500 });
  }

  try {
    const body = (await request.json()) as { password?: string };
    const password = body.password ?? "";

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }

    const providedHash = hashPassword(password);

    let valid: boolean;
    try {
      valid = crypto.timingSafeEqual(Buffer.from(providedHash, "hex"), Buffer.from(expectedHash, "hex"));
    } catch {
      valid = false;
    }

    if (!valid) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });
    await setSessionCookie(response, { sub: getOwnerId(), authMethod: "password" });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
