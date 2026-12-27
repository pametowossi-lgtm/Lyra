"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("lyra-theme", isDark ? "dark" : "light");
    } catch {
      // Stockage indisponible : le choix vaut seulement pour cette visite
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Changer de thème"
      className="cursor-pointer rounded-full border border-line bg-surface p-2.5 transition-transform hover:scale-105"
    >
      <Sun className="hidden size-5 dark:block" />
      <Moon className="size-5 dark:hidden" />
    </button>
  );
}
