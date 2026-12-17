import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Download, Maximize2, X } from "lucide-react";
import { formatValue } from "./milkModel";

export type Point = { x: number; y: number };
export type Series = { name: string; color: string; points: Point[]; mark?: boolean; smooth?: boolean; stepDays?: readonly number[] };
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
  controls?: ReactNode;
};

function usePlotSize() {
  const [element, mount] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 820, height: 360 });
  useEffect(() => {
    if (!element) return;
    function measure() {
      if (!element?.clientWidth || !element.clientHeight) return;
      setSize(previous => {
        const { clientWidth: width, clientHeight: height } = element;
        return previous.width === width && previous.height === height ? previous : { width, height };
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return { mount, ...size };
}

function saveFile(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function csvField(value: string | number) {
  return '"' + String(value).replaceAll('"', '""') + '"';
}

function stepFor(span: number, intervals = 5) {
  const raw = span / intervals;
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5, 10].find(n => n >= raw / power) ?? 10) * power;
}

function axis(bounds: Domain, intervals: number) {
  const step = stepFor(bounds[1] - bounds[0] || 1, intervals);
  const start = Math.ceil(bounds[0] / step) * step;
  const length = Math.floor((bounds[1] - start) / step + 1.0001);
  return Array.from({ length }, (_, index) => Number((start + index * step).toPrecision(10)));
}

function plotPoints(points: Point[], steps: readonly number[] = []) {
  return points.flatMap((point, i) => i > 0 && steps.includes(point.x)
    ? [{ x: point.x, y: points[i - 1].y }, point] : [point]);
}

function smoothPath(points: Point[], x: (value: number) => number, y: (value: number) => number) {
  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / (point.x - points[index].x));
  // Keep the interpolation inside the range of neighboring samples.
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1], after = slopes[index];
    if (before === undefined) return after ?? 0;
    if (after === undefined) return before;
    return before * after <= 0 ? 0 : 2 * before * after / (before + after);
  });
  let path = "M " + x(points[0].x) + " " + y(points[0].y);
  points.slice(1).forEach((point, index) => {
    const previous = points[index];
    const third = (point.x - previous.x) / 3;
    path += " C " + x(previous.x + third) + " " + y(previous.y + tangents[index] * third)
      + " " + x(point.x - third) + " " + y(point.y - tangents[index + 1] * third)
      + " " + x(point.x) + " " + y(point.y);
  });
  return path;
}

const tickLabel = (n: number) => formatValue(n, Number.isInteger(n) ? 0 : Number.isInteger(n * 10) ? 1 : 2);

export default function MilkChart(props: ChartProps) {
  const { title, unit, xLabel, note, series, kind = "line", bands = [], markers = [], categoryLabels, wide } = props;
  const [hidden, setHidden] = useState<string[]>([]);
  const [hover, setHover] = useState<number>();
  const [pinned, setPinned] = useState<number>();
  const [exportNote, setExportNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const mainSize = usePlotSize();
  const expandedSize = usePlotSize();
  const mainPlot = useRef<SVGSVGElement>(null);
  const expandedPlot = useRef<SVGSVGElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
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
  const uniqueX = [...new Set(inView.map(p => p.x))].sort((a, b) => a - b);
  const active = hover ?? (props.onSelect ? props.selected : pinned);
  const selected = active === undefined || active < xRange[0] || active > xRange[1]
    ? undefined : uniqueX.reduce<number | undefined>((nearest, current) =>
      nearest === undefined || Math.abs(current - active) < Math.abs(nearest - active) ? current : nearest, undefined);
  const activeLabel = selected === undefined ? "" : categoryLabels?.[selected] ?? tickLabel(selected);
  const visibleBands = bands.filter(band => band.end > xRange[0] && band.start < xRange[1]);
  const bandLegend = [...new Map(visibleBands.map(band => [band.label, band])).values()];
  const selectedMarkers = selected === undefined ? [] : markers.filter(mark => mark.x === selected);

  useEffect(() => {
    if (!expanded) return;
    const panel = viewer.current;
    let native = document.fullscreenElement === panel;
    function updateMode() {
      if (document.fullscreenElement === panel) native = true;
      else if (native) dialog.current?.close();
    }
    document.addEventListener("fullscreenchange", updateMode);
    return () => document.removeEventListener("fullscreenchange", updateMode);
  }, [expanded]);

  function openViewer(fullscreen: boolean) {
    dialog.current?.showModal();
    setExpanded(true);
    setHover(undefined);
    if (fullscreen && !document.fullscreenElement && document.fullscreenEnabled && viewer.current?.requestFullscreen) {
      void viewer.current.requestFullscreen().catch(() => {
        // The full-viewport dialog remains available on browsers that restrict native fullscreen.
      });
    }
  }

  function closeViewer() {
    if (document.fullscreenElement === viewer.current && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    dialog.current?.close();
  }

  function select(x: number) {
    if (props.onSelect) props.onSelect(Math.round(x));
    else setPinned(x);
  }

  function plot(copy: boolean) {
    const { width, height } = copy ? expandedSize : mainSize;
    const narrow = width < 440;
    const yTicks = axis(yRange, Math.max(3, Math.floor((height - 78) / 52)));
    const labelWidth = Math.max(0, ...yTicks.map(value => tickLabel(value).length)) * (narrow ? 6.5 : 7.5);
    const left = Math.max(narrow ? 43 : 64, Math.ceil(labelWidth) + 15);
    const right = width - (narrow ? 12 : 23);
    const top = 33;
    const bottom = height - 45;
    const span = xRange[1] - xRange[0];
    const chartWidth = Math.max(1, right - left);
    const chartHeight = Math.max(1, bottom - top);
    const x = (value: number) => left + chartWidth * (value - xRange[0]) / span;
    const y = (value: number) => top + chartHeight * (1 - (value - yRange[0]) / (yRange[1] - yRange[0]));
    const clip = id + (copy ? "-full" : "-plot");
    const ticks = categoryLabels ? categoryLabels.map((_, i) => i) : axis(xRange, Math.max(3, Math.floor(chartWidth / 98)));
    const lane = chartWidth / Math.max(1, categoryLabels?.length ?? uniqueX.length);
    const barWidth = Math.min(110, lane * .68 / Math.max(shown.length, 1));
    const baseline = y(Math.max(yRange[0], Math.min(0, yRange[1])));

    function dayAt(event: PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) {
      const rect = event.currentTarget.getBoundingClientRect();
      const position = (event.clientX - rect.left) * width / rect.width;
      return position < left - 4 || position > right + 4
        ? undefined : xRange[0] + Math.max(0, Math.min(1, (position - left) / chartWidth)) * span;
    }

    return <svg xmlns="http://www.w3.org/2000/svg" viewBox={"0 0 " + width + " " + height}
      ref={copy ? expandedPlot : mainPlot} aria-label={title + ", " + unit} role="img"
      onPointerLeave={() => setHover(undefined)} onPointerMove={event => setHover(dayAt(event))}
      onClick={event => {
        const value = dayAt(event);
        if (value === undefined || !uniqueX.length) return;
        select(uniqueX.reduce((closest, candidate) => Math.abs(candidate - value) < Math.abs(closest - value) ? candidate : closest));
        setHover(undefined);
      }}>
      <title>{title}</title><desc>{note}</desc>
      <rect width={width} height={height} fill="#fffefa"/>
      <defs><clipPath id={clip}><rect x={left} y={top - 3} width={chartWidth} height={chartHeight + 6}/></clipPath></defs>
      <g fontFamily="DM Sans, system-ui, sans-serif" fontSize={narrow ? 11 : 13} fill="#455e52">
        {visibleBands.map(band => <rect key={band.start + band.label}
          x={x(Math.max(band.start, xRange[0]))} y={top} width={x(Math.min(band.end, xRange[1])) - x(Math.max(band.start, xRange[0]))}
          height={chartHeight} fill={band.color}/>)}
        {yTicks.map(value => <g key={value}>
          <line x1={left} x2={right} y1={y(value)} y2={y(value)} stroke={Math.abs(value) < 1e-8 ? "#a2b8aa" : "#dfe7df"}/>
          <text x={left - 9} y={y(value) + 4} textAnchor="end">{tickLabel(value)}</text>
        </g>)}
        <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="#a2b8aa"/>
        {ticks.map(value => <g key={value}>
          <line x1={x(value)} x2={x(value)} y1={bottom} y2={bottom + 4} stroke="#a2b8aa"/>
          <text x={x(value)} y={bottom + 20} textAnchor="middle">{categoryLabels?.[value] ?? tickLabel(value)}</text>
        </g>)}
        <text x={left} y={17} fontWeight="650">{unit}</text>
        <text x={right} y={height - 6} textAnchor="end">{xLabel}</text>
        <g clipPath={"url(#" + clip + ")"}>
          {selected !== undefined && kind !== "scatter" &&
            <line x1={x(selected)} x2={x(selected)} y1={top} y2={bottom} stroke="#587868" opacity=".52"/>}
          {shown.map((item, index) => {
            const first = item.points[0], last = item.points[item.points.length - 1];
            if (!first) return null;
            if (kind === "bars") return <g key={item.name}>{item.points.map(p => <rect
              key={p.x} x={x(p.x) + (index - shown.length / 2) * barWidth + 2} y={Math.min(baseline, y(p.y))}
              width={Math.max(1, barWidth - 3)} height={Math.abs(y(p.y) - baseline)} rx={3} fill={item.color}
            ><title>{item.name + " · " + formatValue(p.y, 2) + " " + unit}</title></rect>)}</g>;
            if (kind === "scatter" || item.mark) return <g key={item.name}>{item.points.map((p, i) => <circle
              key={i} cx={x(p.x)} cy={y(p.y)} r={item.mark ? 4.7 : 3.1} fill={item.color}
            ><title>{item.name + " · " + formatValue(p.y, 2) + " " + unit}</title></circle>)}</g>;
            if (item.smooth) {
              const path = smoothPath(item.points, x, y);
              return <g key={item.name}>
                {kind === "area" && <path d={path + " L " + x(last.x) + " " + baseline + " H " + x(first.x) + " Z"}
                  fill={item.color} fillOpacity=".13"/>}
                <path d={path} fill="none" stroke={item.color} strokeWidth={copy ? 3.2 : 2.8} strokeLinecap="round"/>
              </g>;
            }
            const xy = plotPoints(item.points, item.stepDays).map(p => x(p.x) + "," + y(p.y)).join(" ");
            return <g key={item.name}>
              {kind === "area" && <polygon points={x(first.x) + "," + baseline + " " + xy + " " + x(last.x) + "," + baseline} fill={item.color} fillOpacity=".12"/>}
              <polyline points={xy} fill="none" stroke={item.color} strokeWidth={copy ? 3.2 : 2.8} strokeLinejoin="round" strokeLinecap="round"/>
            </g>;
          })}
          {selected !== undefined && kind !== "scatter" && shown.map(item => {
            const point = item.points.find(p => p.x === selected);
            return point ? <circle key={item.name} cx={x(point.x)} cy={y(point.y)} r={4.8} fill={item.color} stroke="#fffefa" strokeWidth={2}/> : null;
          })}
        </g>
        {markers.filter(mark => mark.x >= xRange[0] && mark.x <= xRange[1]).map(mark =>
          <path key={mark.x + mark.label} d={"M " + (x(mark.x) - 4) + " " + (top - 8) + " h 8 l -4 6 Z"} fill="#4c7661">
            <title>{mark.label + " · día " + mark.x}</title>
          </path>)}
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
    if (format === "PDF") {
      if (!expanded) {
        openViewer(false);
        requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
      } else window.print();
      return;
    }
    const svgNode = expanded ? expandedPlot.current : mainPlot.current;
    if (!svgNode) return;
    const { width, height } = svgNode.viewBox.baseVal;
    const copy = svgNode.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("width", String(width));
    copy.setAttribute("height", String(height));
    const svg = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" });
    if (format === "SVG") { saveFile(name + ".svg", svg); return; }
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
      {props.controls}
      <div className="milk-chart-key">
        <div className="milk-legend" aria-label="Series de la gráfica">{series.map(item => {
          const symbol = <i className={item.mark ? "milk-series-point" : undefined} style={{ background: item.color }}/>;
          return series.length === 1
            ? <span key={item.name}>{symbol}{item.name}</span>
            : <button key={item.name} type="button" aria-pressed={!hidden.includes(item.name)}
                onClick={() => setHidden(previous => previous.includes(item.name)
                  ? previous.filter(name => name !== item.name) : previous.length < series.length - 1 ? [...previous, item.name] : previous)}
              >{symbol}{item.name}</button>;
        })}</div>
        {bandLegend.length > 0 && <div className="milk-band-key" aria-label="Etapas del ciclo">{bandLegend.map(band =>
          <span key={band.label}><i style={{ background: band.color }}/>{band.label}</span>)}</div>}
      </div>
      <div className="milk-plot" ref={copy ? expandedSize.mount : mainSize.mount}>
        {points.length ? plot(copy) : <p className="milk-empty">No hay valores para mostrar.</p>}
      </div>
      <div className="milk-reading">
        {selected === undefined ? <span>Selecciona un punto para leer sus valores.</span> : <>
          <strong>{xLabel === "Día desde el parto" ? "Día " + activeLabel : activeLabel + " · " + xLabel}</strong>
          {shown.map(item => {
            const point = item.points.find(p => p.x === selected);
            return point ? <span key={item.name}>{item.name} <b>{formatValue(point.y, 2)} {unit}</b></span> : null;
          })}
          {selectedMarkers.map(mark => <span className="milk-reading-event" key={mark.label}>{mark.label}</span>)}
        </>}
      </div>
      {copy && uniqueX.length > 1 && <label className="milk-viewer-slider">
        <span>{xLabel}</span><input type="range" min={0} max={uniqueX.length - 1}
          value={selected === undefined ? 0 : uniqueX.indexOf(selected)} aria-valuetext={activeLabel}
          onChange={event => { setHover(undefined); select(uniqueX[Number(event.target.value)]); }}/>
      </label>}
      <p className="milk-chart-note">{note}</p>
      {exportNote && <p role="status">{exportNote}</p>}
    </>;
  }

  function downloads() {
    return <details className="milk-export"><summary aria-label="Exportar gráfica"><Download size={16}/><span>Exportar</span></summary>
      <div>{(["CSV", "SVG", "PNG", "PDF"] as const).map(format =>
        <button key={format} type="button" onClick={() => exportChart(format)}>{format}</button>)}</div></details>;
  }

  return <article className={"milk-card milk-chart" + (wide ? " milk-wide" : "")}>
    <div className="milk-card-head milk-chart-head"><h3>{title}</h3><div className="milk-chart-actions">{downloads()}
      <button className="milk-icon milk-expand" type="button" aria-label={"Pantalla completa: " + title} onClick={() => openViewer(true)}>
        <Maximize2 size={17}/><span>Pantalla completa</span>
      </button>
    </div></div>
    {chartBody(false)}
    <dialog className="milk-dialog" aria-label={title} ref={dialog} onClose={() => { setExpanded(false); setHover(undefined); }}>
      <div className="milk-chart-viewer" ref={viewer}>
        {expanded && <>
          <div className="milk-card-head milk-chart-head"><h3>{title}</h3><div className="milk-chart-actions">{downloads()}
            <button className="milk-icon milk-expand" type="button" aria-label="Cerrar gráfica ampliada" onClick={closeViewer}><X size={20}/><span>Cerrar</span></button>
          </div></div>
          {chartBody(true)}
        </>}
      </div>
    </dialog>
  </article>;
}
