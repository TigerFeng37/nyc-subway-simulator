import * as T from 'three'
import {smoothstep} from '../lines.ts'
import {lettering} from './vehicle-livery.ts'
import {panel as p,stationary} from './vehicle-parts.ts'
import {models,warning,type Kind} from './road-fleet.ts'
import type {Surfaces} from './materials.ts'
import {softenShadowBoundary} from './sun-shadow.ts'

// Shared by all streamed streets, parked service units and moving roads.
// x = simulation seconds, y = headlight strength, z = flash modulation.
const clocks=new WeakMap<Surfaces,T.Vector3>()
function clock(kit:Surfaces){
  let value=clocks.get(kit)
  if(!value){
    const steady=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
    clocks.set(kit,value=new T.Vector3(0,0,steady?0:1))
  }
  return value
}
export function updateVehicleLights(kit:Surfaces,seconds:number,night:number){
  const value=clock(kit)
  value.x=seconds
  value.y=smoothstep(.13,.74,night)
}

// The roof, grille, rear repeaters and their pools on the pavement use
// exactly the same pair of signals. Key the phase to the car's scale,
// never its current lane position or draw slot (both change in motion).
const controls=/* glsl */`
  attribute vec4 drive;
  uniform vec3 trafficClock;
  float vehicleSeed(){
    vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    return fract(dot(dims,vec3(23.31,76.3,119.11)));
  }
  vec2 pulse(float phase){
    float rate=drive.w>2.5?.87:1.26;
    float wave=sin(6.2831853*(trafficClock.x*rate+phase));
    return mix(vec2(.63),smoothstep(vec2(-.14),vec2(.48),vec2(wave,-wave)),trafficClock.z);
  }
`
const coachVary=/* glsl */`
  varying vec4 finish;
  varying vec3 vehiclePoint;
  varying vec4 lamps;
  varying vec2 rim;
  varying float variation;
`
const coachVertex=/* glsl */`
  variation=vehicleSeed();
  float running=step(0.,instanceColor.r);
  bool painted=panel==${p.paint}.||panel==${p.door}.||panel==${p.farWindow}.||panel==${p.vanWindow}.;
  vColor=vec4(color*(painted?abs(instanceColor):vec3(1.)),1.);
  finish=vec4(uv,panel,running);
  if(panel==${p.plate}.)finish.x+=floor(variation*4.)*.25;
  vehiclePoint=position;
  rim=vec2(cos(drive.x),sin(drive.x));
  float indicator=step(.5,drive.z*sign(position.x));
  if(drive.w>.5&&running==0.)indicator=1.;
  float flash=step(.5,fract(trafficClock.x*1.32+variation));
  lamps=vec4(drive.y,indicator*mix(1.,flash,trafficClock.z),pulse(variation));
`
const coachColor=/* glsl */`
  #include <color_fragment>
  vec2 u=finish.xy;
  float piece=floor(finish.z+.5);
  float y=vehiclePoint.y,z=vehiclePoint.z;
  float luster=0.;
  bool glazing=piece==${p.glass}.||piece==${p.window}.;
  bool wheel=piece==${p.wheel}.||piece==${p.steelWheel}.;
  if(piece==${p.farWindow}.||piece==${p.vanWindow}.){
    bool van=piece==${p.vanWindow}.;
    float edge=max(0.,u.y-.64);
    glazing=u.x>.034+edge*edge*.49&&u.x<(van?.292:.884)-edge*edge*.61&&u.y>.057&&u.y<(van?.703:.92);
    if(glazing)piece=${p.window}.;
  }
  if(piece==${p.paint}.||piece==${p.door}.){
    diffuseColor.rgb*=mix(.38,1.,smoothstep(.17,.81,y));
    if(piece==${p.door}.){
      float shoulder=exp(-abs(u.y-.708)*19.);
      diffuseColor.rgb+=vec3(.022,.026,.033)*shoulder;
      diffuseColor.rgb*=mix(.65,1.048,smoothstep(.29,.73,y));
    }
  }else if(wheel){
    // The tyre shoulder stays still. Rotor, lugs and spokes rotate about
    // the true axle with travel. Filter the thin details at street scale.
    vec2 q=u*2.-1.;
    float r=length(q);
    if(r>.999)discard;
    float aa=min(.22,max(.004,fwidth(r)*.45));
    float angle=atan(dot(q,vec2(-rim.y,rim.x)),dot(q,rim));
    bool steel=piece==${p.steelWheel}.;
    float radius=steel?.601:(variation>.58?.704:.65);
    float t=r/radius;
    float edge=1.-smoothstep(1.-aa,1.+aa,t);
    float brakeDisc=.044+.044*smoothstep(.37,.61,t)+.019*cos(115.*t);
    float holes=steel?8.:variation>.5?5.:7.;
    float spoke=cos(holes*angle+.59*t);
    float bevel=smoothstep(.15-.29*t-aa,.28-.29*t+aa,spoke);
    float face=smoothstep(.47-.26*t-aa,.55-.26*t+aa,spoke);
    float slot=smoothstep(.83-aa,.96+aa,spoke)*smoothstep(.41,.57,t);
    float silver=(.24+.34*face)*bevel*(1.-slot);
    if(steel){
      float vent=length(vec2((1.+spoke)*.367,(t-.677)*2.));
      silver=mix(.01,.32,smoothstep(.19-aa,.281+aa,vent))*(.76+.24*cos(t*20.));
    }
    float hub=1.-smoothstep(.248-aa,.285+aa,t);
    float lip=smoothstep(.842-aa,.875+aa,t)*(1.-smoothstep(.971-aa,.99+aa,t));
    float bolt=length(vec2((1.-cos(angle*(steel?8.:5.)))*.058,t-.209));
    float lug=1.-smoothstep(.023-aa,.049+aa,bolt);
    float cap=1.-smoothstep(.106-aa,.14+aa,t);
    float rimLux=.59+.29*q.x+.14*cos(angle*2.);
    float alloy=max(.013+brakeDisc*(1.-smoothstep(.72,.81,t)),silver);
    alloy=mix(alloy,.48-.186*cos(61.*t),lip);
    alloy=mix(alloy,.45-.38*lug-.29*cap,hub);
    luster=edge*smoothstep(.102,.282,alloy);
    float rubber=.009+.012*exp(-abs(r-.793)*13.)+.011*exp(-abs(r-radius-.038)*100.);
    diffuseColor.rgb=mix(rubber*vec3(.76,.87,1.),vec3(.91,.984,1.)*alloy*rimLux,edge);
    diffuseColor.rgb*=mix(.29,1.,smoothstep(-.99,-.44,q.y))*(1.-.68*smoothstep(.28,.92,q.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.118)*edge+vec3(.011),smoothstep(.069,.201,aa));
  }else if(glazing){
    float gasket=1.-smoothstep(.016,.057,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));
    float sky=smoothstep(.081,.97,u.y);
    float cabin=.011+.022*smoothstep(.23,.29,u.y);
    if(piece==${p.window}.){
      float headrest=length(max(vec2(0.),abs(vec2(z+.017,u.y-.564))-vec2(.117,.086)));
      cabin*=1.-.73*(1.-smoothstep(.019,.061,headrest));
      cabin*=.95-.68*smoothstep(.2,.5,z);
    }else{
      float shoulder=length(vec2(abs(u.x-.5)-.218,max(0.,u.y-.292)*.93));
      float rest=length(max(vec2(0.),abs(vec2(abs(u.x-.5)-.22,u.y-.454))-vec2(.026,.034)));
      cabin*=.36+.64*smoothstep(.092,.122,shoulder)*smoothstep(.019,.048,rest);
      cabin*=smoothstep(.214,.257,u.y);
      if(z>.28)cabin*=1.-.28*step(.928,fract(u.y*15.));
    }
    diffuseColor.rgb=(vec3(.01,.017,.024)+sky*vec3(.014,.024,.036)+cabin*vec3(.72,.91,1.))*
      (1.-.82*gasket)*(.71+.4*variation);
  }else if(piece==${p.cargo}.){
    diffuseColor.rgb*=.78+.14*u.y-.19*step(.98,fract(u.y*12.));
  }else if(piece==${p.stencil}.||piece==${p.plate}.||piece==${p.roofLight}.){
    diffuseColor.rgb=texture2D(vehicleLabels,u).rgb;
  }
`
const coachEmission=/* glsl */`
  float night=trafficClock.y;
  float lights=finish.w*night;
  totalEmissiveRadiance=vec3(0.);
  if(piece==${p.head}.)totalEmissiveRadiance=lights*vec3(7.4,7.27,6.87);
  if(piece==${p.daytime}.)totalEmissiveRadiance=finish.w*vec3(.99,1.08,1.2);
  if(piece==${p.tail}.)totalEmissiveRadiance=(1.48*lights+5.8*lamps.x)*vec3(1.,.014,.004);
  if(piece==${p.brake}.)totalEmissiveRadiance=lamps.x*vec3(5.8,.043,.009);
  if(piece==${p.indicator}.)totalEmissiveRadiance=lamps.y*vec3(5.6,1.31,.009);
  if(piece==${p.marker}.)totalEmissiveRadiance=lights*diffuseColor.rgb;
  if(piece==${p.plate}.)totalEmissiveRadiance=lights*.31*diffuseColor.rgb;
  if(piece==${p.roofLight}.)totalEmissiveRadiance=lights*1.21*diffuseColor.rgb;
  if(piece==${p.beaconA}.||piece==${p.beaconB}.){
    float power=piece==${p.beaconA}.?lamps.z:lamps.w;
    vec3 lens=diffuseColor.rgb;
    diffuseColor.rgb*=.24+.76*power;
    totalEmissiveRadiance=power*(7.4-2.6*night)*lens*lens;
  }
`

function coachMaterial(kit:Surfaces){
  const labels=kit.keep(lettering())
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.304,metalness:.246})
  m.name='astoriaVehicles'
  m.customProgramCacheKey=()=> 'astoriaVehicles'
  m.onBeforeCompile=shader=>{
    shader.uniforms.trafficClock={value:clock(kit)}
    shader.uniforms.vehicleLabels={value:labels}
    shader.vertexShader='attribute float panel;\n'+coachVary+controls+shader.vertexShader
      .replace('#include <color_vertex>',coachVertex)
    shader.fragmentShader=coachVary+'uniform vec3 trafficClock;uniform sampler2D vehicleLabels;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',coachColor)
      .replace('#include <emissivemap_fragment>',coachEmission)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(glazing)roughnessFactor=.085;
        if(wheel)roughnessFactor=.86-luster*.58;
        if(piece==${p.rubber}.)roughnessFactor=.91;
        if(piece==${p.chrome}.)roughnessFactor=.218;
      `)
      .replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(glazing)metalnessFactor=.24;
        if(piece==${p.chrome}.)metalnessFactor=.69;
        if(wheel)metalnessFactor=.39*luster;
        if(piece==${p.rubber}.)metalnessFactor=.01;
      `)
  }
  softenShadowBoundary(m,kit.structureLight)
  return m
}

// A single receiver per vehicle combines the tyre contact, the low-sun
// silhouette, twin low beams and reflected tail / warning light. A queue
// of headlights therefore never changes Three's scene-wide light count.
const roadVary=/* glsl */`
  varying vec2 roadPos;
  varying vec3 shadeVector;
  varying vec4 flashers;
`
const footprint=/* glsl */`
  vec2 q=abs(roadPos);
  float span=vColor.g,w=span>3.?1.084:.943;
  float under=(1.-smoothstep(w-.21,w+.436,q.x))*(1.-smoothstep(span-.338,span+.55,q.y));
  float stain=(1.-smoothstep(w-.15,w+.97,q.x))*(1.-smoothstep(span-.19,span+.95,q.y));
  float occlusion=.58*under+.294*stain;
  vec2 axis=shadeVector.xy;
  float reach=clamp(dot(roadPos,axis)/max(.001,dot(axis,axis)),.0,1.);
  vec2 cover=abs(roadPos-reach*axis);
  vec2 corner=max(cover-vec2(w-.41,span-.64),vec2(0.));
  float castShade=1.-smoothstep(.266,.687,length(corner));
  occlusion+=max(.0,.91-occlusion)*castShade*shadeVector.z*.584;
  vec3 spill=vec3(0.);
  float dark=trafficClock.y;
  if(vColor.r>.5&&dark>0.){
    float d=max(-roadPos.y-span,0.);
    float edge=(1.-smoothstep(6.1,11.,d))*(1.-smoothstep(1.84,3.95,q.x));
    float cone=exp(-.237*d)*smoothstep(.08,2.15,d)*edge;
    float lamp=(q.x-.656)/(.377+.291*d);
    float beam=cone*(.67*exp(-lamp*lamp)+.33*exp(-.15*q.x*q.x));
    float stopLight=exp(-1.75*abs(roadPos.y-span-.55)-5.3*pow(abs(q.x-.66),2.));
    spill+=dark*(beam*vec3(.151,.15,.138)+stopLight*vec3(.044,.002,.001)*(1.+2.2*flashers.x));
  }
  if(flashers.y>.5){
    float deck=exp(-.77*abs(q.x-1.12)-.32*q.y*q.y);
    float outer=exp(-1.37*abs(q.y-span-.43)-1.84*abs(q.x-.82));
    vec3 a=vec3(1.,.009,.001);
    vec3 b=flashers.y<1.5?vec3(.012,.085,1.):vec3(.83,.83,.76);
    if(flashers.y>2.5){a=vec3(1.,.42,.005);b=a;}
    float side=smoothstep(-1.,1.,roadPos.x);
    vec2 signal=flashers.zw*mix(vec2(1.,.42),vec2(.42,1.),side);
    spill+=(a*signal.x+b*signal.y)*(.009+.089*dark)*(deck+outer)*(1.-smoothstep(2.4,4.,q.x));
  }
  float alpha=max(occlusion,max(spill.r,max(spill.g,spill.b)));
  if(alpha<.003)discard;
  diffuseColor=vec4((vec3(.001,.002,.003)*occlusion+spill)/alpha,min(1.,alpha));
`
function pavementMaterial(kit:Surfaces){
  const sun=new T.Vector4(),direction=new T.Vector3()
  let direct:T.DirectionalLight|undefined
  const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
  m.onBeforeRender=(_,scene)=>{
    if(!direct||direct.parent!==scene)direct=scene.children.find(o=>o instanceof T.DirectionalLight) as T.DirectionalLight|undefined
    if(!direct){sun.set(0,1,0,0);return}
    direction.subVectors(direct.position,direct.target.position).normalize()
    sun.set(direction.x,direction.y,direction.z,Math.min(1,direct.intensity*.42))
  }
  m.customProgramCacheKey=()=> 'astoriaShadows'
  m.onBeforeCompile=shader=>{
    shader.uniforms.trafficSun={value:sun}
    shader.uniforms.trafficClock={value:clock(kit)}
    shader.vertexShader=roadVary+controls+'uniform vec4 trafficSun;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      roadPos=position.xz;
      flashers=vec4(drive.yw,pulse(vehicleSeed()));
      vec2 ray=vec2(dot(trafficSun.xyz,normalize(instanceMatrix[0].xyz)),
                    dot(trafficSun.xyz,normalize(instanceMatrix[2].xyz)));
      shadeVector=vec3(-ray*min(2.87,instanceColor.b/max(.117,trafficSun.y)),trafficSun.w);
    `)
    shader.fragmentShader=roadVary+'uniform vec3 trafficClock;\n'+shader.fragmentShader.replace('#include <color_fragment>',footprint)
  }
  return m
}
export function groundPatch(mode=0,moving=true){
  const g=new T.PlaneGeometry(8.3,moving?23:12.1).rotateX(-Math.PI/2).translate(0,.053,moving?-4.57:0)
  stationary(g,mode)
  return g
}
export function groundColor(kind:Kind,running:boolean){
  const m=models[kind]
  const height=kind==='truck'||kind==='tanker'||kind==='ambulance'?2.65:m.roof-.11
  return new T.Color(running?1:0,m.end,height)
}
export function vehicleMaterials(kit:Surfaces){
  if(!kit.has('astoriaVehicles')){
    kit.set('astoriaVehicles',coachMaterial(kit))
    kit.set('astoriaShadows',pavementMaterial(kit))
  }
  return {
    vehicles:kit.material('astoriaVehicles') as T.MeshStandardMaterial,
    shade:kit.material('astoriaShadows') as T.MeshBasicMaterial
  }
}
export function parkedPatch(kind:Kind){
  const mode=warning(kind)
  return contacts[mode]??=groundPatch(mode,false)
}
const contacts:T.PlaneGeometry[]=[]
