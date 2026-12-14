import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/actions";
import type { SessionUser } from "@/lib/auth";
import { dbMode } from "@/lib/db";
import { storageMode } from "@/lib/storage";

/** Marco de las páginas de acceso (login, configuración inicial). */
export function AdminAuthCard({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return <main className="admin-auth">
    <div className="admin-auth-card">
      <Image src="/images/logo.webp" width={170} height={44} alt="GEALAV" priority />
      <h1>{title}</h1>
      {intro && <div className="admin-intro">{intro}</div>}
      <ConfigWarning />
      {children}
    </div>
    <Link href="/" className="admin-back-site">← Volver al sitio</Link>
  </main>;
}

/** Marco de las páginas del panel con sesión iniciada. */
export function AdminShell({ user, title, actions, children }: { user: SessionUser; title: string; actions?: ReactNode; children: ReactNode }) {
  return <>
    <header className="admin-bar">
      <Link href="/admin/noticias" className="admin-brand"><Image src="/images/logo.webp" width={130} height={34} alt="GEALAV" /><span>Panel</span></Link>
      <nav aria-label="Panel"><Link href="/admin/noticias">Noticias</Link>{user.role === "admin" && <Link href="/admin/usuarios">Usuarios</Link>}<Link href="/" target="_blank">Ver el sitio ↗</Link></nav>
      <div className="admin-user"><Link href="/admin/cuenta" title="Mi cuenta: cambiar la contraseña">{user.name}</Link><form action={logout}><button type="submit" className="admin-link">Salir</button></form></div>
    </header>
    <main className="admin-main">
      <div className="admin-heading"><h1>{title}</h1>{actions}</div>
      <ConfigWarning />
      {children}
    </main>
  </>;
}

function ConfigWarning() {
  const missing = [dbMode() === "none" && "la base de datos (DATABASE_URL)", storageMode() === "none" && "el almacenamiento de fotos (BLOB_READ_WRITE_TOKEN)"].filter(Boolean);
  if (!missing.length) return null;
  return <p className="admin-error" role="alert">Falta configurar {missing.join(" y ")} en las variables de entorno del servidor. Hasta entonces el panel no puede guardar noticias.</p>;
}
