"use client";

import { FavoritesSection } from "@/components/profile/FavoritesSection";
import { NotesSection } from "@/components/profile/NotesSection";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { StatsGrid } from "@/components/profile/StatsGrid";
import { StorageSection } from "@/components/profile/StorageSection";
import { allBooks } from "@/lib/catalog";
import { progressOf, useLibrary } from "@/lib/library";
import { useMedia } from "@/lib/media";
import { statusOf, useProfile } from "@/lib/profile";

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
}

export function ProfileView() {
  const library = useLibrary();
  const media = useMedia();
  const { ready, error, profile, favorites, notes } = useProfile();

  if (!ready || !library.ready || !media.ready) return <p className="text-muted">Chargement…</p>;

  const books = allBooks(library.downloads);
  const completed = books.filter(
    (book) => statusOf(false, progressOf(library, book), library.progress[book.id]).completed,
  ).length;
  const favoriteBooks = books.filter((book) => favorites[book.id]);

  // Les prochaines extensions s'ajoutent ici, une section par composant
  return (
    <div className="space-y-10">
      {error && <p role="alert" className="rounded-2xl border border-red-500 p-3">{error}</p>}
      <ProfileHeader profile={profile} />
      <StatsGrid
        stats={[
          { label: "Livres terminés", value: completed },
          { label: "Temps de lecture", value: formatDuration(media.seconds) },
          { label: "Favoris", value: favoriteBooks.length },
          { label: "Notes", value: notes.length },
        ]}
      />
      <FavoritesSection books={favoriteBooks} />
      <NotesSection notes={notes} books={books} />
      <StorageSection />
    </div>
  );
}
