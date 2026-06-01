import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "tracker_session";
const FLOW_COOKIE = "tracker_auth_flow";
const RECOVERY_COOKIE = "tracker_recovery_grant";

export interface SessionPayload {
  sub: string;
  authMethod: "passkey";
}

interface FlowPayload {
  sub: string;
  type: "auth" | "register";
  challenge: string;
}

interface RecoveryPayload {
  sub: string;
  type: "recovery";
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

export async function setFlowCookie(response: NextResponse, payload: FlowPayload) {
  const token = await signToken(payload, "10m");
  response.cookies.set(FLOW_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
}

export async function getFlowFromRequest(request: NextRequest): Promise<FlowPayload | null> {
  const token = request.cookies.get(FLOW_COOKIE)?.value;
  if (!token) return null;
  return await verifyToken<FlowPayload>(token);
}

export function clearFlowCookie(response: NextResponse) {
  response.cookies.set(FLOW_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function setRecoveryGrant(response: NextResponse) {
  const token = await signToken({ sub: ownerId(), type: "recovery" }, "15m");
  response.cookies.set(RECOVERY_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 900,
  });
}

export function clearRecoveryGrant(response: NextResponse) {
  response.cookies.set(RECOVERY_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function hasRecoveryGrant(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(RECOVERY_COOKIE)?.value;
  if (!token) return false;
  const payload = await verifyToken<RecoveryPayload>(token);
  return Boolean(payload && payload.type === "recovery" && payload.sub === ownerId());
}

export function getOwnerId() {
  return ownerId();
}
