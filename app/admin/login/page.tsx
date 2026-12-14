import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { count } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { AdminAuthCard } from "@/components/admin/AdminShell";
import { LoginForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin/noticias");
  const db = await getDb();
  const noUsers = db ? (await db.select({ value: count() }).from(users))[0].value === 0 : false;
  return <AdminAuthCard title="Entrar al panel" intro={noUsers ? <p>Todavía no hay ningún usuario. <Link href="/admin/configuracion">Crea el primer administrador</Link>.</p> : <p>Gestión de noticias del sitio de GEALAV.</p>}>
    <LoginForm />
  </AdminAuthCard>;
}
