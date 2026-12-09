"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { contactSubjects } from "@/lib/site-content";
import { Arrow } from "./Icons";

type Status = "idle" | "sending" | "sent" | "error";
const errorMessages: Record<number, string> = {
  400: "Revisa los datos del formulario e inténtalo de nuevo.",
  429: "Has enviado varias consultas seguidas. Espera unos minutos antes de volver a intentarlo.",
  503: "El envío de consultas todavía no está activado en este sitio.",
};

export default function ContactForm({ initialSubject = contactSubjects[0] }: { initialSubject?: string }) {
  const [subject, setSubject] = useState(initialSubject);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("Enviaremos tu consulta por correo a GEALAV. El sitio no la almacena.");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: data.get("nombre"), correo: data.get("correo"), asunto: data.get("asunto"), mensaje: data.get("mensaje"), privacidad: data.get("privacidad") === "on", sitio: data.get("sitio") ?? "" }),
      });
      if (response.ok) {
        form.reset();
        setSubject(initialSubject);
        setStatus("sent");
        setMessage("Consulta enviada. Te responderemos al correo que indicaste.");
      } else {
        setStatus("error");
        setMessage(errorMessages[response.status] ?? "No pudimos enviar la consulta. Inténtalo de nuevo en unos minutos.");
      }
    } catch {
      setStatus("error");
      setMessage("No hay conexión con el servidor. Comprueba tu internet e inténtalo de nuevo.");
    }
  }

  return <form className="contact-form" onSubmit={submit}>
    <div className="form-heading"><h3>Prepara tu consulta</h3></div>
    <p className="form-intro">Selecciona un tema y cuéntanos qué información necesitas.</p>
    <div className="form-row"><label>Nombre y apellidos<input name="nombre" autoComplete="name" placeholder="Tu nombre completo" required minLength={2} maxLength={100} /></label><label>Correo electrónico<input name="correo" type="email" autoComplete="email" placeholder="nombre@correo.com" required maxLength={254} /></label></div>
    <label>Tema de la consulta<select name="asunto" value={subject} onChange={event => setSubject(event.target.value)}>{contactSubjects.map(option => <option key={option}>{option}</option>)}</select></label>
    <label>Mensaje<textarea name="mensaje" placeholder="Indica el producto o la información que te interesa…" rows={4} required minLength={10} maxLength={2000} /></label>
    <label className="form-trap" aria-hidden="true">No rellenes este campo<input name="sitio" tabIndex={-1} autoComplete="off" /></label>
    <label className="checkbox-label"><input type="checkbox" name="privacidad" required /><span>He leído la <Link href="/privacidad">información de privacidad</Link>.</span></label>
    <button className="button button-red" type="submit" disabled={status === "sending"}>{status === "sending" ? "Enviando…" : "Enviar consulta"}<Arrow /></button>
    <p className={`form-note ${status === "sent" ? "success-note" : ""} ${status === "error" ? "error-note" : ""}`} role="status">{message}</p>
  </form>;
}
