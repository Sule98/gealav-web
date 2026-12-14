import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { requireDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { AdminShell } from "@/components/admin/AdminShell";
import { UserForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Editar usuario" };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [row] = await (await requireDb())
    .select({ id: users.id, username: users.username, name: users.name, role: users.role })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  if (!row) notFound();
  return <AdminShell user={admin} title={`Editar usuario: ${row.name}`}>
    <UserForm values={row} isSelf={row.id === admin.id} />
  </AdminShell>;
}
