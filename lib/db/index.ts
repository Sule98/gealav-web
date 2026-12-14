import "server-only";
import { rmSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

// Conexión a la base de datos, elegida por configuración para poder cambiar de hosting:
// - DATABASE_URL definida: PostgreSQL (Neon en Vercel, o el PostgreSQL del servidor definitivo).
// - Sin DATABASE_URL: PGlite, un PostgreSQL embebido que guarda los datos en PGLITE_DIR (./data/db).
//   Sirve para desarrollo y para un servidor propio pequeño, pero no en Vercel (su disco no persiste).
// Las migraciones de ./drizzle se aplican solas en la primera conexión de cada proceso.

export type Db = PostgresJsDatabase<typeof schema>;

const migrationsFolder = path.join(process.cwd(), "drizzle");
const globalForDb = globalThis as unknown as { gealavDb?: Promise<Db | null> };

export type DbMode = "postgres" | "pglite" | "none";

export function dbMode(): DbMode {
  if (process.env.DATABASE_URL) return "postgres";
  if (process.env.VERCEL) return "none";
  return "pglite";
}

async function connect(): Promise<Db | null> {
  const mode = dbMode();
  if (mode === "none") return null;

  if (mode === "postgres") {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    // Migración con una conexión propia; un candado de PostgreSQL evita que dos instancias que
    // arrancan a la vez migren al mismo tiempo (el candado se libera al cerrar la conexión).
    const migrator = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false, onnotice: () => {} });
    try {
      await migrator`select pg_advisory_lock(7413921)`;
      await migrate(drizzle(migrator), { migrationsFolder });
    } finally {
      await migrator.end();
    }
    return drizzle(postgres(process.env.DATABASE_URL!, { max: 5, prepare: false }), { schema });
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = path.resolve(/*turbopackIgnore: true*/ process.env.PGLITE_DIR || "data/db");
  // PGlite crea su carpeta, pero no las carpetas que la contienen.
  await mkdir(path.dirname(dir), { recursive: true });
  const releaseLock = await lockPglite(dir);
  let client: InstanceType<typeof PGlite>;
  try {
    client = new PGlite(dir);
    await client.waitReady;
  } catch (error) {
    releaseLock();
    throw error;
  }
  closePgliteOnExit(client, releaseLock);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder });
  // Las consultas de Drizzle son las mismas con los dos controladores; solo difiere el tipo.
  return db as unknown as Db;
}

// PGlite no impide que dos procesos abran la misma carpeta, y si lo hacen se pisan los datos sin
// avisar (por ejemplo, `next build` con `next dev` en marcha). Un archivo de candado junto a la
// carpeta guarda el PID del proceso que la tiene abierta; si ese proceso ya no existe, se reutiliza.
async function lockPglite(dir: string): Promise<() => void> {
  const lockFile = `${dir}.lock`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await writeFile(lockFile, String(process.pid), { flag: "wx" });
      let released = false;
      return () => {
        if (released) return;
        released = true;
        rmSync(lockFile, { force: true });
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      const owner = Number(await readFile(lockFile, "utf8").catch(() => ""));
      if (owner && owner !== process.pid && isRunning(owner)) {
        throw new Error(
          `La base de datos local (${dir}) ya está abierta por otro proceso (PID ${owner}). ` +
            "Cierra ese proceso, por ejemplo el otro servidor de desarrollo, y vuelve a intentarlo.",
        );
      }
      await rm(lockFile, { force: true });
    }
  }
  throw new Error(`No se pudo bloquear la base de datos local (${dir}).`);
}

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

// Cierra PGlite al parar el servidor (Ctrl+C o señal de parada) para que deje los archivos en orden.
// Next también escucha esas señales y termina el proceso cuando acaba su propia limpieza.
function closePgliteOnExit(client: { close(): Promise<void> }, releaseLock: () => void) {
  const shutdown = () => {
    client.close().catch(() => {}).finally(releaseLock);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  process.once("exit", releaseLock);
}

/** Devuelve la base de datos, o null si este entorno no tiene ninguna configurada. */
export function getDb(): Promise<Db | null> {
  globalForDb.gealavDb ??= connect().catch(error => {
    globalForDb.gealavDb = undefined;
    throw error;
  });
  return globalForDb.gealavDb;
}

/** Igual que getDb, pero falla con un mensaje claro si no hay base de datos. */
export async function requireDb(): Promise<Db> {
  const db = await getDb();
  if (!db) throw new Error("No hay base de datos configurada: define DATABASE_URL en las variables de entorno.");
  return db;
}
