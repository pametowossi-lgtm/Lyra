import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { HeaderSearch } from "@/components/search/HeaderSearch";

export function PageHeader({ title }: { title: string }) {
  return (
    // z-20 : la liste de recherche doit passer au-dessus des cartes
    <header className="relative z-20 mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
      <h1 className="font-serif text-3xl font-semibold">{title}</h1>
      <HeaderSearch />
      <ThemeToggle />
    </header>
  );
}