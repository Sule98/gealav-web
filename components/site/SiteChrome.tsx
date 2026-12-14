import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import { ReadingProgress } from "./MotionPrimitives";
import { getNews } from "@/lib/news";

/** Cabecera, barra de lectura y pie del sitio público. La usan el layout del sitio y la página 404. */
export default async function SiteChrome({ children }: { children: ReactNode }) {
  const news = (await getNews()).map(({ title, excerpt, slug }) => ({ title, excerpt, slug }));
  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <SiteHeader news={news} />
    <ReadingProgress />
    <main id="contenido">{children}</main>
    <SiteFooter />
  </>;
}
