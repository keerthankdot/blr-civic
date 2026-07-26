"use client";

import { useState } from "react";

import { AddressForm } from "@/components/AddressForm";
import { LookupResults } from "@/components/LookupResults";
import type { LookupResult } from "@/types/civic";

export default function Home() {
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(address: string) {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      setResult(data as LookupResult);
    } catch {
      setError("Could not reach the lookup service");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Find Your Bengaluru Representative</h1>
          <p className="text-sm text-zinc-500">
            Enter your home address to find your MLA, GBA ward officer, local police station, and MP.
          </p>
        </div>

        <AddressForm onSubmit={handleSubmit} isLoading={isLoading} />

        {error && (
          <p className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        {result && <LookupResults result={result} />}

        <footer className="mt-4 text-xs text-zinc-400">
          Your address is used only to compute this result and is not stored.{" "}
          <a href="/privacy" className="underline">
            Privacy policy
          </a>
        </footer>
      </main>
    </div>
  );
}
