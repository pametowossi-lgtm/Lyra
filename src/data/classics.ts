import type { Book } from "@/types/book";

// Métadonnées seules : le texte est dans public/books/, chargé à la demande
const classic = { author: "Alphonse Daudet", progress: 0, rating: 0, readsCount: 0, likesCount: 0, chapters: [], isRealContent: true };

export const classics: Book[] = [
  {
    ...classic,
    id: "seguin",
    title: "La Chèvre de M. Seguin",
    coverGradient: ["#4d7c3a", "#1c2a14"],
    categories: ["Classiques", "Lectures courtes"],
    editorialRows: ["Ceux du moment", "Coups de cœur", "Nouveautés"],
    excerpt: "Une petite chèvre rêve de montagne, malgré le loup. Un conte des Lettres de mon moulin.",
    contentUrl: "/books/seguin.json",
  },
  {
    ...classic,
    id: "cornille",
    title: "Le Secret de maître Cornille",
    coverGradient: ["#b7791f", "#3d2405"],
    categories: ["Classiques", "Lectures courtes"],
    editorialRows: ["Ceux du moment", "Recommandés pour vous", "Nouveautés"],
    excerpt: "Les minoteries ont tout pris, mais les ailes d'un vieux moulin tournent encore.",
    contentUrl: "/books/cornille.json",
  },
  {
    ...classic,
    id: "ballades",
    title: "Ballades en prose",
    coverGradient: ["#3b6ea5", "#101c33"],
    categories: ["Classiques", "Lectures courtes"],
    editorialRows: ["Coups de cœur", "Nouveautés"],
    excerpt: "Un petit Dauphin et un sous-préfet poète : deux ballades écrites un matin de gelée.",
    contentUrl: "/books/ballades.json",
  },
];

// ===== Livres supplémentaires =====
classics.push(
  { ...classic, id: "horla", title: "Le Horla", author: "Guy de Maupassant", categories: ["Classiques","Lectures courtes"], editorialRows: ["Coups de cœur","Nouveautés"], excerpt: "Jour après jour, un homme consigne dans son journal la présence d'un être invisible.", coverGradient: ["#3b4a6b","#0f1220"], contentUrl: "/books/horla.json" },
  { ...classic, id: "parure", title: "La Parure", author: "Guy de Maupassant", categories: ["Classiques","Lectures courtes"], editorialRows: ["Ceux du moment","Nouveautés"], excerpt: "Un collier emprunté pour un soir de bal bouleverse toute une vie.", coverGradient: ["#8a6a2f","#2a1d0c"], contentUrl: "/books/parure.json" },
  { ...classic, id: "boule-de-suif", title: "Boule de Suif", author: "Guy de Maupassant", categories: ["Classiques"], editorialRows: ["Coups de cœur","Nouveautés"], excerpt: "En 1870, une diligence quitte Rouen occupée, et les bons sentiments ne résistent pas au voyage.", coverGradient: ["#7a3b3b","#221010"], contentUrl: "/books/boule-de-suif.json" },
  { ...classic, id: "lupin", title: "Arsène Lupin, gentleman-cambrioleur", author: "Maurice Leblanc", categories: ["Polar & Thriller","Classiques"], editorialRows: ["Ceux du moment","Coups de cœur","Nouveautés"], excerpt: "Neuf aventures du cambrioleur le plus élégant de Paris.", coverGradient: ["#1f4f55","#08181b"], contentUrl: "/books/lupin.json" },
  { ...classic, id: "condamne", title: "Le Dernier Jour d'un condamné", author: "Victor Hugo", categories: ["Classiques","Roman"], editorialRows: ["Ceux du moment","Nouveautés"], excerpt: "Les dernières semaines d'un homme qui attend la guillotine, racontées par lui-même.", coverGradient: ["#4a4a52","#121215"], contentUrl: "/books/condamne.json" },
  { ...classic, id: "oye", title: "Contes de ma mère l'Oye", author: "Charles Perrault", categories: ["Classiques","Lectures courtes"], editorialRows: ["Coups de cœur","Nouveautés"], excerpt: "Les huit contes en prose dans leur orthographe d'origine, de Cendrillon au Petit Poucet.", coverGradient: ["#6b3f73","#1d1022"], contentUrl: "/books/oye.json" },
);
