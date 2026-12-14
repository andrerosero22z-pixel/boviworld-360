import type { Layer } from "./content";

export type AnatomyReference = {
  src: string;
  title: string;
  caption: string;
  credit: string;
  source: string;
  license?: { label: string; url: string };
};

function sisson(figure: number, title: string, caption: string): AnatomyReference {
  return {
    src: `/media/anatomia-referencias/sisson-${figure}.webp`,
    title,
    caption,
    credit: `Septimus Sisson · A Text-book of Veterinary Anatomy · fig. ${figure} · 1910`,
    source: `https://www.gutenberg.org/files/75996/75996-h/75996-h.htm#f_${String(figure).padStart(3,"0")}`,
  };
}

export const anatomyReferences: Record<Layer, AnatomyReference[]> = {
  exterior: [{
    src: "/media/holstein.webp",
    title: "Vaca Holstein adulta",
    caption: "Vista lateral de una Holstein en pastoreo. Permite ubicar el flanco, el abdomen, la ubre y las extremidades.",
    credit: "Keith Weller · USDA Agricultural Research Service",
    source: "https://commons.wikimedia.org/wiki/File:Cow_female_black_white.jpg",
  }],
  digestivo: [
    {
      src: "/media/anatomia-referencias/usp-rumen.webp",
      title: "Rumen y órganos en posición",
      caption: "Modelo anatómico visto desde el costado izquierdo. El rumen ocupa gran parte del abdomen y se observa por delante de las vísceras más profundas.",
      credit: "Museo de Anatomía Veterinaria FMVZ USP / Wagner Souza e Silva · versión WebP",
      source: "https://commons.wikimedia.org/wiki/File:Modelo_did%C3%A1tico_bovino_(fundo_branco).jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    sisson(288,"Distribución de vísceras a la izquierda","Proyección de las vísceras sobre la pared del cuerpo. La lámina rotula el esófago, el retículo y los sacos del rumen."),
    sisson(294,"Distribución de vísceras a la derecha","Proyección del lado derecho en un bovino macho. Ayuda a ubicar el omaso, el abomaso y los intestinos en relación con la pared del abdomen."),
    sisson(479,"Intestino y colon espiral","Preparación anatómica del intestino desplegado. El trayecto en espiral corresponde al colon ascendente."),
  ],
  mamario: [
    sisson(416,"Corte de la glándula mamaria","Corte de dos cuartos con sus pezones. Las cavidades próximas a la base de los pezones corresponden al sistema de cisternas y conductos."),
  ],
  esqueletico: [
    sisson(88,"Esqueleto en vista lateral","Vista general con referencias para columna, costillas, pelvis y miembros."),
    sisson(100,"Huesos del miembro anterior","Vista lateral desde el codo. Puedes seguir el radio y el cúbito, el carpo y el metacarpo hasta las falanges."),
    sisson(89,"Cráneo y mandíbula","Vista lateral que incluye el atlas, la primera vértebra del cuello."),
  ],
  muscular: [
    sisson(210,"Músculos superficiales","Vista lateral de los principales grupos. Las letras señalan el tríceps, los oblicuos abdominales, el glúteo medio y el bíceps femoral, entre otros."),
    sisson(211,"Cuello, hombro y tórax","Disección de planos profundos de la región anterior. Muestra músculos alrededor de la escápula y las costillas."),
    sisson(218,"Glúteos y muslo","Región posterior tras la retirada de músculos superficiales. Permite ver los grupos profundos cerca de la cadera y el fémur."),
  ],
  respiratorio: [
    sisson(368,"Cara interna del pulmón derecho","Vista mediastínica. La tráquea, el bronquio traqueal y las divisiones del pulmón se señalan en la ilustración."),
    sisson(367,"Cara costal del pulmón derecho","Vista de la superficie que contacta con las costillas. Se distingue la forma de sus lóbulos."),
  ],
  circulatorio: [
    sisson(467,"Corazón y grandes vasos","Vista izquierda del corazón bovino, con los vasos que emergen de su base."),
    sisson(468,"Arterias de la cabeza","Esquema de las vías arteriales de la cabeza como ejemplo de circulación sistémica."),
  ],
  reproductivo: [
    sisson(414,"Tracto reproductivo de la vaca","Vista dorsal con ovarios, cuernos uterinos y el trayecto hacia el cérvix y la vagina."),
    sisson(411,"Ovario","Vista de un ovario bovino, útil para ubicar sus estructuras en relación con el resto del tracto."),
    sisson(412,"Útero y cuernos uterinos","Vista dorsal de un útero contraído. Los dos cuernos convergen en el cuerpo uterino."),
  ],
  nervioso: [
    sisson(528,"Encéfalo en vista dorsal","La vista permite comparar los hemisferios cerebrales y apreciar los surcos de su superficie."),
    sisson(530,"Nervios del miembro anterior","Vista esquemática anterior de la parte distal de la extremidad, con el trayecto de los nervios periféricos."),
  ],
  endocrino: [
    sisson(299,"Páncreas y órganos vecinos","Vista gastrointestinal del páncreas bovino. El atlas muestra su ubicación general. Los islotes endocrinos se estudian a escala microscópica."),
    sisson(386,"Glándula suprarrenal","Vista ventral de la suprarrenal izquierda en una preparación anatómica."),
  ],
  inmunitario: [
    sisson(478,"Ubicación de ganglios superficiales","Proyección sobre el costado de una vaca. Las marcas identifican la posición aproximada de grupos de ganglios."),
    sisson(300,"Superficie visceral del bazo","Vista de la cara del bazo que se relaciona con otras vísceras, entre ellas el rumen."),
    sisson(479,"Ganglios asociados al intestino","El intestino desplegado permite identificar su relación con el mesenterio y los ganglios que lo acompañan."),
  ],
};
