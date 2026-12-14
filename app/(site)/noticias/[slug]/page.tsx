import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatNewsDate, getNews, getNewsItem } from "@/lib/news";
import { Arrow } from "@/components/site/Icons";
import { Parallax, Reveal } from "@/components/site/MotionPrimitives";
import { CtaPanel, PageHero } from "@/components/site/PageBlocks";
import { NewsGrid } from "@/components/site/NewsCards";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getNews()).map(item => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getNewsItem((await params).slug);
  if (!item) return { title: "Noticia no encontrada" };
  return { title: item.title, description: item.excerpt, openGraph: { type: "article", title: item.title, description: item.excerpt, publishedTime: item.date, images: [item.image] } };
}

export default async function NewsArticlePage({ params }: Props) {
  const item = await getNewsItem((await params).slug);
  if (!item) notFound();
  const [lead, ...rest] = item.body;
  const more = (await getNews()).filter(other => other.slug !== item.slug).slice(0, 3);

  return <article>
    <PageHero tone="red" crumb="Noticias" script={item.category} title={item.title} intro={item.excerpt} cover long />
    <div className="container"><div className="page-cover"><Parallax><Image src={item.image} alt={item.imageAlt} fill priority sizes="(max-width: 760px) 100vw, 90vw" /></Parallax></div></div>
    <div className="container page-body">
      <div className="article-layout">
        <aside className="article-meta">
          <span className="chip">{item.category}</span>
          <p className="news-date">Publicado el <time dateTime={item.date}>{formatNewsDate(item.date)}</time></p>
          <Link href="/noticias" className="news-back"><Arrow /> Todas las noticias</Link>
        </aside>
        <Reveal className="article-text">{lead && <p className="article-lead">{lead}</p>}{rest.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</Reveal>
      </div>
      {more.length > 0 && <section className="more-reading"><Reveal className="block-head"><div><em className="script">sigue leyendo</em><h2>Más<br />noticias</h2></div></Reveal><NewsGrid items={more} /></section>}
      <CtaPanel script="hablemos" title="¿Buscas información sobre un producto?" text="Prepara una consulta sobre nuestros productos, el grupo empresarial o una posible colaboración." href="/contacto" label="Contacto y consultas" />
    </div>
  </article>;
}
