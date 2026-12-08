// Carica la cartella media-upload/ su Vercel Blob mantenendo i percorsi
// (main/..., sphere/..., artemis/...) in modo che gli URL siano prevedibili.
//
// Uso (dal Terminale, nella cartella del sito):
//   npm i -D @vercel/blob
//   export BLOB_READ_WRITE_TOKEN="..."   # dal progetto Vercel > Storage > Blob
//   node scripts/upload-media.mjs
// Poi in Vercel imposta NEXT_PUBLIC_MEDIA_BASE = https://<id-store>.public.blob.vercel-storage.com
import { put } from "@vercel/blob";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, extname } from "node:path";

const ROOT = "media-upload";
const types = { ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp4": "video/mp4" };

async function* walk(dir) {
  for (const e of await readdir(dir)) {
    const p = join(dir, e);
    if ((await stat(p)).isDirectory()) yield* walk(p);
    else yield p;
  }
}

let n = 0;
for await (const f of walk(ROOT)) {
  const key = relative(ROOT, f);
  const body = await readFile(f);
  const { url } = await put(key, body, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: types[extname(f).toLowerCase()],
  });
  n++;
  if (n % 25 === 0 || n === 1) console.log(n, url);
}
console.log("Caricati", n, "file");
