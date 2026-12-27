"use client";

import { useLibrary } from "@/lib/library";

export function Notice() {
  const { notice } = useLibrary();

  return (
    <div role="status" aria-live="assertive" className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-4">
      {notice && (
        <p className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background shadow-lg">{notice}</p>
      )}
    </div>
  );
}