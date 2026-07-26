"use client";

import { useState } from "react";

interface AddressFormProps {
  onSubmit: (address: string) => void;
  isLoading: boolean;
}

export function AddressForm({ onSubmit, isLoading }: AddressFormProps) {
  const [address, setAddress] = useState("");

  return (
    <form
      className="flex w-full flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (address.trim().length >= 3) onSubmit(address.trim());
      }}
    >
      <input
        type="text"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="e.g. 100 Feet Road, Indiranagar, Bengaluru"
        className="flex-1 rounded-lg border border-zinc-300 px-4 py-3 text-base outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100"
        aria-label="Your Bengaluru address"
      />
      <button
        type="submit"
        disabled={isLoading || address.trim().length < 3}
        className="rounded-lg bg-zinc-900 px-6 py-3 font-medium text-white transition-colors disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900"
      >
        {isLoading ? "Looking up…" : "Find my representatives"}
      </button>
    </form>
  );
}
