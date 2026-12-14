// DUMBO, east X and south Z. Mounted in the same harbour frame as the
// carousel and Pebble Beach. Keep NAVD88 elevations relative to the water.

import type {Course} from '../course.ts'
import {Batch,PI,tint} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {Face,frontage,windowsAtNight} from './dumbo-facades.ts'
import {clocktower,waterStreet} from './dumbo-clocktower.ts'
import {stAnns,terraces} from './dumbo-terraces.ts'

export function inEmpireStores(x:number,z:number){
  if(x< -279||x>30||z<3455||z>3599)return false
  if(z>3531)return x> -211&&x< -63&&z<3575+(x< -139?24:0)
  if(x< -220)return x> -278+.391*(z-3457)&&z<3518
  if(x< -68)return x> -213&&z>3457+(x+209)*.044&&z<3526
  return x> -42&&z>3466
}

const iron=0x2d3031,brick=0xa35440,pale=0xcac1af
const half=PI/2
function stores(f:Face,count:number,width:number,floors:number,high:number){
  const w=width/count,dy=(high-2.05)/floors
  f.box('base',width/2,.92,.29,width,2.26,.66,0x58413a)
  for(let j=0;j<count;j++){
    const u=(j+.5)*w,full=j%3===1||floors===4&&j>9
    for(let k=0;k<floors;k++){
      const wide=full||k===0
      const window=f.pane(wide?1:0,k===0?.58:.2)
      const opening=wide?Math.min(w*.56,2.91):1.25
      f.arch(u,w,2.05+k*dy,dy,k===0?.02:wide?.27:1.16,wide?1.135:.607,opening,
        [0xb8735b,0xb56650,0xa8614d,0xac604b][Math.floor(j/3)%4],window,.61)
      if(k===0){
        f.box('base',u,2.069,.299,opening+.11,.17,.99,0x82776b)
        f.box('base',u,3.28,.538,.071,2.49,.154,iron)
        f.box('base',u,4.32,.533,opening,.081,.169,iron)
        // Metal kick plates, awning sockets and a painted plinth on the
        // old loading doors. The stone sills continue behind the shutters.
        for(const side of [-1,1]){
          const edge=u+side*(opening+w)/4
          f.panel('base',edge,2.644,-.039,(w-opening)/2,1.18,0x514741)
          f.box('base',edge,3.88,-.084,.18,.36,.13,0x776557)
        }
      }
      if(wide)for(const s of [-1,1]){
        const h=k?.68*dy:.81*dy
        const a=u+s*(opening*.5+.51)
        f.panel(f.lib.shutter,a,2.05+k*dy+h*.53,-.071,.934,h,tint(0x555457,.77+.67*f.rng()))
      }
    }
    if(j%3===0)f.box('base',j*w,high/2+1,.074,.125,high-2,.21,iron)
  }
  f.box('base',width/2,high+.047,.26,width+.15,.186,.783,0xa49284)
}

function addition(f:Face,x:number,z:number,w:number,d:number,low:number,high:number,n:number){
  const base=f.from(x,z)
  for(const [i,s] of base.sides(w,d).entries())s.curtain(i%2?d:w,low,high,n)
  f.roof(x-.18,z-.18,high,w+.36,d+.36,0x78796e)
}

function warehouse(s:Face){
  // At the step in the north elevation, the eastern three warehouses
  // have an extra storey. The roof wraps a public court open to the sky.
  stores(s,18,86,4,17.23)
  stores(s.from(86,0),12,54.16,5,20.68)
  const east=s.from(140.16,0,half)
  stores(east,8,39.16,5,20.68)
  stores(s.from(0,57.99,-half),11,57.99,4,17.23)
  const rear=s.from(105.28,57.99,PI)
  stores(rear,21,105.28,4,17.23)
  stores(s.from(140.16,39.16,PI),7,34.88,5,20.68)
  s.roof(.32,.37,16.79,49.68,57.23,pale)
  s.roof(50,.37,16.79,25,2.87,pale)
  s.roof(50,19.7,16.79,25,38.29,pale)
  s.roof(75,.37,16.79,11,57.23,pale)
  s.roof(86,39.16,16.79,19.28,18.83,pale)
  s.roof(86,.37,20.61,53.79,38.42,0x788055)
  s.from(86,0,half).wall(0,0,39.16,16.79,20.68,brick)
  s.from(105.28,39.16,half).wall(0,0,18.83,0,16.79,brick)
  // Two lower lots on the Water and Main corner remain distinct.
  for(const [x,w,h] of [[105.28,8.11,17.21],[113.39,26.77,13.26]]){
    const f=s.from(x,42.03)
    for(const [i,a] of f.sides(w,15.96).entries()){
      const l=i%2?15.96:w
      a.wall(0,.01,l,-.23,h,0xc3a883)
      for(let j=0;j<Math.floor(l/4);j++)for(let y=4.6;y<h-1;y+=3.59)
        a.panel(a.pane(1),(j+.5)*l/Math.floor(l/4),y,-.08,1.92,2.45,0xc0b8b2)
    }
    f.roof(-.06,-.06,h,w+.12,16.08)
  }
  addition(s,12,5.24,35.83,19.07,16.8,21.38,1)
  addition(s,12,24.31,14.13,29.95,16.8,21.38,1)
  addition(s,26.13,24.31,59.9,29.95,16.8,21.38,1)
  addition(s,26.13,24.31,59.9,24.08,21.38,26.05,1)
  addition(s,86.03,4.26,46.85,32.6,20.61,26.05,1)
  for(const [a,z,w,d,h] of [[39,34,18,12.3,28.93],[79.2,30.4,23,13.51,31.48]]){
    s.box('base',a+w/2,(26+h)/2,z+d/2,w,h-26,d,0x686865)
    s.roof(a-.15,z-.15,h,w+.3,d+.3,0x92908d)
    for(let i=0;i<w/2;i++)s.panel('base',a+i*2+.5,(26+h)/2,z-.032,1.65,h-26.55,0x525458)
  }
  for(let k=0;k<6;k++){
    const x=99.4+6.12*k,z=21.8+(k%2)*5.43
    s.box('base',x,27.04,z,3.4,2,3.93,0xb4b4af)
    s.panel('base',x,26.95,z-1.99,3.21,1.5,0x545150)
  }
  s.railing(.35,.58,17.07,85.29)
  s.railing(86.36,.76,20.71,53.35)
  east.railing(.75,.7,20.71,37.5)
}

export function empireStores(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'DUMBO • Empire Stores and One Main Street'),lib=frontage(b)
  const s=new Face(lib,-209.5,3459.9,.04725)
  warehouse(s)
  terraces(s)
  stAnns(lib)
  const clock=clocktower(lib)
  waterStreet(lib)
  b.finish()
  const light=windowsAtNight(b)
  for(const mesh of b.group.children)mesh.castShadow=false
  return {group:b.group,dispose(){clock.dispose();b.dispose()},
    update(_seconds:number,night:number,sun?:{timestamp:number}){
      light(night)
      if(sun)clock.update(sun.timestamp)
    }}
}
