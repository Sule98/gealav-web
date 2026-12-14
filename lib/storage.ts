import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Fotos subidas desde el panel, elegidas por configuración para poder cambiar de hosting:
// - BLOB_READ_WRITE_TOKEN definida: Vercel Blob (URL pública https://…blob.vercel-storage.com).
// - Si no: carpeta UPLOAD_DIR (./data/uploads), servida por la ruta /media/….
// Toda foto se reduce a 1600 px de ancho como máximo y se guarda en WebP, para que cargue rápido.

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_WIDTH = 1600;

export const uploadDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "data/uploads");

export function storageMode(): "blob" | "local" | "none" {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.VERCEL) return "none";
  return "local";
}

export class ImageError extends Error {}

/** Procesa y guarda una foto. Devuelve la URL con la que se mostrará. */
export async function saveImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) throw new ImageError("El archivo no es una imagen.");
  if (file.size > MAX_BYTES) throw new ImageError("La imagen pesa más de 8 MB.");
  let output: Buffer;
  try {
    output = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
  } catch {
    throw new ImageError("No se pudo leer la imagen. Prueba con una foto JPG, PNG o WebP.");
  }

  const now = new Date();
  const name = `${folder}/${now.getFullYear()}/${randomBytes(9).toString("base64url")}.webp`;
  const mode = storageMode();
  if (mode === "none") throw new ImageError("No hay almacenamiento de fotos configurado (BLOB_READ_WRITE_TOKEN).");
  if (mode === "blob") {
    const { put } = await import("@vercel/blob");
    const blob = await put(name, output, { access: "public", contentType: "image/webp", addRandomSuffix: false });
    return blob.url;
  }
  const target = path.join(uploadDir(), name);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, output);
  return `/media/${name}`;
}

/** Borra una foto subida. Las imágenes fijas del sitio (/images/…) no se tocan. */
export async function deleteImage(url: string) {
  try {
    if (url.startsWith("/media/")) {
      const target = path.resolve(uploadDir(), url.slice("/media/".length));
      if (target.startsWith(uploadDir() + path.sep)) await unlink(target);
    } else if (/^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url) && process.env.BLOB_READ_WRITE_TOKEN) {
      const { del } = await import("@vercel/blob");
      await del(url);
    }
  } catch (error) {
    // Una foto que ya no existe no debe impedir guardar ni borrar la noticia.
    console.error("No se pudo borrar la imagen:", error instanceof Error ? error.message : error);
  }
}
