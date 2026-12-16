import * as T from 'three'
import {clamp} from '../lines.ts'
import {spotConeGlsl} from './dust-beam.ts'

// Sparse floating dust around the camera, drawn only where light reaches it: the headlight cone
// plus a very dim ambient. Motion and periodic cube wrapping run entirely in the vertex shader
// from static attributes so updates cost O(1) CPU work and zero buffer uploads.
const COUNT=1200,SIDE=12,HALF=SIDE/2,TAU=Math.PI*2

const vertex=/* glsl */`
attribute float size;
attribute vec4 seed;
uniform vec3 eye;
uniform vec3 eyeMod;
uniform float time;
uniform vec3 wakeOffset;
uniform float wakePhase;
varying vec3 vWorld;
varying float vEdge;
const float SIDE=${SIDE.toFixed(1)};
const float HALF=${HALF.toFixed(1)};
const float TAU=${TAU.toFixed(7)};
void main(){
  vec3 p0=seed.xyz*TAU;
  vec3 p1=seed.yzx*TAU+vec3(1.3,2.1,.7);
  vec3 p2=seed.zxy*TAU+vec3(2.7,4.2,1.9);
  vec3 f0=vec3(.41,.47,.37)+vec3(.31,.29,.37)*seed.yzw;
  vec3 f1=vec3(1.13,1.27,1.07)+vec3(.47,.43,.53)*seed.zwx;
  vec3 f2=vec3(2.37,2.51,2.23)+vec3(.61,.59,.67)*seed.wxy;
  vec3 drift=.18*sin(time*f0+p0)+.07*cos(time*f1+p1)+.025*sin(time*f2+p2);
  vec3 swPhase=seed.yzx*TAU+vec3(.5,1.7,3.1);
  vec3 swFreq=vec3(1.7,2.1,1.9)+vec3(1.1,1.3,1.2)*seed.wxy;
  vec3 swirl=.25*(sin(wakePhase*swFreq+swPhase)-sin(swPhase));
  float settle=mod(.02*time,SIDE);
  vec3 worldLocal=position+drift-vec3(0.,settle,0.)+wakeOffset*(1.+seed.w)+swirl;
  vec3 rel=worldLocal-eyeMod-SIDE*floor((worldLocal-eyeMod+HALF)/SIDE);
  vWorld=eye+rel;
  vec3 r=abs(rel)/HALF;
  // Fade towards the cube faces so a wrap never shows as a pop.
  vEdge=1.-smoothstep(.7,1.,max(r.x,max(r.y,r.z)));
  vec4 mv=viewMatrix*vec4(vWorld,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=size;
}
`
const fragment=/* glsl */`
uniform vec3 spotColor;
uniform float density;
varying vec3 vWorld;
varying float vEdge;
${spotConeGlsl}
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float disc=1.-smoothstep(.35,1.,length(q));
  float reach=1./(1.+.03*length(vWorld-spotPos)*length(vWorld-spotPos));
  vec3 light=spotColor*dustSpot(vWorld)*reach+vec3(.04)*density;
  gl_FragColor=vec4(light*disc*vEdge*density,1.);
}
`

export type MoteState={density:number;enabled:boolean;speed:number;wake:number;spot:T.SpotLight}

export class DustMotes {
  readonly points:T.Points<T.BufferGeometry,T.ShaderMaterial>
  private prng=1234567
  private time=0
  private wakeVel=new T.Vector3()
  private wakeOffset=new T.Vector3()
  private wakeSpin=0
  private wakePhase=0
  private u={
    eye:{value:new T.Vector3()},eyeMod:{value:new T.Vector3()},time:{value:0},
    wakeOffset:{value:new T.Vector3()},wakePhase:{value:0},density:{value:0},
    spotPos:{value:new T.Vector3()},spotDir:{value:new T.Vector3(0,0,-1)},spotCos:{value:new T.Vector2(1,1)},
    spotColor:{value:new T.Vector3()}
  }
  private axis=new T.Vector3()
  constructor(){
    const g=new T.BufferGeometry()
    const pos=new Float32Array(COUNT*3),size=new Float32Array(COUNT),seed=new Float32Array(COUNT*4)
    for(let i=0;i<COUNT;i++){
      const k=i*3,s=i*4
      pos[k]=(this.rand()-.5)*SIDE;pos[k+1]=(this.rand()-.5)*SIDE;pos[k+2]=(this.rand()-.5)*SIDE
      size[i]=1.5+1.5*this.rand()
      seed[s]=this.rand();seed[s+1]=this.rand();seed[s+2]=this.rand();seed[s+3]=this.rand()
    }
    g.setAttribute('position',new T.BufferAttribute(pos,3))
    g.setAttribute('size',new T.BufferAttribute(size,1))
    g.setAttribute('seed',new T.BufferAttribute(seed,4))
    const m=new T.ShaderMaterial({
      name:'Dust motes',vertexShader:vertex,fragmentShader:fragment,uniforms:this.u,
      blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:true
    })
    this.points=new T.Points(g,m)
    this.points.frustumCulled=false;this.points.visible=false;this.points.userData.skipPhoto=true
  }
  private rand(){
    this.prng=(this.prng*1664525+1013904223)>>>0
    return this.prng/4294967296
  }
  // Wake direction along the track, set by the world each frame (unit vector in xz).
  track(dx:number,dz:number){this.axis.set(dx,0,dz)}
  update(dt:number,camera:T.Camera,state:MoteState){
    const live=state.enabled&&state.density>0
    this.points.visible=live
    if(!live){this.wakeVel.set(0,0,0);this.wakeSpin=0;return}
    dt=clamp(dt,0,.1)
    this.time+=dt
    const damp=Math.exp(-1.2*dt),gust=state.wake*(1.2+.08*state.speed)
    this.wakeVel.x=(this.wakeVel.x+this.axis.x*gust*dt)*damp
    this.wakeVel.z=(this.wakeVel.z+this.axis.z*gust*dt)*damp
    this.wakeOffset.x+=this.wakeVel.x*dt
    this.wakeOffset.z+=this.wakeVel.z*dt
    this.wakeSpin=(this.wakeSpin+gust*dt)*damp
    this.wakePhase+=this.wakeSpin*dt
    const u=this.u,eye=camera.position,s=state.spot
    u.eye.value.copy(eye)
    // Wrap eye in float64 on CPU so cube offsets stay precise even at ~12 km route coordinates.
    u.eyeMod.value.set(
      eye.x-SIDE*Math.floor(eye.x/SIDE),
      eye.y-SIDE*Math.floor(eye.y/SIDE),
      eye.z-SIDE*Math.floor(eye.z/SIDE)
    )
    u.time.value=this.time
    u.wakeOffset.value.copy(this.wakeOffset)
    u.wakePhase.value=this.wakePhase
    u.density.value=state.density
    u.spotPos.value.setFromMatrixPosition(s.matrixWorld)
    u.spotDir.value.setFromMatrixPosition(s.target.matrixWorld).sub(u.spotPos.value).normalize()
    const cone=s.angle
    u.spotCos.value.set(Math.cos(cone),Math.cos(cone*(1-s.penumbra)))
    // Same radiance scale as the beam pass, tamed: a mote is a speck, not a lamp.
    u.spotColor.value.set(s.color.r,s.color.g,s.color.b).multiplyScalar(s.intensity*.0025)
  }
  /** Evaluates one mote's wrapped world position using the same math as the vertex shader. */
  evalPosition(index:number,out=new T.Vector3()){
    const g=this.points.geometry
    const pos=g.attributes.position as T.BufferAttribute
    const seed=g.attributes.seed as T.BufferAttribute
    const s=[seed.getX(index),seed.getY(index),seed.getZ(index),seed.getW(index)]
    const p=[pos.getX(index),pos.getY(index),pos.getZ(index)]
    const t=this.u.time.value,wp=this.u.wakePhase.value
    const wo=this.u.wakeOffset.value,em=this.u.eyeMod.value,eye=this.u.eye.value
    const woArr=[wo.x,wo.y,wo.z],emArr=[em.x,em.y,em.z],eyeArr=[eye.x,eye.y,eye.z]
    const settle=(.02*t)%SIDE,gScale=1+s[3]
    const f0Base=[.41,.47,.37],f0Span=[.31,.29,.37]
    const f1Base=[1.13,1.27,1.07],f1Span=[.47,.43,.53],p1Off=[1.3,2.1,.7]
    const f2Base=[2.37,2.51,2.23],f2Span=[.61,.59,.67],p2Off=[2.7,4.2,1.9]
    const swBase=[1.7,2.1,1.9],swSpan=[1.1,1.3,1.2],swOff=[.5,1.7,3.1]
    const outArr=[0,0,0]
    for(let a=0;a<3;a++){
      const s1=s[(a+1)%3],s2=s[(a+2)%3]
      const drift=.18*Math.sin(t*(f0Base[a]+f0Span[a]*s[(a+1)%4])+s[a]*TAU)
        +.07*Math.cos(t*(f1Base[a]+f1Span[a]*s[(a+2)%4])+s1*TAU+p1Off[a])
        +.025*Math.sin(t*(f2Base[a]+f2Span[a]*s[(a+3)%4])+s2*TAU+p2Off[a])
      const swP=s1*TAU+swOff[a],swF=swBase[a]+swSpan[a]*s[(a+3)%4]
      const swirl=.25*(Math.sin(wp*swF+swP)-Math.sin(swP))
      const w=p[a]+drift-(a===1?settle:0)+woArr[a]*gScale+swirl-emArr[a]
      outArr[a]=eyeArr[a]+w-SIDE*Math.floor((w+HALF)/SIDE)
    }
    return out.set(outArr[0],outArr[1],outArr[2])
  }
  dispose(){this.points.geometry.dispose();this.points.material.dispose()}
}
