"use client";

import { useRef, type ReactNode } from "react";
import { setImage } from "@/lib/media";
import type { ImageKind } from "@/lib/media-db";

// Bouton discret qui ouvre le sélecteur de fichiers de l'appareil
export function ImageButton({ kind, label, className, children }: { kind: ImageKind; label: string; className: string; children: ReactNode }) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <button type="button" aria-label={label} title={label} onClick={() => input.current?.click()} className={className}>
        {children}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        data-kind={kind}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void setImage(kind, file);
          event.target.value = ""; // permet de rechoisir le même fichier
        }}
      />
    </>
  );
}