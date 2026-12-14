import type { Metadata } from "next";
import Link from "next/link";
import { getNews, newsCategories } from "@/lib/news";
import { NewsFeature, NewsGrid } from "@/components/site/NewsCards";
import { CtaPanel, PageHero } from "@/components/site/PageBlocks";

export const metadata: Metadata = { title: "Noticias", description: "Noticias y actualidad del Grupo Empresarial de Alimentos y Aves (GEALAV)." };

type Props = { searchParams: Promise<{ categoria?: string }> };

export default async function NewsPage({ searchParams }: Props) {
  const { categoria } = await searchParams;
  const all = await getNews();
  // Solo se ofrecen las categorías que tienen alguna noticia.
  const categories = newsCategories.filter(category => all.some(item => item.category === category));
  const selected = categories.find(category => category === categoria);
  const items = selected ? all.filter(item => item.category === selected) : all;
  // La noticia más reciente se destaca solo en la vista completa.
  const featured = selected ? undefined : items[0];
  const rest = featured ? items.slice(1) : items;

  return <>
    <PageHero tone="red" crumb="Noticias" script="actualidad GEALAV" title={<>Noticias</>} intro="Novedades del grupo empresarial y de sus empresas: producción, ciencia, actividad institucional y comercial." />
    <div className="container page-body">
      {all.length === 0 ? <p className="news-empty">Todavía no hay noticias publicadas. Vuelve pronto.</p> : <>
        {categories.length > 1 && <nav className="product-filters news-filters" aria-label="Filtrar noticias por categoría">
          <Link href="/noticias" className={!selected ? "selected" : ""} aria-current={!selected ? "page" : undefined}>Todas</Link>
          {categories.map(category => <Link key={category} href={`/noticias?categoria=${encodeURIComponent(category)}`} className={selected === category ? "selected" : ""} aria-current={selected === category ? "page" : undefined}>{category}</Link>)}
        </nav>}
        {featured && <NewsFeature item={featured} />}
        {rest.length > 0 && <NewsGrid items={rest} />}
      </>}
      <CtaPanel script="prensa" title="¿Necesitas más información?" text="Para consultas de prensa o institucionales, escríbenos desde la página de contacto." href="/contacto" label="Contacto y consultas" />
    </div>
  </>;
}
