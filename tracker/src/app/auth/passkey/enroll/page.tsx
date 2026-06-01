"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface StartRegistrationResponse {
  options: Parameters<typeof startRegistration>[0]["optionsJSON"];
}

export default function PasskeyEnrollPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEnroll() {
    setLoading(true);
    setError(null);

    try {
      const startResponse = await fetch("/api/auth/passkey/enroll/start", {
        method: "POST",
        credentials: "include",
      });
      const startPayload = (await startResponse.json()) as { error?: string } & StartRegistrationResponse;

      if (!startResponse.ok || !startPayload.options) {
        throw new Error(startPayload.error ?? "Unable to start passkey enrollment");
      }

      const credential = await startRegistration({ optionsJSON: startPayload.options });

      const finishResponse = await fetch("/api/auth/passkey/enroll/finish", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ credential }),
      });

      if (!finishResponse.ok) {
        const finishPayload = (await finishResponse.json()) as { error?: string };
        throw new Error(finishPayload.error ?? "Passkey enrollment failed");
      }

      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passkey enrollment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 space-y-4">
        <h1 className="text-2xl font-bold">Enroll passkey</h1>
        <p className="text-sm text-gray-500">Register a passkey on this device to restore normal access.</p>
        <button
          onClick={handleEnroll}
          disabled={loading}
          className="w-full py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
        >
          {loading ? "Registering…" : "Register passkey"}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
