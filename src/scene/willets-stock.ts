// Lightweight scenic rolling stock. A three-door A Division body and a
// commuter car share their steel atlas within each fleet, independently of
// the full drivable train. Positions are measured along each actual road.
import {weatheredRail} from './rail-oxide.ts'
import * as T from 'three'
import {getTrainSpec} from '../train/fleet.ts'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {clamp} from '../lines.ts'
import tracks from '../data/nyc-corona.json' with {type:'json'}
import {span} from './willets-beams.ts'
import {inCoronaThroat,yardLeads} from './willets-point-leads.ts'

const r188=getTrainSpec('T')
const seatMetal=0x858f9d
const pose=new T.Object3D()
type P={x:number;z:number;d:number}
type Path=ReturnType<typeof path>
function path(coords:number[]){
  const points:P[]=[]
  let length=0
  for(let i=1;i<coords.length;i+=2){
    const x=coords[i]*.1,z=coords[i+1]*.1,a=points.at(-1)
    if(a)length+=Math.hypot(x-a.x,z-a.z)
    points.push({x,z,d:length})
  }
  const at=(s:number)=>{
    let j=1
    while(j<points.length-1&&s>points[j].d)j++
    const a=points[j-1],q=points[j]
    const t=(s-a.d)/(q.d-a.d||1)
    return {x:a.x+t*(q.x-a.x),z:a.z+t*(q.z-a.z)}
  }
  return {points,length,at}
}

function atlas(b:Batch,commuter:boolean){
  const key=commuter?'Port Washington M7':'Corona R188'
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(1024,512,p=>{
      const rect=(x:number,y:number,w:number,h:number,c:string)=>{
        p.fillStyle=c;p.fillRect(x,y,w,h)
      }
      const metal=p.createLinearGradient(0,0,0,192)
      for(const [i,c] of ['#737779','#9da2a3','#b2b6b9','#e3e1d9','#aaafad','#909393','#c4c4bf','#737474'].entries())metal.addColorStop(i/7,c)
      p.fillStyle=metal;p.fillRect(0,0,1024,192)
      if(commuter)rect(0,45,1024,61,'#203a52')
      const glass=(x:number,y:number,w:number,h:number)=>{
        rect(x-2,y-2,w+4,h+4,'#121a22');rect(x,y,w,h,'#243541')
        rect(x+2,y+3,w-4,5,'#7f8c91');rect(x+4,y+12,w-9,11,'#375164')
      }
      for(let i=0;i<15;i++)rect(0,110+i*3,1024,1,i%2?'#717679':'#a9afb2')
      if(commuter){
        for(let i=0;i<12;i++)glass(110+i*68,50,56,49)
      }else{
        for(const x of [34,277,390,542,655,903])glass(x,48,88,58)
      }
      for(const x of commuter?[62,962]:[179,512,845]){
        rect(x-50,28,100,132,'#51575d')
        rect(x-48,30,96,128,'#aeb2b4');rect(x-1,31,3,127,'#373e43')
        for(const k of [-1,1])glass(x+24*k-15,49,30,53)
        rect(x-26,22,52,3,'#323b40')
      }
      rect(0,165,1024,27,'#2d3034')
      for(let i=0;i<31;i++)rect(i*33+3,170,24,13,i%2?'#525459':'#1e2022')
      // Roof ribs, two access doors, fan casings and return vents.
      rect(0,192,1024,160,'#b7bbb9')
      for(let j=0;j<14;j++)rect(0,197+11*j,1024,2,'#808887')
      for(let i=0;i<8;i++)rect(128*i+1,192,2,160,'#93979a')
      for(const a of [54,792]){
        rect(a,203,178,138,'#565f62');rect(a+4,207,170,130,'#a6adae')
        for(let i=0;i<12;i++)rect(a+8+i*5,213,2.6,116,'#424b51')
        p.fillStyle='#626b70';p.beginPath();p.arc(a+121,272,44,0,2*Math.PI);p.fill()
        for(let i=0;i<15;i++)rect(a+80,233+i*5.2,80,2,'#858d90')
      }
      // The front bulkhead reads through gaps in the storage tracks.
      rect(0,352,1024,160,'#6b7076')
      rect(0,352,160,160,commuter?'#d1aa37':'#a7acae')
      rect(7,358,146,113,'#182231');rect(56,362,48,135,'#81868b')
      glass(12,387,39,48);glass(110,387,39,48);glass(61,385,38,43)
      rect(21,486,121,17,'#323638')
      for(const x of [18,128]){rect(x,447,14,10,'#be281d');rect(x,461,14,5,'#e3e4e5')}
      if(!commuter){
        p.fillStyle='#853890';p.beginPath();p.arc(80,373,9,0,2*Math.PI);p.fill()
        p.fillStyle='#fff';p.textAlign='center';p.font='bold 14px Arial';p.fillText('7',80,378)
      }
    }))
    b.kit.set(key,new T.MeshStandardMaterial({map,roughness:.41,metalness:.27}))
  }
  b.ownSign(key)
  return key
}

function body(w:number,h:number,length:number){
  const p:number[]=[],uv:number[]=[],indices:number[]=[]
  type V=[number,number,number]
  const quad=(a:V,b:V,c:V,d:V,left:number,top:number,right:number,bottom:number)=>{
    const j=p.length/3
    p.push(...a,...b,...c,...d)
    uv.push(left/1024,1-bottom/512,right/1024,1-bottom/512,right/1024,1-top/512,left/1024,1-top/512)
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  const x=w/2,z=length/2-.22,y=h-.41
  for(const k of [-1,1]){
    quad([x*k,.38,z*k],[x*k,.38,-z*k],[x*k,y,-z*k],[x*k,y,z*k],1,1,1023,190)
    quad([x*k,y,z*k],[x*k,y,-z*k],[(x-.31)*k,h,-z*k],[(x-.31)*k,h,z*k],1,193,1023,206)
    quad([-x*k,.38,z*k],[x*k,.38,z*k],[x*k,y,z*k],[-x*k,y,z*k],1,353,159,511)
    quad([-x*k,y,z*k],[x*k,y,z*k],[(x-.31)*k,h,z*k],[-(x-.31)*k,h,z*k],1,353,159,359)
  }
  quad([.31-x,h,z],[x-.31,h,z],[x-.31,h,-z],[.31-x,h,-z],2,193,1022,351)
  // Rotate the UVs on the horizontal face so the ribs run along the car.
  uv.splice(-8,8,.002,1-351/512,.002,1-193/512,.998,1-193/512,.998,1-351/512)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}

const local=body(r188.width,r188.height,r188.length)
const m7=body(3.2,3.91,25.91)
function car(road:Path,s:number,pitch:number,y:number){
  const a=road.at(s-pitch*.36),z=road.at(s+pitch*.36)
  pose.position.set((a.x+z.x)*.5,y,(a.z+z.z)*.5)
  pose.rotation.set(0,Math.atan2(z.x-a.x,z.z-a.z),0)
  pose.updateMatrix()
  return pose
}

// Yard leads peel away from the elevated line before the parallel storage
// fan. Correct only the western approach. The shop apron is nearly level.
export function railTop(x:number,z:number,line:number){
  if(line===1||line===2)return 3.67
  const t=clamp((11926-x)/301,0,1)
  return 3.48+t*t*(3-2*t)*9.37+.00089*(z+1995)
}

export function coronaStock(b:Batch){
  const steel=atlas(b,false),commuter=atlas(b,true)
  const leads=tracks.filter(t=>inCoronaThroat(t)&&t.at(-1)!> -19500)
  yardLeads(b,leads,railTop)
  for(const t of tracks){
    if(inCoronaThroat(t))continue
    const road=path(t),q=road.points,line=t[0],main=line===1||line===2
    if(main&&line===2&&q[0].z> -1700)continue
    for(let i=1;i<q.length;i++){
      const a=q[i-1],e=q[i],x=e.x-a.x,z=e.z-a.z
      const len=e.d-a.d
      if(len<.01)continue
      const spread=(p:P,n:number,dy:number)=>new T.Vector3(p.x-z/len*n,railTop(p.x,p.z,line)+dy,p.z+x/len*n)
      span(b,'base',spread(a,0,-.28),spread(e,0,-.28),3.19,.385,main?0x6a6157:0x4c4540)
      if(a.x<11919&&!main){
        const h=railTop(a.x,a.z,line)
        span(b,'base',spread(a,0,-.8),spread(e,0,-.8),3.21,1.27,0x706f63)
        b.block('base',a.x,(h+1.4)*.5,a.z,1.21,h-3,1.47,0x887f72)
      }
      for(const k of [-.743,.743]){
        b.rod(main?'paint':weatheredRail(b.kit),spread(a,k,0),spread(e,k,0),.072,main?seatMetal:0xffffff,.111)
      }
      if(a.x>11940&&e.x<12347&&line!==1)for(let j=.22;j<len;j+=1.22){
        const m=spread(a,0,-.128).lerp(spread(e,0,-.128),j/len)
        b.block('base',m.x,m.y,m.z,2.54,.104,.19,0x342f2b,Math.atan2(x,z))
      }
    }
    if(line<100)continue
    const pitch=r188.length
    for(let i=0;i<r188.count;i++){
      const s=road.length-(line-100)-(i+.5)*pitch
      const p=road.at(s)
      const y=railTop(p.x,p.z,line),obj=car(road,s,pitch,y)
      b.add(local,steel,obj.matrix,i%3===0?0xf4f4f3:0xffffff)
      const {x,z}=obj.position
      b.block('base',x,y+.37,z,2.43,.68,pitch-.43,0x282726,obj.rotation.y)
      b.block('base',x,y-.027,z,2.61,.063,pitch-.18,0x302e2c,obj.rotation.y)
      for(const k of [-1,1]){
        const r=road.at(s+k*4.9)
        b.block('paint',r.x,y+3.637,r.z,2.03,.182,2.87,0x889090,obj.rotation.y)
        b.block('base',r.x,y+3.74,r.z,1.72,.041,1.43,0x666d71,obj.rotation.y)
      }
    }
    const end=q.at(-1)!
    b.block('base',end.x,railTop(end.x,end.z,line)+.48,end.z,1.74,.43,.378,0xd3a14a,-1.2)
  }
  // An eastbound Port Washington train passes behind the parked fleet.
  // Its front and rear trucks both sample the real centre line.
  const through=tracks.filter(t=>t[0]===1).sort((a,b)=>b.at(-2)!-b[1]-(a.at(-2)!-a[1]))[0]
  const road=path(through)
  const train=new T.InstancedMesh(m7,b.kit.material(commuter),10)
  train.name='Port Washington Branch'
  train.instanceMatrix.setUsage(T.DynamicDrawUsage)
  train.frustumCulled=false
  b.group.add(train)
  return {update(t:number){
    const d=(t*18.25+585)%(road.length+926)-115
    train.count=0
    for(let i=0;i<10;i++){
      const at=d-i*25.91
      if(at<12||at>road.length-13)continue
      train.setMatrixAt(train.count++,car(road,at,25.91,3.67).matrix)
    }
    train.instanceMatrix.needsUpdate=true
  },dispose(){train.dispose()}}
}
