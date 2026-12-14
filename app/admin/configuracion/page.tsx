import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { count } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { AdminAuthCard } from "@/components/admin/AdminShell";
import { SetupForm } from "@/components/admin/AdminForms";

export const metadata: Metadata = { title: "Configuración inicial" };

// Solo existe mientras no haya ningún usuario: después, todo el acceso pasa por el login.
export default async function SetupPage() {
  // Depende de los usuarios que haya en cada momento: nunca se genera de antemano.
  await connection();
  const db = await getDb();
  if (db && (await db.select({ value: count() }).from(users))[0].value > 0) redirect("/admin/login");
  return <AdminAuthCard title="Primer administrador" intro={<p>Crea la cuenta que gestionará el panel. Necesitas la clave de configuración del servidor.</p>}>
    <SetupForm />
  </AdminAuthCard>;
}
