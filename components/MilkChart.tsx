import { useId, useRef, useState } from "react";
import { Download, Maximize2, X } from "lucide-react";
import { formatValue } from "./milkModel";

export type Point = { x: number; y: number };
export type Series = { name: string; color: string; points: Point[]; dashed?: boolean; mark?: boolean };
export type ChartKind = "line" | "area" | "bars" | "scatter";
export type Band = { start: number; end: number; color: string; label: string };
export type Marker = { x: number; label: string };
type Domain = readonly [number, number];
type ChartProps = {
  title: string;
  unit: string;
  xLabel: string;
  series: Series[];
  note: string;
  kind?: ChartKind;
  domain?: Domain;
  yDomain?: Domain;
  bands?: Band[];
  markers?: Marker[];
  categoryLabels?: readonly string[];
  selected?: number;
  onSelect?: (x: number) => void;
  wide?: boolean;
};

const width = 860, height = 284;
const margin = { left: 63, right: 21, top: 21, bottom: 51 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;

export function saveFile(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function csvField(value: string | number) {
  return '"' + String(value).replaceAll('"', '""') + '"';
}

function stepFor(span: number) {
  const raw = span / 5;
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5, 10].find(n => n >= raw / power) ?? 10) * power;
}

function axis(bounds: Domain) {
  const span = bounds[1] - bounds[0] || 1;
  const step = stepFor(span);
  return Array.from({ length: Math.floor((bounds[1] - Math.ceil(bounds[0] / step) * step) / step + 1.0001) },
    (_, i) => Math.ceil(bounds[0] / step) * step + i * step);
}

export default function MilkChart(props: ChartProps) {
  const { title, unit, xLabel, note, series, kind = "line", bands = [], markers = [], categoryLabels, wide } = props;
  const [hidden, setHidden] = useState<string[]>([]);
  const [hover, setHover] = useState<number>();
  const [exportNote, setExportNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const mainPlot = useRef<SVGSVGElement>(null);
  const expandedPlot = useRef<SVGSVGElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const shown = series.filter(item => !hidden.includes(item.name));
  const points = shown.flatMap(item => item.points);
  const allX = points.map(point => point.x);
  const rawX: Domain = props.domain ?? [Math.min(...allX), Math.max(...allX)];
  const xRange: Domain = allX.length || props.domain
    ? [rawX[0], rawX[0] === rawX[1] ? rawX[1] + 1 : rawX[1]] : [0, 1];
  const inView = points.filter(p => p.x >= xRange[0] && p.x <= xRange[1]);
  const ys = (inView.length ? inView : points).map(point => point.y);
  const includeZero = kind === "bars" || kind === "area";
  const rawMin = ys.length ? Math.min(...ys, ...(includeZero ? [0] : [])) : 0;
  const rawMax = ys.length ? Math.max(...ys, ...(includeZero ? [0] : [])) : 1;
  const yStep = stepFor(rawMax - rawMin || Math.max(Math.abs(rawMax) * .18, 1));
  const yRange: Domain = props.yDomain ?? [
    Math.floor(rawMin / yStep) * yStep - (rawMax === rawMin && !includeZero ? yStep : 0),
    Math.max(Math.ceil(rawMax / yStep) * yStep, Math.floor(rawMin / yStep) * yStep + yStep),
  ];
  const x = (value: number) => margin.left + plotWidth * (value - xRange[0]) / (xRange[1] - xRange[0]);
  const y = (value: number) => margin.top + plotHeight * (1 - (value - yRange[0]) / (yRange[1] - yRange[0]));
  const tickValues = categoryLabels ? categoryLabels.map((_, i) => i) : axis(xRange);
  const uniqueX = [...new Set(inView.map(p => p.x))].sort((a, b) => a - b);
  const active = hover ?? props.selected;
  const selected = active === undefined || active < xRange[0] || active > xRange[1]
    ? undefined : uniqueX.reduce<number | undefined>((nearest, current) =>
      nearest === undefined || Math.abs(current - active) < Math.abs(nearest - active) ? current : nearest, undefined);
  const activeLabel = selected === undefined ? "" : categoryLabels?.[selected] ?? formatValue(selected, Number.isInteger(selected) ? 0 : 1);
  const barCount = Math.max(1, categoryLabels?.length ?? uniqueX.length);
  const lane = plotWidth / barCount;
  const barWidth = Math.min(110, lane * .68 / Math.max(shown.length, 1));

  function plot(copy: boolean) {
    const clip = id + (copy ? "-full" : "-plot");
    return <svg
      xmlns="http://www.w3.org/2000/svg" viewBox={"0 0 " + width + " " + height}
      ref={copy ? expandedPlot : mainPlot}
      aria-label={title + ", " + unit} role="img"
      onPointerLeave={() => setHover(undefined)}
      onPointerMove={event => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const ratio = ((event.clientX - bounds.left) / bounds.width * width - margin.left) / plotWidth;
        if (ratio >= 0 && ratio <= 1) setHover(xRange[0] + ratio * (xRange[1] - xRange[0]));
        else setHover(undefined);
      }}
      onClick={() => { if (selected !== undefined) props.onSelect?.(Math.round(selected)); }}
    >
      <title>{title}</title><desc>{note}</desc>
      <rect width={width} height={height} fill="#fffefa"/>
      <defs><clipPath id={clip}><rect x={margin.left} y={margin.top} width={plotWidth} height={plotHeight}/></clipPath></defs>
      <g fontFamily="DM Sans, system-ui, sans-serif" fontSize="12" fill="#52665b">
        <g clipPath={"url(#" + clip + ")"}>
          {bands.map(band => <g key={band.label}><rect x={x(band.start)} y={margin.top} width={Math.max(0, x(band.end) - x(band.start))} height={plotHeight} fill={band.color}/><title>{band.label}</title></g>)}
        </g>
        {axis(yRange).map(value => <g key={value}>
          <line x1={margin.left} x2={width - margin.right} y1={y(value)} y2={y(value)} stroke={Math.abs(value) < 1e-8 ? "#b1c0b6" : "#e6ebe4"}/>
          <text x={margin.left - 8} y={y(value) + 4} textAnchor="end">{formatValue(value, Number.isInteger(value) ? 0 : 1)}</text>
        </g>)}
        {tickValues.map(value => <g key={value}>
          <line x1={x(value)} x2={x(value)} y1={height - margin.bottom} y2={height - margin.bottom + 4} stroke="#b1c0b6"/>
          <text x={x(value)} y={height - margin.bottom + 20} textAnchor="middle">{categoryLabels?.[value] ?? formatValue(value, Number.isInteger(value) ? 0 : 1)}</text>
        </g>)}
        <text x={margin.left} y={14}>{unit}</text>
        <text x={width - margin.right} y={height - 8} textAnchor="end">{xLabel}</text>
        <g clipPath={"url(#" + clip + ")"}>
          {markers.filter(mark => mark.x >= xRange[0] && mark.x <= xRange[1]).map(mark => <g key={mark.x + mark.label}>
            <line x1={x(mark.x)} x2={x(mark.x)} y1={margin.top} y2={height - margin.bottom} stroke="#819a8b" strokeDasharray="3 5"/>
            <circle cx={x(mark.x)} cy={margin.top + 7} r={4} fill="#fffefa" stroke="#406350" strokeWidth={2}><title>{mark.label}</title></circle>
          </g>)}
          {shown.map((item, index) => {
            const xy = item.points.map(p => x(p.x) + "," + y(p.y));
            const first = item.points[0], last = item.points[item.points.length - 1];
            if (!first) return null;
            if (kind === "bars") return <g key={item.name}>{item.points.map(p => <rect
              key={p.x} x={x(p.x) + (index - shown.length / 2) * barWidth + 2} y={Math.min(y(0), y(p.y))}
              width={Math.max(1, barWidth - 3)} height={Math.abs(y(p.y) - y(0))} rx={3} fill={item.color}
            ><title>{item.name + " · " + formatValue(p.y, 2) + " " + unit}</title></rect>)}</g>;
            if (kind === "scatter" || item.mark) return <g key={item.name}>{item.points.map((p, i) => <circle
              key={i} cx={x(p.x)} cy={y(p.y)} r={item.mark ? 4.7 : 3.1} fill={item.color} fillOpacity={item.mark ? 1 : .54}
            ><title>{item.name + " · " + formatValue(p.y, 2) + " " + unit}</title></circle>)}</g>;
            return <g key={item.name}>
              {kind === "area" && <polygon points={x(first.x) + "," + y(0) + " " + xy.join(" ") + " " + x(last.x) + "," + y(0)} fill={item.color} fillOpacity=".12"/>}
              <polyline points={xy.join(" ")} fill="none" stroke={item.color} strokeWidth={2.45} strokeDasharray={item.dashed ? "7 4" : undefined} strokeLinejoin="round" strokeLinecap="round"/>
            </g>;
          })}
          {selected !== undefined && kind !== "scatter" && <g>
            <line x1={x(selected)} x2={x(selected)} y1={margin.top} y2={height - margin.bottom} stroke="#294d3e" strokeDasharray="4 4"/>
            {shown.map(item => {
              const point = item.points.find(p => p.x === selected);
              return point ? <circle key={item.name} cx={x(point.x)} cy={y(point.y)} r={4} fill={item.color} stroke="#fffefa" strokeWidth={2}/> : null;
            })}
          </g>}
        </g>
      </g>
    </svg>;
  }

  function exportChart(format: "CSV" | "SVG" | "PNG" | "PDF") {
    const name = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
    if (format === "CSV") {
      const rows = [[xLabel, "Serie", unit], ...shown.flatMap(s => s.points
        .filter(p => p.x >= xRange[0] && p.x <= xRange[1])
        .map(p => [categoryLabels?.[p.x] ?? p.x, s.name, Number(p.y.toFixed(4))]))];
      saveFile(name + ".csv", new Blob(["\uFEFF", rows.map(row => row.map(csvField).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
      return;
    }
    const svgNode = expanded ? expandedPlot.current : mainPlot.current;
    if (!svgNode) return;
    const copy = svgNode.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("width", String(width));
    copy.setAttribute("height", String(height));
    const markup = new XMLSerializer().serializeToString(copy);
    const svg = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
    if (format === "SVG") { saveFile(name + ".svg", svg); return; }
    if (format === "PDF") { window.print(); return; }
    const link = URL.createObjectURL(svg);
    const picture = new Image();
    picture.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width * 2;
      canvas.height = height * 2;
      canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(blob => { if (blob) saveFile(name + ".png", blob); else setExportNote("No se pudo generar el PNG."); });
      URL.revokeObjectURL(link);
    };
    picture.onerror = () => { URL.revokeObjectURL(link); setExportNote("No se pudo generar el PNG."); };
    picture.src = link;
  }

  function chartBody(copy: boolean) {
    return <>
      <div className="milk-legend">{series.map(item => <button key={item.name} type="button"
        aria-pressed={!hidden.includes(item.name)} onClick={() => setHidden(previous => previous.includes(item.name)
          ? previous.filter(name => name !== item.name) : previous.length < series.length - 1 ? [...previous, item.name] : previous)}
      ><i style={{ background: item.color }}/>{item.name}</button>)}</div>
      <div className="milk-plot">
        {points.length ? plot(copy) : <p className="milk-empty">No hay valores para mostrar.</p>}
      </div>
      <div className="milk-reading">
        {selected === undefined ? <span>Selecciona un punto para leer sus valores.</span> : <>
          <strong>{categoryLabels ? activeLabel : activeLabel + " · " + xLabel}</strong>
          {shown.map(item => {
            const point = item.points.find(p => p.x === selected);
            return point ? <span key={item.name}>{item.name} · {formatValue(point.y, 2)} {unit}</span> : null;
          })}
          {markers.filter(mark => Math.abs(mark.x - selected) < 1).map(mark => <span key={mark.label}>{mark.label}</span>)}
        </>}
      </div>
      <p className="milk-chart-note">{note}</p>
    </>;
  }

  function downloads() {
    return <details className="milk-export"><summary aria-label="Exportar gráfica"><Download size={16}/><span>Exportar</span></summary>
      <div>{(["CSV", "SVG", "PNG", "PDF"] as const).map(format =>
        <button key={format} type="button" onClick={() => {
          if (format === "PDF" && !expanded) {
            dialog.current?.showModal();
            setExpanded(true);
            requestAnimationFrame(() => window.print());
          } else exportChart(format);
        }}>{format}</button>)}</div></details>;
  }

  return <article className={"milk-card milk-chart" + (wide ? " milk-wide" : "")}>
    <div className="milk-card-head"><h3>{title}</h3><div className="milk-chart-actions">{downloads()}
      <button className="milk-icon" type="button" aria-label={"Ampliar " + title} onClick={() => { dialog.current?.showModal(); setExpanded(true); }}><Maximize2 size={17}/></button>
    </div></div>
    {chartBody(false)}
    {exportNote && <p role="status">{exportNote}</p>}
    <dialog className="milk-dialog" aria-label={title} ref={dialog} onClose={() => { setExpanded(false); setHover(undefined); }}>
      {expanded && <>
        <div className="milk-card-head"><h3>{title}</h3><div className="milk-chart-actions">{downloads()}
          <button className="milk-icon" type="button" aria-label="Cerrar gráfica ampliada" onClick={() => dialog.current?.close()}><X size={21}/></button>
        </div></div>
        {chartBody(true)}
      </>}
    </dialog>
  </article>;
}
