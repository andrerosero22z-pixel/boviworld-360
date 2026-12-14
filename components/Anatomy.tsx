import { useMemo } from "react";
import * as THREE from "three";
import { AnatomyForm, type CrossSection } from "./AnatomyForm";
import type { Layer } from "./content";
import type { SystemLayer } from "./systemLessons";

type Point = [number, number, number];
type Profile = [number, number, number, number]; // height, width, depth, longitudinal offset

// Smooth serial cross-sections allow the sacs and cisterns to taper asymmetrically.
function Tissue({profile, position, color, opacity=1}:{profile:Profile[];position:Point;color:string;opacity?:number}){
  const geometry=useMemo(()=>{
    const shape=new THREE.CatmullRomCurve3(profile.map(([y,w,d])=>new THREE.Vector3(w,y,d)),false,"catmullrom",.35);
    const axis=new THREE.CatmullRomCurve3(profile.map(([y,,,z])=>new THREE.Vector3(0,y,z)),false,"catmullrom",.35);
    const vertices:number[]=[],indices:number[]=[];
    const n=48;
    for(let i=0;i<=36;i++){
      const p=shape.getPoint(i/36), center=axis.getPoint(i/36);
      for(let j=0;j<n;j++){
        const a=j/n*Math.PI*2;
        vertices.push(p.x*Math.cos(a),p.y,center.z+p.z*Math.sin(a));
        const k=i*n+j,next=i*n+(j+1)%n;
        if(i<36)indices.push(k,k+n,next,next,k+n,next+n);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
    return geo;
  },[profile]);
  return <mesh position={position}><primitive object={geometry} attach="geometry" dispose={null}/><meshStandardMaterial color={color} roughness={.68} transparent={opacity<1} opacity={opacity} depthWrite={opacity===1}/></mesh>;
}
function Duct({points,radius,color}:{points:Point[];radius:number;color:string}){
  const path=useMemo(()=>new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),[points]);
  return <mesh><tubeGeometry args={[path,28,radius,10,false]}/><meshStandardMaterial color={color} roughness={.65}/></mesh>;
}
const rumen:Profile[]=[[-.32,.003,.006,-.10],[-.28,.125,.27,-.09],[-.19,.195,.41,-.06],[-.08,.205,.46,-.025],[.005,.158,.405,0],[.075,.21,.46,.015],[.22,.187,.42,.005],[.31,.14,.32,-.015],[.36,.005,.008,-.05]];
const reticulum:Profile[]=[[-.16,.002,.002,0],[-.12,.11,.11,.014],[-.035,.148,.14,.013],[.077,.129,.12,-.01],[.14,.075,.08,-.02],[.16,.002,.002,-.02]];
const omasum:Profile[]=[[-.16,.002,.002,0],[-.125,.082,.10,0],[0,.13,.165,.01],[.105,.105,.14,0],[.17,.003,.003,0]];
const abomasum:Profile[]=[[-.095,.003,.005,-.07],[-.075,.08,.23,-.035],[-.015,.12,.31,0],[.045,.10,.26,.05],[.09,.04,.10,.14],[.11,.002,.002,.15]];
const quarter:Profile[]=[[-.21,.027,.027,0],[-.18,.065,.07,0],[-.13,.105,.13,0],[-.035,.125,.158,-.01],[.055,.116,.16,0],[.115,.07,.115,.025],[.14,.003,.003,.025]];
const teat:Profile[]=[[-.075,.004,.004,0],[-.067,.022,.022,0],[-.04,.03,.029,0],[.045,.034,.035,0],[.077,.041,.043,0]];
const digestiveLoops:Point[] = [
  [.065,-.15,.17],[.10,-.16,.03],[.14,-.12,-.08],[.19,-.015,-.15],[.22,-.07,-.24],
  [.23,-.21,-.23],[.205,-.24,-.11],[.15,-.17,-.05],[.135,-.07,-.17],[.14,-.128,-.33],
  [.185,-.242,-.36],[.208,-.255,-.49],[.172,-.154,-.58],[.11,-.106,-.54],
  [.075,-.184,-.42],[.084,-.245,-.57],[.127,-.182,-.665],
];
const spiralColon:Point[] = Array.from({length:45},(_,i)=>{
  const t=i/44, angle=t*Math.PI*4.8, radius=.12-t*.095;
  return [.21-.021*t,.03+Math.sin(angle)*radius,-.37+Math.cos(angle)*radius];
});
const isShown = (index:number,step:number,isolated:boolean) => !isolated || index === step;

function Stomach({step,isolated}:{step:number;isolated:boolean}){
  const organs=[{shape:rumen,pos:[-.13,.12,-.16],color:"#a35152"},{shape:reticulum,pos:[-.08,.09,.32],color:"#d7a26e"},{shape:omasum,pos:[.145,.10,.22],color:"#ae7370"},{shape:abomasum,pos:[.045,-.15,.13],color:"#d87f6c"}] as const;
  return <group>
    {!isolated && <Duct points={[[.24,.36,1.16],[.09,.36,.91],[0,.29,.67],[-.055,.18,.39],[-.08,.13,.32]]} radius={.023} color="#a87067"/>}
    {organs.map((o,i)=>isShown(i,step,isolated) && <Tissue key={i} profile={o.shape} position={[...o.pos]} color={o.color} opacity={i===step?1:.15}/>)}
    {step===2 && Array.from({length:8},(_,i)=>{
      const z=.12+i*.025, size=Math.sin((i+1)*Math.PI/9);
      return <Duct key={i} points={[[.18,.236,z],[.243,.19,z+.009],[.253+.019*size,.116,z+.01],[.19,.031,z]]} radius={.004} color="#f0bba8"/>;
    })}
    {isShown(4,step,isolated) && <Duct points={digestiveLoops} radius={step===4?.028:.017} color={step===4?"#e59b73":"#a99a8b"}/>}
    {isShown(5,step,isolated) && <group>
      <Duct points={[[.13,-.18,-.66],[.18,-.12,-.55],[.219,-.12,-.465],spiralColon[0]]} radius={.023} color={step===5?"#a77a48":"#a19a8a"}/>
      <Duct points={spiralColon} radius={.017} color={step===5?"#c9985e":"#a19a8a"}/>
      <Duct points={[[.17,-.12,-.56],[.16,-.133,-.67],[.12,-.115,-.73]]} radius={.032} color={step===5?"#c18a55":"#a19a8a"}/>
    </group>}
  </group>;
}

function Udder({step,isolated}:{step:number;isolated:boolean}){
  const alveoli=isShown(0,step,isolated)||isShown(1,step,isolated);
  const ducts=isShown(2,step,isolated);
  const teatVisible=isShown(3,step,isolated);
  return <group>
    {isShown(4,step,isolated) && <AnatomyForm sections={[
      {at:[-.115,-.085,-.45],width:.005,depth:.005},
      {at:[-.095,-.155,-.54],width:.097,depth:.023},
      {at:[-.095,-.26,-.58],width:.104,depth:.012},
      {at:[-.095,-.37,-.66],width:.009,depth:.006},
    ]} color={step===4?"#f0d5a1":"#c5a991"}/>}
    {[-.206,.018].flatMap(x=>[-.76,-.51].map(z=><group key={x+","+z} position={[x,-.21,z]}>
      {!isolated && <Tissue profile={quarter} position={[0,0,0]} color="#c58383" opacity={.14}/>}
      {teatVisible && <Tissue profile={teat} position={[0,-.252,0]} color={step===3?"#cb785f":"#c49387"} opacity={step===3?.62:.43}/>}
      {(ducts||teatVisible) && <Duct points={teatVisible?[[0,-.078,0],[0,-.17,0],[0,-.23,0],[0,-.308,0]]:[[0,-.07,0],[0,-.11,0],[0,-.155,0]]} radius={.010} color={step===3?"#fff1c1":"#e0aa77"}/>}
      {ducts && <mesh position={[0,-.115,0]} scale={[.036,.057,.04]}><sphereGeometry/><meshStandardMaterial color={step===2?"#f7ca7c":"#caa47e"}/></mesh>}
      {(alveoli||ducts) && sides.flatMap(s=>sides.map(k=>{
        const tip:Point=[s*.055,.046,k*.075];
        return <group key={s+","+k}>
          {ducts && <Duct points={[tip,[s*.031,-.007,k*.044],[s*.018,-.049,k*.02],[0,-.078,0]]} radius={.008} color={step===2?"#ffe7ac":"#bf9474"}/>}
          {alveoli && [0,1,2,3,4,5].map(i=><mesh key={i} position={[tip[0]+.020*Math.cos(i*1.39),tip[1]+.020*Math.sin(i*1.39),tip[2]+.015*Math.sin(i*2.53)]}>
            <sphereGeometry args={[step===1?.015:.019,12,10]}/><meshStandardMaterial color={step===0?"#db8f79":step===1?"#cc664f":"#a88077"}/>
          </mesh>)}
          {step===1 && <mesh position={tip} rotation-x={.8}>
            <torusGeometry args={[.034,.003,7,26]}/><meshStandardMaterial color="#f2b08b"/>
          </mesh>}
        </group>;
      }))}
    </group>))}
  </group>;
}

export default function Anatomy({layer,step,isolated}:{layer:Layer;step:number;isolated:boolean}){
  if(layer==="digestivo")return <Stomach step={step} isolated={isolated}/>;
  if(layer==="mamario")return <Udder step={step} isolated={isolated}/>;
  return layer === "exterior" ? null : <SystemAnatomy layer={layer} step={step} isolated={isolated}/>;
}

type Shape =
  | { kind: "form"; sections: CrossSection[]; color?: string; fibers: boolean }
  | { kind: "volume"; at: Point; size: Point; angle: number; color?: string }
  | { kind: "path"; points: Point[]; radius: number; color?: string };

function volume(at: Point, size: Point, angle = 0, color?: string): Shape {
  return { kind: "volume", at, size, angle, color };
}

function path(radius: number, points: Point[], color?: string): Shape {
  return { kind: "path", points, radius, color };
}

const sides = [-1, 1];
// Landmarks are in the normalized coordinates of holstein-grab3d.glb.
// Each limb follows the stance of its own hoof, including the stagger behind.
const limbPaths: Point[][] = [
  [[-.22,.47,.31],[-.25,.19,.44],[-.247,-.025,.33],[-.241,-.31,.31],[-.253,-.47,.292],[-.265,-.677,.281]],
  [[-.27,.43,-.79],[-.257,.20,-.87],[-.235,-.020,-.68],[-.270,-.305,-.925],[-.277,-.46,-.925],[-.299,-.679,-.883]],
  [[.062,.47,.30],[.092,.19,.44],[.085,-.025,.323],[.078,-.31,.312],[.058,-.47,.286],[.070,-.677,.288]],
  [[.085,.43,-.79],[.092,.21,-.84],[.106,-.020,-.69],[.091,-.305,-.948],[.087,-.46,-.945],[.100,-.679,-.948]],
];
const hoofTips: Point[] = [[-.275,-.769,.351],[-.297,-.765,-.811],[.080,-.766,.352],[.102,-.769,-.877]];

const bovineSpine: Point[] = [
  [-.086,.44,-1.04],[-.088,.49,-.86],[-.092,.52,-.61],[-.096,.537,-.31],
  [-.099,.548,-.04],[-.102,.547,.21],[-.096,.512,.41],[-.068,.464,.58],
  [-.019,.464,.72],[.049,.478,.84],[.123,.518,.943],
];

const ribs = Array.from({length:13},(_,i)=>{
  const attach = .431-i*.068;
  const width = .167+Math.sin(i/12*Math.PI*.88)*.125;
  const sweep = .033+i*.0105;
  const lower = .31-.049*i;
  const ventralZ = attach-sweep;
  return sides.map(side=>path(.012+i*.00013,[
    [-.095+side*.02,.52,attach],
    [-.095+side*width*.64,.455,attach-.02],
    [-.095+side*width,.236,attach-sweep],
    [-.095+side*width*.86,.035,ventralZ-.018],
    [-.095+side*(i<8?.035:.092),i<8?-.183:-.163+(i-8)*.019,lower],
  ]));
}).flat();

const skull = [
  volume([.159,.526,.959],[.114,.112,.114],.55),
  path(.077,[[.170,.479,.975],[.218,.446,1.076],[.284,.393,1.192],[.345,.348,1.28]]),
  ...sides.map(side=>path(.026,[[.167+side*.071,.472,.959],[.211+side*.060,.366,1.018],[.282+side*.049,.332,1.159],[.343+side*.027,.317,1.266]])),
];
const sternum = path(.026,[[-.095,-.135,.35],[-.095,-.183,.19],[-.095,-.185,.02],[-.095,-.18,-.105]]);
const tailVertebrae = path(.017,[[-.088,.48,-.94],[-.088,.50,-1.08],[-.09,.41,-1.155],[-.089,.255,-1.183],[-.081,.07,-1.216],[-.082,-.115,-1.265]]);

const diaphragmShape = [
  volume([0,.06,.21],[.29,.36,.05],-.38),
  path(.025,[[0,.47,.12],[.20,.32,.17],[.27,.02,.28],[.17,-.19,.40],[0,-.26,.42]]),
];
const arterial = "#d14647";
const venous = "#3979b8";

const spinalCord:Point[]=bovineSpine.map(([x,y,z])=>[x,y+.006,z]);
const peripheralNerves=limbPaths.flatMap((limb,index)=>{
  const isForelimb=index%2===0;
  const side=index<2?-1:1;
  const root: Point = isForelimb?[-.097,.518,.396]:[-.087,.494,-.83];
  const rootBehind: Point = isForelimb?[-.093,.533,.342]:[-.089,.501,-.755];
  const [shoulder,upper,joint,lower,cannon,foot]=limb;
  const plexus: Point = [shoulder[0]*.64 + root[0]*.36,shoulder[1]-.069,shoulder[2]];
  const leadingBranch: Point = [upper[0]+.020*side,upper[1]-.045,upper[2]+.025];
  return [
    path(.010,[root,plexus,upper,joint]),
    path(.006,[rootBehind,plexus,leadingBranch,[joint[0]+.017*side,joint[1]+.028,joint[2]+.014]]),
    path(.008,[joint,lower,cannon]),
    path(.005,[cannon,[foot[0]-.011*side,foot[1]+.047,foot[2]+.012]]),
    path(.005,[cannon,[foot[0]+.011*side,foot[1]+.059,foot[2]-.014]]),
  ];
});
const brain = [
  volume([.132,.552,.973],[.044,.057,.077],.34),
  volume([.198,.550,.951],[.044,.057,.077],.34),
  volume([.105,.531,.895],[.043,.043,.037],.29),
  path(.022,[[.166,.517,.962],[.144,.502,.924],[.109,.499,.883],[.088,.501,.873]]),
];


const lateral = (side:number, offset:number) => -.095 + side * offset;

function form(rows: [Point,number,number][], color?:string, fibers = false):Shape {
  return {kind:"form",sections:rows.map(([at,width,depth])=>({at,width,depth})),color,fibers};
}

const shoulderMuscles = sides.flatMap(side=>[
  form([
    [[lateral(side,.126),.49,.30],.008,.009],
    [[lateral(side,.173),.37,.34],.103,.033],
    [[lateral(side,.161),.24,.434],.063,.028],
    [[lateral(side,.149),.139,.453],.011,.011],
  ],"#bc4442",true),
  form([
    [[lateral(side,.140),.445,.194],.006,.007],
    [[lateral(side,.192),.325,.238],.092,.04],
    [[lateral(side,.175),.183,.285],.075,.038],
    [[lateral(side,.151),.028,.305],.012,.012],
  ],"#dc6152",true),
  ...Array.from({length:4},(_,i)=>form([
    [[lateral(side,.11),.38,.30],.006,.006],
    [[lateral(side,.215),.222-.039*i,.158-.072*i],.033,.02],
    [[lateral(side,.217),.071-.023*i,.11-.099*i],.007,.006],
  ],"#af5149",true)),
]);

const backMuscles = sides.flatMap(side=>[
  form([
    [[lateral(side,.076),.463,.38],.012,.014],
    [[lateral(side,.133),.456,.08],.07,.064],
    [[lateral(side,.143),.447,-.39],.106,.054],
    [[lateral(side,.112),.445,-.80],.062,.040],
    [[lateral(side,.081),.40,-.92],.009,.008],
  ],"#a63336",true),
  form([
    [[lateral(side,.127),.48,.39],.008,.008],
    [[lateral(side,.185),.29,.68],.038,.032],
    [[lateral(side,.062),.40,.82],.047,.035],
    [[.145+side*.075,.488,.973],.009,.009],
  ],"#d55e56",true),
]);

const abdominalMuscles = sides.flatMap(side=>Array.from({length:6},(_,i)=>{
  const z=.13-i*.133;
  return form([
    [[lateral(side,.235),.263,z],.010,.010],
    [[lateral(side,.259),.105,z-.135],.059,.030],
    [[lateral(side,.233),-.061,z-.225],.064,.028],
    [[lateral(side,.109),-.197,z-.288],.012,.009],
  ],i%2===0?"#b7433f":"#d26552",true);
}));

const hindlimbMuscles = [limbPaths[1],limbPaths[3]].flatMap((points,i)=>{
  const [hip,upper,stifle,hock]=points, side=i===0?-1:1;
  const outside = (at:Point,amount:number,y=0,z=0):Point=>[at[0]+side*amount,at[1]+y,at[2]+z];
  return [
    form([[outside(hip,.015,.03,.14),.010,.012],[outside(hip,.053,-.047,.045),.102,.045],[outside(upper,.032,.035,.017),.072,.041],[upper,.014,.012]],"#bd4a45",true),
    form([[outside(hip,.035,-.015,-.091),.012,.011],[outside(upper,.04,-.003,-.035),.108,.048],[outside(stifle,.048,-.004,-.066),.077,.039],[outside(hock,.012,.082,.004),.009,.009]],"#a8363b",true),
    form([[outside(upper,.007,.025,.102),.009,.009],[outside(stifle,.027,.070,.038),.079,.045],[outside(stifle,.025,-.035,.048),.044,.032],[outside(stifle,.005,-.111,.013),.01,.01]],"#e06c59",true),
  ];
});

const tendons = limbPaths.flatMap((points,i)=>{
  const [,, joint,lower,cannon,foot]=points;
  const shift = i%2===0 ? -.026 : -.031;
  return [
    form([[joint,.011,.01],[lower,.018,.015],[cannon,.009,.009],[foot,.005,.005]],"#ead0a3"),
    path(.009,[[lower[0],lower[1],lower[2]+shift],[cannon[0],cannon[1],cannon[2]+shift],[foot[0],foot[1],foot[2]+shift]] ,"#d5af85"),
  ];
});

const alveolarCluster = sides.flatMap(side=>{
  const anchor:Point=[lateral(side,.19),.176,.155];
  return [
    path(.009,[[lateral(side,.12),.23,.32],[lateral(side,.168),.204,.237],anchor]),
    ...Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7;
      const end:Point=[anchor[0]+.050*side,anchor[1]+Math.sin(a)*.044,anchor[2]+Math.cos(a)*.047];
      return [path(.005,[anchor,end]),volume(end,[.027,.024,.028],0,"#de8276")];
    }).flat(),
  ];
});
const heartValves = [
  ...[[-.122,.016,.439],[-.032,.021,.429]].map((point,i)=>{
    const [x,y,z]=point;
    return [
      volume([x,y,z],[.030,.010,.035],.23,"#edc493"),
      ...[-1,1].map(k=>path(.005,[[x+k*.023,y,z],[x+k*.012,y-.023,z+.013],[x+k*.007,y-.049,z-.014]],"#f4d5b5")),
      volume([x,y+.062,z-.031],[.020,.008,.022],i===0?.35:-.25,"#edc493"),
    ];
  }).flat(),
];
const ovarianDetail = sides.flatMap(side=>[
  volume([lateral(side,.185),.019,-.494],[.050,.047,.061],.14),
  ...[-1,0,1].map((i)=>volume([lateral(side,.214),.023+i*.022,-.481+i*.020],[.017,.015,.017],.12,"#ffc994")),
  volume([lateral(side,.221),.012,-.515],[.024,.020,.025],.16,"#ba7050"),
]);
const uterineCaruncles = sides.flatMap(side=>Array.from({length:5},(_,i)=>{
  const t=i/4;
  return volume([side*(.146-.098*t),-.015-.025*t,-.447-.175*t],[.019,.011,.020],-.28,"#e5a18a");
}));
const opticNerves = sides.flatMap(side=>[
  path(.009,[[.166+side*.035,.540,.970],[.192,.507,.996],[.206+side*.065,.516,1.036]]),
  volume([.206+side*.065,.516,1.040],[.015,.014,.012],0,"#efca85"),
]);
const endocrinePancreas = [
  form([[[.14,.292,.215],.009,.008],[[.168,.267,.11],.050,.035],[[.159,.27,-.062],.048,.03],[[.096,.291,-.204],.016,.01]],"#bd82a6"),
  ...[[.183,.288,.131],[.193,.295,.079],[.183,.291,.019],[.158,.311,-.062]].map(at=>
    volume(at as Point,[.015,.010,.017],0,"#f1b175")),
];
const lymphVessels = sides.flatMap(side=>[
  path(.011,[[lateral(side,.16),.42,.77],[lateral(side,.20),.28,.52],[-.095+side*.042,.39,.36],[-.095+side*.025,.40,-.49]]),
  path(.009,[[-.095+side*.025,.40,-.49],[lateral(side,.20),.22,-.61],[lateral(side,.22),.064,-.683],[lateral(side,.159),-.207,-.785]]),
  volume([lateral(side,.20),.28,.52],[.039,.043,.027],.16,"#6abd96"),
  volume([lateral(side,.22),.064,-.683],[.032,.039,.025],.16,"#6abd96"),
]);
const vertebralDetails = bovineSpine.slice(1,8).map(at=>volume(at,[.041,.035,.035],0,"#d0aa75"));

const schemes: Record<SystemLayer, { accent: string; regions: Shape[][] }> = {
  esqueletico: {
    accent: "#f1ca82",
    regions: [
      [path(.026,bovineSpine), ...vertebralDetails, sternum, tailVertebrae, ...ribs],
      limbPaths.flatMap((points, index) => {
        const isForelimb = index % 2 === 0;
        return [
          path(isForelimb ? .031 : .041,[[points[0][0],isForelimb?.237:.385,points[0][2]+.015],points[1]]),
          ...points.slice(1,-1).map((point,j)=>path([.036,.029,.024,.021][j],[point, points[j+2]])),
          ...points.slice(1,-1).map((point,j)=>volume(point,j<2?[.036,.042,.044]:[.027,.028,.031])),
          isForelimb
            ? volume([points[0][0],.336,.365],[.034,.153,.096],.52)
            : volume([points[0][0],.425,-.823],[.059,.066,.175],-.29),
        ];
      }),
      limbPaths.flatMap((points,index)=>sides.map(side=>{
        const start=points[5];
        const tip=hoofTips[index];
        return path(.017,[
          [start[0]+.014*side,start[1],start[2]],
          [tip[0]+.021*side,-.727,tip[2]-.025],
          [tip[0]+.026*side,tip[1],tip[2]],
        ]);
      })),

      skull,
    ],
  },
  muscular: {
    accent: "#e16f63",
    regions: [shoulderMuscles, backMuscles, abdominalMuscles, hindlimbMuscles, tendons, diaphragmShape],
  },
  respiratorio: {
    accent: "#e39079",
    regions: [
      [
        path(.044,[[0,.55,1.02],[0,.43,.83],[0,.22,.65],[0,.10,.46]]),
        ...Array.from({length:10},(_,i)=>volume([0,.40-i*.028,.81-i*.031],[.048,.045,.012],-.62,"#f0c8a4")),
      ],
      [
        ...sides.flatMap(side => [
          path(.032,[[0,.10,.46],[side*.10,.16,.35],[side*.16,.16,.18],[side*.17,.15,.04]]),
          path(.017,[[side*.11,.15,.33],[side*.18,.25,.27],[side*.21,.29,.15]]),
        ]),
        path(.023,[[0,.13,.54],[.10,.22,.51],[.16,.31,.44]]),
      ],
      sides.flatMap(side=>[
        form([[[lateral(side,.08),.31,.52],.008,.007],[[lateral(side,.16),.265,.42],.114,.093],[[lateral(side,.19),.22,.23],.181,.122],[[lateral(side,.17),.16,-.01],.154,.09],[[lateral(side,.14),.11,-.14],.009,.012]],"#e88387"),
        form([[[lateral(side,.082),.18,.39],.01,.009],[[lateral(side,.12),.088,.29],.091,.067],[[lateral(side,.131),-.017,.215],.014,.012]],"#c06d68"),
      ]),
      diaphragmShape,
      alveolarCluster,
    ],
  },
  circulatorio: {
    accent: arterial,
    regions: [
      [
        form([[[-.08,.16,.425],.019,.02],[[-.084,.087,.417],.123,.112],[[-.08,-.034,.382],.115,.098],[[-.104,-.161,.346],.012,.016]],"#c44b47"),
        path(.008,[[-.156,.074,.433],[-.176,-.005,.383],[-.128,-.13,.352]],"#e4a077"),
        path(.008,[[-.156,.074,.433],[-.135,.046,.503],[-.060,.041,.508],[-.015,.065,.456]],"#e4a077"),
      ],
      sides.flatMap(side => [
        path(.024,[[.025,.06,.44],[.05,.17,.42],[side*.10,.24,.32],[side*.19,.23,.19]],venous),
        path(.023,[[side*.19,.16,.16],[side*.12,.12,.28],[-.045,.082,.39]],arterial),
      ]),
      [
        path(.034,[[-.07,.04,.42],[-.04,.29,.39],[0,.37,.18],[0,.38,-.35],[0,.34,-.83]],arterial),
        path(.026,[[.025,.10,.43],[.05,.25,.31],[.05,.31,-.35],[.05,.26,-.77]],venous),
        ...sides.flatMap(side => [
          path(.018,[[0,.37,.33],[side*.09,.38,.56],[side*.10,.46,.76],[side*.08,.53,.98]],arterial),
          path(.015,[[0,.30,-.74],[side*.15,.16,-.80],[side*.18,-.05,-.86],[side*.19,-.43,-.89]],arterial),
        ]),
      ],
      heartValves,
    ],
  },
  reproductivo: {
    accent: "#d97caa",
    regions: [
      ovarianDetail,
      sides.map(side=>path(.016,[[side*.205,.02,-.49],[side*.262,.035,-.43],[side*.23,.01,-.38],[side*.16,-.008,-.40]])),
      [
        ...sides.map(side=>path(.056,[[side*.16,-.008,-.40],[side*.18,-.035,-.49],[side*.115,-.054,-.59],[0,-.05,-.68]])),
        volume([0,-.048,-.701],[.075,.068,.106]),
      ],
      [
        path(.049,[[0,-.053,-.744],[0,-.043,-.82],[0,-.03,-.90],[0,.009,-1.05]]),
        ...[-.78,-.815,-.85].map(z=>volume([0,-.039,z],[.057,.056,.02],0,"#c06489")),
      ],
      uterineCaruncles,
    ],
  },
  nervioso: {
    accent: "#e7b955",
    regions: [
      brain,
      [path(.014,spinalCord)],
      peripheralNerves,
      opticNerves,
    ],
  },


  endocrino: {
    accent: "#b773d3",
    regions: [
      [volume([.161,.492,.984],[.032,.022,.028]),path(.008,[[.161,.508,.984],[.157,.526,.973]])],
      [
        ...sides.map(side=>volume([side*.061,.411,.814],[.039,.049,.084],-.55)),
        path(.018,[[-.061,.402,.84],[0,.392,.829],[.061,.402,.84]]),
      ],
      [
        volume([.147,.351,-.275],[.054,.041,.079],.26),
        volume([-.064,.299,-.231],[.047,.034,.066],.27),
      ],
      endocrinePancreas,
    ],
  },
  inmunitario: {
    accent: "#41b595",
    regions: [
      sides.flatMap(side=>[
        volume([side*.14,.42,.8],[.035,.043,.045]),
        volume([side*.23,.26,.50],[.046,.068,.04]),
        volume([side*.27,.08,-.68],[.038,.055,.035]),
        volume([side*.135,-.23,-.80],[.038,.045,.049]),
      ]),
      [volume([-.235,.278,.033],[.037,.112,.256],.58), path(.022,[[-.21,.32,.21],[-.252,.26,.03],[-.251,.16,-.17]])],
      limbPaths.map(points=>form([[points[1],.024,.025],[points[2],.017,.017]],"#bd8361")),
      lymphVessels,
    ],
  },
};

function SystemAnatomy({layer,step,isolated}:{layer:SystemLayer;step:number;isolated:boolean}) {
  const scheme = schemes[layer];
  return <group>
    {scheme.regions.map((region,index)=>isShown(index,step,isolated) && <group key={index}>
      {region.map((shape,i)=>{
        const accent = shape.color ?? scheme.accent;
        const color = index === step ? accent : new THREE.Color(accent).lerp(new THREE.Color("#897b6e"),.58).getStyle();
        if(shape.kind === "path") return <Duct key={i} points={shape.points} radius={shape.radius} color={color}/>;
        if(shape.kind === "form") return <AnatomyForm key={i} sections={shape.sections} color={color} fibers={shape.fibers}/>;
        return <mesh key={i} position={shape.at} scale={shape.size} rotation-x={shape.angle}>
          <sphereGeometry args={[1,28,20]}/>
          <meshStandardMaterial color={color} emissive={index === step ? accent : "#000"} emissiveIntensity={.12} roughness={.76}/>
        </mesh>;
      })}
    </group>)}
  </group>;
}
