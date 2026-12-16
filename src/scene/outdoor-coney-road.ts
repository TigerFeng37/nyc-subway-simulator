// The Belt Parkway runs above both approaches and the Stillwell leads.
// Two independently surveyed carriageways flank the narrow median.
import * as T from 'three'
import {smoothstep} from '../lines.ts'
import {coneyClear} from '../nyc-coney.ts'
import {type Batch,random} from './geometry.ts'
import {member} from './outdoor-frame.ts'
import {Alignment,coneyData,unpack,yardAlignments} from './outdoor-coney-data.ts'
import {roadVehicle} from './streetscape.ts'
import {roadCar,streetSeed} from './road-fleet.ts'
import {RoadFleet} from './vehicle-pool.ts'

const paint=[0xc4c1b8,0xf0f0e6,0x81888c,0x343b40,0x263643,0x425052,0x903a2b,0x424d6a,0x17171a,0xdbae28]
const steel=0x637067,curb=0xaea69a,asphalt=0x575859,yellow=0xe8bc4d,stripe=0xd6d1c4
const directions=[-1,1]
const parkway=(x:number)=>2.755+8.964*smoothstep(498,720,x)*(1-smoothstep(1152,1330,x))
const stillwell=(_x:number,z:number)=>2.215+2.186*smoothstep(16844,16912,z)*(1-smoothstep(16981,17068,z))
export const belt=coneyData.roads['Belt Parkway'].map(row=>new Alignment(unpack(row),parkway))

function motorTraffic(b:Batch){
  const r=random(45116),pose=new T.Object3D()
  const fleet=new RoadFleet(b.group,b.kit,96,true)
  const cars=belt.flatMap((road,index)=>[-1,0,1].flatMap((lane,i)=>{
    const n=[14,18,16][i]
    return Array.from({length:n},(_,j)=>{
      const start=(j+.57*r())*road.length/n
      const style=roadCar(streetSeed(start,index*3+i),'highway')
      return {road,lane:lane*3.54,speed:[23.24,20.719,18.183][i],start,...style}
    })
  }))
  return {
    update(seconds:number){
      for(const {road,lane,start,speed,kind,paint,variation} of cars){
        const d=T.MathUtils.euclideanModulo(start+speed*seconds,road.length)
        const f=road.frame(d,3.74)
        pose.position.set(f.x-f.dz*lane,f.y+.009,f.z+f.dx*lane)
        pose.rotation.set(f.pitch,f.yaw,0,'YXZ')
        pose.scale.setScalar(.971+.052*variation)
        pose.updateMatrix()
        fleet.get(kind).add(pose.matrix,paint,d)
      }
      fleet.finish()
    },
    dispose(){fleet.dispose()}
  }
}

function lamp(b:Batch,q:Alignment,d:number,x:number,h:number){
  const s=Math.sign(x)
  member(b,'base',q.at(d,x,-.2),q.at(d,x,h),.143,.143,steel)
  member(b,'base',q.at(d,x,0),q.at(d,x,1.33),.274,.274,0x545e5d)
  member(b,'base',q.at(d,x,h-.2),q.at(d,x-2.01*s,h+.5),.092,.104,steel)
  b.box('base',d,x-s*2.24,h+.523,.893,.209,.432,0x7e8483)
  b.box(b.kit.has('cityLamp')?'cityLamp':'dim',d,x-s*2.26,h+.433,.792,.063,.371,0xf6e6b8)
}

function elevated(b:Batch,q:Alignment){
  const end=q.length
  b.onRail(d=>q.frame(d,7),()=>{
    b.sweep('base',0,end,[[-6.184,-.379],[-6.184,0],[6.184,0],[6.184,-.379]],asphalt,1,4.617)
    for(const s of directions){
      const off=s*5.419
      b.sweep('base',0,end,[[off-.069,.021],[off+.069,.021]],s>0?stripe:yellow,1,5.317)
      b.sweep('cement',0,end,[[s*5.643,-.008],[s*5.778,.337],[s*5.846,.833],
        [s*6.096,.833],[s*6.166,-.402],[s*5.644,-.453]],curb,2.417,6.405)
      for(let d=1.12;d<end-1.71;d+=12.192)b.box('base',d,s*1.778,.018,.135,.021,3.048,stripe)
      for(const u of [.876,2.708,4.677,5.958]){
        const x=s*u
        b.sweep('column',0,end,[[x-.195,-.343],[x+.195,-.343],[x+.089,-.431],
          [x+.053,-1.235],[x+.216,-1.292],[x+.216,-1.363],[x-.216,-1.363],
          [x-.216,-1.292],[x-.049,-1.235],[x-.089,-.449]],steel,1,9.174)
      }
    }
    for(let d=9;d<end;d+=43.39)lamp(b,q,d,5.988,10.24)
    for(let d=5;d<end;d+=4.838){
      b.box('column',d,6.039,-.828,.129,.975,.123,0x4c594d)
      b.box('column',d,-6.039,-.828,.129,.975,.123,0x4c594d)
    }
    for(let d=8;d<end;d+=23.184){
      const p=q.point(d),h=p.y
      if(h<5.5){
        b.box('cement',d,0,(.61-h)*.5,12.307,h+1.437,23.569,0x857e70)
        continue
      }
      const allowed=(x:number,z:number)=>coneyClear(x,z,1.6,1.6,0)&&
        !yardAlignments.some(a=>a.line.distance(x,z)<2.419)
      const offset=[0,3.9,-3.9,7.8,-7.8,10.56,-10.56].find(k=>directions.every(s=>{
        const p=q.at(d+k,s*3.727)
        return Math.abs(p.x-614)>14&&allowed(p.x,p.z)
      }))
      if(offset===undefined)continue
      const u=d+offset,cap=q.point(u).y-2.152
      b.box('cement',u,0,-1.761,12.176,.859,.965,0xbeb39f)
      for(const s of directions){
        b.box('cement',u,s*3.727,-1.997-cap/2,1.062,cap+.827,1.284,0xa8a292)
        b.box('cement',u,s*3.727,-2.171,2.34,.674,1.283,curb)
        b.box('cement',u,s*3.727,1.092-cap,1.697,2.871,1.826,0x838071)
      }
    }
  })
}

function avenue(b:Batch,q:Alignment,w:number,bridge=false){
  const r=random(Math.round(q.length*121)),end=q.length,lanes=w>=6
  b.onRail(d=>q.frame(d,4),()=>{
    b.sweep('base',0,end,[[-w-.1,-.517],[-w-.1,0],[w+.1,0],[w+.1,-.517]],asphalt,1,5.24)
    for(const s of directions){
      const edge=(w+1.52)*s
      b.sweep('base',0,end,[[s*(w-.117),-.103],[s*(w-.117),.131],[s*(w+2.49),.133],
        [s*(w+2.49),-.653]],curb,1,5.24)
      if(lanes)b.sweep('base',0,end,[[s*.065,.014],[s*.189,.014]],yellow,1,6.496)
      for(let d=4;d<end-2;d+=8.012){
        if(lanes)b.box('base',d,s*3.348,.014,.122,.022,2.437,stripe)
        const p=q.point(d)
        // The Bay 50 house supplies the curbside vehicles and poles here.
        if(bridge&&b.course.line.code==='NYCD'&&p.z<16378)continue
        if(bridge&&p.z>=16876&&p.z<=17015){
          b.box('column',d,edge,-.941,.233,1.154,8.015,steel)
          b.box('column',d,edge*.381,-.941,.233,1.154,8.015,steel)
          b.box('column',d,edge*1.065,.89,.103,.113,8.015,steel)
          b.box('column',d,edge*1.065,.401,.169,1.277,.179,steel)
          continue
        }
        if(d%47.992<8&&!(p.x>1011&&p.z>17554&&p.z<17721)&&
           coneyClear(q.at(d,edge).x,q.at(d,edge).z,1,1,0,1.35))
          lamp(b,q,d,edge,7.25)
        if(lanes&&r()>.64){
          const pos=q.at(d,s*(w-1.19),.04)
          roadVehicle(b,pos.x,pos.y,pos.z,q.frame(d).yaw+(s>0?0:Math.PI),paint[Math.floor(r()*9)],r()>.813)
        }
      }
    }
    if(bridge){
      for(const z of [16903,16931,16958,16985,17012]){
        const u=q.dist[4]+(z-q.points[4][1])*1.011
        const h=q.point(u).y-1.412
        b.box('cement',u,0,-1.617,2*w+4.19,.597,1.075,0xa39a86)
        for(const s of [-.76,0,.76])b.box('cement',u,s*w,-1.46-h*.54,1.14,h+1.62,1.337,0x8c8577)
      }
    }
  })
}

export function coneyRoads(b:Batch){
  for(const q of belt)elevated(b,q)
  for(const [name,paths] of Object.entries(coneyData.roads)){
    if(name==='Belt Parkway')continue
    const main=name==='Stillwell Avenue'
    for(const [i,path] of paths.entries()){
      const street=name.startsWith('West')
      const y=name==='Avenue X'?3.92:name==='Neptune Avenue'?2.161:street?2.029:2.077
      avenue(b,new Alignment(unpack(path),main?stillwell:()=>y),street||i?4.464:main?7.19:7.253,main)
    }
  }
  return motorTraffic(b)
}
