"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface StartAuthenticationResponse {
  options: Parameters<typeof startAuthentication>[0]["optionsJSON"];
}

export default function PasskeySignInPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePasskeySignIn() {
    setLoading(true);
    setError(null);

    try {
      const startResponse = await fetch("/api/auth/passkey/start", {
        method: "POST",
        credentials: "include",
      });
      const startPayload = (await startResponse.json()) as { error?: string } & StartAuthenticationResponse;

      if (!startResponse.ok || !startPayload.options) {
        throw new Error(startPayload.error ?? "Unable to start passkey sign-in");
      }

      const credential = await startAuthentication({ optionsJSON: startPayload.options });

      const finishResponse = await fetch("/api/auth/passkey/finish", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ credential }),
      });

      if (!finishResponse.ok) {
        const finishPayload = (await finishResponse.json()) as { error?: string };
        throw new Error(finishPayload.error ?? "Passkey verification failed");
      }

      const nextPath = new URLSearchParams(window.location.search).get("next") || "/";
      router.replace(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passkey sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 space-y-4">
        <h1 className="text-2xl font-bold">Sign in with passkey</h1>
        <p className="text-sm text-gray-500">This tracker is configured for passkey-only authentication.</p>
        <button
          onClick={handlePasskeySignIn}
          disabled={loading}
          className="w-full py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Verifying…" : "Continue with passkey"}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
