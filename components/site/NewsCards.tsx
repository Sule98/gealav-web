import Image from "next/image";
import Link from "next/link";
import { formatNewsDate, type NewsItem } from "@/lib/news";
import { Arrow } from "./Icons";
import { Reveal } from "./MotionPrimitives";

function NewsMeta({ item }: { item: NewsItem }) {
  return <span className="news-meta">
    <span>{item.category}</span><i aria-hidden="true" /><time dateTime={item.date}>{formatNewsDate(item.date)}</time>
    {!item.published && <b className="news-draft">Borrador</b>}
  </span>;
}

/** Noticia destacada: fotografía grande y resumen al lado. */
export function NewsFeature({ item }: { item: NewsItem }) {
  return <Reveal><Link href={`/noticias/${item.slug}`} className="news-feature">
    <span className="news-feature-photo"><Image src={item.image} alt={item.imageAlt} fill priority sizes="(max-width: 900px) 100vw, 55vw" /></span>
    <span className="news-feature-copy">
      <NewsMeta item={item} />
      <strong>{item.title}</strong>
      <span className="news-excerpt">{item.excerpt}</span>
      <span className="news-more">Leer noticia <Arrow /></span>
    </span>
  </Link></Reveal>;
}

export function NewsCard({ item, delay = 0 }: { item: NewsItem; delay?: number }) {
  return <Reveal delay={delay}><Link href={`/noticias/${item.slug}`} className="news-card">
    <span className="news-card-photo"><Image src={item.image} alt={item.imageAlt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" /></span>
    <NewsMeta item={item} />
    <strong>{item.title}</strong>
    <span className="news-excerpt">{item.excerpt}</span>
  </Link></Reveal>;
}

export function NewsGrid({ items }: { items: NewsItem[] }) {
  return <div className="news-grid">{items.map((item, index) => <NewsCard key={item.slug} item={item} delay={(index % 3) * .08} />)}</div>;
}
