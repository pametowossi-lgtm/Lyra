import { CircleCheck, Clock, Heart, NotebookPen, type LucideIcon } from "lucide-react";

export interface Stat {
  label: string;
  value: string | number;
}

const ICONS: Record<string, LucideIcon> = {
  "Livres terminés": CircleCheck,
  "Temps de lecture": Clock,
  Favoris: Heart,
  Notes: NotebookPen,
};

export function StatsGrid({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {stats.map(({ label, value }) => {
        const Icon = ICONS[label] ?? CircleCheck;
        return (
          <div key={label} className="flex flex-col items-center rounded-2xl border border-line bg-surface p-5 text-center transition-transform hover:-translate-y-1 motion-reduce:transform-none">
            <span className="mb-3 rounded-full bg-accent/15 p-3 text-accent">
              <Icon className="size-5" />
            </span>
            <dt className="order-last mt-1 text-sm text-muted">{label}</dt>
            <dd className="font-serif text-2xl font-semibold">{value}</dd>
          </div>
        );
      })}
    </dl>
  );
}