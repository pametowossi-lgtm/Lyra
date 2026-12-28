import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import { SplashScreen } from "@/components/layout/SplashScreen";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  title: "Lyra",
  description: "Votre bibliothèque de livres, même hors ligne",
  icons: {
    icon: "/icons/icon-192.png",
    shortcut: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

// Applique le thème enregistré avant le premier affichage (évite le flash)
const themeScript = `
try {
  if (localStorage.getItem("lyra-theme") === "light") {
    document.documentElement.classList.remove("dark");
  }
} catch (e) {}
try {
  // Écran d'ouverture : une fois par session, jamais sur le lecteur ni avec animations réduites
  if (!sessionStorage.getItem("lyra-splash")) {
    sessionStorage.setItem("lyra-splash", "1");
    if (!location.pathname.startsWith("/read/") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.dataset.splash = "on";
    }
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${jakarta.variable} ${lora.variable} dark antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}