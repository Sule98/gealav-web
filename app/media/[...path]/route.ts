import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadDir } from "@/lib/storage";

// Sirve las fotos subidas desde el panel cuando se guardan en disco (sin Vercel Blob).
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const root = uploadDir();
  const target = path.resolve(root, ...parts);
  // Solo archivos WebP dentro de la carpeta de subidas: nada de "../".
  if (!target.startsWith(root + path.sep) || path.extname(target) !== ".webp") return new Response("No encontrado", { status: 404 });
  try {
    const file = await readFile(target);
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("No encontrado", { status: 404 });
  }
}
