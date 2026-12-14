import { boolean, date, index, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Esquema PostgreSQL. Funciona igual con PGlite (desarrollo o un servidor pequeño) y con PostgreSQL.
// Tras cambiarlo, `npm run db:generate` crea la migración; se aplica sola al conectar (lib/db/index.ts).

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "editor"] }).notNull().default("editor"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  // Se guarda el hash SHA-256 del token, nunca el token de la cookie.
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [index("login_attempts_key_idx").on(table.key, table.createdAt)]);

export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  category: text("category").notNull(),
  excerpt: text("excerpt").notNull(),
  // Párrafos separados por una línea en blanco.
  body: text("body").notNull(),
  image: text("image").notNull(),
  imageAlt: text("image_alt").notNull(),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: integer("updated_by").references(() => users.id, { onDelete: "set null" }),
}, table => [index("news_published_date_idx").on(table.published, table.date)]);

export type User = typeof users.$inferSelect;
export type NewsRow = typeof news.$inferSelect;
