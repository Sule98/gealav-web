import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { news, type NewsRow } from "@/lib/db/schema";

// Noticias públicas. Las páginas leen solo a través de estas funciones; los datos vienen de la base
// de datos que se gestiona desde el panel (/admin/noticias).

export const newsCategories = ["Institucional", "Producción", "Ciencia e innovación", "Comercial"] as const;
export type NewsCategory = (typeof newsCategories)[number];

export type NewsItem = {
  id: number;
  slug: string;
  title: string;
  /** Fecha de publicación en formato AAAA-MM-DD. */
  date: string;
  category: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  /** Cuerpo de la noticia: un párrafo por elemento. */
  body: string[];
  published: boolean;
};

export const splitParagraphs = (text: string) => text.split(/\n\s*\n/).map(paragraph => paragraph.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);

export const toNewsItem = (row: NewsRow): NewsItem => ({
  id: row.id, slug: row.slug, title: row.title, date: row.date, category: row.category, excerpt: row.excerpt,
  image: row.image, imageAlt: row.imageAlt, body: splitParagraphs(row.body), published: row.published,
});

// Con PGlite, la compilación de producción no abre la base de datos: varios procesos a la vez la
// bloquearían. Las páginas se generan sin noticias y se actualizan al publicar o a los pocos minutos.
const skipDuringBuild = () => process.env.NEXT_PHASE === "phase-production-build" && !process.env.DATABASE_URL;

async function readPublished(slug?: string): Promise<NewsItem[]> {
  if (skipDuringBuild()) return [];
  try {
    const db = await getDb();
    if (!db) return [];
    const rows = await db.select().from(news)
      .where(slug ? and(eq(news.published, true), eq(news.slug, slug)) : eq(news.published, true))
      .orderBy(desc(news.date), desc(news.id));
    return rows.map(toNewsItem);
  } catch (error) {
    // Si la base de datos falla, el sitio sigue funcionando sin noticias.
    console.error("No se pudieron leer las noticias:", error instanceof Error ? `${error.message} ${error.cause instanceof Error ? `(${error.cause.message})` : ""}` : error);
    return [];
  }
}

/** Noticias publicadas, de la más reciente a la más antigua. */
export function getNews(): Promise<NewsItem[]> {
  return readPublished();
}

export async function getNewsItem(slug: string): Promise<NewsItem | undefined> {
  return (await readPublished(slug))[0];
}

const dateFormat = new Intl.DateTimeFormat("es-CU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const formatNewsDate = (date: string) => dateFormat.format(new Date(`${date}T00:00:00Z`));
