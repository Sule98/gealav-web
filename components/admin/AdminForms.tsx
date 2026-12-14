"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useRef, useState, type ChangeEvent } from "react";
import { useFormStatus } from "react-dom";
import { changeOwnPassword, createUser, deleteNews, deleteUser, login, saveNews, setupAdmin, updateUser, type FormState } from "@/app/admin/actions";

const initial: FormState = {};

function Submit({ children, pending: pendingLabel }: { children: string; pending: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="admin-button admin-button-primary" disabled={pending}>{pending ? pendingLabel : children}</button>;
}

function FormError({ state }: { state: FormState }) {
  return state.error ? <p className="admin-error" role="alert">{state.error}</p> : null;
}

export function LoginForm() {
  const [state, action] = useActionState(login, initial);
  return <form action={action} className="admin-form">
    <FormError state={state} />
    <label>Usuario<input name="username" autoComplete="username" required defaultValue={state.fields?.username} autoCapitalize="none" spellCheck={false} /></label>
    <label>Contraseña<input name="password" type="password" autoComplete="current-password" required /></label>
    <Submit pending="Entrando…">Entrar</Submit>
  </form>;
}

export function SetupForm() {
  const [state, action] = useActionState(setupAdmin, initial);
  return <form action={action} className="admin-form">
    <FormError state={state} />
    <label>Clave de configuración<input name="setupKey" type="password" required autoComplete="off" /><small>Es el valor de ADMIN_SETUP_KEY en la configuración del servidor.</small></label>
    <label>Nombre<input name="name" required defaultValue={state.fields?.name} autoComplete="name" /></label>
    <label>Usuario<input name="username" required defaultValue={state.fields?.username} autoComplete="username" autoCapitalize="none" spellCheck={false} /><small>Letras sin acentos, números, puntos o guiones.</small></label>
    <label>Contraseña<input name="password" type="password" required minLength={10} autoComplete="new-password" /><small>Al menos 10 caracteres.</small></label>
    <label>Repite la contraseña<input name="confirm" type="password" required minLength={10} autoComplete="new-password" /></label>
    <Submit pending="Creando…">Crear administrador</Submit>
  </form>;
}

// La foto se reduce en el navegador (máx. 2000 px, JPEG) antes de subirla: las fotos de móvil
// pesan varios MB y con una conexión lenta tardarían minutos. El servidor la vuelve a optimizar.
const MAX_SIDE = 2000;

async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", .86));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

function ImageInput({ current, required }: { current?: string; required: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(current);
  const [note, setNote] = useState<string>();

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) { setPreview(current); setNote(undefined); return; }
    setNote("Preparando la foto…");
    const small = await shrink(file);
    const transfer = new DataTransfer();
    transfer.items.add(small);
    if (input.current) input.current.files = transfer.files;
    setPreview(URL.createObjectURL(small));
    setNote(`${Math.round(small.size / 1024)} KB listos para subir.`);
  }

  return <div className="admin-image">
    <div className="admin-image-preview">{preview ? <Image src={preview} alt="" fill sizes="320px" unoptimized /> : <span>Sin foto</span>}</div>
    <label>Foto{required ? "" : " (déjala vacía para mantener la actual)"}<input ref={input} name="image" type="file" accept="image/jpeg,image/png,image/webp" required={required} onChange={onChange} /><small>{note ?? "JPG, PNG o WebP. Se adapta sola al tamaño adecuado."}</small></label>
  </div>;
}

export type NewsFormValues = { id?: number; title: string; date: string; category: string; excerpt: string; body: string; image?: string; imageAlt: string; published: boolean };

export function NewsForm({ values, categories }: { values: NewsFormValues; categories: readonly string[] }) {
  const [state, action] = useActionState(saveNews, initial);
  const f = state.fields;
  const value = (key: keyof NewsFormValues) => f?.[key] ?? String(values[key] ?? "");
  const published = f ? f.published === "on" : values.published;
  return <form action={action} className="admin-form admin-news-form">
    {values.id && <input type="hidden" name="id" value={values.id} />}
    <FormError state={state} />
    <label>Título<input name="title" required maxLength={200} defaultValue={value("title")} /></label>
    <div className="admin-row">
      <label>Fecha<input name="date" type="date" required defaultValue={value("date")} /></label>
      <label>Categoría<select name="category" required defaultValue={value("category")}><option value="" disabled>Elige una categoría</option>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
    </div>
    <label>Resumen<textarea name="excerpt" required maxLength={320} rows={3} defaultValue={value("excerpt")} /><small>Dos o tres líneas. Aparece en el listado, en la portada y bajo el título.</small></label>
    <label>Texto de la noticia<textarea name="body" required rows={14} defaultValue={value("body")} /><small>Separa los párrafos con una línea en blanco. El primer párrafo se muestra destacado.</small></label>
    <ImageInput current={values.image} required={!values.id} />
    <label>Descripción de la foto<input name="imageAlt" required maxLength={200} defaultValue={value("imageAlt")} /><small>Para personas que usan lectores de pantalla. Por ejemplo: «Trabajadores en una nave avícola».</small></label>
    <label className="admin-check"><input type="checkbox" name="published" defaultChecked={published} /> Publicada <small>Si no la marcas, se guarda como borrador y no aparece en el sitio.</small></label>
    <div className="admin-actions">
      <Submit pending="Guardando…">Guardar</Submit>
      <Link href="/admin/noticias" className="admin-button">Cancelar</Link>
    </div>
  </form>;
}

const roleHelp = { editor: "Escribe, edita y publica noticias.", admin: "Además de las noticias, crea y gestiona los usuarios del panel." };

export type UserFormValues = { id?: number; username: string; name: string; role: "admin" | "editor" };

/** Alta de un usuario (sin id) o edición de uno existente: nombre, tipo y, si se quiere, contraseña nueva. */
export function UserForm({ values, isSelf = false }: { values: UserFormValues; isSelf?: boolean }) {
  const [state, action] = useActionState(values.id ? updateUser : createUser, initial);
  const editing = Boolean(values.id);
  const value = (key: keyof UserFormValues) => state.fields?.[key] ?? String(values[key] ?? "");
  return <form action={action} className="admin-form admin-news-form admin-narrow">
    {editing && <input type="hidden" name="id" value={values.id} />}
    <FormError state={state} />
    <label>Nombre<input name="name" required maxLength={100} defaultValue={value("name")} autoComplete="off" /><small>Nombre y apellidos de la persona. Se muestra en la barra del panel.</small></label>
    {editing
      ? <div className="admin-field"><span>Usuario</span><strong>{values.username}</strong><small>El nombre de usuario no se puede cambiar.</small></div>
      : <label>Usuario<input name="username" required defaultValue={value("username")} autoComplete="off" autoCapitalize="none" spellCheck={false} /><small>Con él entra en el panel. Letras sin acentos, números, puntos o guiones; por ejemplo, «maria.perez».</small></label>}
    {/* Un fieldset desactivado no envía sus campos: el rol propio va en un campo oculto fuera de él. */}
    {isSelf && <input type="hidden" name="role" value={values.role} />}
    <fieldset className="admin-roles" disabled={isSelf}>
      <legend>Tipo de usuario</legend>
      {(["editor", "admin"] as const).map(role => <label key={role} className="admin-check"><input type="radio" name="role" value={role} required defaultChecked={value("role") === role} /> {role === "admin" ? "Administrador" : "Editor"}<small>{roleHelp[role]}</small></label>)}
      {isSelf && <small>No puedes cambiar tu propio tipo de usuario.</small>}
    </fieldset>
    <label>{editing ? "Contraseña nueva" : "Contraseña"}<input name="password" type="password" required={!editing} minLength={10} autoComplete="new-password" /><small>{editing ? "Déjala vacía para no cambiarla. Si la cambias, se cerrarán sus sesiones abiertas y tendrás que darle la nueva." : "Al menos 10 caracteres. Dásela a la persona en mano o por teléfono, no por correo."}</small></label>
    <label>Repite la contraseña<input name="confirm" type="password" required={!editing} minLength={10} autoComplete="new-password" /></label>
    <div className="admin-actions">
      <Submit pending="Guardando…">{editing ? "Guardar cambios" : "Crear usuario"}</Submit>
      <Link href="/admin/usuarios" className="admin-button">Cancelar</Link>
    </div>
  </form>;
}

export function DeleteUserButton({ id, name }: { id: number; name: string }) {
  return <form action={deleteUser} onSubmit={event => { if (!confirm(`¿Eliminar el usuario de ${name}? Ya no podrá entrar en el panel. Sus noticias se mantienen.`)) event.preventDefault(); }}>
    <input type="hidden" name="id" value={id} />
    <button type="submit" className="admin-button admin-button-danger">Eliminar</button>
  </form>;
}

export function PasswordForm() {
  const [state, action] = useActionState(changeOwnPassword, initial);
  // Tras un cambio correcto se vacía el formulario (la clave del form cambia con el mensaje).
  return <form key={state.message} action={action} className="admin-form admin-news-form admin-narrow">
    <FormError state={state} />
    {state.message && <p className="admin-notice" role="status">{state.message}</p>}
    <label>Contraseña actual<input name="current" type="password" required autoComplete="current-password" /></label>
    <label>Contraseña nueva<input name="password" type="password" required minLength={10} autoComplete="new-password" /><small>Al menos 10 caracteres.</small></label>
    <label>Repite la contraseña nueva<input name="confirm" type="password" required minLength={10} autoComplete="new-password" /></label>
    <div className="admin-actions"><Submit pending="Cambiando…">Cambiar contraseña</Submit></div>
  </form>;
}

export function DeleteNewsButton({ id, title }: { id: number; title: string }) {
  return <form action={deleteNews} onSubmit={event => { if (!confirm(`¿Eliminar la noticia «${title}»? No se puede deshacer.`)) event.preventDefault(); }}>
    <input type="hidden" name="id" value={id} />
    <button type="submit" className="admin-button admin-button-danger">Eliminar</button>
  </form>;
}
