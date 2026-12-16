"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";
import { centralOffice, type OfficeUnit } from "@/lib/site-content";

// Organigrama interactivo de la Oficina Central. Las líneas se dibujan al entrar en pantalla y cada
// área es un botón que muestra su función en la ficha inferior; la rama del área elegida se resalta.

const icon = (path: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>;

const icons: Record<OfficeUnit["icon"], ReactNode> = {
  presidency: icon(<path d="M3 21h18M4 10h16M12 3 3.5 8h17L12 3ZM6 10v8M10 10v8M14 10v8M18 10v8M4.5 18h15" />),
  strategy: icon(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="m12 12 7-7M16 5h3v3" /></>),
  people: icon(<><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.5-3.6 3-5.5 6-5.5s5.5 1.9 6 5.5M16 5.2a3 3 0 0 1 0 5.6M18 14.8c1.8.7 2.8 2.4 3 5.2" /></>),
  finance: icon(<path d="M4 20V10M10 20V4M16 20v-7M22 20H2M20 6l-3 3-3-2-3 3" />),
  audit: icon(<><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M7.8 10.6l1.9 1.9 3.6-3.8" /></>),
  production: icon(<path d="M3 21V11l5 3v-3l5 3V8l5-3v16H3ZM7 17h2M12 17h2M17 9v8" />),
};

const kindLabel: Record<OfficeUnit["kind"], string> = { head: "Dirección del grupo", advisory: "Órgano asesor", directorate: "Dirección funcional" };

const { head, advisory, directorates } = centralOffice;
const units = [head, advisory, ...directorates];

export default function OrgExplorer() {
  const ref = useRef<HTMLDivElement>(null);
  const drawn = useInView(ref, { once: true, amount: .3 });
  const [selectedId, setSelectedId] = useState(head.id);
  const selected = units.find(unit => unit.id === selectedId) ?? head;

  const node = (unit: OfficeUnit) => <button type="button" className={`org-node org-node-${unit.kind}${unit.id === selectedId ? " is-selected" : ""}`} aria-pressed={unit.id === selectedId} aria-controls="org-detail" onClick={() => setSelectedId(unit.id)}>
    <span className="org-node-icon">{icons[unit.icon]}</span>
    <span className="org-node-name">{unit.name}</span>
  </button>;

  return <div ref={ref} className={`org-explorer${drawn ? " is-drawn" : ""}${selected.kind === "directorate" ? " has-branch" : ""}`}>
    <div className="org-stage">
      <div className="org-cell org-cell-head">{node(head)}<span className="org-line org-line-down" aria-hidden="true" /></div>
      <div className={`org-cell org-cell-advisory${selected.kind === "advisory" ? " is-branch" : ""}`}><span className="org-line org-line-side" aria-hidden="true" />{node(advisory)}</div>
      <ul className="org-row" role="list">
        {directorates.map((unit, index) => <li key={unit.id} className={unit.id === selectedId ? "is-branch" : undefined} style={{ "--i": index } as CSSProperties}>{node(unit)}</li>)}
      </ul>
    </div>
    <div id="org-detail" className="org-detail" aria-live="polite">
      <div className="org-detail-card" key={selected.id}>
        <span className="org-detail-icon">{icons[selected.icon]}</span>
        <div>
          <small>{kindLabel[selected.kind]}</small>
          <h3>{selected.name}</h3>
          <p>{selected.body}</p>
          {selected.kind !== "head" && <p className="org-detail-link">{selected.kind === "advisory" ? "Asesora a la Presidencia" : "Responde ante la Presidencia"}</p>}
        </div>
      </div>
      <p className="org-hint">Pulsa un área del organigrama para ver su función.</p>
    </div>
  </div>;
}
