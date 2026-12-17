import { useState } from "react";
import MilkChart from "./MilkChart";
import { calendarDate, daysUntilCalving, dryOffDay, type Scenario } from "./milkModel";

const reproductiveTiming = {
  Horas: [
    ["Antes del celo", "6–10 horas antes", "Pueden aparecer señales de actividad y acercamiento."],
    ["Celo de pie", "18 horas de referencia", "En esta fase la vaca permanece quieta cuando otra la monta."],
    ["Ovulación", "10–12 h después del final", "Equivale a las horas 28–30 en el esquema de 18 horas de celo."],
  ],
  Días: [
    ["Ciclo estral", "21 días de referencia", "La duración, la expresión del celo y el momento de ovulación varían."],
    ["Días abiertos", "Del parto a la concepción", "El intervalo termina cuando comienza la gestación."],
    ["Gestación", "280 días en el ejercicio", "Es una duración de referencia para calcular el intervalo entre partos."],
  ],
  Semanas: [
    ["Pico de leche", "4–10 semanas", "En el ejemplo del ciclo productivo, el pico se sitúa cerca de las 7–8 semanas."],
    ["Transición", "3 semanas antes y después del parto", "Aumenta la demanda energética y se adapta el consumo."],
  ],
  Meses: [
    ["Lactancia de referencia", "305 días", "Período usado para comparar registros estandarizados."],
    ["Ciclo productivo de ejemplo", "≈ 12 meses", "El escenario base dura 365 días, con 305 de lactancia y 60 de período seco."],
  ],
} as const;

type Timing = readonly [process: string, value: string, explanation: string];

function TimingCards({ items }: { items: readonly Timing[] }) {
  return <dl className="milk-reference-grid">
    {items.map(([process, value, explanation]) => <div className="milk-reference-item" key={process}>
      <dt>{process}</dt>
      <dd><strong>{value}</strong><p>{explanation}</p></dd>
    </div>)}
  </dl>;
}

const timingLabels = {
  Horas: "Horas · Celo",
  Días: "Días · Reproducción",
  Semanas: "Semanas · Lactancia",
  Meses: "Meses · Ciclo anual",
} as const;

function hormoneCurve(name: string, color: string, anchors: number[], note: string) {
  return { name, color, smooth: true, points: anchors.map((y, i) => ({ x: i, y })), note };
}

const hormones = [
  hormoneCurve("Progesterona", "#7a4b8d", [5,6,12,24,40,60,72,82,88,92,94,94,92,91,88,84,75,54,30,12,6,5],
    "El nivel sube después de la ovulación a medida que se desarrolla el cuerpo lúteo y cae antes del siguiente celo."),
  hormoneCurve("Estradiol", "#a65b27", [93,52,21,12,11,16,28,31,21,14,13,19,25,24,16,13,19,34,51,67,85,93],
    "El folículo produce estradiol. Su aumento cerca del celo está asociado con la aparición de los signos de celo."),
  hormoneCurve("LH", "#176851", [100,19,8,8,8,10,9,9,8,9,10,9,9,8,9,8,9,9,10,15,36,100],
    "La hormona luteinizante presenta un pico breve antes de la ovulación."),
  hormoneCurve("FSH", "#236695", [42,54,48,35,24,17,24,40,53,47,34,20,19,32,52,43,28,19,22,26,34,42],
    "La hormona foliculoestimulante presenta varias subidas a lo largo del ciclo, ligadas a las ondas de crecimiento folicular."),
];

function HormoneChart() {
  const [hormone, setHormone] = useState(hormones[0]);
  const [day, setDay] = useState(10);
  return <MilkChart title={hormone.name + " durante el ciclo estral"} xLabel="Día del ciclo" unit="Escala relativa"
    series={[hormone]} kind="area" domain={[0, 21]} yDomain={[0, 100]} wide selected={day} onSelect={setDay}
    controls={<div className="milk-switches milk-hormone-switches" role="group" aria-label="Hormona del ciclo estral">
      {hormones.map(item => <button key={item.name} type="button" aria-pressed={item === hormone}
        onClick={() => setHormone(item)}>{item.name}</button>)}
    </div>}
    note={"Curva esquemática. " + hormone.note}/>;
}

export function ReproductionLessons({ scenario }: { scenario: Scenario }) {
  const [scale, setScale] = useState<keyof typeof reproductiveTiming>("Horas");
  return <>
    <article className="milk-card milk-wide milk-lesson milk-learning">
      <h3>Cómo reconocer el celo paso a paso</h3>
      <p>La primera monta que la vaca acepta marca el inicio del celo. Los tiempos son aproximados.</p>
      <ol className="milk-steps">
        <li>
          <span>1 · Antes del celo</span><h4>Se mueve y busca a otras vacas</h4>
          <p>Unas 6–10 horas antes pueden aparecer señales como caminar más, olfatear a otras vacas o intentar montarlas.</p>
        </li>
        <li>
          <span>2 · Durante el celo</span><h4>Se queda quieta al recibir una monta</h4>
          <p>Este es el signo más claro. Las 18 horas de celo son una duración de ejemplo que puede variar entre vacas.</p>
        </li>
        <li>
          <span>3 · Después del celo</span><h4>Deja de aceptar la monta</h4>
          <p>La ovulación puede ocurrir unas 10–12 horas después de que termina el celo de pie. En ese momento el ovario libera un óvulo.</p>
        </li>
      </ol>
    </article>
    <HormoneChart/>
    <article className="milk-card milk-wide milk-lesson">
      <div className="milk-illustrated-heading">
        <div>
          <h3>Tiempos de referencia</h3>
          <p>Consulta cuánto duran las etapas del celo, la gestación y la lactancia.</p>
        </div>
        <img className="milk-sketch" src="/media/cow-balloons.webp" width={76} height={76} alt="" loading="lazy"/>
      </div>
      <div className="milk-switches" role="group" aria-label="Escala temporal">
        {(Object.keys(timingLabels) as (keyof typeof timingLabels)[]).map(item =>
          <button key={item} type="button" aria-pressed={item === scale} onClick={() => setScale(item)}>{timingLabels[item]}</button>)}
      </div>
      <TimingCards items={reproductiveTiming[scale]}/>
      <div className="milk-detail"><strong>Calendario del escenario</strong>
        <p>Parto {calendarDate(scenario.calving, 0)} · Concepción simulada {calendarDate(scenario.calving, scenario.conception)} · Siguiente parto estimado {calendarDate(scenario.calving, daysUntilCalving(scenario))}.</p>
      </div>
      <details className="milk-explain"><summary>Detección, inseminación y transferencia de embriones</summary>
        <p>La observación de montas, la pintura de cola y los sensores de actividad aportan señales complementarias. La inseminación deposita semen en el aparato reproductor de la vaca. En la transferencia de embriones, una receptora recibe un embrión de una donante. El seguimiento reproductivo distingue también el retorno al celo de la confirmación de gestación.</p>
      </details>
    </article>
  </>;
}

export function DryLessons({ scenario, onChange }: { scenario: Scenario; onChange: (days: number) => void }) {
  const next = daysUntilCalving(scenario);
  const dry = dryOffDay(scenario);
  return <article className="milk-card milk-wide milk-lesson milk-learning">
    <h3>Del último ordeño al siguiente parto</h3>
    <p>El secado es el momento en que se deja de ordeñar a la vaca. El período seco es el tiempo que pasa desde ese momento hasta el siguiente parto.</p>
    <ol className="milk-steps">
      <li>
        <span>1 · Día {dry} del ciclo</span><h4>Termina el ordeño</h4>
        <p>La lactancia del ejemplo termina el {calendarDate(scenario.calving, dry)}. A partir de ese día, la gráfica muestra cero litros ordeñados.</p>
      </li>
      <li>
        <span>2 · {scenario.dryDays} días sin ordeño</span><h4>La ubre se prepara</h4>
        <p>El tejido mamario se renueva. En las últimas semanas antes del parto, la vaca forma el calostro para su cría.</p>
      </li>
      <li>
        <span>3 · Día {next} del ciclo</span><h4>Empieza una nueva lactancia</h4>
        <p>El siguiente parto se estima para el {calendarDate(scenario.calving, next)}. La primera secreción de la ubre es el calostro.</p>
      </li>
    </ol>
    <div className="milk-dry-planner">
      <div className="milk-illustrated-heading">
        <div>
          <h4>Prueba con otro período seco</h4>
          <p>Al aumentar los días sin ordeño, el secado empieza antes. El parto estimado sigue en la misma fecha. Este ajuste solo se aplica en Secado.</p>
        </div>
        <img className="milk-sketch milk-sketch-rest" src="/media/cow-rest.webp" width={114} height={58} alt="" loading="lazy"/>
      </div>
      <label className="milk-slider"><span>Días sin ordeño <strong>{scenario.dryDays} días</strong></span>
        <input type="range" min={30} max={90} step={5} value={scenario.dryDays} onChange={e => onChange(Number(e.target.value))}/>
      </label>
      <p className="milk-cycle-summary">Lactancia de <strong>{dry} días</strong> · Período seco de <strong>{scenario.dryDays} días</strong></p>
    </div>
  </article>;
}

const lactationReference = [
  ["Lactancia", "305 días", "Período de referencia para registrar la producción de leche."],
  ["Pico de producción", "4–10 semanas después del parto", "Momento de mayor producción diaria de leche."],
  ["Persistencia", "Descenso mensual de referencia del 7–10 %", "Indica cuánto se mantiene la producción después del pico."],
  ["Período seco", "60 días en el ejemplo", "Intervalo entre el cese del ordeño y el siguiente parto."],
] as const;

const reproductionReference = [
  ["Ciclo estral", "21 días de referencia", "Intervalo aproximado entre dos celos consecutivos."],
  ["Celo de pie", "18 horas en el ejemplo", "Fase en la que la vaca permanece quieta y acepta la monta."],
  ["Ovulación", "Unas 10–12 horas después del celo", "Momento aproximado de liberación del óvulo."],
] as const;

export function ReferenceData() {
  return <article className="milk-card milk-wide milk-lesson milk-learning">
    <div className="milk-illustrated-heading">
      <div>
        <h3>Tiempos del ciclo lechero</h3>
        <p>Consulta las duraciones de referencia de la producción y la reproducción.</p>
      </div>
      <img className="milk-sketch milk-sketch-portrait" src="/media/cow-portrait.webp" width={88} height={88} alt="" loading="lazy"/>
    </div>
    <div className="milk-table-wrap milk-reference-table">
      <table className="milk-table" aria-label="Tiempos del ciclo lechero">
        <thead><tr><th scope="col">Etapa</th><th scope="col">Tiempo de referencia</th><th scope="col">Qué significa</th></tr></thead>
        {([["Lactancia y secado", lactationReference], ["Reproducción", reproductionReference]] as const).map(([group, rows]) =>
          <tbody key={group}>
            <tr className="milk-reference-rowgroup"><th colSpan={3} scope="rowgroup">{group}</th></tr>
            {rows.map(([process, value, explanation]) => <tr key={process}>
              <th scope="row">{process}</th><td><strong>{value}</strong></td><td>{explanation}</td>
            </tr>)}
          </tbody>)}
      </table>
    </div>
  </article>;
}
