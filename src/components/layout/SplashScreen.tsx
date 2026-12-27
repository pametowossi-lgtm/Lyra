"use client";

import { useEffect, useState } from "react";

// L'animation est en CSS (globals.css) : elle démarre avant même le chargement de React.
// Ce composant retire seulement l'écran une fois l'animation terminée.
export function SplashScreen() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const playing = root.dataset.splash === "on";
    const remove = setTimeout(() => setGone(true), playing ? 2550 : 0);
    // Laisse finir les apparitions de l'accueil avant de désactiver leurs règles
    const finish = setTimeout(() => delete root.dataset.splash, playing ? 4000 : 0);
    return () => {
      clearTimeout(remove);
      clearTimeout(finish);
    };
  }, []);

  if (gone) return null;

  return (
    <div aria-hidden className="splash fixed inset-0 z-50 items-center justify-center bg-background">
      <div className="splash-mark relative flex flex-col items-center gap-3 px-10 py-6">
        <span className="splash-halo absolute inset-0 -z-10" />
        <span className="font-serif text-6xl font-semibold text-foreground">Lyra</span>
        <span className="splash-line h-0.5 w-28 rounded-full" />
      </div>
    </div>
  );
}