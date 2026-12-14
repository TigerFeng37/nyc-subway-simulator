import * as T from 'three'
import yard from '../data/nyc-sunnyside.json' with {type:'json'}
import type {Course} from '../course.ts'
import {Batch} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {ballast,level,section} from './sunnyside-ground.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {trains} from './sunnyside-stock.ts'
import {perimeter,service} from './sunnyside-verge.ts'
import {YardLight,type Buildings} from './yard-light.ts'
import type {solarPosition} from './solar.ts'
import {accent} from './shore-finish.ts'

const gray=0x70695e,iron=0x4f4840,wire=0x3a3a35
const lamp=(kit:Surfaces)=>kit.has('cityLamp')?'cityLamp':'base'

// Use the measured footprints here instead of extruding generic apartments
// over the two service tracks. The roof, glazing and fittings are scenic.
const works=[
  [4642.25,-1358.5,28.4,5.2,.264,10],
  [4897.5,-1655.5,76.4,14.9,-2.392,11.1]
] as const
export const isYardBuilding=(x:number,z:number)=>works.some(([a,b])=>x===a&&z===b)
function sheds(b:Batch,lights:YardLight){
  const brick=exteriorSkin(b,'brick'),metal=exteriorSkin(b,'tin'),roof=exteriorSkin(b,'roof')
  for(const [i,[x,z,w,l,yaw,h]] of works.entries()){
    const co=Math.cos(yaw),si=Math.sin(yaw),n=i?14:8,pitch=w/n
    const box=(mat:string,u:number,y:number,v:number,width:number,height:number,len:number,color:number)=>
      b.block(mat,x+co*u+si*v,level(x)+y,z-si*u+co*v,width,height,len,color,yaw)
    lights.boxes.push([x,z,w,l,yaw,h])
    if(!i){
      box(brick,0,4.41,0,w,9.42,l,0xc69471)
      box('cement',0,.56,0,w+.18,1.29,l+.17,0x90887c)
      box('cement',0,6.18,0,w+.37,.19,l+.42,0xd9d1be)
      box('column',0,9.31,0,w+.91,.41,l+1.37,0x575754)
    }else{
      // Two open entrances, with the roof carried along the flanks.
      box(metal,0,8.1,0,w,2.17,l,0xb8b8af)
      box('column',0,7.04,0,w+.24,.32,l+.21,0x58544b)
      box(metal,0,9.72,0,w-4,1.45,6.1,0x8f948e)
      box(roof,0,10.72,0,w-3,.43,6.61,0xbab8aa)
    }
    box(roof,0,9.54,0,w+.54,.28,l+.86,0xb0b0ad)
    for(const s of [-1,1]){
      const v=s*l*.5
      if(i){
        box(metal,0,3.6,v,w,7.5,.25,0xaeaba2)
        box('cement',0,.62,v,w,1.42,.41,0x827a70)
        box('column',0,6.36,v,w,.33,.47,0x89847d)
      }
      for(let j=0;j<n;j++){
        const a=(j+.5)*pitch-w*.5,y=i?8.03:7.69
        box('column',a,y,v+s*.18,pitch-.22,1.85,.19,0x323536)
        const on=(j+2*s)%5!==0
        box(on?lamp(b.kit):'base',a,y,v+s*.29,pitch-.46,1.51,.05,on?0x9f8f6c:0x475764)
        for(let k=-1;k<2;k++)box('column',a+k*pitch*.226,y,v+s*.34,.083,1.59,.08,0x383e40)
        box('column',a,y+.34,v+s*.34,pitch,.106,.11,0x353b3c)
        box('column',a-pitch*.5,4.49,v+s*.2,.19,9.1,.21,i?0x787872:0x713e2b)
        if(i)box('base',a,9.99,3.09*s,pitch-.39,.5,.13,0x414a51)
        else if((j+1)%3)box('base',a,3.18,v+s*.06,1.38,2.15,.14,0x313840)
        else box('column',a,1.66,v+s*.12,1.41,3.32,.23,0x6e746e)
      }
    }
    for(let j=1;j<n;j+=3){
      const a=j*pitch-w*.5,y=i?10.96:9.687
      box('column',a,y+.26,0,2.21,.54,1.57,0x696966)
      box('column',a,y+.74,0,1.2,.56,1.19,0x929696)
      box('column',a,y+1.03,0,1.4,.15,1.4,0x494747)
    }
  }
}
function portal(b:Batch,u:number,index:number,lights:YardLight){
  const rails=section(u)
  if(rails.length<2)return
  // The roof of the maintenance hall carries the contact wires inside.
  if(u>392&&u<471){
    while(rails.length&&rails[0]<-74)rails.shift()
    if(rails.length<2)return
  }
  const columns=[rails[0]-3.6]
  for(let j=1;j<rails.length;j++){
    const gap=rails[j]-rails[j-1],v=(rails[j]+rails[j-1])*.5
    if(gap>4.8&&v-columns.at(-1)!>35&&rails.at(-1)!-v>9)columns.push(v)
  }
  columns.push(rails.at(-1)!+3.6)
  const point=(v:number,h:number,off=0)=>{
    const x=4623+.787*(u+off)+.617*v
    return new T.Vector3(x,level(x)+h,-1313-.617*(u+off)+.787*v)
  }
  const beam=(a:T.Vector3,z:T.Vector3,r:number,color=iron)=>b.rod('column',a,z,r*.5,color,r)
  for(const [j,v] of columns.entries()){
    const base=point(v,.44)
    lights.members.push([base,base,0,10.46,1.13])
    b.block('cement',base.x,base.y,base.z,1.35,.89,1.39,0x8b8581)
    for(const s of [-1,1])beam(point(v,.83,s*.29),point(v,10.46,s*.29),.19,gray)
    for(let k=0;k<6;k++){
      const o=k%2?.29:-.29
      beam(point(v,.8+1.56*k,o),point(v,2.36+1.56*k,-o),.081)
    }
    if((index+3*j)%6===0){
      beam(point(v,9.85),point(v,15.67),.195)
      const at=point(v,15.7)
      lights.lamps.push(at)
      b.block('column',at.x,at.y,at.z,2.84,.23,.65,0x3e4444)
      for(const s of [-1,1]){
        b.block(lamp(b.kit),at.x+s*.771,at.y-.32,at.z,1.05,.405,.74,0xffd198)
        accent(b,at.x+s*.771,at.y-.32,at.z,0xffc786,1.62)
      }
    }
    if(!j)continue
    const a=columns[j-1],count=Math.ceil((v-a)/3.65)
    lights.members.push([point(a,0),point(v,0),8.15,8.15,.85])
    for(const h of [8.15,9.76])beam(point(a,h),point(v,h),.223,gray)
    for(let k=0;k<count;k++){
      const t=a+(v-a)*k/count,end=a+(v-a)*(k+1)/count
      beam(point(t,k%2?9.76:8.15),point(end,k%2?8.15:9.76),.093)
    }
  }
  for(const v of rails){
    beam(point(v,6.02),point(v,8.13),.059)
    const at=point(v,7.8)
    b.block('base',at.x,at.y,at.z,.226,.54,.226,0x5c4631)
  }
}
function overhead(b:Batch,lights:YardLight){
  for(let i=-12;i<=16;i++)portal(b,22.7+i*45.4,i,lights)
  const a=new T.Vector3(),z=new T.Vector3()
  for(const t of yard.tracks){
    if(!(t[0]&2))continue
    for(let i=1;i<t.length;i+=2){
      const x=t[i]*.1,y=t[i+1]*.1
      z.set(x,level(x)+6.04,y)
      if(i>1)b.rod('column',a,z,.026,wire,.053)
      a.copy(z)
    }
  }
}

export function sunnyside(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'Sunnyside Yard')
  const light=new YardLight()
  const {rows,material}=ballast(b,light)
  perimeter(b,light);service(b,light)
  sheds(b,light)
  const traffic=trains(b,rows,light)
  overhead(b,light)
  b.finish()
  b.group.traverse(o=>{o.castShadow=false})
  return {
    group:b.group,
    update(time:number,night:number,sun?:ReturnType<typeof solarPosition>,buildings?:Buildings){
      light.update(night,sun,buildings);traffic.update(time)
    },
    dispose(){traffic.dispose();b.dispose();material.dispose();light.map.dispose()}
  }
}
