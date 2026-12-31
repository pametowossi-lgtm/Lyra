// Ajoute coverUrl aux JSON des livres qui ont une couverture .webp
import { readdir, readFile, writeFile } from "node:fs/promises";

const covers = new Set(await readdir("public/covers"));
for (const file of (await readdir("public/books")).filter((name) => name.endsWith(".json"))) {
  const id = file.replace(".json", "");
  if (!covers.has(`${id}.webp`)) continue;
  const book = JSON.parse(await readFile(`public/books/${file}`, "utf8"));
  book.coverUrl = `/covers/${id}.webp`;
  await writeFile(`public/books/${file}`, JSON.stringify(book, null, 2));
  console.log(`${file} -> ${book.coverUrl}`);
}
