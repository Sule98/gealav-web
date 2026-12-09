// Fuente: Triptico_GEALAV_AVIALAS-1.pdf, páginas 1 y 2.
// Las cifras son estimaciones de los proyectos, sujetas a negociación.
export const investmentContacts = [
  { label: "Pollo, huevos y piensos", email: "ybeltran@gealav.cu", phone: "+53 50941590", tel: "+5350941590" },
  { label: "Codorniz y pato", email: "raciel@coavic.geg.cu", phone: "+53 52123788", tel: "+5352123788" },
  { label: "Todos los proyectos", email: "cgutierrez@gealav.cu", phone: "+53 52094208", tel: "+5352094208" },
] as const;

export const investmentProjects = [
  { id: "pollo", title: "Carne de pollo", capacity: "2 600 t al año", location: "Pinar del Río y Artemisa", term: "20 años prorrogables", description: "Granjas, incubación y matadero con ambiente controlado. El proyecto contempla comercialización en divisas y un mercado potencial de 300 mil toneladas anuales.", metrics: [["2,28 M USD", "Inversión estimada"], ["6,8 M USD", "Ingresos anuales estimados"], ["4 años", "Recuperación estimada"]], contact: 0 },
  { id: "huevos", title: "Huevos", capacity: "48,9 millones de huevos al año", location: "Pinar del Río", term: "20 años prorrogables", description: "Proyecto modular de mejora de granja e incubación, biogás y pollitos importados. La propuesta contempla su réplica hasta superar los 400 millones de huevos anuales.", metrics: [["2,52 M USD", "Inversión estimada"], ["8,3 M USD", "Ingresos anuales estimados"], ["≈ 1,5 años", "Recuperación estimada"]], contact: 0 },
  { id: "piensos", title: "Piensos balanceados", capacity: "120 000 t al año", location: "Fábricas existentes o planta nueva", term: "20 años prorrogables", description: "Remodelación de una fábrica o construcción de una planta nueva. El tríptico sitúa la demanda nacional por encima de 2,1 millones de toneladas anuales.", metrics: [["0,8–1 M USD", "Inversión en fábrica existente"], ["≈ 8 M USD", "Inversión en planta nueva"], ["2,8 años", "Recuperación de planta nueva"]], contact: 0 },
  { id: "codorniz", title: "Huevos de codorniz encurtidos", capacity: "512 000 bolsas al año", location: "La Lisa, Santa Clara y Holguín", term: "5 años prorrogables", description: "Miniindustria de encurtido y envasado con destinos de exportación previstos en Barbados, Bahamas, Panamá, Paraguay y Chile, además del turismo y las tiendas en divisas.", metrics: [["140 000 USD", "Inversión estimada"], ["151 %", "Tasa interna de retorno estimada"], ["0,63 años", "Recuperación estimada"]], contact: 1 },
  { id: "pato", title: "Pato", capacity: "Foie gras, paté, magret y pierna", location: "La Lisa, La Habana", term: "10 años prorrogables", description: "Ceba y embuche sobre infraestructura existente, mejora genética y nueva tecnología. Los destinos previstos son el turismo, las tiendas en divisas y la Zona Especial de Desarrollo Mariel.", metrics: [["3,5 M USD", "Inversión estimada"], ["54 %", "Tasa interna de retorno estimada"], ["2,2 años", "Recuperación estimada"]], contact: 1 },
] as const;
