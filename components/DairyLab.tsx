"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, ChevronLeft,
  ChevronRight, Droplet, LayoutDashboard, Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen, RotateCcw, Sprout,
} from "lucide-react";
import MilkChart, { type Band, type ChartKind, type Marker, type Series } from "./MilkChart";
import { DryLessons, ReferenceData, ReproductionLessons } from "./MilkLessons";
import {
  calendarDate, clamp, daysUntilCalving, dryOffDay, formatValue, ingredientKeys,
  ingredients, metrics, milkKilogramsToLiters, phaseName, rationProfile, referenceCycle, simulate, standardScenario,
  type Day, type Metric, type Ration, type Scenario,
} from "./milkModel";

const views = [
  { id: "overview", label: "Resumen", icon: LayoutDashboard },
  { id: "production", label: "Producción", icon: Droplet },
  { id: "nutrition", label: "Nutrición", icon: Sprout },
  { id: "reproduction", label: "Reproducción", icon: Activity },
  { id: "dry", label: "Secado", icon: CalendarDays },
  { id: "data", label: "Datos de referencia", icon: BookOpen },
] as const;
type View = typeof views[number]["id"];

const descriptions: Record<View, string> = {
  overview: "Sigue la lactancia, el consumo y el peso de una vaca virtual desde el preparto hasta la siguiente lactancia.",
  production: "Explora cómo el pico y la persistencia cambian el rendimiento diario y acumulado.",
  nutrition: "Arma la ración y observa cómo cambian el consumo de nutrientes y las curvas de producción de leche.",
  reproduction: "Identifica las señales del celo y descubre cómo se relacionan con las hormonas y la ovulación.",
  dry: "Sigue las etapas desde el último ordeño hasta el siguiente parto.",
  data: "Consulta los tiempos de referencia de la lactancia, el secado y la reproducción.",
};

const storageKey = "boviworld-laboratorio-lechero-v1";
const firstDay = -21;
const initialCycleTime = { day: 53, windowSize: 0 };
const initialDryTime = { day: 305, windowSize: 0 };
const periods = [
  { days: 0, label: "Ciclo completo" }, { days: 120, label: "120 días" },
  { days: 60, label: "60 días" }, { days: 30, label: "30 días" },
];

function RationEditor({ ration, onUpdate }: { ration: Ration; onUpdate: (value: Ration) => void }) {
  const profile = rationProfile(ration);
  const offered = ingredientKeys.reduce((amount, key) => amount + ration[key], 0);
  const rationItems = ingredientKeys.filter(key => ration[key] > 0);
  return <article className="milk-card milk-wide milk-lesson milk-ration-editor">
    <h3>Composición de la ración</h3>
    <p>Ajusta cuánto alimento se ofrece al día. La materia seca es lo que queda del alimento cuando se quita el agua.</p>
    <dl className="milk-ration-totals">
      <div><dt>Alimento ofrecido, con su agua</dt><dd>{formatValue(offered, 1)} <span>kg/día</span></dd></div>
      <div><dt>Materia seca ofrecida</dt><dd>{formatValue(profile.dm, 1)} <span>kg MS/día</span></dd></div>
      <div><dt>Proteína cruda ofrecida</dt><dd>{formatValue(profile.protein, 1)} <span>kg/día</span></dd></div>
    </dl>
    <div className="milk-table-wrap"><table className="milk-table">
      <caption>Ración</caption>
      <thead><tr>
        <th scope="col">Alimento</th>
        <th scope="col">Cantidad ofrecida <small>kg/día, incluida el agua del alimento</small></th>
        <th scope="col">Materia seca <small>% del alimento</small></th>
        <th scope="col">Proteína cruda <small>% de la materia seca</small></th>
        <th scope="col">Fibra en detergente neutro <small>% de la materia seca</small></th>
        <th scope="col">Energía neta de lactancia <small>Mcal/kg de materia seca</small></th>
      </tr></thead>
      <tbody>{ingredientKeys.map(key => {
        const item = ingredients[key];
        return <tr key={key}><th scope="row">{item.name}</th>
          <td><input aria-label={"Cantidad de " + item.name.toLowerCase() + " ofrecida en kg por día"} type="number" step=".5" min={0} max={80}
            value={ration[key]} onChange={e => {
              const updated = { ...ration, [key]: clamp(Number(e.target.value), 0, 80) };
              onUpdate(updated);
            }}/></td>
          <td>{formatValue(item.dm * 100)}</td><td>{formatValue(item.protein * 100, 1)}</td>
          <td>{formatValue(item.fiber * 100, 1)}</td><td>{formatValue(item.energy, 2)}</td></tr>;
      })}</tbody>
    </table></div>
    {profile.dm > 0 && <section className="milk-ration-shares">
      <h4>¿Qué aporta cada alimento a la materia seca?</h4>
      <div className="milk-ration-bar" aria-hidden="true">{rationItems.map(key =>
        <span key={key} style={{ flexBasis: ration[key] * ingredients[key].dm / profile.dm * 100 + "%", background: ingredients[key].color }}/>)}
      </div>
      <ul className="milk-ration-legend">{rationItems.map(key => <li key={key}>
        <i style={{ background: ingredients[key].color }}/>{ingredients[key].name} <strong>{formatValue(ration[key] * ingredients[key].dm / profile.dm * 100, 1)} %</strong>
      </li>)}</ul>
    </section>}
    <p className="milk-chart-note">La fibra en detergente neutro mide la fracción fibrosa de las paredes celulares de las plantas. La energía neta de lactancia expresa la energía del alimento disponible para producir leche. Los valores de la tabla son de referencia.</p>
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
  const [activeScenario, setActiveScenario] = useState(standardScenario);
  const savedData = useRef<Record<string, unknown>>({});
  const [loaded, setLoaded] = useState(false);
  const [savedLocally, setSavedLocally] = useState(true);
  const [cycleTime, setCycleTime] = useState(initialCycleTime);
  const [dryTime, setDryTime] = useState(initialDryTime);
  const [dryDays, setDryDays] = useState<number>(referenceCycle.dryDays);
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

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored) as Record<string, unknown> & { scenarios?: Scenario[] };
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          savedData.current = parsed;
          const savedScenario = Array.isArray(parsed.scenarios) ? parsed.scenarios.find(item => item?.id === "A") : undefined;
          if (savedScenario?.ration) {
            const fallback = standardScenario();
            const ration = { ...fallback.ration };
            for (const ingredient of ingredientKeys) {
              const amount = savedScenario.ration[ingredient];
              if (Number.isFinite(amount)) ration[ingredient] = clamp(amount, 0, 80);
            }
            setActiveScenario({ ...fallback, ration });
          }
        }
      }
    } catch { setSavedLocally(false); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...savedData.current, scenarios: [activeScenario] }));
    } catch { setSavedLocally(false); }
  }, [loaded, activeScenario]);


  const inDryView = view === "dry";
  const scenario = inDryView ? { ...activeScenario, dryDays } : activeScenario;
  const { day, windowSize } = inDryView ? dryTime : cycleTime;
  const setTime = inDryView ? setDryTime : setCycleTime;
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
  const markers: Marker[] = [
    { x: 0, label: "Parto y calostro" }, { x: peak.day, label: "Pico de leche" }, { x: scenario.conception, label: "Concepción simulada" },
    { x: dry, label: "Secado" }, { x: next, label: "Siguiente parto estimado" },
  ];
  const bands: Band[] = [
    { start: firstDay, end: 0, label: "Preparto", color: "#f2ead6" },
    { start: dry, end: next - 21, label: "Período seco", color: "#e3efe6" },
    { start: next - 21, end: next, label: "Preparto", color: "#f2ead6" },
  ];
  function setDay(value: number) {
    setTime(previous => ({ ...previous, day: value }));
  }

  function updateDryDays(value: number) {
    setDryDays(value);
    setDryTime(previous => ({ ...previous, day: next - value }));
  }

  const timeProps = { xLabel: "Día desde el parto", domain, markers, bands, selected: currentDay, onSelect: setDay };

  function updateRation(ration: Ration) {
    setActiveScenario(previous => ({ ...previous, ration }));
  }

  function resetValues() {
    setActiveScenario(standardScenario());
    setDryDays(referenceCycle.dryDays);
    setCycleTime(initialCycleTime);
    setDryTime(initialDryTime);
  }

  function chart(key: Metric, note: string, options?: { wide?: boolean; kind?: ChartKind }) {
    return <MilkChart key={key} title={metrics[key].name} unit={metrics[key].unit} {...timeProps}
      wide={options?.wide} kind={options?.kind} series={metricSeries(results, [key], key === "milk" ? lactationBoundaries : undefined)} note={note}/>;
  }

  function temporalTools() {
    return <div className="milk-time">
      <div className="milk-time-header"><div><strong>{phaseName(currentDay, scenario)}</strong><span>Día {currentDay} · {calendarDate(scenario.calving, currentDay)}</span></div>
        <div className="milk-time-actions">
          <button className="milk-icon" type="button" aria-label="Mover vista hacia atrás" onClick={() => setDay(clamp(currentDay - (windowSize || 14), firstDay, lastDay))}><ChevronLeft size={18}/></button>
          <select aria-label="Amplitud del eje temporal" value={windowSize} onChange={e => setTime(previous => ({ ...previous, windowSize: Number(e.target.value) }))}>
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

  const activeView = views.find(item => item.id === view) ?? views[0];
  const ActiveIcon = activeView.icon;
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
        {chart("milk", "La producción sube tras el parto, alcanza el pico y desciende hasta el secado. La zona sombreada al final del ciclo muestra el período seco y el preparto.", { wide: true })}
        {chart("intake", "El consumo aumenta durante las primeras semanas. Su trayectoria se retrasa frente a la curva de leche en el escenario base.")}
        {chart("weight", "El perfil ilustra la movilización de reservas al comienzo de la lactancia y su recuperación gradual.")}
        {chart("condition", "La condición corporal representa las reservas del animal en una escala de 1 a 5.", { wide: true })}
      </>;
      break;
    case "production": {
      panel = <>
        {temporalTools()}
        <MilkChart title="Producción diaria" unit={metrics.milk.unit} {...timeProps} wide
          series={metricSeries(results, ["milk"], lactationBoundaries)}
          note="El pico indica cuándo se obtiene el mayor volumen diario. La persistencia describe cuánto se mantiene el rendimiento después del pico."/>
        {chart("total", "Suma de la leche simulada del primer ciclo. El total se mantiene durante el período seco.", { kind: "area", wide: true })}
        <MilkChart title="Componentes producidos" unit="kg/día" {...timeProps} wide series={metricSeries(results, ["fatYield","proteinYield"], lactationBoundaries)}
          note="Estimación por la cantidad de leche en kg y porcentajes de ejemplo del escenario. La composición de una muestra individual varía durante la lactancia."/>
      </>;
      break;
    }
    case "nutrition":
      panel = <>
        <RationEditor ration={scenario.ration} onUpdate={updateRation}/>
        {temporalTools()}
        <MilkChart title="Producción de leche según la ración" unit={metrics.milk.unit} {...timeProps} wide
          series={metricSeries(results, ["milk"], lactationBoundaries)}
          note="Compara cómo se mueve la curva al editar las cantidades. El modelo didáctico ajusta la producción según la energía y la proteína que la vaca puede consumir."/>
        {chart("intake", "Cantidad estimada de alimento que consume la vaca cada día, descontando el agua.", { wide: true })}
        {chart("protein", "Proteína cruda aportada a partir de la composición de referencia y la cantidad consumida.")}
        {chart("fiber", "Cantidad estimada de fibra en detergente neutro que consume la vaca cada día.")}
        {chart("efficiency", "Kilogramos de leche por kilogramo de materia seca consumida.")}
        {chart("cost", "Costo ilustrativo del alimento consumido. Los precios usados son supuestos en USD por kg fresco.")}
      </>;
      break;
    case "reproduction":
      panel = <ReproductionLessons scenario={scenario}/>;
      break;
    case "dry":
      panel = <><DryLessons scenario={scenario} onChange={updateDryDays}/>{temporalTools()}
        {chart("milk", "El cese del ordeño lleva la producción simulada a cero desde el secado hasta el siguiente parto.", { wide: true })}
        {chart("intake", "Perfil de consumo de la vaca seca y las primeras semanas de la nueva lactancia.")}
        {chart("condition", "Evolución ilustrativa de la condición corporal alrededor del secado y el parto.")}</>;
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
      <div className="milk-header"><div><span className="milk-kind">{activeView.label} · Producción animal</span>
        <h1>Producción lechera</h1><p>{descriptions[view]}</p></div><span className="milk-header-icon" aria-hidden="true"><ActiveIcon size={26}/></span></div>
      <div className="milk-toolbar">
        <div className="milk-active-scenario"><small>Escenario activo</small><strong>{scenario.breed} · {scenario.name}</strong></div>
        {(view === "overview" || view === "nutrition") &&
          <button className="milk-action milk-reset" type="button" onClick={resetValues}>
            <RotateCcw size={16}/>Restablecer valores
          </button>}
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
