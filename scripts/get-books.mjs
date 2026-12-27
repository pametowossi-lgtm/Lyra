// Construit public/books/*.json à partir du texte du Projet Gutenberg (ebook 11770),
// « Lettres de mon moulin » d'Alphonse Daudet (1840-1897), domaine public.
import { mkdir, writeFile } from "node:fs/promises";

const SOURCE =
  "https://raw.githubusercontent.com/GITenberg/Lettres-de-mon-moulin_11770/80aa96d6ebe37cbd9636f7007580c53eecb29324/11770-8.txt";

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`Source indisponible (${response.status})`);
// Le fichier est encodé en Latin-1
const lines = new TextDecoder("windows-1252").decode(await response.arrayBuffer()).split(/\r?\n/);

// Texte situé entre la ligne "from" et la ligne "to"
function between(from, to) {
  const start = lines.indexOf(from);
  const end = lines.indexOf(to, start + 1);
  if (start < 0 || end < 0) throw new Error(`Passage introuvable : ${from}`);
  return lines
    .slice(start + 1, end)
    .join("\n")
    .replace(/\[Note \d+:[^\]]*\]/g, "") // notes de bas de page et leurs appels
    .replace(/\[\d+\]/g, "")
    .replace(/_/g, "") // marques d'italique
    .replace(/--/g, "— ")
    .split(/\n\s*\n/) // un paragraphe par bloc ; on recolle les lignes coupées
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter((block) => block && block !== "I" && block !== "II")
    .map((block) => (/^(\* ?)+$/.test(block) ? "⁂" : block))
    .join("\n");
}

const books = [
  {
    id: "seguin",
    title: "La Chèvre de M. Seguin",
    chapters: [["La chèvre de M. Seguin", between("LA CHÈVRE DE M. SEGUIN", "LES ÉTOILES")]],
  },
  {
    id: "cornille",
    title: "Le Secret de maître Cornille",
    chapters: [["Le secret de maître Cornille", between("LE SECRET DE MAITRE CORNILLE", "LA CHÈVRE DE M. SEGUIN")]],
  },
  {
    id: "ballades",
    title: "Ballades en prose",
    chapters: [
      ["La mort du Dauphin", between("LA MORT DU DAUPHIN.", "LE SOUS-PRÉFET AUX CHAMPS.")],
      ["Le sous-préfet aux champs", between("LE SOUS-PRÉFET AUX CHAMPS.", "LE PORTEFEUILLE DE BIXIOU")],
    ],
  },
];

await mkdir("public/books", { recursive: true });
for (const { id, title, chapters } of books) {
  const book = {
    id,
    title,
    author: "Alphonse Daudet",
    chapters: chapters.map(([name, content], index) => ({ id: `${id}-${index + 1}`, title: name, content })),
  };
  await writeFile(`public/books/${id}.json`, JSON.stringify(book, null, 2), "utf8");
  const words = chapters.reduce((total, [, content]) => total + content.split(/\s+/).length, 0);
  console.log(`OK public/books/${id}.json (${words} mots)`);
}

// ===== Livres supplémentaires =====
{
  const { readFile } = await import("node:fs/promises");
  const RAW = "https://raw.githubusercontent.com/GITenberg/";

  const clean = (s) =>
    s.replace(/^\s*-{3,}\s*$/gm, "").replace(/\[(Illustration|Note)[^\]]*\]/g, "").replace(/\[\d+\]/g, "").replace(/_/g, "").replace(/--/g, "— ");
  // Un paragraphe par ligne ; les blocs en retrait (vers) gardent leurs lignes
  const prose = (lines) =>
    clean(lines.join("\n"))
      .split(/\n\s*\n/)
      .flatMap((b) => {
        const l = b.split("\n").filter((x) => x.trim());
        if (l.length > 1 && l.every((x) => /^\s/.test(x))) return l.map((x) => x.trim());
        const p = l.join(" ").replace(/\s+/g, " ").trim();
        return /^[*\s.]*\*[*\s.]*$/.test(p) ? ["⁂"] : [p];
      })
      .filter(Boolean)
      .join("\n")
      .replace(/^⁂\n|\n⁂$/g, "");

  // Position de la première ligne égale au repère, à partir de `from`
  const find = (l, mark, from = 0) => {
    const i = l.findIndex((x, n) => n >= from && x.trim() === mark);
    if (i < 0) throw new Error(`repère introuvable : ${mark}`);
    return i;
  };
  const story = (title, from, to, skip = 1) => (l) => {
    let a = -1;
    for (let k = 0; k < skip; k++) a = find(l, from, a + 1);
    return [[title, l.slice(a + 1, find(l, to, a + 1))]];
  };
  // Chapitres repérés par leurs titres successifs
  const sections = (marks, end) => (l) => {
    let from = 0;
    const at = marks.map(([mark]) => (from = find(l, mark, from + 1)));
    const stop = find(l, end, from + 1);
    return marks.map(([, title, head = 1], n) => [title, l.slice(at[n] + head, at[n + 1] ?? stop)]);
  };

  const EXTRA = [
    {
      id: "horla", title: "Le Horla", author: "Guy de Maupassant",
      url: "Le-Horla_10775/54f915d3a94beff46051eb12d2066ad14105704d/10775-8.txt",
      cut: story("Le Horla", "LE HORLA", "AMOUR"), min: 5000,
      categories: ["Classiques", "Lectures courtes"], editorialRows: ["Coups de cœur", "Nouveautés"],
      excerpt: "Jour après jour, un homme consigne dans son journal la présence d'un être invisible.",
      coverGradient: ["#3b4a6b", "#0f1220"],
    },
    {
      id: "parure", title: "La Parure", author: "Guy de Maupassant",
      url: "Contes-du-jour-et-de-la-nuit_14790/18a198cadab3531e7630e966c7512ca830541109/14790-8.txt",
      cut: story("La Parure", "LA PARURE", "LE BONHEUR", 2), min: 2000,
      categories: ["Classiques", "Lectures courtes"], editorialRows: ["Ceux du moment", "Nouveautés"],
      excerpt: "Un collier emprunté pour un soir de bal bouleverse toute une vie.",
      coverGradient: ["#8a6a2f", "#2a1d0c"],
    },
    {
      id: "boule-de-suif", title: "Boule de Suif", author: "Guy de Maupassant",
      url: "Boule-de-Suif_10746/93e0638a5b1489e3d461162eacc68b95d678e316/10746-8.txt",
      cut: story("Boule de Suif", "BOULE DE SUIF", "DÉCOUVERTE", 2), min: 10000,
      categories: ["Classiques"], editorialRows: ["Coups de cœur", "Nouveautés"],
      excerpt: "En 1870, une diligence quitte Rouen occupée, et les bons sentiments ne résistent pas au voyage.",
      coverGradient: ["#7a3b3b", "#221010"],
    },
    {
      id: "lupin", title: "Arsène Lupin, gentleman-cambrioleur", author: "Maurice Leblanc",
      url: "Ars-ne-Lupin-gentleman-cambrioleur_32854/b8d1e4b5b9fd5d8e2d96d28fc0938201bf4ff3fd/32854-8.txt",
      cut: sections([
        ["L'ARRESTATION D'ARSÈNE LUPIN", "L'arrestation d'Arsène Lupin"],
        ["ARSÈNE LUPIN EN PRISON", "Arsène Lupin en prison"],
        ["L'ÉVASION D'ARSÈNE LUPIN", "L'évasion d'Arsène Lupin"],
        ["LE MYSTÉRIEUX VOYAGEUR", "Le mystérieux voyageur"],
        ["LE COLLIER DE LA REINE", "Le collier de la reine"],
        ["LE SEPT DE COEUR", "Le sept de cœur"],
        ["LE COFFRE-FORT DE MADAME IMBERT", "Le coffre-fort de madame Imbert"],
        ["LA PERLE NOIRE", "La perle noire"],
        ["HERLOCK SHOLMÈS ARRIVE TROP TARD", "Herlock Sholmès arrive trop tard"],
      ], "TABLE DES MATIÈRES"), min: 40000,
      categories: ["Polar & Thriller", "Classiques"], editorialRows: ["Ceux du moment", "Coups de cœur", "Nouveautés"],
      excerpt: "Neuf aventures du cambrioleur le plus élégant de Paris.",
      coverGradient: ["#1f4f55", "#08181b"],
    },
    {
      id: "condamne", title: "Le Dernier Jour d'un condamné", author: "Victor Hugo",
      url: "Le-Dernier-Jour-d-un-Condamne_6838/34b3d3bf0ef846d5471fe3c81b90a10e252322a3/6838-8.txt",
      cut: (l) => {
        // Le roman seul : après la préface et la comédie, avant les notes
        const comedy = find(l, "UNE COMÉDIE A PROPOS D'UNE TRAGÉDIE");
        const start = find(l, "LE DERNIER JOUR D'UN CONDAMNÉ", comedy + 1);
        const end = find(l, "NOTES", start);
        const heads = [];
        for (let i = start; i < end; i++) if (/^[IVXL]+\.?$/.test(l[i].trim())) heads.push(i);
        return heads.map((a, n) => [`Chapitre ${l[a].trim().replace(".", "")}`, l.slice(a + 1, heads[n + 1] ?? end)]);
      }, min: 20000,
      categories: ["Classiques", "Roman"], editorialRows: ["Ceux du moment", "Nouveautés"],
      excerpt: "Les dernières semaines d'un homme qui attend la guillotine, racontées par lui-même.",
      coverGradient: ["#4a4a52", "#121215"],
    },
    {
      id: "oye", title: "Contes de ma mère l'Oye", author: "Charles Perrault",
      url: "Popular-Tales_33931/20bae02d9f86c1199630bf428da88e1d54b1522e/33931-8.txt",
      cut: (l) => {
        // Uniquement les contes en prose : de la première mention CONTE jusqu'à FIN
        const first = l.findIndex((x) => x.trim() === "_CONTE._");
        if (first < 0) throw new Error("contes introuvables");
        const tales = l.slice(first - 10).filter((x) => x.trim() !== "_CONTE._");
        return sections([
          ["LA BELLE AU BOIS DORMANT", "La Belle au bois dormant"],
          ["LE PETIT CHAPERON ROUGE", "Le Petit Chaperon rouge"],
          ["LA BARBE BLEUË.", "La Barbe bleue"],
          ["LE MAISTRE CHAT,", "Le Chat botté", 5],
          ["LES FÉES.", "Les Fées"],
          ["CENDRILLON", "Cendrillon", 5],
          ["RIQUET", "Riquet à la houppe", 3],
          ["LE PETIT", "Le Petit Poucet", 3],
        ], "FIN.")(tales);
      }, min: 12000,
      categories: ["Classiques", "Lectures courtes"], editorialRows: ["Coups de cœur", "Nouveautés"],
      excerpt: "Les huit contes en prose dans leur orthographe d'origine, de Cendrillon au Petit Poucet.",
      coverGradient: ["#6b3f73", "#1d1022"],
    },
  ];

  const added = [];
  const report = [];
  for (const { url, cut, min, ...meta } of EXTRA) {
    const { id, title, author } = meta;
    const file = `public/books/${id}.json`;
    try {
      const res = await fetch(RAW + url, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      let l = new TextDecoder("windows-1252").decode(await res.arrayBuffer()).replace(/\r/g, "").split("\n");
      const first = l.findIndex((x) => x.startsWith("*** START"));
      const last = l.findIndex((x) => x.startsWith("*** END"));
      l = l.slice(first + 1, last < 0 ? undefined : last);
      const chapters = cut(l).map(([name, body], n) => ({ id: `${id}-${n + 1}`, title: name, content: prose(body) }));
      const words = chapters.reduce((s, c) => s + c.content.split(/\s+/).length, 0);
      if (words < min || chapters.some((c) => !c.content)) throw new Error("texte incomplet");
      await writeFile(file, JSON.stringify({ id, title, author, chapters }, null, 2));
      report.push(`OK     ${title} (${chapters.length} chap., ${words} mots)`);
      added.push(meta);
    } catch (error) {
      const kept = await readFile(file).then(() => true, () => false);
      if (kept) added.push(meta);
      report.push(`Échec  ${title} : ${error.message}${kept ? " (version déjà présente conservée)" : ""}`);
    }
  }
  report.push("Échec  Carmen : pas d'édition française sur Project Gutenberg");

  // Métadonnées : seuls les livres présents sur le disque
  const CATALOG = "src/data/classics.ts";
  const MARK = "// ===== Livres supplémentaires =====";
  const base = (await readFile(CATALOG, "utf8")).split(MARK)[0].trimEnd();
  const entries = added
    .map(({ id, ...m }) => {
      const fields = Object.entries({ id, ...m, contentUrl: `/books/${id}.json` })
        .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
        .join(", ");
      return `  { ...classic, ${fields} },`;
    })
    .join("\n");
  const block = added.length ? `\n\n${MARK}\nclassics.push(\n${entries}\n);` : "";
  await writeFile(CATALOG, `${base}${block}\n`);

  console.log(`\n${report.join("\n")}`);
}
