"use client";

import { FileUp, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ChangeEvent } from "react";
import { readerHref } from "@/lib/catalog";
import { addImportedBook } from "@/lib/library";
import { readBookFile } from "@/lib/import-book";
import type { Book } from "@/types/book";

export function ImportButton() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState<Book | null>(null);
  const [error, setError] = useState("");

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permet de rechoisir le même fichier
    if (!file) return;
    setBusy(true);
    setError("");
    setAdded(null);
    try {
      const book = await readBookFile(file);
      await addImportedBook(book);
      setAdded(book);
    } catch (problem) {
      const full = problem instanceof DOMException && problem.name === "QuotaExceededError";
      setError(full ? "Espace insuffisant sur cet appareil." : problem instanceof Error ? problem.message : "Import impossible.");
    } finally {
      setBusy(false);
    }
  }

  // Fragment : le bouton et les messages se placent directement dans l'en-tête
  return (
    <>
      <input ref={input} type="file" accept=".txt,.md,.json,text/plain,text/markdown,application/json" onChange={choose} className="hidden" />
      <button type="button" disabled={busy} onClick={() => input.current?.click()} aria-label="Importer un livre" className="order-5 flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-background disabled:opacity-60 sm:order-3">
        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <FileUp className="size-4" />}
        <span className="sm:hidden">Importer</span>
        <span className="hidden sm:inline">Importer un livre</span>
      </button>
      {added && (
        <p role="status" className="order-last basis-full text-sm">
          « {added.title} » ajouté ({added.chapters.length} chapitre{added.chapters.length > 1 ? "s" : ""}).{" "}
          <Link href={readerHref(added)} className="font-semibold text-accent">Lire</Link>
        </p>
      )}
      {error && <p role="alert" className="order-last basis-full text-sm font-medium text-red-500">{error}</p>}
    </>
  );
}
