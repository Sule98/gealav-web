import type { Metadata } from "next";
import Link from "next/link";
import { centralOffice, companies, institutionalPages } from "@/lib/site-content";
import { Arrow } from "@/components/site/Icons";
import { Counter, Reveal } from "@/components/site/MotionPrimitives";
import OrgExplorer from "@/components/site/OrgExplorer";
import { CtaPanel, PageHero } from "@/components/site/PageBlocks";

export const metadata: Metadata = {
  title: "Oficina Central",
  description: "La Oficina Central de GEALAV dirige y coordina el grupo empresarial: su misión, su visión y su organigrama.",
};

const sectionBody = (title: string) => institutionalPages.nosotros.sections.find(section => section.title === title)?.body ?? "";

const provincial = companies.filter(company => company.name.startsWith("Empresa Avícola ")).length;
const feed = companies.filter(company => company.name.startsWith("Empresa de Piensos ")).length;
const others = companies.length - provincial - feed;

const roles = [
  { title: "Dirigir", text: "Fija la estrategia y las prioridades del programa avícola del grupo." },
  { title: "Coordinar", text: "Une el trabajo de investigación, genética, producción, piensos y logística." },
  { title: "Controlar", text: "Da seguimiento a los resultados, la economía y el uso de los recursos." },
];

export default function CentralOfficePage() {
  return <>
    <PageHero tone="red" crumb="Oficina Central" script="dirección del grupo" title={<>Oficina<br />Central</>} intro={`Desde la Oficina Central se dirige y coordina GEALAV: ${companies.length} entidades que trabajan por la avicultura y el alimento animal en Cuba.`} />
    <div className="container page-body office-page">
      <section className="office-bento" aria-label="La Oficina Central en resumen">
        <Reveal className="bento-tile bento-mission">
          <small>Nuestra misión</small>
          <p className="bento-quote">{sectionBody("Nuestra misión")}</p>
        </Reveal>
        <Reveal className="bento-tile bento-vision" delay={.08}>
          <small>Nuestra visión</small>
          <p>{sectionBody("Nuestra visión")}</p>
        </Reveal>
        <Reveal className="bento-tile bento-stat" delay={.14}>
          <span className="bento-number"><Counter value={companies.length} /></span>
          <p>entidades dirigidas desde la Oficina Central</p>
        </Reveal>
        <Reveal className="bento-tile bento-stat bento-stat-dark" delay={.2}>
          <span className="bento-number"><Counter value={centralOffice.directorates.length} /></span>
          <p>direcciones funcionales y un grupo asesor de la Presidencia</p>
        </Reveal>
        <Reveal className="bento-tile bento-roles" delay={.1}>
          <small>Qué hace</small>
          <ol>{roles.map((role, index) => <li key={role.title}><span>0{index + 1}</span><strong>{role.title}</strong><p>{role.text}</p></li>)}</ol>
        </Reveal>
      </section>

      <section className="office-org" aria-labelledby="organigrama-titulo">
        <div className="block-head">
          <div><em className="script">cómo nos organizamos</em><h2 id="organigrama-titulo">Organigrama</h2></div>
          <p className="directory-source">Estructura actual de la Oficina Central. Bajo la Presidencia trabajan el Grupo de Trabajo Estratégico Integral y {centralOffice.directorates.length} direcciones.</p>
        </div>
        <OrgExplorer />
      </section>

      <Reveal className="office-reach">
        <div>
          <em className="script">al servicio del grupo</em>
          <h2>De la Oficina Central a cada provincia</h2>
          <p>La Oficina Central orienta el trabajo de las {companies.length} entidades del grupo, desde la investigación y la genética hasta la producción y la logística.</p>
          <Link className="button button-yellow" href="/estructura">Ver las empresas del grupo <Arrow /></Link>
        </div>
        <ul className="office-reach-list" role="list">
          <li><strong>{provincial}</strong><span>empresas avícolas provinciales</span></li>
          <li><strong>{feed}</strong><span>empresas de piensos</span></li>
          <li><strong>{others}</strong><span>entidades de investigación, genética, servicios y logística</span></li>
        </ul>
      </Reveal>

      <CtaPanel script="hablemos" title="¿Necesitas contactar con la Oficina Central?" text="Escríbenos para consultas institucionales, colaboración o información sobre el grupo empresarial." href="/contacto" label="Contacto y consultas" />
    </div>
  </>;
}
