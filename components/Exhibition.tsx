"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Orbit, Activity, ArrowUpRight, ArrowRight, Box, ScanLine, Sprout, Layers3, LibraryBig, MapPin, Menu, X, BookOpen, ChevronRight, Check, GitCompareArrows, RotateCcw, GraduationCap, Scan, Leaf, Play, Pause, ExternalLink, Image as ImageIcon } from "lucide-react";
import { calfGuide, challenges, lessons, sources, type Layer } from "./content";
import { breeds, type Breed, type Photo } from "./breeds";
import { systemLabels } from "./systemLessons";
import { anatomyReferences } from "./anatomyReferences";
const DairyLab = dynamic(() => import("./DairyLab"), { loading: () => <p className="screen" role="status">Cargando el laboratorio lechero…</p> });
const Scene=dynamic(()=>import("./Scene"),{ssr:false,loading:()=> <div className="preparing">Preparando la escena 3D…</div>});
type Page="inicio"|"anatomia"|"crianza"|"razas"|"produccion"|"fuentes";
const nav: {id:Page;label:string}[]=[{id:"inicio",label:"Inicio"},{id:"produccion",label:"Producción lechera"},{id:"anatomia",label:"Anatomía"},{id:"crianza",label:"Crianza"},{id:"razas",label:"Razas"},{id:"fuentes",label:"Biblioteca"}];
const pathways=[
 {id:"produccion",icon:Activity,label:"Laboratorio lechero",title:"Producción lechera",text:"Simula la lactancia, la nutrición y el secado.",image:"holstein.webp"},
 {id:"anatomia",icon:ScanLine,label:"Anatomía 3D",title:"Bajo la piel",text:"Explora la anatomía bovina capa por capa.",image:"plate.webp"},
 {id:"crianza",icon:Sprout,label:"Simulación",title:"Mi primera ternera",text:"Acompáñala del nacimiento al destete.",image:"calf.webp"},
 {id:"razas",icon:Layers3,label:"Atlas de razas",title:"Diversidad lechera",text:"Explora diez razas y compara sus características.",image:"holstein.webp"}
] as const;
type Go=(page:Page)=>void;
function LinkSource({source}:{source:{url:string;name:string}}){return <a className="source-link" href={source.url} target="_blank" rel="noreferrer"><BookOpen size={15}/>{source.name}<ArrowUpRight size={14}/></a>}
function Header({page}:{page:Page}){
  const [open,setOpen]=useState(false);
  return <header className="top"><div className="top-inner">
    <a href="#inicio" className="wordmark" aria-label="BoviWorld 360, inicio"><span className="brand-icon"><Orbit/></span>BoviWorld <em>360°</em></a>
    <nav aria-label="Navegación principal" className={open?"nav expanded":"nav"}>{nav.map(n=><a key={n.id} aria-current={page===n.id?"page":undefined} onClick={()=>setOpen(false)} href={"#"+n.id}>{n.label}</a>)}</nav>
    <div className="institutions"><img src="/media/epn.png" alt="Escuela Politécnica Nacional"/><i/><img src="/media/agroindustria.png" alt="Ingeniería Agroindustrial, Escuela Politécnica Nacional"/></div>
    <button className="hamburger" aria-label={open?"Cerrar menú":"Abrir menú"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
function Footer(){return <footer><span className="foot-brand"><Orbit size={18}/> BoviWorld 360°</span><span>Raúl Rosero · Carrera de Agroindustria</span><a href="#fuentes">Fuentes y créditos <ArrowUpRight size={14}/></a></footer>}
function Home(){
  return <>
    <section className="hero" aria-labelledby="title">
      <div className="hero-wrap"><div className="hero-copy">
        <div className="kicker light"><span/> Introducción a la producción animal</div>
        <h1 id="title">BoviWorld <em>360°</em></h1>
        <p className="hero-lead">El universo de la vaca lechera.</p>
        <p className="hero-desc">Explora su anatomía en 3D, acompaña a una ternera desde su nacimiento y visita Producción lechera para entender la lactancia, la alimentación y el secado.</p>
        <div className="hero-actions"><a href="#anatomia" className="button primary"><Box size={18}/>Explorar en 3D<ArrowRight size={17}/></a><a href="#produccion" className="hero-secondary">Producción lechera <ArrowUpRight size={16}/></a></div>
        <div className="byline"><span className="by-icon"><GraduationCap size={19}/></span><span><strong>Raúl Rosero</strong><small>Carrera de Agroindustria · EPN</small></span></div>
      </div>
      <div className="hero-model"><div className="specimen"><span className="live-dot"/>Holstein <i/> Modelo 3D</div><Scene/><img className="hero-cow" src="/media/cow-pixel-transparent.webp" width={390} height={298} alt=""/></div></div>
      <div className="location"><MapPin size={12}/> Sierra ecuatoriana</div>
    </section>
    <section className="paths"><div className="path-head"><div><div className="kicker"><span/>Exploración guiada</div><h2>Recorridos interactivos</h2></div><a href="#fuentes"><LibraryBig size={16}/> Biblioteca científica <ArrowUpRight size={15}/></a></div>
      <div className="cards">{pathways.map(({id,icon:Icon,label,title,text,image})=><a href={"#"+id} className={"card "+id} key={id}><div className="card-image"><img src={"/media/"+image} alt="" /><span><Icon size={13}/>{label}</span></div><div className="card-copy"><div><h3>{title}</h3><p>{text}</p></div><span className="round"><ArrowUpRight size={19}/></span></div></a>)}</div>
    </section>
  </>;
}
function Intro({path,title,desc}:{path:string;title:string;desc:string}){return <div className="intro"><div className="crumb"><a href="#inicio">Inicio</a><ChevronRight size={13}/>{path}</div><h1>{title}</h1><p>{desc}</p></div>}
const anatomyLayers = { exterior: "Exterior", digestivo: "Digestivo", mamario: "Mamario", ...systemLabels } satisfies Record<Layer, string>;
type AnatomyViewMode = "model" | "plate";

function AnatomyReferencePlate({layer}:{layer:Layer}) {
  const figures=anatomyReferences[layer];
  const [index,setIndex]=useState(0);
  const figure=figures[index];
  return <figure className="anatomy-plate">
    <div className="anatomy-reference-header">
      {figures.length>1 ? <label>
        <span>Imagen de referencia</span>
        <select value={index} onChange={event=>setIndex(Number(event.target.value))}>
          {figures.map(({title},i)=><option value={i} key={title}>{title}</option>)}
        </select>
      </label> : <h3>{figure.title}</h3>}
      <a className="anatomy-original" href={figure.source} target="_blank" rel="noreferrer">
        Ver original <ArrowUpRight size={14} aria-hidden="true"/>
      </a>
    </div>
    <div className="anatomy-reference-image">
      <img src={figure.src} alt={figure.title}/>
    </div>
    <figcaption>
      <p>{figure.caption}</p>
      <small>{figure.credit}{figure.license && <>
        {" · "}<a href={figure.license.url} target="_blank" rel="noreferrer">{figure.license.label}</a>
      </>}</small>
    </figcaption>
  </figure>;
}


const anatomyModes = [
  { id:"model", label:"Modelo 3D", icon:Box },
  { id:"plate", label:"Lámina 2D", icon:ImageIcon },
] as const;

function AnatomyPage({layer,setLayer}:{layer:Layer;setLayer:(l:Layer)=>void}){
  const [step,setStep]=useState(0);
  const [isolated,setIsolated]=useState(false);
  const [mode,setMode]=useState<AnatomyViewMode>("model");
  const entries=lessons[layer];
  const lesson=entries[step] ?? entries[0];

  function changeLayer(next:Layer) {
    setStep(0);
    setIsolated(false);
    setLayer(next);
  }

  return <section className="screen">
    <Intro path="Anatomía" title="Bajo la piel" desc="Elige un sistema y estudia sus estructuras en el modelo 3D o en la lámina 2D."/>
    <div className="lab">
      <div className="lab-view anatomy-visual">
        <div className="anatomy-view-tabs" role="tablist" aria-label="Vista de anatomía">
          {anatomyModes.map(({id,label,icon:Icon})=><button type="button" role="tab" key={id}
            id={`anatomy-tab-${id}`} aria-controls={`anatomy-view-${id}`}
            tabIndex={mode===id?0:-1} aria-selected={mode===id} onClick={()=>setMode(id)}
            onKeyDown={event=>{
              if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
              event.preventDefault();
              const next=event.key==="Home"?"model":event.key==="End"?"plate":id==="model"?"plate":"model";
              setMode(next);
              document.getElementById(`anatomy-tab-${next}`)?.focus();
            }}>
            <Icon size={15} aria-hidden="true"/>{label}
          </button>)}
        </div>
        <div role="tabpanel" id="anatomy-view-model" aria-labelledby="anatomy-tab-model"
          className="anatomy-view-panel" hidden={mode!=="model"}>
          {mode==="model" && <Scene layer={layer} step={step} isolated={isolated}/>}
        </div>
        <div role="tabpanel" id="anatomy-view-plate" aria-labelledby="anatomy-tab-plate"
          className="anatomy-view-panel anatomy-plate-panel" hidden={mode!=="plate"}>
          {mode==="plate" && <AnatomyReferencePlate key={layer} layer={layer}/>}
        </div>
      </div>
      <div className="lab-panel">
        <div className="kicker"><span/>Atlas anatómico</div>
        <div className="tabs anatomy-tabs" role="group" aria-label="Capas anatómicas">
          {(Object.keys(anatomyLayers) as Layer[]).map(id=><button aria-pressed={layer===id}
            key={id} onClick={()=>changeLayer(id)}>{anatomyLayers[id]}</button>)}
        </div>
        <div className="step-list" role="group" aria-label="Estructuras del sistema">
          {entries.map((entry,i)=><button key={entry.title} onClick={()=>setStep(i)}
            aria-pressed={step===i}>{entry.title}</button>)}
        </div>
        <article className="lesson" aria-live="polite">
          <h2>{lesson.title}</h2>
          <p>{lesson.body}</p>
          <LinkSource source={lesson.source}/>
        </article>
        {layer==="exterior" && <div className="anatomy-actions">
          <button type="button" className="button outline" onClick={()=>changeLayer(step===0?"digestivo":"mamario")}>
            {step===0?"Ver sistema digestivo":"Ver sistema mamario"} <ArrowRight size={16}/>
          </button>
        </div>}
        {layer!=="exterior" && <div className="anatomy-actions">
          {mode==="model" && <button type="button" className="button outline" aria-pressed={isolated}
            onClick={()=>setIsolated(!isolated)}>{isolated?"Mostrar sistema":"Aislar estructura"}</button>}
          <button type="button" className="button outline" onClick={()=>setStep((step+1)%entries.length)}>
            {step===entries.length-1?"Volver a la primera estructura":"Siguiente estructura"} <ArrowRight size={16}/>
          </button>
        </div>}
      </div>
    </div>
  </section>;
}


type CareState = { name: string; tag: string; started: boolean; step: number; completed: boolean };

const emptyCare: CareState = { name: "", tag: "", started: false, step: 0, completed: false };

function CalfGuide() {
  return <section className="calf-guide" aria-labelledby="calf-guide-title">
    <h2 id="calf-guide-title">Guía de crianza de la ternera</h2>
    <div className="calf-guide-grid">
      {calfGuide.map(topic => <article key={topic.title} className="calf-guide-card">
        <p className="calf-guide-stage">{topic.stage}</p>
        <h3>{topic.title}</h3>
        <p>{topic.body}</p>
        <p className="calf-guide-observation"><strong>Qué observar.</strong> {topic.observation}</p>
        <LinkSource source={{ url: topic.source.url, name: topic.source.title }}/>
      </article>)}
    </div>
    <aside className="calf-log" aria-labelledby="calf-log-title">
      <div>
        <h3 id="calf-log-title">Qué anotar en la ficha de la ternera</h3>
        <p>Usa una fila por fecha para el mismo arete. Registra edad, peso en kg, leche y agua consumidas, iniciador ofrecido y sobrante, y observaciones sobre el apetito y la actividad. Para comparar pesajes, usa la misma báscula y un momento similar respecto a la alimentación.</p>
      </div>
      <div className="calf-formula">
        <h4>Ganancia diaria de peso</h4>
        <p><strong>(Peso final − peso inicial) ÷ días entre pesajes</strong></p>
        <p>Si pasó de 45 a 59 kg en 20 días, ganó <strong>0,70 kg por día</strong>.</p>
        <LinkSource source={{ url: sources.calfGain.url, name: sources.calfGain.name }}/>
      </div>
    </aside>
  </section>;
}


function CalfPage({care,update}:{care:CareState;update:(data:CareState)=>void}) {
  const [answer,setAnswer] = useState<number|null>(null);
  const total = challenges.length;
  const question = challenges[Math.min(care.step,total-1)];
  const correct = answer === question.correct;
  const count = care.completed ? total : care.step + (correct ? 1 : 0);
  const isLast = care.step === total-1;

  function nextStep() {
    setAnswer(null);
    update({ ...care, step: care.step+1, completed: isLast });
  }

  return <section className="screen">
    <Intro path="Crianza" title="Mi primera ternera" desc="Decide cómo cuidar a tu ternera desde el nacimiento hasta después del destete."/>
    <div className="lab">
      <div className="lab-view calf-view">
        <span className="lab-label"><Sprout size={15}/>{care.name||"Ternera"} · Crianza</span>
        <Scene calf tag={care.tag} care={count}/>
      </div>
      <div className="lab-panel">
        {!care.started ? <form onSubmit={event=>{
          event.preventDefault();
          if(care.name.trim() && care.tag.trim())update({...care,name:care.name.trim(),tag:care.tag.trim(),started:true});
        }}>
          <div className="kicker"><span/>Ficha de la ternera</div>
          <h2>Conoce a tu ternera</h2>
          <label>Nombre<input required maxLength={30} pattern=".*\S.*" placeholder="Ej. Luna"
            value={care.name} onChange={e=>update({...care,name:e.target.value})}/></label>
          <label>Número de arete<input required maxLength={16} pattern=".*\S.*" placeholder="Ej. EC-001"
            value={care.tag} onChange={e=>update({...care,tag:e.target.value})}/></label>
          <button type="submit" className="button green">Comenzar la crianza <ArrowRight size={16}/></button>
        </form> : <>
          <div className="care-progress">
            <label htmlFor="care-completion">{count} de {total} cuidados registrados</label>
            <progress id="care-completion" max={total} value={count}/>
          </div>
          {care.completed ? <>
            <h2>El recorrido de {care.name}</h2>
            <ol className="results">{challenges.map(challenge=>
              <li key={challenge.day}><Check size={16}/><div><strong>{challenge.day}</strong><br/>{challenge.action}</div></li>
            )}</ol>
            <button className="button outline" onClick={()=>{update({...emptyCare});setAnswer(null);}}>
              <RotateCcw size={16}/> Criar otra ternera
            </button>
          </> : <>
            <div className="kicker"><span/>{question.day}</div>
            <h2>{question.question}</h2>
            {question.context && <p className="care-context">{question.context}</p>}
            <div className="options" role="group" aria-label="Opciones de cuidado">
              {question.options.map((value,i)=>
                <button key={value} disabled={correct} aria-pressed={answer===i} onClick={()=>setAnswer(i)}>
                  {value}{answer===i && correct && <Check size={16}/>}
                </button>
              )}
            </div>
            {answer!==null && <div className={correct?"feedback good":"feedback"} role="status">
              {correct?question.feedback:question.retry}
            </div>}
            {correct && <button className="button green" onClick={nextStep}>
              {isLast?"Ver mi recorrido":"Continuar"}<ArrowRight size={16}/>
            </button>}
            <LinkSource source={question.source}/>
          </>}
        </>}
      </div>
    </div>
    <CalfGuide/>
  </section>;
}


function BreedFacts({breed, showOrigin = false}:{breed:Breed; showOrigin?:boolean}) {
  return <dl className="breed-facts">
    {showOrigin && <div><dt>Origen</dt><dd>{breed.origin}</dd></div>}
    <div><dt>Pelaje</dt><dd>{breed.coat}</dd></div>
    <div><dt>Aptitud</dt><dd>{breed.purpose}</dd></div>
    <div><dt>Leche y uso</dt><dd>{breed.milk}</dd></div>
    <div><dt>Rasgos productivos</dt><dd>{breed.management}</dd></div>
    {breed.weight && <div><dt>Peso adulto orientativo</dt><dd>{breed.weight}</dd></div>}
  </dl>;
}

function PhotoCredit({photo}:{photo:Photo}) {
  const licenseUrls: Record<string, string> = {
    "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
    "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
    CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  };
  const license = licenseUrls[photo.license];
  return <small className="breed-credit">
    <a href={photo.page} target="_blank" rel="noreferrer">{photo.author}</a>
    {" · "}{license ? <a href={license} target="_blank" rel="noreferrer">{photo.license}</a> : photo.license}
  </small>;
}

function Breeds() {
  const [compare, setCompare] = useState(false);
  const [selected, setSelected] = useState(breeds[0]);
  const [selection, setSelection] = useState(["holstein", "jersey", "pardo-suizo"]);
  const chosen = selection.flatMap(id => breeds.filter(breed => breed.id === id));

  return <section className="screen">
    <Intro path="Razas" title="Diversidad lechera" desc="Reconoce diez razas por su aspecto y compara su origen y aptitud productiva."/>
    <div className="breed-toolbar">
      {!compare && <div className="tabs" role="group" aria-label="Razas bovinas">
        {breeds.map(breed => <button key={breed.id} aria-pressed={selected.id === breed.id}
          onClick={() => setSelected(breed)}>{breed.name}</button>)}
      </div>}
      <button className="button outline" aria-pressed={compare} onClick={() => setCompare(!compare)}>
        <GitCompareArrows size={16}/>{compare ? "Ver fichas" : "Comparar razas"}
      </button>
    </div>
    {compare ? <>
      <div className="breed-choices">
        {selection.map((id, index) => <label key={index}>
          {index === 2 ? "Tercera raza (opcional)" : `Raza ${index + 1}`}
          <select value={id} onChange={event => {
            const next = event.target.value;
            setSelection(previous => previous.map((value, slot) => slot === index ? next : value));
          }}>
            {index === 2 && <option value="">Sin tercera raza</option>}
            {breeds.filter(breed => breed.id === id || !selection.includes(breed.id)).map(breed =>
              <option key={breed.id} value={breed.id}>{breed.name}</option>
            )}
          </select>
        </label>)}
      </div>
      <div className={`comparison breed-comparison ${chosen.length === 2 ? "breed-comparison-pair" : ""}`}>
        {chosen.map(breed => <article key={breed.id}>
          <img src={"/media/" + breed.photo.file} alt={"Ejemplar de raza " + breed.name}/>
          <h2>{breed.name}</h2>
          <BreedFacts breed={breed} showOrigin/>
          <div className="breed-comparison-credit"><LinkSource source={breed.source}/><PhotoCredit photo={breed.photo}/></div>
        </article>)}
      </div>
    </> : <div className="breed-detail">
      <figure>
        <img src={"/media/" + selected.photo.file} alt={"Ejemplar de raza " + selected.name}/>
        <figcaption><PhotoCredit photo={selected.photo}/></figcaption>
      </figure>
      <article>
        <div className="kicker"><MapPin size={14}/>{selected.origin}</div>
        <h2>{selected.name}</h2>
        <p>{selected.description}</p>
        <BreedFacts breed={selected}/>
        <LinkSource source={selected.source}/>
      </article>
    </div>}
  </section>;
}


const credits=[
 ["Holstein adulta · Grab3D · CC0","https://grab3d.com/models/animals/cow/"],["Ternera · Mint · CC0","https://mint.gg/free-3d-models/calf"],
 ["Fotografía Holstein · Keith Weller, USDA · Dominio público","https://commons.wikimedia.org/wiki/File:Cow_female_black_white.jpg"],["Fotografía de ternera · Roshan Patel, Smithsonian · CC0","https://commons.wikimedia.org/wiki/File:Holstein_Cow_by_Roshan_Patel.jpg"],
 ["Fotografía Jersey · Pranit Anil Kamble · CC0","https://commons.wikimedia.org/wiki/File:Jersey_cow.jpg"],["Fotografía Pardo Suizo · Wikimedia Commons · Dominio público","https://commons.wikimedia.org/wiki/File:Brown_swiss.jpg"],["Escudo EPN · Centro de Multimedios","https://cem.epn.edu.ec/logos_institucionales.html"]];
function Library(){return <section className="screen"><Intro path="Biblioteca" title="Biblioteca científica" desc="Consulta los materiales que sustentan los recorridos de BoviWorld 360."/><div className="sources">{Object.values(sources).map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer"><BookOpen size={21}/><div><small>{s.name}</small><h3>{s.title}</h3></div><ArrowUpRight size={18}/></a>)}</div>
  <details className="credits"><summary>Autoría y créditos visuales</summary><p>Proyecto realizado por Raúl Rosero para Introducción a la Producción Animal, Carrera de Agroindustria, Escuela Politécnica Nacional.</p><p>El autor proporcionó el logo de Ingeniería Agroindustrial. El paisaje de la Sierra y la lámina ilustrativa de portada son imágenes generadas. Los órganos del visor son esquemas didácticos.</p>
  <ul>{credits.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label} <ExternalLink size={12}/></a></li>)}</ul></details></section>}
export default function Exhibition(){
  const [page,setPage]=useState<Page>("inicio");const [layer,setLayer]=useState<Layer>("exterior");const [care,setCare]=useState<CareState>({...emptyCare});
  useEffect(()=>{const read=()=>{const [hash, detail] = window.location.hash.slice(1).split("/");const p=nav.find(n=>n.id===hash)?.id||"inicio";if (p === "anatomia" && detail === "digestivo") setLayer("digestivo");setPage(p);window.scrollTo(0,0);};read();window.addEventListener("hashchange",read);return()=>window.removeEventListener("hashchange",read);},[]);
  return <><a className="skip" href="#content" onClick={e=>{e.preventDefault();document.getElementById("content")?.focus();}}>Ir al contenido</a><Header page={page}/><main tabIndex={-1} id="content">{page==="inicio"?<Home/>:page==="produccion"?<DairyLab/>:page==="anatomia"?<AnatomyPage layer={layer} setLayer={setLayer}/>:page==="crianza"?<CalfPage care={care} update={setCare}/>:page==="razas"?<Breeds/>:<Library/>}</main><Footer/></>;
}
