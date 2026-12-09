export const products = [
 { id: "huevos", category: "Huevos", name: "Huevos de consumo", description: "Producción y comercialización de huevos para la alimentación cotidiana de las familias cubanas.", image: "/images/huevos-v3.webp", position: "center", label: "Huevos de consumo", details: ["Producción y comercialización de huevos", "Calidad e inocuidad como prioridades", "Proyectos de ampliación en la cartera de inversión"] },
 { id: "aves", category: "Carne de aves", name: "Carne de aves", description: "Producción y comercialización de carne de aves como parte de la oferta alimentaria del grupo.", image: "/images/carne-v3.webp", position: "center", label: "Carne de aves", details: ["Producción y comercialización avícola", "Proyecto de carne de pollo en Pinar del Río y Artemisa", "Presentaciones y disponibilidad mediante consulta"] },
 { id: "alimentos", category: "Alimentos balanceados", name: "Alimentos balanceados", description: "Producción de piensos y alimentos para animales que apoyan el desarrollo de la actividad agropecuaria.", image: "/images/piensos-v3.webp", position: "center", label: "Alimentos balanceados", details: ["Nutrición y alimentación animal", "Integración de materias primas, fábricas y silos", "Cartera de inversión en fábricas existentes o planta nueva"] },
] as const;

export const contactSubjects = ["Información general", "Huevos de consumo", "Carne de aves", "Alimentos balanceados", "Colaboración institucional", "Proyectos de inversión"] as const;

// Contenido institucional público del grupo; excluye planificación anual interna.
export const articles = [
  { slug: "del-campo-a-la-mesa", category: "Producción avícola", title: "Una cadena avícola integrada", excerpt: "Genética, alimento animal, producción, logística y comercialización.", image: "/images/avicultura-v3.webp", imageAlt: "Gallinas blancas en un entorno avícola; imagen ilustrativa", body: "GEALAV integra la producción de huevos, carne de aves y alimento animal con genética, investigación, equipos, silos, transporte y comercialización. Esta cadena conecta el cuidado de las aves y su alimentación con la distribución de los productos. Las empresas del grupo participan en distintas etapas de un mismo propósito: contribuir a la alimentación de la población." },
  { slug: "nutricion-animal", category: "Nutrición animal", title: "Piensos y encadenamientos agrícolas", excerpt: "Calidad, trazabilidad y continuidad en el suministro de alimento animal.", image: "/images/cereales-v3.webp", imageAlt: "Maíz en un campo agrícola; imagen ilustrativa", body: "Los alimentos balanceados forman parte de la cadena productiva de GEALAV y apoyan la nutrición de los animales. Su producción conecta el suministro de materias primas, la elaboración de piensos y el almacenamiento en silos. La cartera de inversión del grupo incluye un proyecto de piensos balanceados de 120 000 toneladas anuales previstas, mediante una fábrica existente o una planta nueva. Esta capacidad es una estimación del proyecto, sujeta a negociación." },
  { slug: "compromiso-con-el-futuro", category: "Ciencia e innovación", title: "Ciencia e innovación avícola", excerpt: "Investigación, genética y conocimiento al servicio de la producción.", image: "/images/innovacion-v3.webp", imageAlt: "Examen de huevos en un laboratorio agrícola; imagen ilustrativa", body: "El Instituto de Investigaciones Avícolas forma parte de las capacidades científicas de la cadena de GEALAV. La investigación, la genética y el conocimiento técnico acompañan la producción avícola y la alimentación animal. La ciencia, la tecnología y la participación de los trabajadores forman parte de la misión institucional del grupo." },
] as const;

export const companies = [
  { name: "Empresa Productora de Piensos Occidente", area: "Alimentación animal" },
  { name: "Empresa Productora de Piensos Centro", area: "Alimentación animal" },
  { name: "Empresa Productora de Piensos Oriente", area: "Alimentación animal" },
  { name: "Empresa de Silos", area: "Alimentación animal" },
  { name: "Empresa Circuladora de Materias Primas y Premezclas", area: "Alimentación animal" },
  ...["Pinar del Río", "Artemisa", "Mayabeque", "Matanzas", "Cienfuegos", "Santa Clara", "Sancti Spíritus", "Ciego de Ávila", "Camagüey", "Tunas", "Holguín", "Granma", "Santiago de Cuba", "Guantánamo"].map(place => ({ name: `Empresa Avícola ${place}`, area: "Avicultura" })),
  { name: "Empresa Equipos Avícolas Celso Stakeman", area: "Servicios e investigación" },
  { name: "Empresa Productora y Comercializadora Avícola", area: "Avicultura" },
  { name: "Empresa Avícola de Genética y Pie de Cría", area: "Avicultura" },
  { name: "Instituto de Investigaciones Avícolas", area: "Servicios e investigación" },
];

export const institutionalPages: Record<string, { title: string; eyebrow: string; intro: string; sections: { title: string; body: string }[] }> = {
  nosotros: { title: "Quiénes somos", eyebrow: "Conoce GEALAV", intro: "GEALAV integra la producción y comercialización avícola y de alimentos balanceados en Cuba. Su cadena reúne genética, investigación, producción, logística y comercialización.", sections: [
    { title: "Una historia que empieza en el campo", body: "El manual de identidad de GEALAV recoge la creación del Combinado Avícola Nacional en 1964, con el propósito de producir huevos para el pueblo. Ese antecedente forma parte de una historia vinculada a la alimentación y al desarrollo de la avicultura en Cuba." },
    { title: "Nuestra misión", body: "Satisfacer la demanda de carne de aves, huevos y alimento animal de manera sostenible, desarrollando estrategias para incrementar las producciones con calidad, basadas en la ciencia, la tecnología y la innovación y con la participación comprometida de todos los trabajadores." },
    { title: "Nuestra visión", body: "Distinguirnos por la excelencia en las producciones avícolas y los piensos para el consumo de los animales, y contribuir a la alimentación de los cubanos con apertura a mercados internacionales." },
    { title: "Nuestra gente", body: "El conocimiento, la dedicación y el compromiso de los trabajadores dan sentido a cada etapa de nuestra actividad." },
  ] },
  estructura: { title: "Empresas del grupo", eyebrow: "Grupo empresarial", intro: "Una cadena que integra producción avícola, nutrición animal y comercialización.", sections: [
    { title: "Producción avícola", body: "La producción de huevos y carne de aves constituye una de las actividades principales del grupo." },
    { title: "Alimentos balanceados", body: "La producción y comercialización de alimentos para animales apoyan el desarrollo de la actividad agropecuaria." },
    { title: "Investigación y servicios", body: "La investigación avícola, la genética y los servicios de apoyo complementan la cadena productiva. El directorio permite explorar 23 entidades identificadas en el manual de identidad de 2023. La información institucional disponible cita 26 entidades. El listado de referencia no representa un registro vigente completo." },
  ] },
  privacidad: { title: "Privacidad", eyebrow: "Privacidad del prototipo", intro: "Esta versión es una propuesta de sitio web para presentar a GEALAV.", sections: [
    { title: "Formulario de contacto", body: "Al enviar una consulta, tu nombre, tu correo, el tema y el mensaje se remiten por correo electrónico al buzón de atención de GEALAV para poder responderte. El sitio web no guarda esos datos en una base de datos propia." },
    { title: "Sin seguimiento publicitario", body: "El prototipo no incorpora herramientas de analítica, cookies publicitarias ni servicios de seguimiento." },
    { title: "Próxima versión", body: "La entidad definirá el responsable del tratamiento, los plazos de conservación de los mensajes recibidos y su política de privacidad oficial." },
  ] },
};
