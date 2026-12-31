import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { HeaderSearch } from "@/components/search/HeaderSearch";

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  // z-20 : la liste de recherche doit passer au-dessus des cartes
  if (!action) {
    return (
      <header className="relative z-20 mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
        <h1 className="font-serif text-3xl font-semibold">{title}</h1>
        <HeaderSearch />
        <ThemeToggle />
      </header>
    );
  }

  // Version compacte. Mobile : titre et thème, puis recherche et action. Large : une seule ligne.
  return (
    <header className="relative z-20 mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
      <h1 className="order-1 mr-auto font-serif text-2xl font-semibold">{title}</h1>
      <div className="order-2 sm:order-4">
        <ThemeToggle />
      </div>
      <span aria-hidden className="order-3 basis-full sm:hidden" />
      <HeaderSearch placeholder="Titre, auteur…" className="order-4 min-w-0 flex-1 sm:order-2 sm:w-72 sm:flex-none" />
      {action}
    </header>
  );
}
