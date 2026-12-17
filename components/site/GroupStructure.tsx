"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { companies } from "@/lib/site-content";
import { Counter } from "./MotionPrimitives";

// Estructura del grupo como red interactiva: GEALAV en el centro y sus entidades en órbita.
// Las líneas se dibujan al entrar en pantalla y unos puntos de luz recorren cada conexión.
// Cada entidad es un botón: muestra su ficha y resalta su rama. Los filtros por área atenúan el resto.
// Las descripciones resumen la actividad a partir del nombre de cada entidad; conviene que GEALAV las revise.

const icon = (path: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>;

const icons = {
  flask: icon(<path d="M9 3h6M10 3v6l-5.2 9.1A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.9L14 9V3M7.4 15h9.2" />),
  dna: icon(<path d="M7 3c0 5 10 6 10 11 0 3-1.5 5-2.5 7M17 3c0 5-10 6-10 11 0 3 1.5 5 2.5 7M8.5 6.5h7M8.5 17.5h7" />),
  briefcase: icon(<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M11 13v2h2v-2" /></>),
  handshake: icon(<path d="m2 11 4-4h4l2 2M22 11l-4-4h-4l-4 4 2 2 3-3 4 4-5 5-2-2M8 13l-2 2 4 4 2-2M6 15l-2-2M2 11l2 2" />),
  chick: icon(<path d="M14 9a4 4 0 1 0-7.5 2C4 12.5 4 17 7 19h8c3-1.5 4.5-5 3-8l-4-2ZM11 6.5h.01M14 9l3-1M9 19v2M13 19v2" />),
  gear: icon(<><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>),
  cycle: icon(<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18.5 2.5v4.5H14M5.5 21.5V17H10" />),
  silo: icon(<path d="M4 21V8a3 3 0 0 1 6 0v13M10 21V11h9v10M2.5 21h19M4 12h6M4 16h6M14.5 14.5v3" />),
};

const areas = ["Avicultura", "Alimentación animal", "Servicios e investigación"] as const;
type Area = (typeof areas)[number];
const areaTone: Record<Area, string> = { "Avicultura": "#db0000", "Alimentación animal": "#d99a12", "Servicios e investigación": "#5f6f3a" };

type Entity = { id: string; name: string; area: Area; body: string; angle: number; members?: string[] } & ({ icon: keyof typeof icons } | { count: number });

const provincial = companies.filter(company => company.name.startsWith("Empresa Avícola "));
const feed = companies.filter(company => company.name.startsWith("Empresa de Piensos "));

// angle: posición en la órbita, en grados (−90 arriba, 90 abajo).
const entities: Entity[] = [
  { id: "instituto", name: "Empresa Instituto de Investigaciones Avícolas", area: "Servicios e investigación", icon: "flask", angle: -90, body: "Investigación científica e innovación al servicio de la producción avícola del grupo." },
  { id: "genetica", name: "Empresa Genética Avícola y Pie de Cría", area: "Avicultura", icon: "dna", angle: -50, body: "Mejora genética y reproductoras que dan origen a la producción de huevos y carne." },
  { id: "avicolas", name: "Empresas Avícolas", area: "Avicultura", count: provincial.length, angle: -14, body: "Producción de huevos y carne de aves en cada provincia del país.", members: provincial.map(company => company.name.replace("Empresa Avícola ", "")) },
  { id: "piensos", name: "Empresas de Piensos", area: "Alimentación animal", count: feed.length, angle: 22, body: "Fabricación de alimento balanceado para la avicultura y otras actividades agropecuarias.", members: feed.map(company => company.name.replace("Empresa de Piensos ", "")) },
  { id: "silos", name: "Empresa de Silos", area: "Alimentación animal", icon: "silo", angle: 56, body: "Almacenamiento y conservación de granos y materias primas para la producción de piensos." },
  { id: "circuladora", name: "Empresa Circuladora de Materias Primas", area: "Alimentación animal", icon: "cycle", angle: 90, body: "Distribución de las materias primas que necesitan las fábricas de piensos." },
  { id: "equipos", name: "Empresa de Equipos Avícolas", area: "Servicios e investigación", icon: "gear", angle: 124, body: "Equipos y servicios técnicos para las instalaciones avícolas del grupo." },
  { id: "quiquirita", name: "La Quiquirita", area: "Avicultura", icon: "chick", angle: 158, body: "Entidad del área avícola del grupo." },
  { id: "bioamazonas", name: "Empresa Mixta Bioamazonas Piensos, S.A.", area: "Alimentación animal", icon: "handshake", angle: 194, body: "Empresa mixta dedicada a la producción de piensos." },
  { id: "mercantil", name: "Sociedad Mercantil Avialas, S.A.", area: "Servicios e investigación", icon: "briefcase", angle: 230, body: "Sociedad mercantil del grupo, de apoyo a su actividad comercial." },
];

// Lienzo de 1000 × 640: la órbita es una elipse alrededor del centro.
const W = 1000, H = 640, CX = W / 2, CY = H / 2, RX = 382, RY = 252;
const point = (angle: number) => { const rad = angle * Math.PI / 180; return { x: CX + RX * Math.cos(rad), y: CY + RY * Math.sin(rad) }; };
// Conexión curva: el punto de control se desplaza en perpendicular para dar un arco suave.
const linkPath = (angle: number) => {
  const { x, y } = point(angle);
  const mx = (CX + x) / 2, my = (CY + y) / 2, dx = x - CX, dy = y - CY;
  return `M${CX} ${CY} Q${(mx - dy * .12).toFixed(1)} ${(my + dx * .12).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
};

export default function GroupStructure() {
  const ref = useRef<HTMLDivElement>(null);
  const drawn = useInView(ref, { once: true, amount: .25 });
  const reducedMotion = useReducedMotion();
  const [area, setArea] = useState<Area | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = entities.find(entity => entity.id === selectedId) ?? null;
  const detail = useRef<HTMLDivElement>(null);

  const isLit = (entity: Entity) => selected ? entity.id === selected.id : !area || entity.area === area;
  const choose = (id: string) => {
    setSelectedId(current => current === id ? null : id);
    // Una entidad de otra área quita el filtro, para no dejar resaltada un área que ya no se ve.
    if (area && entities.find(entity => entity.id === id)?.area !== area) setArea(null);
    // En móvil la ficha queda debajo de la lista: se acerca a la vista.
    if (window.matchMedia("(max-width: 900px)").matches) requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" }));
  };

  return <section className="group-structure" aria-labelledby="estructura-titulo">
    <div className="block-head">
      <div><em className="script">cómo nos organizamos</em><h2 id="estructura-titulo">Estructura<br />del grupo</h2></div>
      <p className="directory-source">Sistema integrado empresarial de alimentos y aves: {companies.length} entidades que cubren la investigación, la genética, la producción avícola, el alimento animal y la logística. Pulsa una entidad para conocerla.</p>
    </div>

    <div className="network-filters" role="group" aria-label="Resaltar por área">
      <button type="button" aria-pressed={!area} className={!area ? "selected" : ""} onClick={() => { setArea(null); setSelectedId(null); }}>Todo el grupo</button>
      {areas.map(value => <button key={value} type="button" aria-pressed={area === value} className={area === value ? "selected" : ""} style={{ "--area": areaTone[value] } as CSSProperties} onClick={() => { setArea(area === value ? null : value); setSelectedId(null); }}><i aria-hidden="true" />{value}</button>)}
    </div>

    <div ref={ref} className={`network${drawn ? " is-drawn" : ""}${area || selected ? " is-focused" : ""}`}>
      <svg className="network-links" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <ellipse className="network-orbit" cx={CX} cy={CY} rx={RX} ry={RY} />
        <ellipse className="network-orbit network-orbit-inner" cx={CX} cy={CY} rx={RX * .55} ry={RY * .55} />
        {entities.map((entity, index) => {
          const d = linkPath(entity.angle);
          return <g key={entity.id} className={`network-link${isLit(entity) ? " is-lit" : ""}`} style={{ "--i": index, "--tone": areaTone[entity.area] } as CSSProperties}>
            <path d={d} pathLength={1} vectorEffect="non-scaling-stroke" />
            {drawn && !reducedMotion && <circle r="4.5" className="network-pulse"><animateMotion dur={`${2.6 + (index % 4) * .35}s`} begin={`${1.4 + index * .23}s`} repeatCount="indefinite" path={d} /></circle>}
          </g>;
        })}
      </svg>

      <div className="network-hub">
        <span className="network-hub-ring" aria-hidden="true" /><span className="network-hub-ring network-hub-ring-2" aria-hidden="true" />
        <span className="network-hub-core">
          <Image src="/images/logo-mark.webp" alt="" width={56} height={56} />
          <strong>GEALAV</strong>
          <small><Counter value={companies.length} /> entidades</small>
        </span>
      </div>

      <ul className="network-nodes" role="list">
        {entities.map((entity, index) => {
          const { x, y } = point(entity.angle);
          return <li key={entity.id} style={{ "--x": `${x / W * 100}%`, "--y": `${y / H * 100}%`, "--i": index, "--tone": areaTone[entity.area] } as CSSProperties}>
            <button type="button" className={`network-node${isLit(entity) ? " is-lit" : ""}${selected?.id === entity.id ? " is-selected" : ""}`} aria-pressed={selected?.id === entity.id} aria-controls="network-detail" onClick={() => choose(entity.id)}>
              <span className="network-node-icon">{"count" in entity ? <strong>{entity.count}</strong> : icons[entity.icon]}</span>
              <span className="network-node-name">{entity.name}</span>
            </button>
          </li>;
        })}
      </ul>
    </div>

    <div ref={detail} id="network-detail" className="network-detail" aria-live="polite">
      {selected
        ? <div className="network-detail-card" key={selected.id} style={{ "--tone": areaTone[selected.area] } as CSSProperties}>
            <span className="network-detail-icon">{"count" in selected ? <strong>{selected.count}</strong> : icons[selected.icon]}</span>
            <div>
              <small><i aria-hidden="true" />{selected.area}</small>
              <h3>{selected.name}</h3>
              <p>{selected.body}</p>
              {selected.members && <ul className="network-members" role="list">{selected.members.map(member => <li key={member}>{member}</li>)}</ul>}
            </div>
            <button type="button" className="network-detail-close" onClick={() => setSelectedId(null)} aria-label="Cerrar la ficha">×</button>
          </div>
        : <div className="network-detail-card network-detail-empty" key={area ?? "todo"}>
            <div>
              <small>{area ?? "Todo el grupo"}</small>
              <h3>{area ? `${companies.filter(company => company.area === area).length} entidades de ${area.toLowerCase()}` : `${companies.length} entidades, una sola cadena`}</h3>
              <p>{area ? "Las entidades resaltadas forman esta área. Pulsa una para ver su ficha." : "De la investigación y la genética a la producción, el alimento animal y la logística. Pulsa cualquier entidad del diagrama para ver qué hace."}</p>
            </div>
          </div>}
    </div>
  </section>;
}
