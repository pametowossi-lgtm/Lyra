"use client";

import { useEffect, useState } from "react";
import { formatSize } from "@/lib/format";
import { useLibrary } from "@/lib/library";

export function StorageSection() {
  const { downloads } = useLibrary();
  const [appUsage, setAppUsage] = useState<number | null>(null);
  const items = Object.values(downloads);
  const booksSize = items.reduce((total, item) => total + item.sizeBytes, 0);

  useEffect(() => {
    void navigator.storage?.estimate?.().then(({ usage }) => setAppUsage(usage ?? null));
  }, [downloads]);

  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="text-lg font-semibold">Stockage</h2>
      <p className="mt-1 text-sm">
        {items.length} livre{items.length > 1 ? "s" : ""} hors ligne · {formatSize(booksSize)}
      </p>
      {appUsage !== null && (
        <p className="text-sm text-muted">Total de l&apos;application (estimation) : {formatSize(appUsage)}</p>
      )}
    </section>
  );
}
