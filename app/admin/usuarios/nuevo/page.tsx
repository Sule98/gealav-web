import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { UserForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Nuevo usuario" };

export default async function NewUserPage() {
  const admin = await requireAdmin();
  return <AdminShell user={admin} title="Nuevo usuario">
    <UserForm values={{ username: "", name: "", role: "editor" }} />
  </AdminShell>;
}
