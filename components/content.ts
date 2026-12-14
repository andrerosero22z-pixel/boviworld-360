import { systemLessons, systemSources, type SystemLayer } from "./systemLessons";

export const sources = {
  ...systemSources,
  abdomen: {name:"Universidad de Minnesota", title:"Anatomía del abdomen bovino",url:"https://open.lib.umn.edu/ungulateanatomylabguide/chapter/part-3-bovine-abdomen/"},
  udder: {name:"Universidad de Wisconsin",title:"Anatomía y función de la ubre",url:"https://dairy.extension.wisc.edu/files/2023/09/Udder_of_Cow_HS_Edits-1.pdf"},
  calf: {name:"Penn State Extension",title:"Alimentación y cuidado de la ternera recién nacida",url:"https://extension.psu.edu/feeding-the-newborn-dairy-calf"},
  calfRumen: {name:"Penn State Extension",title:"Desarrollo del rumen antes del destete",url:"https://extension.psu.edu/rumen-development-dont-wean-calves-without-it"},
  calfHousing: {name:"Universidad de Wisconsin",title:"Calidad del aire en el alojamiento",url:"https://dairy.extension.wisc.edu/articles/air-quality-in-calf-housing/"},
  calfGain: {name:"Universidad de Maine",title:"Cálculo de la ganancia diaria de peso",url:"https://extension.umaine.edu/publications/1078e/"},
  calfWater: {name:"Penn State Extension",title:"Agua de bebida desde el nacimiento",url:"https://extension.psu.edu/providing-water-to-calves-at-birth-liquid-feeds-serve-a-different-purpose"},
  calfGrowth: {name:"Penn State Extension",title:"Seguimiento del crecimiento de terneras",url:"https://extension.psu.edu/monitoring-dairy-heifer-growth"},
  calfWeaning: {name:"Penn State Extension",title:"Transición al destete",url:"https://extension.psu.edu/achieving-a-healthy-weaning-transition"},
  immunity: {name:"Journal of Dairy Science",title:"Consenso sobre la transferencia de inmunidad pasiva",url:"https://pubmed.ncbi.nlm.nih.gov/32448583/"},
  welfare: {name:"Organización Mundial de Sanidad Animal",title:"Bienestar en sistemas de producción lechera",url:"https://www.woah.org/fileadmin/Home/eng/Health_standards/tahc/2024/en_chapitre_aw_dairy_cattle.htm"},
  breeds: {name:"Universidad de Kentucky",title:"Razas de ganado lechero",url:"https://afs.mgcafe.uky.edu/extension/4-h-youth/dairy/discovery/breeds"},
};
export type Layer = "exterior" | "digestivo" | "mamario" | SystemLayer;
export const lessons = {
  ...systemLessons,
  exterior: [
    {title:"Costado izquierdo",body:"El rumen ocupa gran parte del lado izquierdo del abdomen. Desde esta región se puede situar el principal compartimento de fermentación de la vaca adulta.",source:sources.abdomen},
    {title:"Ubre",body:"La glándula mamaria está organizada en cuatro cuartos. Cada cuarto produce leche y la conduce hacia su propio pezón.",source:sources.udder},
  ],
  digestivo: [
    {title:"Rumen",body:"La comunidad microbiana fermenta los carbohidratos del alimento. Los ácidos grasos volátiles resultantes se absorben a través de la pared ruminal y aportan energía a la vaca.",source:sources.abdomen},
    {title:"Retículo",body:"Su superficie interna recuerda a un panal. Trabaja con el rumen en la selección de partículas y participa en el retorno del bolo a la boca durante la rumia.",source:sources.abdomen},
    {title:"Omaso",body:"Sus numerosas láminas amplían la superficie de contacto con la digesta. Aquí se absorben agua y productos de la fermentación antes del paso al abomaso.",source:sources.abdomen},
    {title:"Abomaso",body:"La secreción de ácido y enzimas inicia la digestión gástrica de proteínas. La digesta continúa hacia el intestino delgado.",source:sources.abdomen},
    {title:"Intestino delgado",body:"El contenido que sale del abomaso entra al duodeno y continúa por el yeyuno y el íleon. En el intestino delgado actúan secreciones digestivas y se absorben nutrientes.",source:sources.abdomen},
    {title:"Ciego y colon",body:"El ciego es un fondo de saco conectado al intestino grueso. El colon ascendente bovino presenta un tramo enrollado en espiral. En el intestino grueso se recuperan agua y electrolitos.",source:sources.abdomen},
  ],
  mamario: [
    {title:"Alvéolos",body:"Las células epiteliales toman nutrientes de la sangre y sintetizan los componentes de la leche. La leche se acumula en la luz del alvéolo.",source:sources.udder},
    {title:"Eyección",body:"La oxitocina favorece la contracción de las células mioepiteliales que rodean los alvéolos. Esta contracción impulsa la leche hacia los conductos.",source:sources.udder},
    {title:"Conductos y cisterna",body:"Los conductos llevan la leche hacia la cisterna glandular y la cisterna del pezón. Este reservorio forma parte de la vía de salida durante el ordeño.",source:sources.udder},
    {title:"Pezón",body:"La leche sale por el canal del pezón. Cada uno de los cuatro cuartos cuenta con un sistema de drenaje independiente.",source:sources.udder},
    {title:"Ligamentos de sostén",body:"El ligamento suspensorio medio se sitúa entre las dos mitades de la ubre y contribuye a mantenerla unida al cuerpo. Trabaja junto con los ligamentos laterales para soportar el peso de la glándula.",source:sources.udder},
  ],
};
export type CareChallenge = {
  day: string;
  question: string;
  context?: string;
  options: string[];
  correct: number;
  feedback: string;
  retry: string;
  action: string;
  source: { name: string; url: string };
};

export const challenges: CareChallenge[] = [
  {
    day: "Nacimiento", question: "¿Qué registrarías primero?",
    options: ["Asignar un arete y anotar el nacimiento", "Esperar al destete para identificarla"],
    correct: 0, feedback: "La identificación individual permite relacionar las tomas, pesos y observaciones con la ternera correcta.",
    retry: "Identificarla desde el nacimiento te permite seguir sus cuidados desde el primer día.",
    action: "Identificación registrada", source: sources.calf,
  },
  {
    day: "Primeras horas", question: "¿Qué priorizarías en la primera alimentación?",
    options: ["Ofrecer únicamente agua", "Ofrecer pronto calostro de buena calidad"],
    correct: 1, feedback: "El calostro aporta anticuerpos maternos. La capacidad de absorberlos disminuye durante las primeras horas.",
    retry: "El agua cumple otra función. Para transferir anticuerpos se necesita calostro de buena calidad y una primera toma oportuna.",
    action: "Primera toma de calostro registrada", source: sources.immunity,
  },
  {
    day: "Primeros días", question: "¿Cómo prepararías su espacio?",
    options: ["Mantener la cama seca y limpiar los utensilios", "Dejar la cama húmeda hasta el siguiente cambio"],
    correct: 0, feedback: "Una cama seca favorece el descanso. Lavar los utensilios reduce la exposición a contaminantes durante la alimentación.",
    retry: "La humedad y los residuos dificultan la higiene. Revisa la cama y limpia los utensilios.",
    action: "Alojamiento y utensilios revisados", source: sources.calf,
  },
  {
    day: "Agua de bebida", question: "¿Cómo le ofreces agua durante la lactancia?",
    context: "La ternera ya tiene su plan de leche. Ahora debes decidir cómo darle acceso al agua de bebida.",
    options: ["Dar agua recién cuando deje de tomar leche", "Dejar agua limpia y fresca en un recipiente aparte"],
    correct: 1, feedback: "El agua de bebida cumple una función distinta a la leche. Tenerla disponible desde el nacimiento apoya el consumo de iniciador y el desarrollo del rumen.",
    retry: "El acceso a agua de bebida empieza durante la lactancia. Comprueba que el recipiente esté limpio y al alcance de la ternera.",
    action: "Agua de bebida disponible", source: sources.calfWater,
  },
  {
    day: "Inicio de la alimentación sólida", question: "¿Cuándo introducirías el iniciador?",
    options: ["Ofrecer porciones frescas desde los primeros días junto con la leche", "Esperar hasta retirar toda la leche"],
    correct: 0, feedback: "La fermentación del iniciador aporta compuestos que estimulan el desarrollo del rumen. Al principio la ternera puede comer poco, por eso se ofrece una cantidad pequeña y fresca.",
    retry: "Ofrecer iniciador temprano le permite acostumbrarse al alimento sólido mientras todavía toma leche.",
    action: "Iniciador incorporado", source: sources.calf,
  },
  {
    day: "Control de crecimiento", question: "¿Cuál fue su ganancia diaria promedio?",
    context: "En este ejemplo, pesó 42 kg al nacimiento y 63 kg después de 28 días. Ambos pesos se tomaron con la misma báscula.",
    options: ["21 kg por día", "1,50 kg por día", "0,75 kg por día"],
    correct: 2, feedback: "Ganó 21 kg en 28 días. Al dividir 21 entre 28 obtienes 0,75 kg por día. Una serie de pesajes permite ver cómo cambia su crecimiento con el tiempo.",
    retry: "Primero resta el peso inicial del final. Después divide la ganancia de peso entre los 28 días.",
    action: "Ganancia diaria calculada: 0,75 kg/día", source: sources.calfGrowth,
  },
  {
    day: "Preparación para el destete", question: "¿Cómo harías la transición?",
    context: "La ternera está sana y lleva varios días con un consumo de iniciador estable y adecuado para su plan de crianza.",
    options: ["Reducir la leche de forma gradual y observar cuánto iniciador come", "Retirar toda la leche por su edad, sin revisar el consumo"],
    correct: 0, feedback: "El consumo sostenido de iniciador orienta la decisión. Reducir la leche por etapas facilita el aumento del consumo de alimento sólido.",
    retry: "La edad por sí sola aporta poca información. Revisa el consumo de iniciador y planifica una reducción gradual de la leche.",
    action: "Destete gradual planificado", source: sources.calfWeaning,
  },
  {
    day: "Después del destete", question: "¿Qué conviene seguir registrando?",
    options: ["Solo el número de arete", "Consumo de alimento y agua, peso y observaciones"],
    correct: 1, feedback: "Seguir el consumo, el crecimiento y el comportamiento ayuda a evaluar cómo se adapta la ternera después de retirar la leche.",
    retry: "El registro individual sigue siendo útil después del destete. Anota qué come y bebe, cómo crece y cualquier cambio de comportamiento.",
    action: "Seguimiento después del destete programado", source: sources.calfGrowth,
  },
];


export const calfGuide = [
  {
    stage: "Al nacer",
    title: "Identificación y calostro",
    body: "Vincula el arete con la fecha de nacimiento, la madre y el peso inicial. El calostro aporta inmunoglobulinas, principalmente IgG, que la ternera absorbe con mayor eficiencia durante las primeras horas.",
    observation: "Anota la hora de la primera toma y la cantidad que consumió.",
    source: sources.calf,
  },
  {
    stage: "Durante la lactancia",
    title: "Leche, agua e iniciador",
    body: "El agua de bebida se ofrece por separado de la leche. Introducir pequeñas porciones de iniciador fresco desde los primeros días favorece la fermentación ruminal. El butirato producido por los microbios estimula el desarrollo de las papilas del rumen.",
    observation: "Registra cuánto iniciador ofreciste y qué cantidad quedó. Limpia el recipiente del agua cuando se ensucie.",
    source: sources.calfRumen,
  },
  {
    stage: "Todos los días",
    title: "Alojamiento y bienestar",
    body: "Una cama seca ayuda a conservar el calor y da una superficie cómoda para descansar. La renovación del aire ayuda a retirar humedad y amoníaco. El área de descanso debe quedar protegida de corrientes directas.",
    observation: "Revisa la cama, los utensilios y la disposición de la ternera para comer, beber y levantarse.",
    source: sources.calfHousing,
  },
  {
    stage: "Transición al alimento sólido",
    title: "Destete y seguimiento",
    body: "El consumo sostenido de iniciador orienta la preparación para el destete. La reducción gradual de la leche permite observar si la ternera compensa con alimento sólido. Después del destete, sigue registrando el consumo y el crecimiento.",
    observation: "Compara el consumo de iniciador de varios días y registra cómo cambia tras reducir la leche.",
    source: sources.calfWeaning,
  },
];
