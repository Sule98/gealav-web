import type { Metadata } from "next";
import { PageHero, CtaPanel } from "@/components/site/PageBlocks";
import InvestmentContacts from "@/components/site/InvestmentContacts";
import { investmentContacts, investmentProjects } from "@/lib/investment-content";

export const metadata: Metadata = { title: "Proyectos de inversión", description: "Cinco proyectos del grupo GEALAV: pollo, huevos, piensos, codorniz encurtida y pato. Capacidades previstas y contactos para negociar." };

export default function InvestmentsPage() {
  return <>
    <PageHero tone="maroon" crumb="Inversiones" script="crecer juntos" title={<>Inversión en la<br />cadena avícola</>} intro="Cinco proyectos de inversión extranjera del grupo GEALAV, desde la alimentación animal hasta la producción y el procesamiento." long />
    <div className="container page-body">
      <aside className="source-note"><strong>Cartera de proyectos</strong><p>Capacidades, inversiones, ingresos, tasas de retorno y plazos de recuperación son estimaciones sujetas a negociación. La etapa y disponibilidad de cada proyecto deben confirmarse con sus contactos.</p></aside>
      <nav className="project-nav" aria-label="Proyectos de inversión">{investmentProjects.map(project => <a className="chip" href={`#${project.id}`} key={project.id}>{project.title}</a>)}</nav>
      <div className="investment-projects">{investmentProjects.map((project, index) => {
        const contact = investmentContacts[project.contact];
        return <section className="investment-project" id={project.id} key={project.id} aria-labelledby={`title-${project.id}`}><div className="project-heading"><span className="chapter-index">0{index + 1}</span><div><p className="eyebrow">{project.location}</p><h2 id={`title-${project.id}`}>{project.title}</h2><p className="project-capacity">{project.capacity}</p></div><span className="chip">{project.term}</span></div><p className="project-description">{project.description}</p><dl className="project-metrics">{project.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><a className="text-link" href={`mailto:${contact.email}?subject=${encodeURIComponent(`Consulta sobre proyecto: ${project.title}`)}`}>Solicitar el proyecto completo ↗</a></section>;
      })}</div>
      <section className="investment-model"><em className="script">cómo participar</em><h2>Una asociación para producir</h2><p>El tríptico propone asociaciones económicas internacionales con vigencia prorrogable. La parte cubana aporta instalaciones y granjas existentes, agua, electricidad y fuerza de trabajo. El inversionista aporta financiamiento, equipos, tecnología e insumos. Los resultados se distribuyen según el aporte de cada parte.</p><p>La cadena integra granjas, incubación, matadero, fábricas de piensos, genética nacional e investigación avícola.</p></section>
      <section className="investment-contact-section"><em className="script">demos el primer paso</em><h2>Contactos de los proyectos</h2><InvestmentContacts /></section>
      <CtaPanel script="hablemos" title="Invierte con GEALAV" text="Solicita información sobre los proyectos de inversión del grupo empresarial y sus condiciones de participación." href="/contacto" label="Contactar con GEALAV" />
    </div>
  </>;
}
