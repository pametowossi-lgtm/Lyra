"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { readerHref } from "@/lib/catalog";
import { useState, type FormEvent } from "react";
import { askDelete } from "@/lib/confirm-delete";
import { addNote, removeNote } from "@/lib/profile";
import type { Book } from "@/types/book";
import type { Note } from "@/types/profile";

const field = "w-full rounded-lg border border-line bg-background px-3 py-2";

function NoteForm({ books, onDone }: { books: Book[]; onDone: () => void }) {
  const [bookId, setBookId] = useState("");
  const [content, setContent] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!bookId || !content.trim()) return;
    if (await addNote(bookId, content.trim())) onDone();
  }

  return (
    <form onSubmit={submit} className="mb-4 space-y-3 rounded-2xl border border-line bg-surface p-4">
      <select required value={bookId} onChange={(e) => setBookId(e.target.value)} aria-label="Livre" className={field}>
        <option value="">Choisir un livre</option>
        {[...books].sort((a, b) => a.title.localeCompare(b.title, "fr")).map((book) => (
          <option key={book.id} value={book.id}>{book.title}</option>
        ))}
      </select>
      <textarea required value={content} onChange={(e) => setContent(e.target.value)} maxLength={1000} rows={4} aria-label="Texte de la note" placeholder="Votre note" className={field} />
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onDone} className="cursor-pointer rounded-full border border-line px-4 py-2 font-semibold">Annuler</button>
        <button type="submit" className="cursor-pointer rounded-full bg-accent px-4 py-2 font-semibold text-background">Enregistrer la note</button>
      </div>
    </form>
  );
}

export function NotesSection({ notes, books }: { notes: Note[]; books: Book[] }) {
  const [adding, setAdding] = useState(false);
  const byId = new Map(books.map((book) => [book.id, book]));
  const sorted = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  function askRemove(note: Note, title: string) {
    askDelete({
      title: "Supprimer la note ?",
      message: `Cette note sur “${title}” sera définitivement supprimée.`,
      onConfirm: () => void removeNote(note.id),
    });
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-3 pb-3">
        <h2 className="text-lg font-semibold">Mes notes</h2>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold">
            <Plus className="size-4" /> Ajouter une note
          </button>
        )}
      </div>

      {adding && <NoteForm books={books} onDone={() => setAdding(false)} />}

      {sorted.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">Aucune note pour le moment.</p>
      ) : (
        <ul className="space-y-3">
          {sorted.map((note) => {
            const book = byId.get(note.bookId);
            const title = book?.title ?? "Livre indisponible";
            return (
              <li key={note.id} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {book ? (
                      <Link href={readerHref(book)} className="font-semibold hover:text-accent">{title}</Link>
                    ) : (
                      <p className="font-semibold">{title}</p>
                    )}
                    <p className="text-xs text-muted">
                      {book ? `${book.author} · ` : ""}{new Date(note.updatedAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <button type="button" onClick={() => askRemove(note, title)} aria-label={`Supprimer la note sur ${title}`} className="cursor-pointer rounded-full border border-line p-2">
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <p className="mt-2 break-words whitespace-pre-wrap font-serif">{note.content}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}