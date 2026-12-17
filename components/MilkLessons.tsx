import { useState, type FormEvent } from "react";
import { ArrowUpRight, Plus, Trash2 } from "lucide-react";
import MilkChart from "./MilkChart";
import {
  breedRecords, calendarDate, daysUntilCalving, dryOffDay, ecuadorRecords, eventTypes,
  formatValue, milkSources, type MilkEvent, type Scenario,
} from "./milkModel";

export function MilkSource({ source }: { source: { name: string; url: string } }) {
  return <a className="milk-source" href={source.url} target="_blank" rel="noreferrer">{source.name}<ArrowUpRight size={14}/></a>;
}

const estrousPhases = [
  { start: -10, end: 0, label: "Antes del celo", className: "before",
    text: "Puede aumentar la actividad. La vaca olfatea, se acerca a otras vacas o intenta montarlas. Estas señales ayudan a observarla con más atención." },
  { start: 0, end: 18, label: "Celo de pie", className: "standing",
    text: "El signo más característico es quedarse quieta al recibir una monta. La duración cambia entre animales. En este esquema se toman 18 horas como referencia." },
  { start: 18, end: 40, label: "Después del celo", className: "after",
    text: "Deja de aceptar la monta. En este ejemplo la ovulación se ubica aproximadamente entre las horas 28 y 30, unas 10–12 horas después del final del celo." },
] as const;

const reproductiveTiming = {
  Horas: [
    ["Antes del celo", "6–10 horas antes", "Pueden aparecer señales de actividad y acercamiento."],
    ["Celo de pie", "18 horas de referencia", "Merck reporta un rango de 6–24 horas para bovinos."],
    ["Ovulación", "10–12 h después del final", "Equivale a las horas 28–30 en el esquema de 18 horas de celo."],
  ],
  Días: [
    ["Ciclo estral", "21 días de referencia", "La duración, la expresión del celo y el momento de ovulación varían."],
    ["Días abiertos", "Del parto a la concepción", "En el laboratorio se ajustan con el control Día de concepción."],
    ["Gestación", "280 días en el ejercicio", "Es una duración de referencia para calcular el intervalo entre partos."],
  ],
  Semanas: [
    ["Pico de leche", "4–10 semanas", "Rango descrito en el material de clase. La figura muestra un ejemplo cercano a 7–8 semanas."],
    ["Transición", "3 semanas antes y después del parto", "Aumenta la demanda energética y se adapta el consumo."],
  ],
  Meses: [
    ["Lactancia de referencia", "305 días", "Período usado para comparar registros estandarizados."],
    ["Ciclo productivo de ejemplo", "≈ 12 meses", "El escenario base dura 365 días, con 305 de lactancia y 60 de período seco."],
  ],
} as const;

function hormoneCurve(name: string, color: string, anchors: number[]) {
  return { name, color, points: anchors.map((y, i) => ({ x: i, y })) };
}

const hormones = [
  hormoneCurve("Progesterona", "#7a4b8d", [5,6,12,24,40,60,72,82,88,92,94,94,92,91,88,84,75,54,30,12,6,5]),
  hormoneCurve("Estradiol", "#a65b27", [93,52,21,12,11,16,28,31,21,14,13,19,25,24,16,13,19,34,51,67,85,93]),
  hormoneCurve("LH", "#176851", [100,19,8,8,8,10,9,9,8,9,10,9,9,8,9,8,9,9,10,15,36,100]),
  hormoneCurve("FSH", "#236695", [42,54,48,35,24,17,24,40,53,47,34,20,19,32,52,43,28,19,22,26,34,42]),
];

export function ReproductionLessons({ scenario }: { scenario: Scenario }) {
  const [hour, setHour] = useState(8);
  const [scale, setScale] = useState<keyof typeof reproductiveTiming>("Horas");
  const current = estrousPhases.find(phase => hour >= phase.start && hour < phase.end) ?? estrousPhases[2];
  return <>
    <article className="milk-card milk-wide milk-lesson">
      <div className="milk-card-head"><div><span className="milk-kind">Diapositiva 8 · Esquema horario</span><h3>Línea temporal del celo bovino</h3></div></div>
      <p>La hora 0 representa el inicio del celo de pie. Recorre el cronograma para identificar qué signos se pueden observar antes y después.</p>
      <div className="milk-estrus">
        <div className="milk-estrus-track">
          {estrousPhases.map(phase => <button type="button" key={phase.label} className={phase.className}
            aria-pressed={current.label === phase.label} onClick={() => setHour(Math.round((phase.start + phase.end) / 2))}
          >{phase.label}</button>)}
          <i aria-hidden="true" style={{ left: (hour + 10) * 2 + "%" }}/>
        </div>
        <div className="milk-hour-axis"><span>−10 h</span><span>0 h</span><span>18 h</span><span>40 h</span></div>
        <label className="milk-slider"><span>Hora respecto al inicio del celo <strong>{hour} h</strong></span>
          <input type="range" min={-10} max={40} step={1} value={hour} onChange={e => setHour(Number(e.target.value))}/>
        </label>
      </div>
      <div className="milk-detail"><strong>{hour >= 28 && hour <= 30 ? "Ovulación aproximada" : current.label}</strong><p>{current.text}</p></div>
      <MilkSource source={milkSources.heat}/> <MilkSource source={milkSources.cycle}/>
    </article>
    <MilkChart title="Hormonas del ciclo estral" xLabel="Día del ciclo" unit="Escala relativa" series={hormones} domain={[0,21]} yDomain={[0,100]} wide
      note="Curvas esquemáticas. El estradiol sube cerca del celo, el pico de LH precede a la ovulación y la progesterona aumenta con el cuerpo lúteo. Las ondas de FSH acompañan el desarrollo folicular."/>
    <article className="milk-card milk-wide milk-lesson">
      <h3>Tiempos de referencia</h3>
      <div className="milk-switches" aria-label="Escala temporal">{(Object.keys(reproductiveTiming) as (keyof typeof reproductiveTiming)[]).map(item =>
        <button key={item} type="button" aria-pressed={item === scale} onClick={() => setScale(item)}>{item}</button>)}</div>
      <dl className="milk-time-table">{reproductiveTiming[scale].map(([title, value, note]) =>
        <div key={title}><dt>{title}<strong>{value}</strong></dt><dd>{note}</dd></div>)}</dl>
      <div className="milk-detail"><strong>Calendario del escenario</strong>
        <p>Parto {calendarDate(scenario.calving, 0)} · Concepción simulada {calendarDate(scenario.calving, scenario.conception)} · Siguiente parto estimado {calendarDate(scenario.calving, daysUntilCalving(scenario))}.</p>
      </div>
      <details className="milk-explain"><summary>Detección, inseminación y transferencia de embriones</summary>
        <p>La observación de montas, la pintura de cola y los sensores de actividad aportan señales complementarias. La inseminación deposita semen en el aparato reproductor de la vaca. En la transferencia de embriones, una receptora recibe un embrión de una donante. El seguimiento reproductivo distingue también el retorno al celo de la confirmación de gestación.</p>
      </details>
    </article>
  </>;
}

const dryStages = [
  { title: "Secado", text: "El último ordeño marca el fin de la lactancia del ejemplo. La glándula mamaria comienza a adaptarse al cese del ordeño." },
  { title: "Período seco", text: "Durante el período seco ocurre la involución mamaria y se prepara la siguiente lactancia. Se vigilan la alimentación, la condición corporal y la salud de la ubre." },
  { title: "Preparto", text: "En las últimas tres semanas se intensifican los cambios de la transición. En esta etapa se forma el calostro y continúa el desarrollo fetal." },
  { title: "Nuevo parto", text: "Comienza una nueva lactancia. El calostro aporta inmunoglobulinas al ternero y la demanda energética de la madre aumenta." },
];

export function DryLessons({ scenario, onChange }: { scenario: Scenario; onChange: (days: number) => void }) {
  const [stage, setStage] = useState(0);
  const next = daysUntilCalving(scenario);
  const dry = dryOffDay(scenario);
  const lactationShare = dry / next * 100;
  return <article className="milk-card milk-wide milk-lesson">
    <span className="milk-kind">Diapositiva 16 · Planificación</span><h3>Del último ordeño al siguiente parto</h3>
    <p>Ajusta la duración del período seco y observa dónde cambia el último ordeño con la fecha estimada de parto fija.</p>
    <label className="milk-slider"><span>Duración del período seco <strong>{scenario.dryDays} días</strong></span>
      <input type="range" min={30} max={90} step={5} value={scenario.dryDays} onChange={e => onChange(Number(e.target.value))}/>
    </label>
    <div className="milk-dry-track" aria-label={dry + " días de lactancia y " + scenario.dryDays + " días de período seco"}>
      <div style={{ width: lactationShare + "%" }}>Lactancia · {dry} d</div><div>Seco · {scenario.dryDays} d</div>
    </div>
    <div className="milk-milestones">
      <div><small>Parto inicial</small><strong>{calendarDate(scenario.calving, 0)}</strong></div>
      <div><small>Inicio del secado</small><strong>Día {dry} · {calendarDate(scenario.calving, dry)}</strong></div>
      <div><small>Siguiente parto estimado</small><strong>Día {next} · {calendarDate(scenario.calving, next)}</strong></div>
    </div>
    <div className="milk-switches" aria-label="Etapas del período seco">
      {dryStages.map((item, i) => <button type="button" key={item.title} aria-pressed={i === stage} onClick={() => setStage(i)}>{item.title}</button>)}
    </div>
    <div className="milk-detail"><strong>{dryStages[stage].title}</strong><p>{dryStages[stage].text}</p></div>
    <MilkSource source={milkSources.dry}/>
  </article>;
}

export function EventLog({ scenario, records, selectDay, onAdd, onRemove }: {
  scenario: Scenario; records: MilkEvent[]; selectDay: (day: number) => void;
  onAdd: (event: MilkEvent) => void; onRemove: (id: string) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const day = Number(fields.get("day"));
    const measured = String(fields.get("measured") ?? "");
    const type = String(fields.get("type")) as MilkEvent["type"];
    if (!eventTypes.includes(type) || !Number.isInteger(day) || day < -21 || day > daysUntilCalving(scenario) + 21) return;
    onAdd({
      id: crypto.randomUUID(), scenario: scenario.id, day, type,
      note: String(fields.get("note")).trim(), measuredMilk: measured ? Number(measured) : null,
    });
    selectDay(day);
    form.reset();
  }
  return <article className="milk-card milk-wide milk-lesson">
    <span className="milk-kind">Registros introducidos</span><h3>Cuaderno de acontecimientos</h3>
    <p>Registra lo que sucedió en el escenario seleccionado. Las observaciones con leche medida aparecen sobre la curva simulada como puntos independientes.</p>
    <form className="milk-event-form" onSubmit={submit}>
      <label>Día desde el parto<input name="day" type="number" min={-21} max={daysUntilCalving(scenario) + 21} defaultValue={90} required/></label>
      <label>Tipo de acontecimiento<select name="type">{eventTypes.map(type => <option key={type}>{type}</option>)}</select></label>
      <label>Leche observada (kg/día)<input name="measured" type="number" min={0} max={150} step=".1" placeholder="Opcional"/></label>
      <label className="milk-event-note">Observación<input name="note" maxLength={180} placeholder="Describe lo observado"/></label>
      <button className="milk-action" type="submit"><Plus size={16}/>Agregar al registro</button>
    </form>
    {records.length ? <ul className="milk-event-list">{[...records].sort((a,b) => a.day - b.day).map(item => <li key={item.id}>
      <button type="button" onClick={() => selectDay(item.day)}><strong>Día {item.day} · {item.type}</strong>
        <small>{calendarDate(scenario.calving, item.day)}{item.measuredMilk === null ? "" : " · " + formatValue(item.measuredMilk, 1) + " kg/día"}</small>
        {item.note && <span>{item.note}</span>}</button>
      <button type="button" className="milk-icon" aria-label={"Quitar registro del día " + item.day + " (" + item.type + ")"} onClick={() => onRemove(item.id)}><Trash2 size={16}/></button>
    </li>)}</ul> : <p className="milk-empty">Todavía no hay acontecimientos registrados en este escenario.</p>}
    <details className="milk-explain"><summary>Cómo interpretar los cambios de salud</summary>
      <p>Mastitis, cetosis, acidosis ruminal e hipocalcemia tienen causas y signos distintos. Los datos de leche, consumo y actividad ayudan a seguir cambios. Los tratamientos se guardan como observaciones: su efecto requiere datos y evaluación veterinaria.</p>
    </details>
    <MilkSource source={milkSources.transition}/>
  </article>;
}

export function OfficialRecords() {
  const breedLabels = breedRecords.map(item => item.breed);
  return <>
    <MilkChart title="Leche por lactancia y raza" unit="kg/305 días" xLabel="Estados Unidos · CDCB 2020" kind="bars"
      categoryLabels={breedLabels} domain={[-.5, breedLabels.length - .5]}
      series={[{ name: "Leche estandarizada", color: "#14634c", points: breedRecords.map((record, i) => ({ x: i, y: Math.round(record.pounds * .45359237) })) }]}
      note="Registros de vacas paridas en 2020, ajustados a 305 días, edad madura y dos ordeños diarios. Se convirtieron de libras a kilogramos."/>
    <MilkChart title="Grasa y proteína por raza" unit="%" xLabel="Estados Unidos · CDCB 2020" kind="bars" categoryLabels={breedLabels} domain={[-.5, breedLabels.length - .5]}
      series={[
        { name: "Grasa", color: "#a75e25", points: breedRecords.map((record, i) => ({ x: i, y: record.fat })) },
        { name: "Proteína", color: "#246a9b", points: breedRecords.map((record, i) => ({ x: i, y: record.protein })) },
      ]} note="Porcentajes calculados por el CDCB a partir de rendimientos estandarizados de leche y componentes."/>
    <MilkChart title="Rendimiento lechero en Ecuador" unit="L/vaca ordeñada/día" xLabel="INEC · ESPAC 2025" kind="bars" wide
      categoryLabels={ecuadorRecords.map(item => item.region)} domain={[-.5, ecuadorRecords.length - .5]}
      series={[{ name: "Litros por vaca ordeñada", color: "#14634c", points: ecuadorRecords.map((record, i) => ({ x: i, y: Math.round(record.liters / record.cows * 10) / 10 })) }]}
      note="Cociente entre la producción diaria de leche y el número de vacas ordeñadas de la tabla 3. Los valores describen regiones de Ecuador y el agregado nacional."/>
    <div className="milk-record-sources milk-wide"><MilkSource source={milkSources.breeds}/><MilkSource source={milkSources.ecuador}/></div>
  </>;
}
