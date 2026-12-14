import * as T from 'three'
import type {Frame} from '../course.ts'
import {getTrainSpec,type TrainSpec} from '../train/fleet.ts'
import {random,tint,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {coneyData,yardAlignments} from './outdoor-coney-data.ts'

// These are sidings, separate from the timetable and the trains available
// to board. Use the actual B Division pitches, unit lengths and door bays.
const fleet=['R46','Z','R68A','R160B'].map(getTrainSpec)
const atlas='coney-stabled',width=2048,height=1024
function stockMap(b:Batch){
  if(!b.kit.has(atlas)){
    const map=canvasMap(width,height,p=>{
      const r=random(40022)
      const steel=(x:number,y:number,w:number,h:number)=>{
        const g=p.createLinearGradient(x,y,x,y+h)
        for(const [a,c] of ['#aeada5','#cac8c4','#908f8d','#d2d4d0','#babbb8','#8a8884','#a7a6a0','#646462'].entries())
          g.addColorStop(a/7,c)
        p.fillStyle=g;p.fillRect(x,y,w,h)
      }
      const rect=(x:number,y:number,w:number,h:number,c:string,radius=0)=>{
        p.fillStyle=c
        if(radius){p.beginPath();p.roundRect(x,y,w,h,radius);p.fill()}
        else p.fillRect(x,y,w,h)
      }
      for(const [index,f] of fleet.entries()){
        const modern=index===3
        p.save()
        p.translate(0,index*256)
        steel(0,0,2048,256)
        rect(0,9,2048,6,'#474b4e')
        const scale=1536/(f.length-.341),glass=modern?'#1e2a33':'#26333a'
        for(const y of [31,142,178,211,236])rect(0,y,1536,2,'#53575a')
        for(let j=0;j<16;j++){
          const y=145+j*5
          rect(0,y,1536,2,'#555a5b');rect(0,y+2,1536,2,'#c8c9c0')
        }
        for(let j=0;j<290;j++)rect(1536*r(),236*r(),75*r(),.8,'#26232129')
        for(const a of [-1,1])rect(a<0?0:1520,0,16,256,modern?'#243b61':'#767674')
        let edge=32
        const windows=(left:number,right:number)=>{
          const n=Math.max(1,Math.floor((right-left)/117))
          const gap=(right-left)/n
          if(gap<24)return
          for(let j=0;j<n;j++){
            const x=left+j*gap+5,w=gap-10
            rect(x-2,51,w+4,83,'#d0d0c8',10)
            rect(x,53,w,79,'#101519',9)
            rect(x+4,57,w-8,70,glass,7)
            rect(x+5,59,w-10,36,r()<.5?'#3f505b':'#526271',5)
            rect(x+5,81,w-10,2,'#2b3031')
            if(!modern)rect(x+1,92,w-2,4,'#777979')
          }
        }
        for(const u of f.doors){
          const x=768+u*scale,w=f.doorWidth*scale
          windows(edge,x-w*.5-8)
          edge=x+w*.5+8
          rect(x-w/2-3,26,w+6,207,'#393c3a',4)
          rect(x-w/2,28,w,198,'#afaead',3)
          rect(x-2,28,4,197,'#353333')
          for(const k of [-1,1]){
            const l=x+(k<0?-.5*w:0)
            rect(l+6,51,w/2-12,76,'#1e262a',7)
            rect(l+9,55,w/2-18,40,'#41545d',5)
            rect(l+3,139,w/2-6,2,'#d7d8d6')
            rect(l+3,203,w/2-6,4,'#888681')
          }
        }
        windows(edge,1502)
        for(const x of [91,1430])rect(x-16,19,38,14,'#202427')
        rect(223,22,27,16,'#3a5c83')
        for(let i=0;i<4;i++)rect(234,22+i*4,20,2,'#a44740')
        if(modern)rect(565,25,118,16,'#111a1a',2)
        // Front and coupled ends. The storage tracks are depowered.
        for(let j=0;j<2;j++){
          const x=1536+j*256
          if(modern&&!j)rect(x,9,256,173,'#1a2125')
          rect(x+81,19,94,214,'#3e4346',5)
          rect(x+87,24,82,208,'#989996',3)
          rect(x+93,47,70,94,'#1c252b',9)
          for(const s of [x+14,x+183]){
            rect(s,48,59,82,'#171f26',9)
            rect(s+4,54,51,45,'#425762',8)
            rect(s+6,156,46,24,'#302d29',6)
            rect(s+12,161,14,14,'#8c3b2e',7)
            rect(s+31,161,14,14,'#afa99e',7)
          }
          rect(x+91,183,74,6,'#545954')
          rect(x+91,197,74,6,'#505250')
          if(!j)rect(x+23,13,43,35,'#171c21',14)
        }
        p.restore()
      }
    })
    b.kit.set(atlas,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.48,
      metalness:.34,side:T.DoubleSide}))
  }
  b.ownSign(atlas)
}
const bodies=new Map<string,T.BufferGeometry>()
function shell(index:number,f:TrainSpec,cab:boolean){
  const key=f.series+Number(cab)
  let shape=bodies.get(key)
  if(shape)return shape
  const xyz:number[]=[],uv:number[]=[],faces:number[]=[]
  type V=[number,number,number]
  const panel=(a:V,b:V,c:V,d:V,x:number,y:number,w:number,h:number)=>{
    const i=xyz.length/3,v=1-(index*256+y)/height,u=x/width
    xyz.push(...a,...b,...c,...d)
    uv.push(u,v,u+w/width,v,u+w/width,v-h/height,u,v-h/height)
    faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  const l=f.length*.5-.218,a=f.width*.5,h=f.height
  for(const s of [-1,1]){
    const z=l*s,x=a*s
    panel([x,h-.396,-z],[x,h-.396,z],[x,.754,z],[x,.754,-z],3,6,1530,246)
    const tile=cab&&s<0?1539:1795
    panel([-x,h-.396,z],[x,h-.396,z],[x,.754,z],[-x,.754,z],tile,4,249,248)
    panel([-.58*x,h-.021,z],[.58*x,h-.021,z],[.841*x,h-.116,z],[-.841*x,h-.116,z],tile,4,249,4)
    panel([-.841*x,h-.116,z],[.841*x,h-.116,z],[x,h-.396,z],[-x,h-.396,z],tile,6,249,6)
    for(const [start,end,top,base] of [[.58,.841,.021,.116],[.841,1,.116,.396]]){
      panel([x*start,h-top,-z],[x*start,h-top,z],[x*end,h-base,z],[x*end,h-base,-z],86,3,1350,6)
    }
  }
  panel([-.58*a,h-.021,-l],[.58*a,h-.021,-l],[.58*a,h-.021,l],[-.58*a,h-.021,l],140,19,1270,5)
  shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(faces);shape.computeVertexNormals();shape.computeBoundingSphere()
  bodies.set(key,shape)
  return shape
}

export function coneyStabling(){
  const rows:{track:number;start:number;type:number;count:number}[]=[]
  const rand=random(64893)
  for(const [track,d,len] of coneyData.berths){
    const {group}=yardAlignments[track]
    if(rand()>(group===1?.84:.67))continue
    const type=rand()<.13?3:Math.floor(rand()*3)
    const f=fleet[type]
    const count=len>f.count*f.length+6?f.count:f.count/2
    const room=len-count*f.length
    if(room<4)continue
    const start=d+2+(room-4)*rand()
    rows.push({track,start,type,count})
  }
  return rows
}

export function parkedCars(b:Batch){
  stabledSets(b,coneyStabling().map(row=>({...row,line:yardAlignments[row.track].line})))
}

type StabledSet={line:{frame:(d:number,look:number)=>Frame};start:number;type:number;count:number;spec?:TrainSpec}
export function stabledSets(b:Batch,rows:StabledSet[]){
  stockMap(b)
  const color=random(32917),matrix=new T.Matrix4()
  for(const {line:q,start,type,count,spec} of rows){
    const f=spec??fleet[type]
    const roof=type===3?0x9a9b93:0x86857d
    for(let j=0;j<count;j++){
      const u=start+(j+.5)*f.length
      const p=q.frame(u,f.truckSpacing/2)
      const edge=j===0||j===count-1
      const yaw=p.yaw+(j===0?Math.PI:0)
      matrix.makeRotationY(yaw).setPosition(p.x,p.y,p.z)
      b.add(shell(type,f,edge),atlas,matrix,tint(0xfffefa,.83+color()*.217))
      // Truck centers, underfloor battery cases, roof pods and couplers.
      const box=(z:number,y:number,w:number,h:number,l:number,c:number)=>
        b.block('base',p.x-p.dx*z,p.y+y,p.z-p.dz*z,w,h,l,c,p.yaw)
      box(0,.779,2.784,.313,f.length-.419,0x343635)
      box(.35,.474,2.393,.441,f.truckSpacing-.54,0x494743)
      box(0,.679,.447,.259,f.length+.03,0x4c453c)
      for(const s of [-1,1]){
        box(f.truckSpacing*.5*s,.398,2.653,.759,2.842,0x2e302e)
        const offset=f.length*s*(type===3?.288:.206)
        box(offset,f.height+.033,1.626,.128,type===3?3.106:2.736,roof)
        box(offset,f.height+.094,1.329,.041,1.785,0x686962)
      }
    }
  }
}
