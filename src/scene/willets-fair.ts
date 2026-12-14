// Corona Park viewed from Roosevelt Avenue. The stadiums, yard and
// observation towers all use the same rigid east/south frame as the globe.
import * as T from 'three'
import type {Course} from '../course.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {unisphere} from './willets-globe.ts'

const tau=Math.PI*2
const disc=new T.CylinderGeometry(1,1,1,32)
const bust=new T.SphereGeometry(1,10,8)
const white=0xe2ded0,dark=0x463934,old=0x935443,rust=0xb87354
const light='pavilion wash',rim='pavilion crown'
function drum(b:Batch,x:number,z:number,y:number,r:number,h:number,color:number,mat='base'){
  b.add(disc,mat,new T.Matrix4().makeScale(r,h,r).setPosition(x,y,z),color)
}

// LiDAR medians for the three formerly accessible upper deck surfaces in
// NAVD88. The 64-foot observation decks hang from girders on the columns.
export const observationDecks=[
  [12244.62,-993.69,28.24],
  [12239.79,-1004.05,56.81],
  [12233.76,-995.96,71.11]
]
function observation(b:Batch){
  for(const [index,[x,z,level]] of observationDecks.entries()){
    const v=(a:number,r:number,y:number)=>new T.Vector3(x+r*Math.cos(a),y,z+r*Math.sin(a))
    const radius=32*.3048
    drum(b,x,z,(level+8)/2,2.055,level+2,0xc4bdaa,light)
    for(let y=10;y<level-7;y+=4.5)drum(b,x,z,y,2.068,.104,0x8b867a)
    const decks=index===2?[level-5.14,level]:[level]
    for(const y of decks){
      drum(b,x,z,y-.52,radius*.99,.97,0x75574a)
      drum(b,x,z,y-.29,radius,.54,old,rim)
      drum(b,x,z,y+.021,radius,.096,0xb39e80)
      for(let j=0;j<24;j++){
        const a=j*tau/24
        b.rod('steel',v(a,radius-.14,y),v(a,radius-.14,y+1.42),.066,dark)
        for(const h of [.52,1.32])b.rod('paint',v(a,radius-.14,y+h),v(a+tau/24,radius-.14,y+h),.058,0xbdb4a5)
      }
    }
    const high=level+4.92
    const base=decks[0]
    for(let j=0;j<12;j++){
      const a=(j+.25)*tau/12
      b.rod('paint',v(a,1.54,high-.32),v(a,9.95,level+3.05),.182,rust,.28)
      b.rod('paint',v(a,1.54,high-.74),v(a,9.95,level+3.04),.069,dark,.088)
      b.rod('paint',v(a,9.71,base-.44),v(a,9.89,level+3.16),.079,dark)
      b.rod('paint',v(a,9.95,level+3.06),v(a+tau/12,9.95,level+3.06),.123,old,.22)
      b.rod('paint',v(a,4.39,level+4.04),v(a+tau/12,4.39,level+4.04),.097,old)
    }
    drum(b,x,z,high-.49,2.29,1.1,dark)
    drum(b,x,z,high+.018,2.32,.15,white)
    if(index===2){
      for(const s of [-1,1]){
        const angle=1.244+s*1.57
        const p=v(angle,2.37,0)
        b.block('paint',p.x,36.1,p.z,.682,61.32,.38,dark,-angle)
        for(let y=10;y<66;y+=3.1)b.block('paint',p.x,y,p.z,1.1,.185,.83,0xc49f85,-angle)
      }
    }
  }
}

function pavilion(b:Batch){
  // The outer elliptical compression truss and concrete pylons remain.
  // The original suspended roof panels were removed after the fair.
  const circle=(t:number,r:number,y:number)=>{
    const x=36.58*Math.cos(t)*r,z=48.77*Math.sin(t)*r
    return new T.Vector3(12284.4+x*.921+z*.389,y,-944.7-x*.389+z*.921)
  }
  for(let j=0;j<16;j++){
    const a=(j+.5)*tau/16
    b.rod(light,circle(a,1,6),circle(a,1,37.1),1.93,0xcbc7b8)
    b.rod('base',circle(a,1,32.9),circle(a,1,36.71),1.952,0x9d9586)
    for(let k=0;k<4;k++){
      const p=a+k*tau/64,q=p+tau/64
      for(const r of [.863,1])for(const y of [34.55,37.66]){
        b.rod('paint',circle(p,r,y),circle(q,r,y),.245,0xe9b742,.36)
      }
      b.rod(rim,circle(p,1,37.58),circle(q,.863,34.55),.178,0xeab849)
      b.rod('paint',circle(p,.863,37.47),circle(q,1,37.47),.161,0xeac65c)
      b.rod('paint',circle(p,1,34.55),circle(q,1,37.58),.128,0xe9ac39)
    }
  }
  drum(b,12282,-1017.5,13.92,15.52,14.48,0xb3aa9d)
  drum(b,12282,-1017.5,21,15.82,.89,white)
  b.add(bust,'paint',new T.Matrix4().makeScale(13.38,3.78,13.38).setPosition(12282,20.15,-1017.5),0xc3d0d6)
}

// The 43-foot Rocket Thrower is a small, patinated silhouette on the
// central promenade, well below the canopy from most rail viewpoints.
function thrower(b:Batch){
  const x=12475.5,z=-1380.7,y=3.91
  const pos=(u:number,h:number,d=0)=>new T.Vector3(x+u*.394+d*.919,y+h,z+u*.919-d*.394)
  const bronze=0x53736a,gold=0xe7bc68
  const form=(a:T.Vector3,h:T.Vector3,r:number,w:number,col=bronze)=>{
    const axis=h.clone().sub(a)
    b.add(bust,'paint',new T.Matrix4().compose(a.clone().lerp(h,.5),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize()),
      new T.Vector3(r,axis.length()*.555,w)),col)
  }
  drum(b,x,z,y+.46,1.77,.97,0x736358)
  form(pos(0,.72),pos(.19,3.28),1.25,1.17,0x3b564c)
  form(pos(-.72,1.8),pos(-.35,5.9),.51,.52)
  form(pos(.36,1.97),pos(1.29,4.49),.39,.48)
  form(pos(1.29,4.45),pos(-.18,5.92),.53,.57)
  form(pos(-.32,4.02),pos(-.26,6.51),.94,.78,0x425b52)
  form(pos(-.45,5.58),pos(-.21,8.54),.953,.71)
  form(pos(-1.44,8.43),pos(1.27,8.55),.683,.664)
  form(pos(-.14,8.79),pos(-.25,10.19),.54,.488)
  form(pos(-1.22,8.47),pos(-1.94,10.41,-.31),.396,.366)
  form(pos(-1.94,10.41,-.31),pos(-1.48,12.37,-.24),.263,.301)
  form(pos(1.02,8.54),pos(2.91,9.42),.395,.32)
  form(pos(2.9,9.39),pos(3.82,11.04),.24,.276)
  const arc=(i:number)=>pos(-3.35+1.62*Math.sin(i*.51),11.58+1.45*Math.cos(i*.51))
  for(let i=0;i<9;i++){
    const p=arc(i)
    if(i)b.rod('paint',arc(i-1),p,.061,gold)
    for(let j=0;j<5;j++)b.rod('paint',p,p.clone().add(new T.Vector3(Math.sin(j*tau/5)*.21,Math.cos(j*tau/5)*.21,.03)),.08,gold)
  }
  b.rod('paint',pos(2.07,6.23),pos(3.83,11.21),.134,gold)
  form(pos(3.74,10.79),pos(4.5,13.12),.162,.151,gold)
}

function terrace(b:Batch){
  const x=11747.25,z=-1058,yaw=.366
  const box=(u:number,v:number,y:number,w:number,h:number,d:number,c:number,m='base')=>{
    b.block(m,x+u*Math.cos(yaw)+v*Math.sin(yaw),y,z-u*Math.sin(yaw)+v*Math.cos(yaw),w,h,d,c,yaw)
  }
  box(0,0,10.67,40,6.41,57,0xb18c6d)
  for(const k of [-1,1]){
    box(k*16,0,24,7.6,34,14,0xb7ad96)
    box(0,k*24,24,13,34,9.1,0xc0b49f)
  }
  for(const y of [39.2,43.4,47.6]){
    box(0,0,y,48.2,1.41,67,0xb8aa94)
    if(y===47.6)break
    box(0,0,y+2.04,47.81,2.83,66.55,0x324756,'paint')
  }
  for(let i=-10;i<=10;i++)for(const s of [-1,1])box(i*2.28,s*33.37,43.5,.162,8.5,.13,white)
  for(let i=-14;i<=14;i++)for(const s of [-1,1])box(s*23.98,i*2.29,43.5,.16,8.5,.16,white)
  box(0,0,49.62,26,3.27,32,0x8c8883)
}

export function fairBuilding(x:number,z:number){
  return x===12239.5&&z===-999||x===11747.25&&z===-1058
}

export function worldsFair(c:Course,kit:Surfaces){
  const group=new T.Group()
  group.name='Flushing Meadows • 1964–65 World’s Fair'
  const b=new Batch(c,kit,'Unisphere • New York State Pavilion • Rocket Thrower')
  b.group.position.y=-streetElevation('702')
  const illumination=(key:string,color:number)=>{
    if(!kit.has(key))kit.set(key,new T.MeshStandardMaterial({roughness:.64,emissive:color,emissiveIntensity:0}))
    b.ownSign(key)
    return kit.material(key) as T.MeshStandardMaterial
  }
  const wash=illumination(light,0x9857ad),crown=illumination(rim,0xffab40)
  const earth=unisphere(b)
  observation(b);pavilion(b);terrace(b);thrower(b)
  group.add(b.finish().group)
  group.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
  return {group,
    update(_s:number,night:number){
      earth.update(night)
      wash.emissiveIntensity=.415*night
      crown.emissiveIntensity=1.18*night
    },
    dispose(){group.removeFromParent();earth.dispose();b.dispose()}}
}
