import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { contactSubjects } from "@/lib/site-content";

export const runtime = "nodejs";

const schema = z.object({
  nombre: z.string().trim().min(2).max(100),
  correo: z.string().trim().email().max(254),
  asunto: z.enum(contactSubjects),
  mensaje: z.string().trim().min(10).max(2000),
  privacidad: z.literal(true),
  // Campo trampa: las personas no lo ven; si llega relleno, es un envío automatizado.
  sitio: z.string().max(200).optional(),
});

// Límite orientativo por dirección IP. En un entorno sin servidor la memoria no se comparte entre instancias.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const attempts = new Map<string, { count: number; resetAt: number }>();

function limited(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

export async function POST(request: Request) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!SMTP_HOST || !CONTACT_TO) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconocida";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const { nombre, correo, asunto, mensaje, sitio } = parsed.data;
  if (sitio) return NextResponse.json({ ok: true });

  // `||` y no `??`: una variable declarada pero vacía en .env llega como "" y debe usar el valor por defecto.
  const port = Number(SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });

  try {
    await transport.sendMail({
      from: CONTACT_FROM || SMTP_USER || CONTACT_TO,
      to: CONTACT_TO,
      replyTo: { name: singleLine(nombre), address: correo },
      subject: `Consulta web · ${asunto} · ${singleLine(nombre)}`,
      text: `Nueva consulta desde el sitio web de GEALAV\n\nNombre: ${singleLine(nombre)}\nCorreo: ${correo}\nTema: ${asunto}\n\nMensaje:\n${mensaje}\n`,
    });
  } catch (error) {
    // Se registra solo el motivo técnico, sin los datos de la persona.
    console.error("No se pudo enviar la consulta:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
