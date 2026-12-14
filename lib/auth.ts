import "server-only";
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, gt, lt, ne } from "drizzle-orm";
import { getDb, requireDb } from "@/lib/db";
import { loginAttempts, sessions, users, type User } from "@/lib/db/schema";

const scrypt = promisify(scryptCallback) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

const SESSION_COOKIE = "gealav_session";
const SESSION_DAYS = 7;
const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

// Contraseñas: scrypt con sal aleatoria, guardado como "scrypt$sal$hash" en base64.
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scrypt(password, Buffer.from(salt, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export type SessionUser = Pick<User, "id" | "username" | "name" | "role">;

export async function createSession(userId: number) {
  const db = await requireDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ id: sha256(token), userId, expiresAt });
  // Limpieza de sesiones caducadas de cualquier usuario.
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db?.delete(sessions).where(eq(sessions.id, sha256(token)));
  }
  store.delete(SESSION_COOKIE);
}

/** Usuario de la sesión actual, o null. Se consulta una sola vez por petición. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  if (!db) return null;
  const [row] = await db
    .select({ id: users.id, username: users.username, name: users.name, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.id, sha256(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
});

/** Para páginas y acciones del panel: sin sesión válida, envía al login. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Como requireUser, pero solo para administradores: un editor vuelve a las noticias. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/admin/noticias");
  return user;
}

/** Cierra las sesiones abiertas de un usuario (tras cambiar su contraseña), salvo la de esta petición. */
export async function destroyUserSessions(userId: number) {
  const db = await requireDb();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await db.delete(sessions).where(token ? and(eq(sessions.userId, userId), ne(sessions.id, sha256(token))) : eq(sessions.userId, userId));
}

// Límite de intentos fallidos, por usuario y por dirección IP.
async function clientIp() {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip") || "desconocida";
}

async function attemptKeys(username: string) {
  return [`usuario:${username.toLowerCase()}`, `ip:${await clientIp()}`];
}

export async function isLoginBlocked(username: string) {
  const db = await requireDb();
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MS);
  for (const key of await attemptKeys(username)) {
    const [{ value }] = await db.select({ value: count() }).from(loginAttempts).where(and(eq(loginAttempts.key, key), gt(loginAttempts.createdAt, since)));
    if (value >= MAX_ATTEMPTS) return true;
  }
  return false;
}

export async function recordFailedLogin(username: string) {
  const db = await requireDb();
  await db.insert(loginAttempts).values((await attemptKeys(username)).map(key => ({ key })));
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, new Date(Date.now() - ATTEMPT_WINDOW_MS)));
}

export async function clearFailedLogins(username: string) {
  const db = await requireDb();
  for (const key of await attemptKeys(username)) await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
}

/** Desbloquea a un usuario (cuando un administrador le pone una contraseña nueva). */
export async function unblockUser(username: string) {
  const db = await requireDb();
  await db.delete(loginAttempts).where(eq(loginAttempts.key, `usuario:${username.toLowerCase()}`));
}
