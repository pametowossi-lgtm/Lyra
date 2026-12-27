"use client";

import { useEffect } from "react";
import { addReadingTime } from "@/lib/media";

const IDLE_AFTER = 5 * 60 * 1000; // sans action pendant 5 minutes, on arrête de compter
const ACTIVITY = ["scroll", "pointerdown", "keydown", "touchstart"];

// Compte le temps passé dans le lecteur, onglet visible
export function useReadingTimer() {
  useEffect(() => {
    let last = Date.now();
    let active = last;
    let pending = 0; // millisecondes pas encore enregistrées

    const flush = () => {
      const seconds = Math.floor(pending / 1000);
      if (seconds > 0) {
        pending -= seconds * 1000;
        void addReadingTime(seconds);
      }
    };
    const tick = () => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - active < IDLE_AFTER) {
        pending += Math.min(now - last, 2000);
      }
      last = now;
      if (pending >= 10000) flush();
    };
    const touch = () => {
      active = Date.now();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
      else last = Date.now();
    };

    const timer = setInterval(tick, 1000);
    ACTIVITY.forEach((name) => window.addEventListener(name, touch, { passive: true }));
    document.addEventListener("visibilitychange", onHide);

    return () => {
      clearInterval(timer);
      ACTIVITY.forEach((name) => window.removeEventListener(name, touch));
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, []);
}