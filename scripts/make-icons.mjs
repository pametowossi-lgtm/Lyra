// Génère les icônes de Lyra depuis assets/lyra-logo.jpg (1024x1024)
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = process.argv[2] ?? "assets/lyra-logo.jpg";
const { width, height } = await sharp(SOURCE).metadata();
if (width !== 1024 || height !== 1024) throw new Error(`Logo attendu en 1024x1024, reçu ${width}x${height}`);

// Efface le mot « Lyra » : chaque ligne est refaite par un dégradé entre les deux bords de la zone
const { data, info } = await sharp(SOURCE).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const original = Buffer.from(data);
const box = { left: 340, right: 690, top: 768, bottom: 945, feather: 14 };
const sample = (x, y, c) => {
  let sum = 0;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) sum += original[((y + dy) * info.width + x + dx) * 3 + c];
  return sum / 49;
};
for (let y = box.top; y <= box.bottom; y++) {
  const alpha = Math.min(1, (y - box.top) / box.feather, (box.bottom - y) / box.feather);
  for (let c = 0; c < 3; c++) {
    const a = sample(box.left - 6, y, c);
    const b = sample(box.right + 6, y, c);
    for (let x = box.left; x <= box.right; x++) {
      const i = (y * info.width + x) * 3 + c;
      const fill = a + ((b - a) * (x - box.left)) / (box.right - box.left);
      data[i] = Math.round(original[i] * (1 - alpha) + fill * alpha);
    }
  }
}

// Carrés centrés sur le L (centre 512,444). Large = zone de sécurité maskable, serré = L plus lisible
const crop = (side) => ({ left: 512 - side / 2, top: Math.max(0, 444 - side / 2), width: side, height: side });
const MASKABLE = crop(880);
const TIGHT = crop(720);

const icon = (area, size, file) =>
  sharp(data, { raw: info }).extract(area).resize(size, size).png().toFile(file);

await mkdir("public/icons", { recursive: true });
await icon(MASKABLE, 192, "public/icons/icon-192.png");
await icon(MASKABLE, 512, "public/icons/icon-512.png");
await icon(TIGHT, 180, "public/icons/apple-touch-icon.png");
await icon(TIGHT, 256, "src/app/icon.png");
console.log("4 icônes générées");
