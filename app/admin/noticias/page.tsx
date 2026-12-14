import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { news } from "@/lib/db/schema";
import { formatNewsDate } from "@/lib/news";
import { AdminShell } from "@/components/admin/AdminShell";
import { DeleteNewsButton } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Noticias" };

type Props = { searchParams: Promise<{ guardada?: string; borrada?: string }> };

export default async function AdminNewsPage({ searchParams }: Props) {
  const user = await requireUser();
  const { guardada, borrada } = await searchParams;
  const db = await getDb();
  const rows = db ? await db.select().from(news).orderBy(desc(news.date), desc(news.id)) : [];
  const saved = guardada ? rows.find(row => row.slug === guardada) : undefined;

  return <AdminShell user={user} title="Noticias" actions={<Link href="/admin/noticias/nueva" className="admin-button admin-button-primary">+ Nueva noticia</Link>}>
    {saved && <p className="admin-notice" role="status">Noticia guardada{saved.published ? <>. Ya está publicada: <Link href={`/noticias/${saved.slug}`} target="_blank">verla en el sitio ↗</Link></> : " como borrador."}</p>}
    {borrada && <p className="admin-notice" role="status">Noticia eliminada.</p>}
    {rows.length === 0 ? <div className="admin-empty"><p>Todavía no hay noticias.</p><Link href="/admin/noticias/nueva" className="admin-button admin-button-primary">Escribir la primera</Link></div> :
      <ul className="admin-list">{rows.map(row => <li key={row.id}>
        <span className="admin-thumb"><Image src={row.image} alt="" fill sizes="96px" unoptimized /></span>
        <div className="admin-list-copy">
          <Link href={`/admin/noticias/${row.id}`}><strong>{row.title}</strong></Link>
          <small>{formatNewsDate(row.date)} · {row.category}</small>
        </div>
        <span className={`admin-status${row.published ? " is-published" : ""}`}>{row.published ? "Publicada" : "Borrador"}</span>
        <div className="admin-list-actions">
          {row.published && <Link href={`/noticias/${row.slug}`} target="_blank" className="admin-button">Ver</Link>}
          <Link href={`/admin/noticias/${row.id}`} className="admin-button">Editar</Link>
          <DeleteNewsButton id={row.id} title={row.title} />
        </div>
      </li>)}</ul>}
  </AdminShell>;
}
