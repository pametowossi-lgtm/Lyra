"use client";

import { useState } from "react";
import { coverFor } from "@/lib/covers";
import type { Book } from "@/types/book";

export function BookCover({ book }: { book: Book }) {
  const [from, to] = book.coverGradient;
  const source = coverFor(book);
  const [broken, setBroken] = useState<string | null>(null);
  const showImage = Boolean(source) && broken !== source;

  return (
    <div
      aria-hidden
      className="relative flex aspect-[2/3] w-full flex-col justify-end overflow-hidden rounded-lg text-left text-white shadow-lg ring-1 ring-line"
      style={{ background: `linear-gradient(155deg, ${from}, ${to})` }}
    >
      {/* Couverture générée : toujours dessous, elle sert aussi de secours */}
      <span className="absolute -top-8 -right-8 size-28 rounded-full border-[14px] border-white/10" />
      <span className="absolute inset-y-0 left-1.5 w-px bg-white/25" />
      <span className="relative flex flex-col gap-1.5 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3 pt-10 pb-3">
        <span className="line-clamp-4 font-serif text-lg leading-tight font-semibold [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
          {book.title}
        </span>
        <span className="line-clamp-2 text-[11px] font-medium tracking-wide uppercase opacity-90">
          {book.author}
        </span>
      </span>
      {showImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={source}
          alt=""
          loading="lazy"
          decoding="async"
          // L'erreur peut survenir avant que React écoute onError
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) setBroken(source!);
          }}
          onError={() => setBroken(source!)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}
