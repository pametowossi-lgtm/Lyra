"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        console.warn("Service worker non enregistré");
      });
    } else {
      // En développement, un ancien cache masquerait les modifications
      void navigator.serviceWorker.getRegistrations().then((list) => list.forEach((item) => item.unregister()));
    }
  }, []);

  return null;
}