import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { requireDb } from "@/lib/db";
import { news } from "@/lib/db/schema";
import { newsCategories } from "@/lib/news";
import { AdminShell } from "@/components/admin/AdminShell";
import { NewsForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Editar noticia" };

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [row] = await (await requireDb()).select().from(news).where(eq(news.id, id)).limit(1);
  if (!row) notFound();
  return <AdminShell user={user} title="Editar noticia">
    <NewsForm categories={newsCategories} values={{ id: row.id, title: row.title, date: row.date, category: row.category, excerpt: row.excerpt, body: row.body, image: row.image, imageAlt: row.imageAlt, published: row.published }} />
  </AdminShell>;
}
