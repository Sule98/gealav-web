import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { newsCategories } from "@/lib/news";
import { AdminShell } from "@/components/admin/AdminShell";
import { NewsForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Nueva noticia" };

export default async function NewNewsPage() {
  const user = await requireUser();
  const today = new Date().toISOString().slice(0, 10);
  return <AdminShell user={user} title="Nueva noticia">
    <NewsForm categories={newsCategories} values={{ title: "", date: today, category: "", excerpt: "", body: "", imageAlt: "", published: false }} />
  </AdminShell>;
}
