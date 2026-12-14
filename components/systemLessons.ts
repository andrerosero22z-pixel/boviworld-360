import { anatomyReferences } from "./anatomyReferences";

const minnesota = (title: string, path: string) => ({
  name: "Universidad de Minnesota", title,
  url: "https://open.lib.umn.edu/ungulateanatomylabguide/chapter/" + path + "/",
});

export const systemSources = {
  bones: { name: "Universidad de Minnesota", title: "Anatomía del pie bovino", url: "https://open.lib.umn.edu/largeanimalsurgery/chapter/foot-anatomy/" },
  muscles: { name: "Universidad de Minnesota", title: "Músculos del miembro anterior", url: "https://pressbooks.umn.edu/largeanimalanatomy/chapter/thoracic-limb-forelimb/" },
  muscleBack: minnesota("Músculos del cuello y del dorso", "part-2-external-thorax"),
  muscleHind: { name: "Universidad de Minnesota", title: "Regiones y músculos del miembro posterior", url: "https://pressbooks.umn.edu/ungulateanatomylabguide/part/chapter-2-dissection-of-pelvic-limb-aka-hind-limb/" },
  pancreas: { name: "Manual veterinario Merck", title: "Páncreas y regulación de la glucosa", url: "https://www.merckvetmanual.com/en-us/veterinary/endocrine-system/the-pancreas/overview-of-the-pancreas-in-animals" },
  adaptiveImmunity: { name: "Manual veterinario Merck", title: "Inmunidad adaptativa en animales", url: "https://www.merckvetmanual.com/immune-system/the-biology-of-the-immune-system/adaptive-immunity-in-animals" },
  diaphragm: minnesota("Mediastino y diafragma", "part-3-mediastinum-and-diaphragm"),
  lungs: minnesota("Pulmones y bronquios de los ungulados", "part-2-lungs-and-bronchi"),
  heart: { name: "Universidad de Minnesota", title: "Corazón y grandes vasos", url: "https://pressbooks.umn.edu/ungulateanatomylabguide/chapter/part-5-heart-and-major-vessels/" },
  reproduction: { name: "Universidad de Misuri", title: "Anatomía y fisiología reproductiva de la vaca", url: "https://extension.missouri.edu/publications/g2015" },
  nerves: minnesota("Disección lateral de la cabeza y el encéfalo", "part-3-lateral-head-dissection"),
  peripheral: { name: "Universidad de Minnesota", title: "Nervios de los miembros en animales grandes", url: "https://open.lib.umn.edu/largeanimalsurgery/chapter/nerve-damage/" },
  endocrine: { name: "Manual veterinario Merck", title: "Sistema endocrino de los animales", url: "https://www.merckvetmanual.com/endocrine-system/endocrine-system-introduction/the-endocrine-system-of-animals" },
  immune: { name: "Manual veterinario Merck", title: "Fisiología de los leucocitos", url: "https://www.merckvetmanual.com/circulatory-system/leukocyte-disorders/physiology-of-leukocytes-in-animals" },
};

export const systemLabels = {
  esqueletico: "Esquelético",
  muscular: "Muscular",
  respiratorio: "Respiratorio",
  circulatorio: "Circulatorio",
  reproductivo: "Reproductivo",
  nervioso: "Nervioso",
  endocrino: "Endocrino",
  inmunitario: "Inmunitario",
};

export type SystemLayer = keyof typeof systemLabels;

const { bones, muscles, muscleBack, muscleHind, pancreas, adaptiveImmunity, diaphragm, lungs, heart, reproduction, nerves, peripheral, endocrine, immune } = systemSources;

const skeletonPlate = anatomyReferences.esqueletico[0];
const skeletal = { name: "Septimus Sisson · Project Gutenberg", title: skeletonPlate.title, url: skeletonPlate.source };

export const systemLessons = {
  esqueletico: [
    { title: "Columna y costillas", body: "La columna sostiene el cuerpo y protege la médula espinal. Las trece parejas de costillas forman la caja torácica, que protege al corazón y los pulmones.", source: skeletal },
    { title: "Miembros", body: "La escápula y el húmero conectan el miembro anterior con el tronco. La pelvis y el fémur transmiten el impulso de los miembros posteriores durante la marcha.", source: skeletal },
    { title: "Dedos y pezuñas", body: "La vaca apoya principalmente los dedos III y IV. Cada uno tiene su propia pezuña y soporta una parte de la carga al caminar.", source: bones },
    { title: "Cráneo y mandíbula", body: "El cráneo protege el encéfalo. La mandíbula se articula con el cráneo y realiza movimientos laterales durante la masticación del forraje y el bolo de rumia.", source: nerves },
  ],
  muscular: [
    { title: "Hombro y brazo", body: "El serrato ventral sostiene parte del peso del tronco entre las escápulas. Sobre el hombro, el supraespinoso estabiliza la articulación y ayuda a extenderla. El tríceps braquial se inserta en el olécranon y extiende el codo durante el apoyo.", source: muscles },
    { title: "Cuello y lomo", body: "Los músculos del cuello orientan la cabeza. En el lomo, el longísimo recorre ambos lados de la columna y ayuda a extender y estabilizar el tronco.", source: muscleBack },
    { title: "Pared abdominal", body: "Los músculos oblicuos se superponen con direcciones de fibras distintas. Esa disposición ayuda a contener las vísceras y a modificar la presión abdominal. La capa muestra haces de la pared lateral de forma esquemática.", source: minnesota("Pared abdominal", "part-1-abdominal-wall") },
    { title: "Cadera y muslo", body: "Los glúteos extienden la cadera y el cuádriceps extiende la rodilla. El bíceps femoral ocupa buena parte de la cara lateral del muslo y contribuye al impulso del miembro posterior.", source: muscleHind },
    { title: "Tendones", body: "Transmiten la fuerza de los músculos a los huesos. En la parte baja de cada extremidad, los tendones de los flexores contribuyen al movimiento de los dedos de apoyo.", source: bones },
    { title: "Diafragma", body: "Es una lámina muscular en forma de cúpula que separa el tórax del abdomen. Su centro tendinoso se desplaza hacia el abdomen cuando el músculo se contrae durante la inspiración.", source: diaphragm },
  ],
  respiratorio: [
    { title: "Tráquea", body: "Conduce aire desde la laringe hacia los bronquios. Los anillos cartilaginosos ayudan a mantener abierta la vía aérea.", source: lungs },
    { title: "Bronquios", body: "Los bronquios distribuyen el aire en los pulmones. En bovinos, un bronquio que nace antes de la bifurcación principal ventila el lóbulo craneal derecho.", source: lungs },
    { title: "Pulmones", body: "En los alvéolos, el oxígeno pasa del aire a la sangre y el dióxido de carbono circula en sentido contrario. Sus lóbulos ocupan gran parte del tórax.", source: lungs },
    { title: "Diafragma", body: "Al contraerse, el diafragma se desplaza hacia el abdomen y amplía el espacio torácico. Al relajarse, contribuye al retorno del tórax a su volumen de reposo.", source: diaphragm },
    { title: "Alvéolos", body: "Los bronquiolos terminales conducen el aire hacia regiones donde se encuentran los alvéolos. Sus paredes delgadas y los capilares vecinos facilitan el intercambio de gases. Los racimos del visor están ampliados para mostrar su forma.", source: lungs },
  ],
  circulatorio: [
    { title: "Corazón", body: "El lado derecho del corazón recibe sangre del cuerpo y la envía a los pulmones. El izquierdo recibe sangre oxigenada y la impulsa hacia el resto del organismo.", source: heart },
    { title: "Circulación pulmonar", body: "Las arterias pulmonares llevan sangre del corazón a los pulmones. Las venas pulmonares la devuelven al corazón después del intercambio gaseoso.", source: heart },
    { title: "Circulación sistémica", body: "La aorta distribuye la sangre hacia los tejidos. Las venas cavas recogen el retorno de esas regiones y lo llevan a la aurícula derecha.", source: heart },
    { title: "Válvulas cardíacas", body: "La tricúspide y la mitral separan las aurículas de sus ventrículos. Las válvulas pulmonar y aórtica se sitúan a la salida de los ventrículos. Su apertura y cierre permiten que la sangre avance en una dirección.", source: heart },
  ],
  reproductivo: [
    { title: "Ovarios", body: "Contienen los folículos y liberan el ovocito durante la ovulación. El folículo produce estrógenos y, después de ovular, el cuerpo lúteo secreta progesterona.", source: reproduction },
    { title: "Oviductos", body: "Recogen el ovocito tras la ovulación. La fecundación suele ocurrir en el oviducto, desde donde el embrión temprano avanza hacia el útero.", source: reproduction },
    { title: "Útero y cuernos", body: "La vaca tiene un cuerpo uterino corto que se bifurca en dos cuernos. El útero alberga al embrión y al feto durante la gestación.", source: reproduction },
    { title: "Cérvix y vagina", body: "El cérvix comunica el útero con la vagina. Sus pliegues anulares son un rasgo anatómico bovino. La vagina forma parte del canal del parto.", source: reproduction },
    { title: "Carúnculas uterinas", body: "Estas prominencias pertenecen al útero materno. Durante la gestación se unen a los cotiledones fetales para formar placentomas, donde se intercambian nutrientes y gases.", source: reproduction },
  ],
  nervioso: [
    { title: "Encéfalo", body: "Está protegido por el cráneo. Integra información sensorial y coordina respuestas motoras. El tronco encefálico participa en funciones automáticas como la respiración.", source: nerves },
    { title: "Médula espinal", body: "Recorre el canal vertebral. Conduce señales entre el encéfalo y el cuerpo y participa en reflejos que pueden integrarse localmente.", source: nerves },
    { title: "Nervios periféricos", body: "El plexo braquial distribuye nervios al miembro anterior. En el posterior, el nervio ciático da origen a ramas que transmiten señales sensitivas y motoras hacia la parte baja de la pata.", source: peripheral },
    { title: "Nervio óptico", body: "Cada nervio óptico lleva señales de la retina al encéfalo. Parte de las fibras se cruza en el quiasma óptico, en la base del encéfalo.", source: nerves },
  ],
  endocrino: [
    { title: "Hipófisis", body: "La hipófisis está bajo el encéfalo. Su lóbulo anterior secreta prolactina, relacionada con la lactación. El posterior libera oxitocina, producida en el hipotálamo, que interviene en la eyección de la leche.", source: endocrine },
    { title: "Tiroides", body: "Se ubica junto a la tráquea en el cuello. Sus hormonas participan en la regulación del metabolismo y del desarrollo.", source: endocrine },
    { title: "Suprarrenales", body: "Se sitúan cerca de los riñones. La corteza produce hormonas como el cortisol y la médula libera catecolaminas que participan en la respuesta al estrés.", source: endocrine },
    { title: "Páncreas endocrino", body: "Los islotes pancreáticos liberan insulina y glucagón, hormonas que regulan la glucosa sanguínea. En la vista, los islotes se muestran ampliados respecto al tejido que los rodea.", source: pancreas },
  ],
  inmunitario: [
    { title: "Ganglios linfáticos", body: "Filtran la linfa que llega desde los tejidos y son sitios de encuentro entre antígenos y células inmunitarias. El esquema muestra algunos grupos superficiales.", source: immune },
    { title: "Bazo", body: "En la vaca está a la izquierda, junto al rumen. Filtra la sangre y participa en la vigilancia inmunitaria de lo que circula por ella.", source: minnesota("Anatomía del abdomen bovino", "part-3-bovine-abdomen") },
    { title: "Médula ósea", body: "La médula ósea contiene células madre que originan distintas células sanguíneas, incluidas las que participan en la respuesta inmunitaria. El esquema señala su ubicación en algunos huesos.", source: immune },
    { title: "Vasos linfáticos", body: "Recogen parte del líquido que se acumula entre las células y lo devuelven a la circulación. La linfa pasa por ganglios donde células inmunitarias pueden detectar antígenos.", source: adaptiveImmunity },
  ],
} satisfies Record<SystemLayer, { title: string; body: string; source: { name: string; title: string; url: string } }[]>;
