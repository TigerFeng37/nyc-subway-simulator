import * as T from 'three'
import {clamp} from '../lines.ts'
import {spotConeGlsl} from './dust-beam.ts'

// Sparse floating dust around the camera, drawn only where light reaches it: the headlight cone
// plus a very dim ambient. Positions are integrated on the CPU and wrap inside a cube that
// follows the camera, so a handful of points always fills the view.
const COUNT=1200,SIDE=12,HALF=SIDE/2

const vertex=/* glsl */`
attribute float size;
uniform vec3 eye;
varying vec3 vWorld;
varying float vEdge;
void main(){
  vWorld=position;
  vec3 r=abs(position-eye)/${HALF.toFixed(1)};
  // Fade towards the cube faces so a wrap never shows as a pop.
  vEdge=1.-smoothstep(.7,1.,max(r.x,max(r.y,r.z)));
  vec4 mv=viewMatrix*vec4(position,1.);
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
  readonly points:T.Points
  readonly velocity=new Float32Array(COUNT*3)
  private position=new Float32Array(COUNT*3)
  private seed=1234567
  private u={
    eye:{value:new T.Vector3()},density:{value:0},
    spotPos:{value:new T.Vector3()},spotDir:{value:new T.Vector3(0,0,-1)},spotCos:{value:new T.Vector2(1,1)},
    spotColor:{value:new T.Vector3()}
  }
  private axis=new T.Vector3()
  private ready=false
  constructor(){
    const g=new T.BufferGeometry(),size=new Float32Array(COUNT)
    for(let i=0;i<COUNT;i++)size[i]=1.5+1.5*this.rand()
    g.setAttribute('position',new T.BufferAttribute(this.position,3))
    g.setAttribute('size',new T.BufferAttribute(size,1))
    const m=new T.ShaderMaterial({
      name:'Dust motes',vertexShader:vertex,fragmentShader:fragment,uniforms:this.u,
      blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:true
    })
    this.points=new T.Points(g,m)
    this.points.frustumCulled=false;this.points.visible=false;this.points.userData.skipPhoto=true
  }
  private rand(){
    this.seed=(this.seed*1664525+1013904223)>>>0
    return this.seed/4294967296
  }
  // Wake direction along the track, set by the world each frame (unit vector in xz).
  track(dx:number,dz:number){this.axis.set(dx,0,dz)}
  update(dt:number,camera:T.Camera,state:MoteState){
    const live=state.enabled&&state.density>0
    this.points.visible=live
    if(!live){this.ready=false;return}
    const {position:p,velocity:v}=this,eye=camera.position
    if(!this.ready){
      // First lit frame: scatter the cloud through the cube around the camera.
      for(let i=0;i<COUNT;i++){
        p[i*3]=eye.x+(this.rand()-.5)*SIDE
        p[i*3+1]=eye.y+(this.rand()-.5)*SIDE
        p[i*3+2]=eye.z+(this.rand()-.5)*SIDE
      }
      this.ready=true
    }
    dt=clamp(dt,0,.1)
    // Brownian kicks, damped, with a slow settling and a gust along the track when a train passes.
    const kick=.5*Math.sqrt(dt),damp=Math.exp(-1.2*dt)
    const gust=state.wake*(1.2+.08*state.speed),ax=this.axis.x,az=this.axis.z
    for(let i=0;i<COUNT;i++){
      const k=i*3
      v[k]=(v[k]+(this.rand()-.5)*kick+ax*gust*dt*(1+this.rand()))*damp
      v[k+1]=(v[k+1]+(this.rand()-.5)*kick-.02*dt+gust*dt*.3*(this.rand()-.5))*damp
      v[k+2]=(v[k+2]+(this.rand()-.5)*kick+az*gust*dt*(1+this.rand()))*damp
      for(let a=0;a<3;a++){
        const c=k+a,o=a===0?eye.x:a===1?eye.y:eye.z
        let x=p[c]+v[c]*dt-o
        x-=SIDE*Math.floor((x+HALF)/SIDE)
        p[c]=x+o
      }
    }
    ;(this.points.geometry.attributes.position as T.BufferAttribute).needsUpdate=true
    const u=this.u,s=state.spot
    u.eye.value.copy(eye)
    u.density.value=state.density
    u.spotPos.value.setFromMatrixPosition(s.matrixWorld)
    u.spotDir.value.setFromMatrixPosition(s.target.matrixWorld).sub(u.spotPos.value).normalize()
    const cone=s.angle
    u.spotCos.value.set(Math.cos(cone),Math.cos(cone*(1-s.penumbra)))
    // Same radiance scale as the beam pass, tamed: a mote is a speck, not a lamp.
    u.spotColor.value.set(s.color.r,s.color.g,s.color.b).multiplyScalar(s.intensity*.0025)
  }
  dispose(){this.points.geometry.dispose();(this.points.material as T.Material).dispose()}
}
