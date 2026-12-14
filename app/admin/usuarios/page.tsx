import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { requireDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { DeleteUserButton } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Usuarios" };

type Props = { searchParams: Promise<{ creado?: string; guardado?: string; borrado?: string }> };

export default async function AdminUsersPage({ searchParams }: Props) {
  const admin = await requireAdmin();
  const { creado, guardado, borrado } = await searchParams;
  const rows = await (await requireDb())
    .select({ id: users.id, username: users.username, name: users.name, role: users.role, createdAt: users.createdAt })
    .from(users)
    .orderBy(asc(users.name));
  const admins = rows.filter(row => row.role === "admin").length;
  const known = (username?: string) => rows.find(row => row.username === username);

  return <AdminShell user={admin} title="Usuarios" actions={<Link href="/admin/usuarios/nuevo" className="admin-button admin-button-primary">+ Nuevo usuario</Link>}>
    {known(creado) && <p className="admin-notice" role="status">Usuario «{creado}» creado. Dale su usuario y contraseña para que entre en <strong>/admin</strong>.</p>}
    {known(guardado) && <p className="admin-notice" role="status">Cambios guardados para «{guardado}».</p>}
    {borrado && <p className="admin-notice" role="status">Usuario eliminado.</p>}
    <p className="admin-help">Los <strong>editores</strong> escriben, editan y publican noticias. Los <strong>administradores</strong> además crean y gestionan usuarios.</p>
    <ul className="admin-list admin-users">{rows.map(row => {
      const self = row.id === admin.id;
      const lastAdmin = row.role === "admin" && admins === 1;
      return <li key={row.id}>
        <span className="admin-avatar" aria-hidden="true">{row.name.trim().charAt(0).toUpperCase()}</span>
        <div className="admin-list-copy">
          <Link href={`/admin/usuarios/${row.id}`}><strong>{row.name}{self && " (tú)"}</strong></Link>
          <small>{row.username} · desde el {row.createdAt.toLocaleDateString("es-CU", { day: "numeric", month: "long", year: "numeric" })}</small>
        </div>
        <span className={`admin-status${row.role === "admin" ? "" : " is-published"}`}>{row.role === "admin" ? "Administrador" : "Editor"}</span>
        <div className="admin-list-actions">
          <Link href={`/admin/usuarios/${row.id}`} className="admin-button">Editar</Link>
          {!self && !lastAdmin && <DeleteUserButton id={row.id} name={row.name} />}
        </div>
      </li>;
    })}</ul>
  </AdminShell>;
}
