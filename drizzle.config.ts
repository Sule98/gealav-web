import { defineConfig } from "drizzle-kit";

// Solo para generar migraciones (`npm run db:generate`); no necesita conexión a la base de datos.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
});
