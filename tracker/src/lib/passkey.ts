import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type {
  AuthenticationResponseJSON,
  AuthenticatorTransportFuture,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

interface StoredPasskey {
  credential_id: string;
  user_id: string;
  public_key: string;
  counter: number;
  transports: AuthenticatorTransportFuture[] | null;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getRpId() {
  return required("AUTH_RP_ID");
}

function getOrigin() {
  return required("AUTH_ORIGIN");
}

function getRpName() {
  return process.env.AUTH_RP_NAME ?? "Machinist Mastery Tracker";
}

function toBase64URL(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}

function fromBase64URL(value: string) {
  return Buffer.from(value, "base64url");
}

export async function listPasskeys(userId: string): Promise<StoredPasskey[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("user_passkeys")
    .select("credential_id,user_id,public_key,counter,transports")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to load passkeys: ${error.message}`);
  }

  return (data ?? []) as StoredPasskey[];
}

export async function createAuthenticationOptions(userId: string): Promise<PublicKeyCredentialRequestOptionsJSON> {
  const passkeys = await listPasskeys(userId);
  if (passkeys.length === 0) {
    throw new Error("No passkeys enrolled");
  }

  return await generateAuthenticationOptions({
    rpID: getRpId(),
    userVerification: "required",
    allowCredentials: passkeys.map((credential) => ({
      id: credential.credential_id,
      transports: credential.transports ?? undefined,
    })),
  });
}

export async function verifyAuthentication(
  userId: string,
  expectedChallenge: string,
  response: AuthenticationResponseJSON
): Promise<boolean> {
  const credentialId = response.id;
  const passkeys = await listPasskeys(userId);
  const matched = passkeys.find((entry) => entry.credential_id === credentialId);
  if (!matched) {
    return false;
  }

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge,
    expectedOrigin: getOrigin(),
    expectedRPID: getRpId(),
    credential: {
      id: matched.credential_id,
      publicKey: fromBase64URL(matched.public_key),
      counter: Number(matched.counter ?? 0),
      transports: matched.transports ?? undefined,
    },
    requireUserVerification: true,
  });

  if (!verification.verified || !verification.authenticationInfo) {
    return false;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("user_passkeys")
    .update({ counter: verification.authenticationInfo.newCounter, updated_at: new Date().toISOString() })
    .eq("credential_id", matched.credential_id)
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to update passkey counter: ${error.message}`);
  }

  return true;
}

export async function createRegistrationOptions(userId: string): Promise<PublicKeyCredentialCreationOptionsJSON> {
  const passkeys = await listPasskeys(userId);
  return await generateRegistrationOptions({
    rpName: getRpName(),
    rpID: getRpId(),
    userName: userId,
    userID: new TextEncoder().encode(userId),
    attestationType: "none",
    authenticatorSelection: {
      residentKey: "required",
      userVerification: "required",
      authenticatorAttachment: "platform",
    },
    excludeCredentials: passkeys.map((credential) => ({
      id: credential.credential_id,
      transports: credential.transports ?? undefined,
    })),
  });
}

export async function verifyRegistration(
  userId: string,
  expectedChallenge: string,
  response: RegistrationResponseJSON
): Promise<boolean> {
  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge,
    expectedOrigin: getOrigin(),
    expectedRPID: getRpId(),
    requireUserVerification: true,
  });

  if (!verification.verified || !verification.registrationInfo) {
    return false;
  }

  const { credential } = verification.registrationInfo;
  const credentialId = credential.id;
  const publicKey = toBase64URL(credential.publicKey);

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("user_passkeys").upsert(
    {
      user_id: userId,
      credential_id: credentialId,
      public_key: publicKey,
      counter: credential.counter,
      transports: response.response.transports ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "credential_id" }
  );

  if (error) {
    throw new Error(`Failed to save passkey: ${error.message}`);
  }

  return true;
}
