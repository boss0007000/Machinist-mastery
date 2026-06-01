"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RecoveryPortalPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/recovery", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Recovery failed");
      }

      router.replace("/auth/passkey/enroll");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Recovery failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 space-y-4">
        <h1 className="text-2xl font-bold">Recovery</h1>
        <p className="text-sm text-gray-500">Enter the recovery code to regain account control.</p>
        <form className="space-y-3" onSubmit={handleSubmit}>
          <input
            type="password"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
            placeholder="Recovery code"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-gray-900 text-white hover:bg-black disabled:opacity-60 dark:bg-gray-100 dark:text-gray-900"
          >
            {loading ? "Verifying…" : "Continue"}
          </button>
        </form>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
