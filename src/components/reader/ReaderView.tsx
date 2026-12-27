"use client";

import { ArrowLeft, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { books } from "@/data/books";
import { setProgress, useLibrary } from "@/lib/library";
import { changeSettings, useReaderSettings, type ReaderSettings } from "@/lib/reader-settings";
import type { ProgressRecord } from "@/lib/db";
import { useReadingTimer } from "@/lib/useReadingTimer";
import { fetchBookContent } from "@/lib/book-content";
import { useOnline } from "@/lib/useOnline";
import type { Book } from "@/types/book";

const THEMES: Record<ReaderSettings["theme"], { label: string; colors: string }> = {
  dark: { label: "Sombre", colors: "bg-[#0c0d10] text-[#e8e4dc]" },
  light: { label: "Clair", colors: "bg-[#fdfcfa] text-[#1a1816]" },
  sepia: { label: "Sépia", colors: "bg-[#f4ecd8] text-[#433422]" },
};

const control = "cursor-pointer rounded-full border border-current/30 px-3 py-1.5 text-sm disabled:cursor-default disabled:opacity-30";

export function ReaderView({ id }: { id: string }) {
  const library = useLibrary();
  const params = useSearchParams();
  // /read/import?livre=... pour les livres importés
  const bookId = id === "import" ? (params.get("livre") ?? "") : id;
  if (!library.ready) return <p className="p-8">Chargement…</p>;

  // 1. La copie enregistrée dans IndexedDB est prioritaire
  const stored = library.downloads[bookId]?.book;
  const book = stored ?? books.find((item) => item.id === bookId);
  if (!book) return <Message text="Livre introuvable sur cet appareil." />;

  // 2. Sinon, le contenu est demandé au réseau
  if (!stored && book.contentUrl) {
    return <RemoteReader key={book.id} book={book} url={book.contentUrl} saved={library.progress[book.id]} />;
  }
  return <Reader key={book.id} book={book} saved={library.progress[book.id]} />;
}

function Message({ text }: { text: string }) {
  return (
    <div className="p-8">
      <p role="status">{text}</p>
      <Link href="/bibliotheque" className="mt-4 inline-block font-semibold text-accent">Voir ma bibliothèque</Link>
    </div>
  );
}

function RemoteReader({ book, url, saved }: { book: Book; url: string; saved?: ProgressRecord }) {
  const online = useOnline();
  const [chapters, setChapters] = useState<Book["chapters"] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (chapters || !online) return;
    let cancelled = false;
    fetchBookContent(url).then(
      (content) => !cancelled && setChapters(content.chapters),
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
    };
  }, [url, online, chapters]);

  if (chapters) return <Reader book={{ ...book, chapters }} saved={saved} />;
  if (!online) return <Message text="Vous êtes hors ligne et ce livre n'est pas téléchargé. Reconnectez-vous pour le lire." />;
  if (failed) return <Message text="Impossible de charger le texte. Rechargez la page pour réessayer." />;
  return <p className="p-8">Chargement du livre…</p>;
}

function Reader({ book, saved }: { book: Book; saved?: ProgressRecord }) {
  const settings = useReaderSettings();
  useReadingTimer();
  const count = book.chapters.length;

  // Point de reprise, calculé une seule fois à l'ouverture
  const [start] = useState(() => {
    const percent = saved?.percent ?? book.progress;
    if (percent >= 1) return { index: 0, fraction: 0, finished: true };
    const index = Math.min(count - 1, saved?.chapterIndex ?? Math.floor(percent * count));
    const fraction = Math.min(1, Math.max(0, (percent * count - index) / 0.99));
    return { index, fraction, finished: false };
  });

  const [index, setIndex] = useState(start.index);
  const [done, setDone] = useState(false);
  const restore = useRef(start.fraction);
  const skipSave = useRef(start.finished);
  const chapter = book.chapters[index];

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const scrollable = () => document.documentElement.scrollHeight - window.innerHeight;
    const save = () => {
      const fraction = scrollable() > 0 ? Math.min(1, window.scrollY / scrollable()) : 0;
      void setProgress(book.id, Math.max(0.01, (index + fraction * 0.99) / count), index);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(save, 300);
    };

    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, restore.current * Math.max(0, scrollable()));
      restore.current = 0;
      // Rouvrir un livre terminé ne le remet pas "en cours"
      if (skipSave.current) skipSave.current = false;
      else save();
      window.addEventListener("scroll", onScroll, { passive: true });
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [book.id, index, count]);

  function go(next: number) {
    setDone(false);
    setIndex(next);
  }

  function finish() {
    setDone(true);
    void setProgress(book.id, 1, index);
  }

  return (
    <div className={`min-h-dvh transition-colors duration-300 ease-in-out motion-reduce:transition-none ${THEMES[settings.theme].colors}`}>
      <div className="mx-auto max-w-2xl px-5 py-5">
        <header className="flex items-center gap-3">
          <Link href="/" aria-label="Retour à l'accueil" className={control}>
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate font-semibold">{book.title}</p>
            <p className="truncate text-xs opacity-70">{book.author}</p>
          </div>
        </header>

        <div role="group" aria-label="Réglages de lecture" className="flex flex-wrap items-center gap-2 pt-4">
          {(Object.keys(THEMES) as ReaderSettings["theme"][]).map((theme) => (
            <button key={theme} type="button" aria-pressed={settings.theme === theme} onClick={() => changeSettings({ theme })} className={`${control} ${settings.theme === theme ? "font-bold underline" : ""}`}>
              {THEMES[theme].label}
            </button>
          ))}
          <button type="button" aria-label="Réduire le texte" disabled={settings.size <= 15} onClick={() => changeSettings({ size: settings.size - 2 })} className={control}>
            <Minus className="size-4" />
          </button>
          <button type="button" aria-label="Agrandir le texte" disabled={settings.size >= 27} onClick={() => changeSettings({ size: settings.size + 2 })} className={control}>
            <Plus className="size-4" />
          </button>
          <button type="button" onClick={() => changeSettings({ font: settings.font === "serif" ? "sans" : "serif" })} className={control}>
            {settings.font === "serif" ? "Lora" : "Plus Jakarta Sans"}
          </button>
        </div>

        <article className={`min-h-[55dvh] py-10 leading-relaxed ${settings.font === "serif" ? "font-serif" : "font-sans"}`} style={{ fontSize: settings.size }}>
          <h1 className="pb-6 text-[1.4em] font-semibold">{chapter.title}</h1>
          {chapter.content.split("\n").map((paragraph, line) => (
            <p key={line} className="pb-4">{paragraph}</p>
          ))}
        </article>

        <nav aria-label="Chapitres" className="flex items-center justify-between gap-3 pb-6">
          <button type="button" disabled={index === 0} onClick={() => go(index - 1)} className={`${control} flex items-center gap-1`}>
            <ChevronLeft className="size-4" /> Précédent
          </button>
          <span className="text-sm opacity-70">{index + 1} / {count}</span>
          {index < count - 1 ? (
            <button type="button" onClick={() => go(index + 1)} className={`${control} flex items-center gap-1`}>
              Suivant <ChevronRight className="size-4" />
            </button>
          ) : (
            <button type="button" disabled={done} onClick={finish} className={control}>
              {done ? "Livre terminé" : "Terminer"}
            </button>
          )}
        </nav>
      </div>
    </div>
  );
}