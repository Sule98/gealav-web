import SiteChrome from "@/components/site/SiteChrome";

// Las páginas se regeneran al guardar una noticia en el panel; cada 5 minutos como respaldo.
export const revalidate = 300;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
