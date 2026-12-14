"use server";

import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, eq, like, ne, or } from "drizzle-orm";
import { z } from "zod";
import { clearFailedLogins, createSession, destroySession, destroyUserSessions, hashPassword, isLoginBlocked, recordFailedLogin, requireAdmin, requireUser, unblockUser, verifyPassword } from "@/lib/auth";
import { requireDb } from "@/lib/db";
import { news, users } from "@/lib/db/schema";
import { newsCategories } from "@/lib/news";
import { deleteImage, ImageError, saveImage } from "@/lib/storage";

export type FormState = { error?: string; message?: string; fields?: Record<string, string> };

// ---------- Acceso ----------

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { error: "Escribe tu usuario y tu contraseña.", fields: { username } };
  if (await isLoginBlocked(username)) return { error: "Demasiados intentos fallidos. Espera 15 minutos y vuelve a probar.", fields: { username } };

  const db = await requireDb();
  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  // Se calcula el hash aunque el usuario no exista, para no revelar qué usuarios existen por el tiempo de respuesta.
  const valid = user ? await verifyPassword(password, user.passwordHash) : (await hashPassword(password), false);
  if (!user || !valid) {
    await recordFailedLogin(username);
    return { error: "Usuario o contraseña incorrectos.", fields: { username } };
  }
  await clearFailedLogins(username);
  await createSession(user.id);
  redirect("/admin/noticias");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

const passwordSchema = z.string().min(10, "La contraseña debe tener al menos 10 caracteres.").max(200);
const userSchema = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,40}$/, "El usuario solo puede tener letras sin acentos, números, puntos, guiones y entre 3 y 40 caracteres."),
  name: z.string().trim().min(2, "Escribe el nombre de la persona.").max(100),
  password: passwordSchema,
});

const sameSecret = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Crea el primer administrador. Solo funciona mientras no exista ningún usuario y con la clave ADMIN_SETUP_KEY. */
export async function setupAdmin(_state: FormState, formData: FormData): Promise<FormState> {
  const fields = { username: String(formData.get("username") ?? ""), name: String(formData.get("name") ?? "") };
  const setupKey = process.env.ADMIN_SETUP_KEY;
  if (!setupKey) return { error: "La configuración inicial no está activada (falta ADMIN_SETUP_KEY).", fields };
  if (!sameSecret(String(formData.get("setupKey") ?? ""), setupKey)) return { error: "La clave de configuración no es correcta.", fields };
  if (formData.get("password") !== formData.get("confirm")) return { error: "Las contraseñas no coinciden.", fields };
  const parsed = userSchema.safeParse({ ...fields, password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const db = await requireDb();
  const [{ value }] = await db.select({ value: count() }).from(users);
  if (value > 0) return { error: "Ya existe un administrador. Entra desde la página de acceso." };
  const [user] = await db.insert(users).values({ username: parsed.data.username, name: parsed.data.name, passwordHash: await hashPassword(parsed.data.password), role: "admin" }).returning({ id: users.id });
  await createSession(user.id);
  redirect("/admin/noticias");
}

// ---------- Usuarios (solo administradores) ----------

const roleSchema = z.enum(["admin", "editor"], { errorMap: () => ({ message: "Elige el tipo de usuario." }) });

const otherAdmins = async (exceptId: number) => {
  const db = await requireDb();
  const [{ value }] = await db.select({ value: count() }).from(users).where(and(eq(users.role, "admin"), ne(users.id, exceptId)));
  return value;
};

export async function createUser(_state: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = { username: String(formData.get("username") ?? ""), name: String(formData.get("name") ?? ""), role: String(formData.get("role") ?? "") };
  if (formData.get("password") !== formData.get("confirm")) return { error: "Las contraseñas no coinciden.", fields };
  const parsed = userSchema.extend({ role: roleSchema }).safeParse({ ...fields, password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const db = await requireDb();
  const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.username, parsed.data.username)).limit(1);
  if (taken) return { error: `Ya existe el usuario «${parsed.data.username}». Elige otro.`, fields };
  await db.insert(users).values({ username: parsed.data.username, name: parsed.data.name, role: parsed.data.role, passwordHash: await hashPassword(parsed.data.password) });
  redirect(`/admin/usuarios?creado=${encodeURIComponent(parsed.data.username)}`);
}

export async function updateUser(_state: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = parseId(formData.get("id"));
  const fields = { name: String(formData.get("name") ?? ""), role: String(formData.get("role") ?? "") };
  const db = await requireDb();
  const [target] = id ? await db.select().from(users).where(eq(users.id, id)).limit(1) : [];
  if (!target) return { error: "Ese usuario ya no existe.", fields };

  const parsed = z.object({ name: userSchema.shape.name, role: roleSchema }).safeParse(fields);
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };
  if (target.id === admin.id && parsed.data.role !== target.role) return { error: "No puedes cambiar tu propio tipo de usuario. Pídeselo a otro administrador.", fields };
  if (target.role === "admin" && parsed.data.role !== "admin" && (await otherAdmins(target.id)) === 0) return { error: "Tiene que quedar al menos un administrador.", fields };

  const password = String(formData.get("password") ?? "");
  let passwordHash: string | undefined;
  if (password) {
    if (password !== formData.get("confirm")) return { error: "Las contraseñas no coinciden.", fields };
    const checked = passwordSchema.safeParse(password);
    if (!checked.success) return { error: checked.error.issues[0].message, fields };
    passwordHash = await hashPassword(password);
  }

  await db.update(users).set({ ...parsed.data, ...(passwordHash && { passwordHash }) }).where(eq(users.id, target.id));
  if (passwordHash) {
    // Con la contraseña nueva, las sesiones abiertas con la anterior dejan de valer y se quita el bloqueo.
    await destroyUserSessions(target.id);
    await unblockUser(target.username);
  }
  redirect(`/admin/usuarios?guardado=${encodeURIComponent(target.username)}`);
}

export async function deleteUser(formData: FormData) {
  const admin = await requireAdmin();
  const id = parseId(formData.get("id"));
  if (!id || id === admin.id) redirect("/admin/usuarios");
  const db = await requireDb();
  const [target] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (target && (target.role !== "admin" || (await otherAdmins(target.id)) > 0)) {
    // Sus sesiones se borran con él; sus noticias se quedan (quedan sin «editado por»).
    await db.delete(users).where(eq(users.id, target.id));
  }
  redirect("/admin/usuarios?borrado=1");
}

/** Cualquier usuario cambia su propia contraseña, confirmando la actual. */
export async function changeOwnPassword(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const db = await requireDb();
  const [row] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(String(formData.get("current") ?? ""), row.passwordHash))) return { error: "La contraseña actual no es correcta." };
  const password = String(formData.get("password") ?? "");
  if (password !== formData.get("confirm")) return { error: "Las contraseñas nuevas no coinciden." };
  const checked = passwordSchema.safeParse(password);
  if (!checked.success) return { error: checked.error.issues[0].message };
  await db.update(users).set({ passwordHash: await hashPassword(password) }).where(eq(users.id, user.id));
  await destroyUserSessions(user.id);
  return { message: "Contraseña cambiada. Se han cerrado tus sesiones en otros dispositivos." };
}

// ---------- Noticias ----------

const newsSchema = z.object({
  title: z.string().trim().min(5, "El título es demasiado corto.").max(200, "El título no puede pasar de 200 caracteres."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indica la fecha de la noticia."),
  category: z.enum(newsCategories, { errorMap: () => ({ message: "Elige una categoría." }) }),
  excerpt: z.string().trim().min(10, "El resumen es demasiado corto.").max(320, "El resumen no puede pasar de 320 caracteres."),
  body: z.string().trim().min(20, "El texto de la noticia es demasiado corto.").max(30000),
  imageAlt: z.string().trim().min(3, "Describe brevemente la foto.").max(200),
  published: z.boolean(),
});

const slugify = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "") || "noticia";

async function uniqueSlug(base: string) {
  const db = await requireDb();
  const taken = new Set((await db.select({ slug: news.slug }).from(news).where(or(eq(news.slug, base), like(news.slug, `${base}-%`)))).map(row => row.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

const parseId = (value: FormDataEntryValue | null) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
};

export async function saveNews(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = parseId(formData.get("id"));
  const fields = Object.fromEntries(["title", "date", "category", "excerpt", "body", "imageAlt"].map(key => [key, String(formData.get(key) ?? "")]));
  fields.published = formData.get("published") === "on" ? "on" : "";
  const parsed = newsSchema.safeParse({ ...fields, published: fields.published === "on" });
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const db = await requireDb();
  const [existing] = id ? await db.select().from(news).where(eq(news.id, id)).limit(1) : [];
  if (id && !existing) return { error: "La noticia ya no existe; puede que otra persona la haya borrado.", fields };

  const file = formData.get("image");
  const hasFile = file instanceof File && file.size > 0;
  if (!hasFile && !existing) return { error: "Sube una foto para la noticia.", fields };
  let image = existing?.image;
  if (hasFile) {
    try {
      image = await saveImage(file, "noticias");
    } catch (error) {
      if (error instanceof ImageError) return { error: error.message, fields };
      throw error;
    }
  }

  const values = { ...parsed.data, image: image!, updatedAt: new Date(), updatedBy: user.id };
  let slug: string;
  if (existing) {
    await db.update(news).set(values).where(eq(news.id, existing.id));
    slug = existing.slug;
    if (hasFile && existing.image !== image) await deleteImage(existing.image);
  } else {
    slug = await uniqueSlug(slugify(parsed.data.title));
    await db.insert(news).values({ ...values, slug });
  }

  // Las noticias aparecen en el menú, la portada, el buscador y sus páginas: se regenera todo el sitio.
  revalidatePath("/", "layout");
  redirect(`/admin/noticias?guardada=${encodeURIComponent(slug)}`);
}

export async function deleteNews(formData: FormData) {
  await requireUser();
  const id = parseId(formData.get("id"));
  if (!id) return;
  const db = await requireDb();
  const [row] = await db.delete(news).where(eq(news.id, id)).returning({ image: news.image });
  if (row) await deleteImage(row.image);
  revalidatePath("/", "layout");
  redirect("/admin/noticias?borrada=1");
}
