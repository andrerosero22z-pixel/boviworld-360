"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef, useState, Suspense } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { useLoader } from "@react-three/fiber";
import { ArrowLeft, ArrowRight, RotateCcw, ZoomIn, ZoomOut, Rotate3d } from "lucide-react";
import type { Layer } from "./content";

import Anatomy from "./Anatomy";
type SceneProps = { calf?:boolean; layer?:Layer; step?:number; isolated?:boolean; tag?:string; care?:number };
type ControlsRef = React.RefObject<OrbitControls | null>;
const cameraPosition = new THREE.Vector3(-3.94, 0.20, .30);

type View = { target: Point; position: Point };
const anatomyViews: Partial<Record<Layer, View>> = {
  mamario: { target: [0,-.30,-.55], position: [1.42,-.24,.08] },
  digestivo: { target: [0,.045,.02], position: [2.43,.42,.78] },
  respiratorio: { target: [0,.20,.51], position: [2.15,.73,1.02] },
  circulatorio: { target: [0,.19,.03], position: [2.8,.57,1.10] },
  reproductivo: { target: [0,-.016,-.65], position: [1.12,.76,-1.50] },
  endocrino: { target: [0,.29,.32], position: [2.63,.56,1.22] },
  inmunitario: { target: [0,.02,0], position: [-3.15,.61,.50] },
  esqueletico: { target: [0,.02,0], position: [-3.85,.74,.66] },
  muscular: { target: [-.085,.01,.04], position: [-3.65,.60,.84] },
  nervioso: { target: [0,.06,.06], position: [-3.85,.71,.70] },
};
function CameraRig({controls,zoom,layer,resetId}:{controls:ControlsRef;zoom:number;layer:Layer;resetId:number}) {
  const {camera,gl} = useThree();
  useEffect(()=>{
    const control=new OrbitControls(camera,gl.domElement);
    control.enablePan=false; control.enableDamping=true; control.enableZoom=false;
    control.minDistance=.68; control.maxDistance=7;
    control.minPolarAngle=0.035; control.maxPolarAngle=Math.PI*0.53;
    controls.current=control;
    return ()=>{control.dispose();controls.current=null;};
  },[camera,gl,controls]);
  useEffect(()=>{
    const c=controls.current;
    if(!c)return;
    const view=anatomyViews[layer];
    if(view){
      c.target.set(...view.target);
      camera.position.set(...view.position);
    }else{
      c.target.set(0,0,0);
      camera.position.copy(cameraPosition);
    }
    c.update();
  },[camera,controls,layer,resetId]);

  useEffect(()=>{
    const c=controls.current;
    if(!c)return;
    const view=anatomyViews[layer];
    const radius=view
      ? Math.hypot(...view.position.map((coordinate,index)=>coordinate-view.target[index]))
      : cameraPosition.length();
    camera.position.sub(c.target).setLength(radius*zoom).add(c.target);
    c.update();

  },[camera,controls,zoom,layer,resetId]);
  useFrame(()=>controls.current?.update());
  return null;
}
function LoaderModel({calf,layer,onReady,loader}:{calf:boolean;layer:Layer;onReady:()=>void;loader:GLTFLoader}) {
  const asset:GLTF=useLoader(loader,calf?"/media/calf.glb":"/media/holstein-grab3d.glb");
  const geometry=useMemo(()=>{
    const box=new THREE.Box3().setFromObject(asset.scene,true);
    const center=box.getCenter(new THREE.Vector3());
    const height=box.getSize(new THREE.Vector3()).y;
    return {scale:1.6/height,offset:center.negate()};
  },[asset]);
  const mixer=useMemo(()=> new THREE.AnimationMixer(asset.scene),[asset]);
  useEffect(()=>{
    if(!calf)return;
    const clip=THREE.AnimationClip.findByName(asset.animations,"idle");
    if(clip) mixer.clipAction(clip).reset().play();
    return ()=>{mixer.stopAllAction();};
  },[asset,mixer,calf]);
  useEffect(()=>{
    asset.scene.traverse(obj=>{
      if(!(obj instanceof THREE.Mesh)) return;
      const mats=Array.isArray(obj.material)?obj.material:[obj.material];
      for(const mat of mats){mat.transparent=layer!=="exterior";mat.opacity=layer==="exterior"?1:0.065;mat.depthWrite=layer==="exterior";mat.needsUpdate=true;}
    });
    onReady();
  },[asset,layer,onReady]);
  useFrame((_,dt)=>{if(calf)mixer.update(Math.min(dt,.065));});
  return <group scale={geometry.scale}><group position={geometry.offset}><primitive object={asset.scene}/></group></group>;
}
type Point=[number,number,number];
function Shadow(){
  const texture=useMemo(()=>{const cv=document.createElement("canvas");cv.width=cv.height=128;const ctx=cv.getContext("2d")!;const g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(16,22,13,.8)");g.addColorStop(0.5,"rgba(16,22,13,.53)");g.addColorStop(1,"rgba(16,22,13,0)");ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new THREE.CanvasTexture(cv);},[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh rotation-x={-Math.PI/2} position-y={-0.805}><planeGeometry args={[1.8,3.65]}/><meshBasicMaterial map={texture} transparent depthWrite={false}/></mesh>
}
class ViewerBoundary extends Component<{fallback:ReactNode;children:ReactNode},{failed:boolean}>{
  state={failed:false};static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}
function ModelContent({calf,layer,step,isolated,onReady}:{calf:boolean;layer:Layer;step:number;isolated:boolean;onReady:()=>void}) {
  const gl=useThree(s=>s.gl);
  const loader=useMemo(()=>{
    const ktx=new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl);
    return {gltf:new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder),ktx};
  },[gl]);
  useEffect(()=>()=>{loader.ktx.dispose();},[loader]);
  return <Suspense fallback={null}>
    <LoaderModel loader={loader.gltf} calf={calf} layer={layer} onReady={onReady}/>
    <Anatomy layer={layer} step={step} isolated={isolated}/>
  </Suspense>;
}
export default function Scene({calf=false,layer="exterior",step=0,isolated=false,tag,care=0}:SceneProps){
  const controls=useRef<OrbitControls|null>(null);
  const [ready,setReady]=useState(false);
  const onReady=useMemo(()=>()=>setReady(true),[]);
  const [zoom,setZoom]=useState(1);
  const fallback=<div className="scene-fallback"><img src={calf?"/media/calf.webp":"/media/holstein.webp"} alt={calf?"Ternera Holstein":"Vaca Holstein"}/><small>Vista fotográfica · Las lecciones están disponibles.</small></div>;
  useEffect(()=>setZoom(1),[layer]);
  const turn=(angle:number)=>{const c=controls.current;if(!c)return;c.object.position.sub(c.target).applyAxisAngle(new THREE.Vector3(0,1,0),angle).add(c.target);c.update();};
  const [resetId,setResetId]=useState(0);
  const reset=()=>{setZoom(1);setResetId(v=>v+1);};
  return <div className="scene" role="group" aria-label={calf?"Modelo de ternera":"Modelo de vaca lechera"}>
    <ViewerBoundary fallback={fallback}><Canvas camera={{position:cameraPosition.toArray(),fov:33,near:0.05,far:30}} gl={{alpha:true,antialias:true,powerPreference:"high-performance"}} dpr={[1,1.75]} fallback={fallback}>
      <hemisphereLight intensity={2.15} color="#fff8ef" groundColor="#a7a78a"/><directionalLight position={[-3,4,5]} intensity={2.3} color="#fff2de"/><directionalLight position={[-3,2,-2]} intensity={1.3}/>
      {layer==="exterior" && <Shadow/>}<CameraRig controls={controls} zoom={zoom} layer={layer} resetId={resetId}/>
      <ModelContent calf={calf} layer={layer} step={step} isolated={isolated} onReady={onReady}/>
    </Canvas></ViewerBoundary>
    {ready && <div className="viewer-controls" aria-label="Controles del modelo">
      <Rotate3d size={16}/><span>Arrastra para girar</span>
      <button title="Girar a la izquierda" aria-label="Girar a la izquierda" onClick={()=>turn(-0.35)}><ArrowLeft/></button>
      <button title="Girar a la derecha" aria-label="Girar a la derecha" onClick={()=>turn(0.35)}><ArrowRight/></button>
      <button aria-label="Acercar" onClick={()=>setZoom(v=>Math.max(0.58,v-0.12))}><ZoomIn/></button>
      <button aria-label="Alejar" onClick={()=>setZoom(v=>Math.min(1.45,v+0.12))}><ZoomOut/></button>
      <button aria-label="Restablecer vista" onClick={reset}><RotateCcw/></button></div>}
    {calf && care>0 && <span className="tag-label">Arete · {tag}</span>}
  </div>
}
