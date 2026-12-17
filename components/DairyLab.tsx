"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, ChartNoAxesCombined, ChevronLeft,
  ChevronRight, Droplet, LayoutDashboard, Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen, Sprout,
} from "lucide-react";
import MilkChart, { type Band, type ChartKind, type Marker, type Series } from "./MilkChart";
import { DryLessons, EventLog, ReferenceData, ReproductionLessons } from "./MilkLessons";
import {
  calendarDate, clamp, daysUntilCalving, dryOffDay, formatValue, ingredientKeys,
  ingredients, initialScenarios, metrics, milkKilogramsToLiters, phaseName, rationProfile, simulate,
  type Day, type Metric, type MilkEvent, type Scenario,
} from "./milkModel";

const views = [
  { id: "overview", label: "Resumen", icon: LayoutDashboard },
  { id: "production", label: "Producción", icon: Droplet },
  { id: "nutrition", label: "Nutrición", icon: Sprout },
  { id: "reproduction", label: "Reproducción", icon: Activity },
  { id: "dry", label: "Secado", icon: CalendarDays },
  { id: "health", label: "Salud y registros", icon: ChartNoAxesCombined },
  { id: "data", label: "Datos de referencia", icon: BookOpen },
] as const;
type View = typeof views[number]["id"];

const descriptions: Record<View, string> = {
  overview: "Sigue la lactancia, el consumo y el peso de una vaca virtual desde el preparto hasta la siguiente lactancia.",
  production: "Explora cómo el pico y la persistencia cambian el rendimiento diario y acumulado.",
  nutrition: "Compara ingredientes, materia seca y el balance de energía durante la lactancia.",
  reproduction: "Relaciona el comportamiento durante el celo con la ovulación, las hormonas y el calendario reproductivo.",
  dry: "Mueve el inicio del período seco y revisa el calendario del siguiente parto.",
  health: "Ubica acontecimientos en la curva y contrasta el rendimiento simulado con tus observaciones.",
  data: "Consulta los tiempos de referencia de la lactancia, el secado y la reproducción.",
};

const storageKey = "boviworld-laboratorio-lechero-v1";
const firstDay = -21;
const periods = [
  { days: 0, label: "Ciclo completo" }, { days: 120, label: "120 días" },
  { days: 60, label: "60 días" }, { days: 30, label: "30 días" },
];

function Slider({ label, value, min, max, step = 1, unit = "", onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (value: number) => void;
}) {
  return <label className="milk-slider"><span>{label}<strong>{formatValue(value, step < 1 ? 2 : 0)}{unit ? " " + unit : ""}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))}/>
  </label>;
}

function RationEditor({ scenario, onUpdate }: { scenario: Scenario; onUpdate: (value: Partial<Scenario>) => void }) {
  const [after, setAfter] = useState(false);
  const ration = after ? scenario.changedRation : scenario.ration;
  const profile = rationProfile(ration);
  return <article className="milk-card milk-wide milk-lesson">
    <span className="milk-kind">Oferta de alimento</span><h3>Composición de la ración</h3>
    <div className="milk-switches" aria-label="Ración a editar">
      <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Ración inicial</button>
      <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>Ración posterior</button>
    </div>
    {after && <Slider label="Día del cambio (0 = sin cambio)" value={scenario.changeDay} min={0}
      max={Math.min(250, dryOffDay(scenario) - 1)} onChange={changeDay => onUpdate({ changeDay })}/>}
    <div className="milk-table-wrap"><table className="milk-table">
      <thead><tr><th>Alimento</th><th>Oferta (kg fresco/día)</th><th>MS (%)</th><th>Proteína (% MS)</th><th>FDN (% MS)</th><th>ENL (Mcal/kg MS)</th></tr></thead>
      <tbody>{ingredientKeys.map(key => {
        const item = ingredients[key];
        return <tr key={key}><th scope="row">{item.name}</th>
          <td><input aria-label={item.name + " en kg fresco por día"} type="number" step=".5" min={0} max={80}
            value={ration[key]} onChange={e => {
              const updated = { ...ration, [key]: clamp(Number(e.target.value), 0, 80) };
              if (after) onUpdate({ changedRation: updated }); else onUpdate({ ration: updated });
            }}/></td>
          <td>{formatValue(item.dm * 100, 0)}</td><td>{formatValue(item.protein * 100, 1)}</td>
          <td>{formatValue(item.fiber * 100, 1)}</td><td>{formatValue(item.energy, 2)}</td></tr>;
      })}</tbody>
    </table></div>
    <div className="milk-ration-bar" aria-label="Proporciones de materia seca de los ingredientes">
      {profile.dm > 0 && ingredientKeys.filter(key => ration[key] > 0).map(key => {
        const share = ration[key] * ingredients[key].dm / profile.dm * 100;
        return <span key={key} style={{ flexBasis: share + "%", background: ingredients[key].color }}
          title={ingredients[key].name + " · " + formatValue(share, 1) + " % de la MS"}/>;
      })}
    </div>
    <div className="milk-ration-legend">{ingredientKeys.filter(key => ration[key] > 0).map(key => <span key={key}>
      <i style={{ background: ingredients[key].color }}/>{ingredients[key].name} {formatValue(ration[key] * ingredients[key].dm / profile.dm * 100, 0)} %
    </span>)}</div>
    <p>Oferta total de {formatValue(profile.dm, 1)} kg MS/día y {formatValue(profile.energy, 1)} Mcal/día de energía neta de lactancia. MS es materia seca y FDN es fibra detergente neutro.</p>
    <a href="#anatomia/digestivo" className="milk-source">Explorar rumen y retículo en Anatomía<ArrowUpRight size={14}/></a>
  </article>;
}

function metricSeries(points: Day[], fields: Metric[], boundaries?: readonly number[]): Series[] {
  return fields.map(key => {
    const asVolume = key === "milk" || key === "total";
    return {
      name: metrics[key].name,
      color: metrics[key].color,
      points: points.map(row => ({ x: row.day, y: asVolume ? milkKilogramsToLiters(row[key]) : row[key] })),
      stepDays: boundaries,
    };
  });
}

function pointAt(rows: Day[], day: number) {
  return rows[clamp(day - firstDay, 0, rows.length - 1)];
}

function lactationPeak(rows: Day[], scenario: Scenario) {
  return rows.slice(-firstDay, dryOffDay(scenario) - firstDay)
    .reduce((best, point) => point.milk > best.milk ? point : best, pointAt(rows, 0));
}

export default function DairyLab() {
  const [view, setView] = useState<View>("overview");
  const [scenarios, setScenarios] = useState(initialScenarios);
  const [scenarioId, setScenarioId] = useState("A");
  const [records, setRecords] = useState<MilkEvent[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [savedLocally, setSavedLocally] = useState(true);
  const [day, setDay] = useState(53);
  const [windowSize, setWindowSize] = useState(0);
  const [compact, setCompact] = useState(false);
  const [labExpanded, setLabExpanded] = useState(false);
  const labElement = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!labExpanded) return;
    const panel = labElement.current;
    let native = document.fullscreenElement === panel;
    function handleFullscreen() {
      if (document.fullscreenElement === panel) native = true;
      else if (native && !document.fullscreenElement) setLabExpanded(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !native && !panel?.querySelector(".milk-dialog[open]")) setLabExpanded(false);
    }
    document.addEventListener("fullscreenchange", handleFullscreen);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreen);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [labExpanded]);

  function toggleLabFullscreen() {
    const panel = labElement.current;
    if (!panel) return;
    if (labExpanded) {
      if (document.fullscreenElement === panel) void document.exitFullscreen().catch(() => {});
      setLabExpanded(false);
      return;
    }
    setLabExpanded(true);
    if (document.fullscreenEnabled && panel.requestFullscreen) void panel.requestFullscreen().catch(() => {});
  }
  const [grouping, setGrouping] = useState(1);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored) as { scenarios?: Scenario[]; records?: MilkEvent[] };
        if (parsed.scenarios?.length && parsed.scenarios.every(item => item.ration && item.changedRation && item.id)) setScenarios(parsed.scenarios);
        if (Array.isArray(parsed.records)) setRecords(parsed.records);
      }
    } catch { setSavedLocally(false); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ scenarios, records }));
    } catch { setSavedLocally(false); }
  }, [loaded, scenarios, records]);

  const scenario = scenarios.find(item => item.id === scenarioId) ?? scenarios[0];
  const results = simulate(scenario);
  const next = daysUntilCalving(scenario);
  const dry = dryOffDay(scenario);
  const lactationBoundaries = [0, dry, next];
  const lastDay = next + 21;
  const currentDay = clamp(day, firstDay, lastDay);
  const current = pointAt(results, currentDay);
  const peak = lactationPeak(results, scenario);
  const total = pointAt(results, next - 1).total;
  const windowStart = windowSize ? clamp(currentDay - Math.floor(windowSize / 2), firstDay, lastDay - windowSize) : firstDay;
  const domain = [windowStart, windowSize ? windowStart + windowSize : lastDay] as const;
  const eventRecords = records.filter(item => item.scenario === scenario.id);
  const markers: Marker[] = [
    { x: 0, label: "Parto y calostro" }, { x: peak.day, label: "Pico de leche" }, { x: scenario.conception, label: "Concepción simulada" },
    { x: dry, label: "Secado" }, { x: next, label: "Siguiente parto estimado" },
    ...eventRecords.map(item => ({ x: item.day, label: item.type + (item.note ? " · " + item.note : "") })),
  ];
  const bands: Band[] = [
    { start: firstDay, end: 0, label: "Preparto", color: "#f2ead6" },
    { start: dry, end: next - 21, label: "Período seco", color: "#e3efe6" },
    { start: next - 21, end: next, label: "Preparto", color: "#f2ead6" },
  ];
  const observed = eventRecords.filter(item => item.measuredMilk !== null);
  const observedSeries: Series[] = observed.length ? [{
    name: "Leche observada", color: "#9a5028", mark: true,
    points: observed.map(item => ({ x: item.day, y: milkKilogramsToLiters(item.measuredMilk ?? 0) })),
  }] : [];
  const timeProps = { xLabel: "Día desde el parto", domain, markers, bands, selected: currentDay, onSelect: setDay };

  function update(values: Partial<Scenario>) {
    setScenarios(previous => previous.map(item => {
      if (item.id !== scenario.id) return item;
      const updated = { ...item, ...values };
      updated.changeDay = Math.min(updated.changeDay, dryOffDay(updated) - 1);
      return updated;
    }));
  }

  function chart(key: Metric, note: string, options?: { wide?: boolean; kind?: ChartKind; measurement?: boolean }) {
    return <MilkChart key={key} title={metrics[key].name} unit={metrics[key].unit} {...timeProps}
      wide={options?.wide} kind={options?.kind} series={[...metricSeries(results, [key], key === "milk" ? lactationBoundaries : undefined), ...(options?.measurement ? observedSeries : [])]} note={note}/>;
  }

  function temporalTools() {
    return <div className="milk-time">
      <div className="milk-time-header"><div><strong>{phaseName(currentDay, scenario)}</strong><span>Día {currentDay} · {calendarDate(scenario.calving, currentDay)}</span></div>
        <div className="milk-time-actions">
          <button className="milk-icon" type="button" aria-label="Mover vista hacia atrás" onClick={() => setDay(clamp(currentDay - (windowSize || 14), firstDay, lastDay))}><ChevronLeft size={18}/></button>
          <select aria-label="Amplitud del eje temporal" value={windowSize} onChange={e => setWindowSize(Number(e.target.value))}>
            {periods.map(item => <option key={item.days} value={item.days}>{item.label}</option>)}
          </select>
          <button className="milk-icon" type="button" aria-label="Mover vista hacia delante" onClick={() => setDay(clamp(currentDay + (windowSize || 14), firstDay, lastDay))}><ChevronRight size={18}/></button>
        </div>
      </div>
      <input aria-label="Día del ciclo productivo" aria-valuetext={"Día " + currentDay + ", " + phaseName(currentDay, scenario)}
        type="range" min={firstDay} max={lastDay} value={currentDay} onChange={e => setDay(Number(e.target.value))}/>
      <div className="milk-time-marks">
        {[{ day: 0, label: "Parto" }, { day: peak.day, label: "Pico" }, { day: scenario.conception, label: "Concepción" },
          { day: dry, label: "Secado" }, { day: next, label: "Siguiente parto" }].map(item =>
          <button key={item.label} type="button" aria-pressed={item.day === currentDay} onClick={() => setDay(item.day)}>{item.label} <span>· {item.day} d</span></button>)}
      </div>
    </div>;
  }

  let panel: ReactNode;
  switch (view) {
    case "overview":
      panel = <>
        <div className="milk-kpis milk-wide" aria-label="Indicadores del ciclo">
          <div><small>Leche en el día {currentDay}</small><strong>{formatValue(milkKilogramsToLiters(current.milk), 1)} <span>{metrics.milk.unit}</span></strong></div>
          <div><small>Pico simulado</small><strong>{formatValue(milkKilogramsToLiters(peak.milk), 1)} <span>{metrics.milk.unit}</span></strong><small>Día {peak.day}</small></div>
          <div><small>Leche del primer ciclo</small><strong>{formatValue(milkKilogramsToLiters(total))} <span>{metrics.total.unit}</span></strong></div>
          <div><small>Lactancia / período seco</small><strong>{dry} / {scenario.dryDays} <span>días</span></strong></div>
        </div>
        {temporalTools()}
        <section className="milk-wide milk-summary-heading"><h3>Ciclo productivo completo</h3></section>
        {chart("milk", "La producción sube tras el parto, alcanza el pico y desciende hasta el secado. La zona sombreada al final del ciclo muestra el período seco y el preparto.", { wide: true, measurement: true })}
        {chart("intake", "El consumo aumenta durante las primeras semanas. Su trayectoria se retrasa frente a la curva de leche en el escenario base.")}
        {chart("weight", "El perfil ilustra la movilización de reservas al comienzo de la lactancia y su recuperación gradual.")}
        {chart("condition", "La condición corporal representa las reservas del animal en una escala de 1 a 5.")}
        {chart("balance", "Diferencia simulada entre la energía aportada y la demanda. Los valores por debajo de cero ilustran un déficit.")}
      </>;
      break;
    case "production": {
      const grouped = grouping === 1 ? results : results.filter(row => row.day >= 0 && row.day < dry && row.day % grouping === 0)
        .map(row => {
          const rows = results.slice(row.day - firstDay, Math.min(row.day + grouping, dry) - firstDay);
          return { ...row, milk: rows.reduce((sum, point) => sum + point.milk, 0) / rows.length };
        });
      panel = <>
        {temporalTools()}
        <div className="milk-wide milk-switches" aria-label="Agrupación de leche">{[[1,"Diaria"],[7,"Semanal"],[30,"Cada 30 días"]].map(([value,label]) =>
          <button key={value} type="button" aria-pressed={value === grouping} onClick={() => setGrouping(Number(value))}>{label}</button>)}</div>
        <MilkChart title={grouping === 1 ? "Producción diaria" : "Promedio de leche por intervalo"} unit={metrics.milk.unit} {...timeProps} wide
          series={[...metricSeries(grouped, ["milk"], grouping === 1 ? lactationBoundaries : undefined), ...(grouping === 1 ? observedSeries : [])]}
          note="La altura y el momento del pico pueden modificarse de forma independiente. La persistencia describe cuánto rendimiento conserva la vaca después del pico."/>
        {chart("total", "Suma de la leche simulada del primer ciclo. El total se mantiene durante el período seco.", { kind: "area" })}
        <article className="milk-card milk-lesson">
          <h3>Referencia de 305 días</h3><p className="milk-big-value">{formatValue(pointAt(results, 304).total)} <span>kg</span></p>
          <p>Masa de leche simulada durante los primeros 305 días. Para expresar la producción en litros, se usa una densidad aproximada de 1,03 kg/L.</p>
        </article>
        <MilkChart title="Componentes producidos" unit="kg/día" {...timeProps} wide series={metricSeries(results, ["fatYield","proteinYield"], lactationBoundaries)}
          note="Estimación por la cantidad de leche en kg y porcentajes de ejemplo del escenario. La composición de una muestra individual varía durante la lactancia."/>
      </>;
      break;
    }
    case "nutrition":
      panel = <>
        {temporalTools()}
        <MilkChart title="Aporte y demanda de energía" unit="Mcal/día" {...timeProps} wide series={metricSeries(results, ["energy","demand"])}
          note="El balance es el aporte de la ración consumida menos una demanda simplificada de mantenimiento, leche y gestación avanzada. El exceso o déficit es ilustrativo."/>
        {chart("balance", "Un balance negativo indica que el aporte simulado queda por debajo de la demanda del escenario.")}
        {chart("intake", "La oferta se convierte a materia seca por ingrediente. El consumo ilustrativo se limita según el momento del ciclo y el peso.")}
        <RationEditor scenario={scenario} onUpdate={update}/>
        {chart("protein", "Proteína cruda aportada a partir de la composición de referencia y la cantidad consumida.")}
        {chart("fiber", "Fibra detergente neutro aportada. Ayuda a describir el aporte fibroso de la dieta.")}
        {chart("efficiency", "Kilogramos de leche por kilogramo de materia seca consumida.")}
        {chart("cost", "Costo ilustrativo del alimento consumido. Los precios usados son supuestos en USD por kg fresco.")}
      </>;
      break;
    case "reproduction":
      panel = <ReproductionLessons scenario={scenario}/>;
      break;
    case "dry":
      panel = <><DryLessons scenario={scenario} onChange={dryDays => update({ dryDays })}/>{temporalTools()}
        {chart("milk", "El cese del ordeño lleva la producción simulada a cero desde el secado hasta el siguiente parto.", { wide: true })}
        {chart("intake", "Perfil de consumo de la vaca seca y las primeras semanas de la nueva lactancia.")}
        {chart("condition", "Evolución ilustrativa de la condición corporal alrededor del secado y el parto.")}</>;
      break;
    case "health":
      panel = <>{temporalTools()}
        {chart("milk", "Las líneas verticales señalan acontecimientos y los puntos muestran registros introducidos. Los acontecimientos sanitarios no modifican automáticamente la simulación.", { wide: true, measurement: true })}
        <EventLog key={scenario.id} scenario={scenario} records={eventRecords} selectDay={setDay}
          onAdd={event => setRecords(previous => [...previous, event])} onRemove={id => setRecords(previous => previous.filter(item => item.id !== id))}/></>;
      break;
    case "data":
      panel = <ReferenceData/>;
      break;
  }

  return <section className={"milk-lab" + (labExpanded ? " milk-lab-viewport" : "")} ref={labElement}>
    <aside className={"milk-sidebar" + (compact ? " milk-compact" : "")}>
      <div className="milk-sidebar-head"><span>Laboratorio lechero</span>
        <button className="milk-icon" type="button" aria-expanded={!compact} aria-label={compact ? "Expandir menú" : "Plegar menú"} onClick={() => setCompact(!compact)}>
          {compact ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}
        </button></div>
      <nav aria-label="Secciones de producción lechera">{views.map(({ id, label, icon: Icon }) =>
        <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => {
          setView(id);
          if (labExpanded) labElement.current?.scrollTo({ top: 0, behavior: "instant" });
          else window.scrollTo({ top: 0, behavior: "instant" });
        }} title={label}>
          <Icon size={18}/><span>{label}</span>
        </button>)}</nav>
      <a href="#inicio" className="milk-sidebar-home"><ArrowRight size={16}/><span>Volver a inicio</span></a>
    </aside>
    <div className="milk-workspace">
      <div className="milk-header"><div><span className="milk-kind">{views.find(item => item.id === view)?.label} · Producción animal</span>
        <h1>Producción lechera</h1><p>{descriptions[view]}</p></div></div>
      <div className="milk-toolbar">
        <label>Escenario activo<select value={scenario.id} onChange={e => setScenarioId(e.target.value)}>
          {scenarios.map(item => <option key={item.id} value={item.id}>{item.id} · {item.name || "Escenario"} · {item.breed}</option>)}</select></label>
        <span className="milk-data-label">{view === "data" ? "Datos de referencia" : view === "health" ? "Simulación y observaciones" : "Simulación educativa"}</span>
        <button className="milk-action milk-lab-expand" type="button" aria-pressed={labExpanded} onClick={toggleLabFullscreen}>
          {labExpanded ? <Minimize2 size={17}/> : <Maximize2 size={17}/>}
          {labExpanded ? "Salir de pantalla completa" : "Ampliar laboratorio"}
        </button>
      </div>
      {!savedLocally && <p className="milk-empty" role="status">El navegador no pudo guardar los cambios de la sesión.</p>}
      <div className="milk-grid" key={view}>{panel}</div>
    </div>
  </section>;
}
