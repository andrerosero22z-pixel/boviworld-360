type Source = { name: string; title: string; url: string };
export type Photo = { file: string; author: string; license: string; page: string };
export type Breed = {
  id: string;
  name: string;
  origin: string;
  coat: string;
  purpose: string;
  description: string;
  milk: string;
  management: string;
  weight?: string;
  source: Source;
  photo: Photo;
};

const kentucky: Source = {
  name: "Universidad de Kentucky",
  title: "Razas de ganado lechero",
  url: "https://afs.mgcafe.uky.edu/extension/4-h-youth/dairy/discovery/breeds",
};
const oklahoma = (name: string, slug: string): Source => ({
  name: "Universidad Estatal de Oklahoma",
  title: name,
  url: "https://breeds.okstate.edu/cattle/" + slug,
});
function photo(file: string, filename: string, author: string, license: string): Photo {
  return { file: file + ".webp", author, license, page: "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(filename) };
}

export const breeds: Breed[] = [
  {
    id: "holstein", name: "Holstein", origin: "Países Bajos",
    coat: "Manchas negras o rojas sobre blanco",
    purpose: "Leche · alto volumen",
    description: "También llamada Holstein-Friesian. Es una vaca de talla grande, con un patrón de manchas que varía entre individuos.",
    milk: "Se selecciona por su producción de leche. Para comparar su valor industrial con otras razas conviene mirar también los kilos de grasa y proteína por lactancia.",
    management: "En hatos de alto rendimiento, el acceso a agua, una dieta acorde a la lactación y el control del estrés térmico son claves.",
    weight: "≈680 kg", source: kentucky,
    photo: photo("holstein", "Cow_female_black_white.jpg", "Keith Weller, USDA", "Dominio público"),
  },
  {
    id: "jersey", name: "Jersey", origin: "Isla de Jersey, canal de la Mancha",
    coat: "Leonado claro a oscuro, con hocico oscuro",
    purpose: "Leche · alta concentración de sólidos",
    description: "De talla pequeña entre las razas lecheras. El hocico oscuro suele estar rodeado por pelo claro.",
    milk: "Sus concentraciones de grasa y proteína interesan para elaborar mantequilla y queso. El porcentaje de sólidos y los kilos totales de sólidos son medidas distintas.",
    management: "La talla pequeña y la facilidad de parto son rasgos de interés al evaluar esta raza para un hato.",
    weight: "≈455 kg", source: kentucky,
    photo: photo("jersey", "Jersey_cow.jpg", "Pranit Anil Kamble", "CC0"),
  },
  {
    id: "pardo-suizo", name: "Pardo Suizo", origin: "Suiza",
    coat: "Pardo a gris, con hocico oscuro y borde claro",
    purpose: "Leche · aptitud quesera",
    description: "La línea lechera Brown Swiss deriva del ganado pardo suizo. Es de talla grande y suele tener una orla clara alrededor del hocico.",
    milk: "El aporte de proteína es de interés para la elaboración de queso, ya que la caseína participa en la formación de la cuajada.",
    management: "Se valora por la conformación de patas y pezuñas y por su longevidad productiva.",
    weight: "≈680 kg", source: kentucky,
    photo: photo("swiss", "Brown_swiss.jpg", "Wikimedia Commons", "Dominio público"),
  },
  {
    id: "ayrshire", name: "Ayrshire", origin: "Ayr, Escocia",
    coat: "Rojo castaño o caoba con blanco",
    purpose: "Leche · sistemas con pastoreo",
    description: "De talla intermedia, con parches definidos que van del rojo claro al caoba. La proporción de blanco varía mucho.",
    milk: "El volumen y los sólidos deben evaluarse juntos al comparar el desempeño del hato.",
    management: "La conformación y el soporte de la ubre son rasgos destacados en la descripción de la raza.",
    weight: "≈565 kg", source: kentucky,
    photo: photo("ayrshire", "Ayrshire_cattle.JPG", "Sergei S. Scurfield", "CC BY-SA 3.0"),
  },
  {
    id: "guernsey", name: "Guernsey", origin: "Isla de Guernsey, canal de la Mancha",
    coat: "Leonado dorado, con o sin marcas blancas",
    purpose: "Leche · sólidos y color dorado",
    description: "Raza de talla intermedia. Su pigmentación dorada ayuda a distinguirla de otras razas leonadas.",
    milk: "Se caracteriza por leche con buena concentración de sólidos y alto contenido de beta-caroteno, pigmento que contribuye al tono amarillento.",
    management: "La facilidad de parto figura entre sus rasgos de interés. Para evaluar su desempeño conviene revisar registros del hato.",
    weight: "≈545 kg", source: kentucky,
    photo: photo("guernsey", "Guernsey_cattle.jpg", "Man vyi", "Dominio público"),
  },
  {
    id: "montbeliarde", name: "Montbéliarde", origin: "Franco Condado, Francia",
    coat: "Manchas rojo vivo, cabeza generalmente blanca",
    purpose: "Leche para queso y valorización cárnica",
    description: "La cabeza y los extremos de las patas suelen ser blancos. Su patrón rojo y blanco puede confundirse con el de otras razas europeas.",
    milk: "Su leche está ligada a quesos regionales franceses como el Comté.",
    management: "La selección valora tanto los rasgos lecheros como la conformación, las patas y la longevidad.",
    source: { name: "Organismo de Selección Montbéliarde", title: "Historia y productos de la raza", url: "https://www.montbeliarde.org/decouvrir-la-montbeliarde.html" },
    photo: photo("montbeliarde", "Montbeliarde_SDA2010.JPG", "Eponimm", "CC BY-SA 3.0"),
  },
  {
    id: "normando", name: "Normando", origin: "Normandía, Francia",
    coat: "Blanco con manchas rojas o atigradas",
    purpose: "Doble propósito · leche y carne",
    description: "También llamado Normande. Las manchas oscuras que rodean los ojos suelen parecer anteojos.",
    milk: "Destaca por los sólidos de interés quesero. Tiene un vínculo histórico con el Camembert de Normandie.",
    management: "Su doble propósito permite evaluar en el mismo sistema la leche para transformación y el valor de los animales para carne.",
    source: oklahoma("Ganado Normando", "normande-cattle"),
    photo: photo("normando", "Normande-vache.JPG", "Grimlock", "CC BY-SA 3.0"),
  },
  {
    id: "girolando", name: "Girolando", origin: "Brasil",
    coat: "Variable, con capas manchadas o uniformes",
    purpose: "Leche · sistemas tropicales",
    description: "Raza compuesta de Holstein y Gir. El estándar de formación combina 5/8 Holstein y 3/8 Gir, y en Brasil se trabajan otros grados de cruzamiento.",
    milk: "Busca reunir el potencial lechero de la Holstein con la adaptación tropical del Gir. En estudios brasileños se analizan por separado los distintos grupos genéticos.",
    management: "El grado de cruzamiento y el manejo del hato influyen en el rendimiento. El pelaje por sí solo aporta poca información sobre la ascendencia.",
    source: { name: "Embrapa Gado de Leite", title: "Razas y cruzamientos lecheros", url: "https://sistemasdeproducao.cnptia.embrapa.br/FontesHTML/Leite/LeiteMeioNorte/racas.html" },
    photo: photo("girolando", "Cinco_Oitavos.jpg", "Teliocampos", "Dominio público"),
  },
  {
    id: "gyr", name: "Gyr lechero", origin: "Gujarat, India",
    coat: "Rojo, blanco o moteado",
    purpose: "Leche · cebú tropical",
    description: "También escrito Gir. Se reconoce por la frente convexa, las orejas largas y caídas y la giba propia del ganado cebú.",
    milk: "Las líneas Gir lechero han sido seleccionadas para producción de leche. La raza también aporta una de las líneas fundadoras del Girolando.",
    management: "Su adaptación al calor es relevante para sistemas tropicales. El rendimiento depende de la línea seleccionada y de la alimentación.",
    source: oklahoma("Ganado Gir", "gir-cattle"),
    photo: photo("gyr", "Gir_cow.jpg", "Jayan.thanal", "CC BY-SA 4.0"),
  },
  {
    id: "sahiwal", name: "Sahiwal", origin: "Punyab histórico, Asia meridional",
    coat: "Canela a rojizo, a veces con blanco",
    purpose: "Leche · cebú tropical",
    description: "Cebú lechero originario de la región del Punyab, en el actual Pakistán. Es común observar papada marcada y piel suelta.",
    milk: "Se usa para producción lechera en climas cálidos y ha contribuido a cruzamientos como el Australian Friesian Sahiwal.",
    management: "La tolerancia al calor forma parte de su interés productivo en el trópico. Compara rendimientos entre animales con condiciones de manejo similares.",
    source: oklahoma("Ganado Sahiwal", "sahiwal-cattle"),
    photo: photo("sahiwal", "COLLECTIE_TROPENMUSEUM_Sahiwal_koe_op_het_Naivasha_Dairy_Research_Station_TMnr_20038779.jpg", "Colección Tropenmuseum, TMnr 20038779", "CC BY-SA 3.0"),
  },
];
