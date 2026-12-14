import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { PasswordForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage() {
  const user = await requireUser();
  return <AdminShell user={user} title="Mi cuenta">
    <p className="admin-help">Has entrado como <strong>{user.username}</strong> ({user.role === "admin" ? "administrador" : "editor"}). Aquí puedes cambiar tu contraseña.</p>
    <PasswordForm />
  </AdminShell>;
}
