import { useEffect, useMemo } from "react";
import * as THREE from "three";

export type Point = [number, number, number];
export type CrossSection = { at: Point; width: number; depth: number };

export function AnatomyForm({ sections, color, fibers = false }:{
  sections: CrossSection[]; color: string; fibers?: boolean;
}) {
  const geometry = useMemo(() => {
    const axis = new THREE.CatmullRomCurve3(sections.map(section => new THREE.Vector3(...section.at)));
    const sizes = new THREE.CatmullRomCurve3(sections.map((section,i) =>
      new THREE.Vector3(section.width,section.depth,i)),false,"catmullrom",.28);
    const length = 40, radial = 28;
    const frames = axis.computeFrenetFrames(length,false);
    const distance = axis.getLength();
    const vertices:number[]=[], colors:number[]=[], indices:number[]=[];
    const ringPoint = new THREE.Vector3();
    for(let i=0;i<=length;i++){
      const t=i/length, center=axis.getPointAt(t);
      const radius=sizes.getPoint(axis.getUtoTmapping(t,t*distance));
      for(let j=0;j<radial;j++){
        const angle=j/radial*2*Math.PI;
        const strand=Math.cos(angle*10 + Math.sin(t*Math.PI)*.7);
        const surface=fibers ? 1+.042*strand : 1;
        ringPoint.copy(center)
          .addScaledVector(frames.normals[i],Math.cos(angle)*Math.max(.001,radius.x)*surface)
          .addScaledVector(frames.binormals[i],Math.sin(angle)*Math.max(.001,radius.y)*surface);
        vertices.push(ringPoint.x,ringPoint.y,ringPoint.z);
        const shade=fibers ? .91+.085*strand : 1;
        colors.push(shade,shade,shade);
        if(i<length){
          const a=i*radial+j, b=i*radial+(j+1)%radial;
          indices.push(a,b,b+radial,a,b+radial,a+radial);
        }
      }
    }
    const mesh = new THREE.BufferGeometry();
    mesh.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    mesh.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return mesh;
  },[sections,fibers]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh geometry={geometry}>
    <meshStandardMaterial color={color} vertexColors roughness={.71} side={THREE.DoubleSide}/>
  </mesh>;
}
