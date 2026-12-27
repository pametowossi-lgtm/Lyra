"use client";

import { WifiOff } from "lucide-react";
import { useOnline } from "@/lib/useOnline";

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;

  return (
    <p role="status" className="sticky top-0 z-10 flex items-center justify-center gap-2 bg-accent px-4 py-2 text-sm font-semibold text-background">
      <WifiOff className="size-4" /> Hors ligne : vos livres téléchargés restent disponibles.
    </p>
  );
}