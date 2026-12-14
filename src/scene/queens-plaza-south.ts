// Pre-war industrial loft next to One QPS, NYC Footprints object 607209.
// Site axes run along 42nd Road and 24th Street, absolute heights NAVD88.
// The Manhattan-bound Flushing curve is smoothed more broadly than the
// real tracks. Trim its corner instead of erasing the entire block.
import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch,random,tint} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'
import {runningBond} from './nyc-running-bond.ts'

type Point=[number,number]
const ring:Point[]=[[-26.2,23.51],[-26.2,7],[-24.4,-3.7],[-18.9,-14.1],[-12.7,-19.18],
                    [28.18,-23.55],[28.18,23.51]]
const roof=26.16,parapet=27.23
function sash(b:Batch,on:boolean){
  const key='Queens Plaza loft '+(on?'light':'shade')
  if(!b.kit.has(key)){
    const rng=random(761)
    const map=canvasMap(368,272,(g,w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,'#737879');grad.addColorStop(.18,'#98b2c0')
      grad.addColorStop(.52,'#bec6ca');grad.addColorStop(.58,'#686f72');grad.addColorStop(1,'#4c4a47')
      g.fillStyle=grad;g.fillRect(0,0,w,h)
      for(let i=0;i<43;i++){
        const x=rng()*w,y=rng()*h*.77
        g.fillStyle='rgba(48,48,52,'+(.032+rng()*.416)+')'
        g.fillRect(x,y,rng()*w*.18,h-y)
      }
      for(let j=0;j<4;j++)for(let i=0;i<7;i++){
        g.fillStyle='rgba(202,192,169,'+(.02+rng()*.32)+')'
        g.fillRect(i*w/7,j*h/4,w/7,h/4)
      }
      for(let i=0;i<7;i++){
        g.fillStyle=i%2?'#22201f':'#303438';g.fillRect(w*i/7,0,i===2||i===5?6:3,h)
      }
      for(let j=0;j<4;j++){
        g.fillStyle='#272c2b';g.fillRect(0,h*j/4,w,j===2?6:4)
      }
      g.lineWidth=14;g.strokeStyle='#222425';g.strokeRect(0,0,w,h)
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.29,metalness:.087,
      emissive:on?0xffda94:0,emissiveMap:on?map:null,emissiveIntensity:0}))
  }
  b.ownSign(key)
  return key
}

export function queensPlazaSouth(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'23-10 Queens Plaza South'),rng=random(2310)
  const bond=runningBond(b,21,20),day=sash(b,false),lit=sash(b,true)
  const stone=0xc6bdac,cap=0x827e72,piers=0xb5aa96,brick=0xb09c82
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    const w=Math.hypot(u-x,v-z),dx=(u-x)/w,dz=(v-z)/w,yaw=-Math.atan2(dz,dx)
    const panel=(key:string,d:number,y:number,p:number,a:number,h:number,l:number,color:number|T.Color)=>
      b.block(key,x+dx*d+dz*p,y,z+dz*d-dx*p,a,h,l,color,yaw)
    panel(bond,w*.5,10.5,-.254,w+.052,31,.52,brick)
    panel('column',w*.5,26.58,-.18,w+.085,1.08,.44,stone)
    panel('column',w*.5,parapet-.065,-.175,w+.148,.169,.686,cap)
    panel('base',w*.5,25.904,.044,w+.038,.197,.156,0x423d37)
    panel('cement',w*.5,26.088,.074,w+.167,.202,.361,stone)
    if(i===6)continue
    const n=Math.max(1,Math.round(w/5.93)),step=w/n
    for(let j=0;j<=n;j++){
      const d=j*step
      panel('column',d,15.63,.079,.634,21.64,.37,piers)
      panel('column',d,25.38,.16,.907,.52,.345,stone)
      panel('column',d,25.76,.18,1.05,.218,.435,cap)
      panel('base',d,15.189,.273,.193,18.83,.054,0x837867)
      if(j===n)continue
      const a=d+step*.5
      for(let floor=0;floor<4;floor++){
        const h=8.58+floor*4.962
        const paint=tint(rng()<.64?0xe0e5de:0xb6bcc0,.56+.55*rng())
        panel('base',a,h,.037,step-.98,3.729,.12,0x494744)
        panel(rng()<.144?lit:day,a,h,.112,step-1.226,3.416,.074,paint)
        panel('column',a,h-1.856,.179,step-.829,.19,.381,stone)
        panel('base',a,h+1.756,.144,step-.941,.16,.231,0x706c65)
        panel('column',a,h+2.057,.094,step-.676,.226,.296,piers)
        for(const k of [-1,1]){
          panel('column',a+k*(step-1.22)*.217,h,.172,.067,3.55,.093,0x50585b)
          panel('base',a,h+k*.805,.163,step-1.16,.051,.09,0x353b3c)
        }
        const blind=rng()
        if(blind<.38){
          const lift=.175+blind*3.54
          panel('column',a,h+1.706-lift*.5,.152,step-1.26,lift,.023,tint(0xa49e8c,.39+.65*rng()))
        }
        if(j===2&&floor===2||j===5&&floor===1){
          panel('column',a-.538,h-.9,.433,1.18,.764,.865,0xafa998)
          panel('base',a-.538,h-.931,.875,.941,.544,.046,0x4b504d)
          for(let k=-2;k<=2;k++)panel('column',a-.538,h-.93+k*.087,.904,.926,.031,.033,0x797c76)
        }
      }
    }
  }
  const g=new T.ShapeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z))))
  g.rotateX(-Math.PI/2);g.translate(0,roof,0)
  b.ownMesh(g,kit.material('cement'))
  for(const x of [-14.7,-.63,14.93]){
    for(const z of [-8,2.54,8.67]){
      b.block('base',x,26.28,z,2.837,.323,4.644,0x363636)
      b.block('column',x,26.56,z,2.49,.387,4.33,0x797672)
      for(let j=0;j<5;j++)b.block('base',x,26.76,z+(.823*j-1.65),2.38,.074,.758,0x626c72)
    }
  }
  b.group.rotation.y=-.62
  b.group.position.set(4043.75,-streetElevation('718'),-1765)
  b.finish()
  b.group.traverse(o=>{o.castShadow=false})
  const group=new T.Group()
  group.name='Queens Plaza South • industrial frontage'
  group.add(b.group)
  const glow=kit.material(lit) as T.MeshStandardMaterial
  return {group,update(_elapsed:number,night:number){glow.emissiveIntensity=.78*night},
    dispose(){group.removeFromParent();b.dispose()}}
}
