import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "tracker_session";

export interface SessionPayload {
  sub: string;
  authMethod: "password";
}

function getSecret() {
  const secret = process.env.TRACKER_SESSION_SECRET;
  if (!secret) {
    throw new Error("Missing TRACKER_SESSION_SECRET");
  }
  return new TextEncoder().encode(secret);
}

function ownerId() {
  return process.env.TRACKER_OWNER_ID ?? "owner";
}

async function signToken(payload: object, expiresIn: string) {
  return await new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret());
}

async function verifyToken<T>(token: string): Promise<T | null> {
  try {
    const verified = await jwtVerify(token, getSecret());
    return verified.payload as T;
  } catch {
    return null;
  }
}

export async function setSessionCookie(response: NextResponse, payload: SessionPayload) {
  const token = await signToken({ sub: payload.sub, authMethod: payload.authMethod }, "30d");
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getRequestSession(request: NextRequest): Promise<SessionPayload | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return await verifyToken<SessionPayload>(token);
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return await verifyToken<SessionPayload>(token);
}

export function getOwnerId() {
  return ownerId();
}
