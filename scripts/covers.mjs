// Liste les images de public/covers/ : le nom du fichier est l'identifiant du livre.
// Lancé automatiquement avant "npm run build" et "npm run dev".
import { mkdir, readdir, writeFile } from "node:fs/promises";

await mkdir("public/covers", { recursive: true });
const found = {};
// À identifiant égal, le .webp est préféré au .jpg, puis au .png
const order = ["png", "jpeg", "jpg", "webp"];
const files = (await readdir("public/covers"))
  .map((name) => ({ name, match: /^(.+)\.(webp|jpe?g|png)$/i.exec(name) }))
  .filter((file) => file.match)
  .sort((a, b) => order.indexOf(a.match[2].toLowerCase()) - order.indexOf(b.match[2].toLowerCase()));
for (const { name, match } of files) found[match[1].toLowerCase()] = `/covers/${encodeURIComponent(name)}`;

await writeFile(
  "src/data/covers.generated.ts",
  `// Fichier généré par scripts/covers.mjs : ne pas modifier à la main\nexport const covers: Record<string, string> = ${JSON.stringify(found, null, 2)};\n`,
  "utf8",
);
console.log(`Couvertures trouvées : ${Object.keys(found).join(", ") || "aucune"}`);
