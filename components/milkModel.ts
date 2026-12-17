export const milkSources = {
  wood: { name: "P. D. P. Wood · Nature", url: "https://www.nature.com/articles/216164a0" },
  peak: { name: "Penn State Extension · Pico y persistencia", url: "https://extension.psu.edu/evaluating-milk-peak-and-persistency-using-dhia-data-part-2" },
  transition: { name: "University of Minnesota · Vaca en transición", url: "https://extension.umn.edu/agriculture/animals-and-livestock/dairy/transition-dairy-cows" },
  condition: { name: "Penn State Extension · Condición corporal", url: "https://extension.psu.edu/body-condition-in-transition-cows" },
  feed: { name: "Merck Veterinary Manual · Composición de alimentos", url: "https://www.merckvetmanual.com/multimedia/table/dry-matter-energy-crude-protein-fiber-and-nonfiber-carbohydrate-concentrations-of-some-feedstuffs-commonly-fed-to-dairy-cattle" },
  heat: { name: "McGill University · Comportamiento en celo", url: "https://www.mcgill.ca/research/files/research/dc-a-4a_heat_cycle_signs_and_conception_rates_of_dairy_cattle.pdf" },
  cycle: { name: "Merck Veterinary Manual · Ciclo reproductivo", url: "https://www.merckvetmanual.com/multimedia/table/features-of-the-reproductive-cycle" },
  dry: { name: "Penn State Extension · Manejo de la transición", url: "https://extension.psu.edu/what-does-current-research-tell-us-about-transition-cow-management" },
  breeds: { name: "CDCB · Lactancias estandarizadas por raza", url: "https://queries.uscdcb.com/publish/dhi/current/lapg.html" },
  ecuador: { name: "INEC · ESPAC 2025, tabla 3", url: "https://www.ecuadorencifras.gob.ec/documentos/web-inec/Estadisticas_agropecuarias/espac/2025/Boletin_tenico_ESPAC_2025.pdf#page=16" },
} as const;

export const metrics = {
  milk: { name: "Leche diaria", unit: "kg/día", color: "#14634c", decimals: 1 },
  total: { name: "Leche acumulada", unit: "kg", color: "#14634c", decimals: 0 },
  intake: { name: "Consumo de materia seca", unit: "kg MS/día", color: "#246a9b", decimals: 1 },
  weight: { name: "Peso corporal", unit: "kg", color: "#906922", decimals: 0 },
  condition: { name: "Condición corporal", unit: "puntos (1–5)", color: "#86589b", decimals: 2 },
  energy: { name: "Energía aportada", unit: "Mcal/día", color: "#246a9b", decimals: 1 },
  demand: { name: "Demanda de energía", unit: "Mcal/día", color: "#a75e25", decimals: 1 },
  balance: { name: "Balance energético", unit: "Mcal/día", color: "#86589b", decimals: 1 },
  protein: { name: "Proteína cruda", unit: "kg/día", color: "#855494", decimals: 2 },
  fiber: { name: "Fibra detergente neutro", unit: "kg/día", color: "#906922", decimals: 2 },
  efficiency: { name: "Eficiencia alimenticia", unit: "kg leche/kg MS", color: "#14634c", decimals: 2 },
  cost: { name: "Costo diario de alimento", unit: "USD/día", color: "#92702c", decimals: 2 },
  costTotal: { name: "Costo acumulado de alimento", unit: "USD", color: "#92702c", decimals: 2 },
  fatYield: { name: "Grasa producida", unit: "kg/día", color: "#a75e25", decimals: 2 },
  proteinYield: { name: "Proteína de la leche producida", unit: "kg/día", color: "#86589b", decimals: 2 },
} as const;

export type Metric = keyof typeof metrics;
export type Day = { day: number } & Record<Metric, number>;
export type BreedName = "Holstein" | "Jersey" | "Pardo Suizo" | "Cruzada / otra";
export type Ingredient = "pasture" | "silage" | "hay" | "corn" | "soy";
export type Ration = Record<Ingredient, number>;
export const ingredients: Record<Ingredient, { name: string; dm: number; energy: number; protein: number; fiber: number; examplePrice: number; color: string }> = {
  pasture: { name: "Pasto fresco", dm: .20, energy: 1.54, protein: .26, fiber: .458, examplePrice: .04, color: "#39836a" },
  silage: { name: "Ensilaje de maíz", dm: .35, energy: 1.45, protein: .088, fiber: .45, examplePrice: .07, color: "#4485a8" },
  hay: { name: "Heno de gramíneas", dm: .84, energy: 1.23, protein: .13, fiber: .58, examplePrice: .23, color: "#b0802d" },
  corn: { name: "Maíz molido", dm: .88, energy: 2.01, protein: .094, fiber: .095, examplePrice: .4, color: "#9a5fa0" },
  soy: { name: "Harina de soya", dm: .89, energy: 2.13, protein: .499, fiber: .15, examplePrice: .56, color: "#a85e45" },
};
export const ingredientKeys = Object.keys(ingredients) as Ingredient[];

export type Scenario = {
  id: string;
  name: string;
  breed: BreedName;
  parity: number;
  calving: string;
  peak: number;
  peakDay: number;
  decline: number;
  initialWeight: number;
  initialCondition: number;
  conception: number;
  dryDays: number;
  changeDay: number;
  response: number;
  ration: Ration;
  changedRation: Ration;
};

export const breedRecords = [
  { breed: "Holstein", pounds: 28023, fat: 3.96, protein: 3.15 },
  { breed: "Jersey", pounds: 20931, fat: 4.82, protein: 3.68 },
  { breed: "Pardo Suizo", pounds: 23245, fat: 4.12, protein: 3.36 },
] as const;

export const ecuadorRecords = [
  { region: "Sierra", liters: 4029739, cows: 462859 },
  { region: "Costa", liters: 932287, cows: 222857 },
  { region: "Amazonía", liters: 187236, cows: 34465 },
  { region: "Nacional", liters: 5153121, cows: 720695 },
] as const;

export const breedExamples: Record<BreedName, { peak: number; initialWeight: number; fat: number; protein: number }> = {
  Holstein: { peak: 42, initialWeight: 650, fat: 3.96, protein: 3.15 },
  Jersey: { peak: 31, initialWeight: 440, fat: 4.82, protein: 3.68 },
  "Pardo Suizo": { peak: 36, initialWeight: 620, fat: 4.12, protein: 3.36 },
  "Cruzada / otra": { peak: 32, initialWeight: 560, fat: 4, protein: 3.3 },
};

const base: Scenario = {
  id: "A", name: "Ración base", breed: "Holstein", parity: 2, calving: "2026-01-01", peak: 42,
  peakDay: 53, decline: 8, initialWeight: 650, initialCondition: 3.25,
  conception: 85, dryDays: 60, changeDay: 0, response: 0,
  ration: { pasture: 18, silage: 34.5, hay: 3, corn: 7, soy: 2 },
  changedRation: { pasture: 18, silage: 34.5, hay: 3, corn: 7, soy: 2 },
};

export function initialScenarios(): Scenario[] {
  const reducedRation = { pasture: 14, silage: 22, hay: 3, corn: 5, soy: 2 };
  return [
    { ...base },
    { ...base, id: "B", name: "Menor oferta de alimento", peak: 33, ration: reducedRation },
    { ...base, id: "C", name: "Cambio de ración", peak: 33, changeDay: 75, response: 12, ration: reducedRation },
  ];
}

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
export const formatValue = (value: number, digits = 0) =>
  value.toLocaleString("es-EC", { maximumFractionDigits: digits, minimumFractionDigits: digits });
export const daysUntilCalving = (scenario: Scenario) => scenario.conception + 280;
export const dryOffDay = (scenario: Scenario) => daysUntilCalving(scenario) - scenario.dryDays;

const dateFormat = new Intl.DateTimeFormat("es-EC", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export function calendarDate(initialDate: string, day: number) {
  const date = new Date(initialDate + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + day);
  return Number.isNaN(date.getTime()) ? "Fecha pendiente" : dateFormat.format(date);
}

export function rationProfile(ration: Ration) {
  return ingredientKeys.reduce((total, key) => {
    const feed = ingredients[key];
    const dm = ration[key] * feed.dm;
    return {
      dm: total.dm + dm,
      energy: total.energy + dm * feed.energy,
      protein: total.protein + dm * feed.protein,
      fiber: total.fiber + dm * feed.fiber,
      price: total.price + ration[key] * feed.examplePrice,
    };
  }, { dm: 0, energy: 0, protein: 0, fiber: 0, price: 0 });
}

export function simulate(scenario: Scenario): Day[] {
  const dryOff = dryOffDay(scenario);
  const nextCalving = daysUntilCalving(scenario);
  const peak = scenario.peakDay;
  const declineFrom = peak + 65;
  const c = -Math.log(1 - scenario.decline / 100) / (30 - peak * Math.log((declineFrom + 30) / declineFrom));
  const b = c * peak;
  const before = rationProfile(scenario.ration);
  const after = rationProfile(scenario.changedRation);
  const composition = breedExamples[scenario.breed];
  let total = 0;
  let costTotal = 0;
  return Array.from({ length: nextCalving + 43 }, (_, i) => {
    const day = i - 21;
    const dry = day < 0 || (day >= dryOff && day < nextCalving);
    const age = day >= nextCalving ? day - nextCalving : day;
    const t = Math.max(1, age);
    const changed = scenario.changeDay > 0 && day >= scenario.changeDay;
    const response = changed ? scenario.response / 100 * (1 - Math.exp(-(day - scenario.changeDay) / 14)) : 0;
    const milk = dry ? 0 : scenario.peak * (t / peak) ** b * Math.exp(c * (peak - t)) * (1 + response);
    const feed = changed ? after : before;
    const daysToCalving = day < 0 ? -day : nextCalving - day;
    const feedCapacity = dry
      ? .51 + .11 * clamp(daysToCalving / 21, 0, 1)
      : .57 + .43 * (1 - Math.exp(-t / 29)) - .17 * clamp((age - 100) / 230, 0, 1);
    const intake = Math.min(feed.dm, scenario.initialWeight * .041 * feedCapacity);
    const rationFraction = feed.dm ? intake / feed.dm : 0;
    const energy = feed.energy * rationFraction;
    const reserves = dry ? 0 : (1 - Math.exp(-t / 32)) * Math.exp(-Math.max(0, t - 65) / 100);
    const weight = scenario.initialWeight - .077 * scenario.initialWeight * reserves;
    const condition = clamp(scenario.initialCondition - .60 * reserves, 1, 5);
    const pregnancyEnergy = day >= scenario.conception + 190 && day < nextCalving
      ? .04 * (day - scenario.conception - 190) : 0;
    const demand = .08 * weight ** .75 + .74 * milk + pregnancyEnergy;
    const cost = feed.price * rationFraction;
    if (day >= 0 && day < nextCalving) {
      total += milk;
      costTotal += cost;
    }
    return {
      day, milk, total, intake, weight, condition, energy, demand, balance: energy - demand,
      protein: feed.protein * rationFraction, fiber: feed.fiber * rationFraction,
      efficiency: intake ? milk / intake : 0,
      cost, costTotal, fatYield: milk * composition.fat / 100, proteinYield: milk * composition.protein / 100,
    };
  });
}

export function phaseName(day: number, scenario: Scenario) {
  const dry = dryOffDay(scenario);
  const next = daysUntilCalving(scenario);
  if (day < 0) return "Preparto";
  if (day === 0) return "Parto y calostro";
  if (day >= next) return day === next ? "Siguiente parto" : "Nueva lactancia";
  if (day === dry) return "Secado";
  if (day >= next - 21) return "Preparto";
  if (day > dry) return "Período seco";
  if (day === scenario.peakDay) return "Pico de referencia";
  if (day < dry / 3) return "Lactancia temprana";
  if (day < dry * 2 / 3) return "Lactancia media";
  return "Lactancia tardía";
}

export const eventTypes = ["Cambio de alimentación", "Estrés térmico", "Cambio de ordeño", "Celo observado", "Inseminación", "Gestación confirmada", "Enfermedad", "Tratamiento registrado", "Secado", "Parto", "Otra observación"] as const;
export type MilkEvent = { id: string; scenario: string; day: number; type: typeof eventTypes[number]; note: string; measuredMilk: number | null };

export const classSections = [
  ["2–7", "Reproducción, ciclo estral y ovulación"],
  ["8–14", "Línea horaria del celo y detección"],
  ["15–18", "Ordeño, curva productiva, pico, persistencia y secado"],
  ["19–20", "Variaciones diarias y registros productivos"],
  ["21–24", "Alimentación, materia seca, rumen y retículo"],
] as const;
