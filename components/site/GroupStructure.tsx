import Image from "next/image";
import type { ReactNode } from "react";
import { companies } from "@/lib/site-content";
import { Reveal } from "./MotionPrimitives";

// Esquema de la estructura del grupo: GEALAV en el centro y sus entidades alrededor.
// Las empresas avícolas provinciales y las de piensos se agrupan con su número.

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

type Node = { area: string; name: string; note?: string; tone: string } & ({ icon: keyof typeof icons } | { count: number });

const provincial = companies.filter(company => company.name.startsWith("Empresa Avícola ")).length;
const feed = companies.filter(company => company.name.startsWith("Empresa de Piensos ")).length;

const nodes: Node[] = [
  { area: "top", name: "Empresa Instituto de Investigaciones Avícolas", icon: "flask", tone: "slate" },
  { area: "l1", name: "Sociedad Mercantil", icon: "briefcase", tone: "maroon" },
  { area: "r1", name: "Empresa Genética Avícola y Pie de Cría", icon: "dna", tone: "sand" },
  { area: "l2", name: "Empresa Mixta Bioamazonas Piensos, S.A.", icon: "handshake", tone: "maroon" },
  { area: "r2", name: "Empresas Avícolas", note: "Una por provincia · huevos y carne", count: provincial, tone: "gold" },
  { area: "l3", name: "La Quiquirita", icon: "chick", tone: "red" },
  { area: "r3", name: "Empresas de Piensos", note: "Occidente, Centro y Oriente", count: feed, tone: "gold" },
  { area: "l4", name: "Empresa de Equipos Avícolas", icon: "gear", tone: "orange" },
  { area: "r4", name: "Empresa de Silos", icon: "silo", tone: "amber" },
  { area: "bot", name: "Empresa Circuladora de Materias Primas", icon: "cycle", tone: "orange" },
];

export default function GroupStructure() {
  return <section className="group-structure" aria-labelledby="estructura-titulo">
    <div className="block-head">
      <div><em className="script">cómo nos organizamos</em><h2 id="estructura-titulo">Estructura<br />del grupo</h2></div>
      <p className="directory-source">Sistema integrado empresarial de alimentos y aves: {companies.length} entidades que cubren la investigación, la genética, la producción avícola, el alimento animal y la logística.</p>
    </div>
    <div className="structure-map">
      <span className="structure-ring" aria-hidden="true" />
      <div className="structure-hub" aria-hidden="true">
        <div className="structure-photo"><Image src="/images/avicultura-v3.webp" alt="" fill sizes="(max-width: 900px) 60vw, 340px" /></div>
        <div className="structure-photo structure-photo-small is-feed"><Image src="/images/piensos-v3.webp" alt="" fill sizes="140px" /></div>
        <div className="structure-photo structure-photo-small is-field"><Image src="/images/cereales-v3.webp" alt="" fill sizes="140px" /></div>
        <span className="structure-badge"><Image src="/images/logo-mark.webp" alt="" width={38} height={38} className="structure-badge-mark" />GEALAV</span>
      </div>
      <ul className="structure-nodes" role="list">
        {nodes.map((node, index) => <li key={node.name} className={`structure-node tone-${node.tone}`} data-pos={node.area}>
          <Reveal delay={index * .04} className="structure-card">
            <span className="structure-icon">{"count" in node ? <strong>{node.count}</strong> : icons[node.icon]}</span>
            <span className="structure-text"><strong>{node.name}</strong>{node.note && <small>{node.note}</small>}</span>
          </Reveal>
        </li>)}
      </ul>
    </div>
    <p className="structure-caption">Fotografías ilustrativas.</p>
  </section>;
}
