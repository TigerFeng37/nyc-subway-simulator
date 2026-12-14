import * as T from 'three'
import type {Course} from '../course.ts'
import {mix,segment,smoothstep,type Dir} from '../lines.ts'
import {doorCentres,getTrainSpec} from '../train/fleet.ts'
import {Batch,HALF,random} from './geometry.ts'
import {canvasMap,type Surfaces} from './materials.ts'

// 635, downtown only. Fit the installation to all three ten-car formations
// once. The two-unit formation changes the orientation of cars 5 and 10.
const fleets=['Mb','Y','N'].map(code=>({...getTrainSpec(code),count:10}))
const {count,length,truckSpacing}=fleets[0]
const sill=Math.max(...fleets.map(f=>f.thresholdWidth/2))+.018
const warning='635 / Stand clear of moving platform'

const cover='635 / Inspection cover'

// A dark ribbed running edge lies ahead of a silver checker-plate hatch.
// The 2025 Commons clip shows the short stencil on the central leaves and
// a second, smaller inspection cover a tile back from the mechanism.
function warningPanel(b:Batch){
  for(const key of [warning,cover]){
    b.ownSign(key)
    if(b.kit.has(key))continue
    const front=key===warning
    const map=canvasMap(front?1024:640,front?512:384,(p,w,h)=>{
      const rng=random(front?635:602),edge=front?134:0
      p.fillStyle='#a5a5a2';p.fillRect(0,0,w,h)
      const glaze=p.createLinearGradient(0,0,w,h)
      for(const [pos,ink] of [[0,'#cecdc6'],[.26,'#b0aeaa'],[.62,'#c3c1b7'],[1,'#989691']] as const)
        glaze.addColorStop(pos,ink)
      p.fillStyle=glaze;p.fillRect(3,edge+3,w-6,h-edge-6)
      for(let y=edge+9;y<h-4;y+=8)for(let x=8;x<w-4;x+=8){
        const sx=((x+y-edge-1)%16===0?1:-1)*2.4
        const worn=rng()>.92
        p.lineWidth=2.2
        p.strokeStyle=worn?'#2b2c2d91':'#4e50508d'
        p.beginPath();p.moveTo(x-sx,y-2);p.lineTo(x+sx,y+3);p.stroke()
        p.lineWidth=1.4;p.strokeStyle=worn?'#eeecc135':'#fffae89c'
        p.beginPath();p.moveTo(x-sx,y-3);p.lineTo(x+sx,y+2);p.stroke()
      }
      // Repeated handling wears away the diamonds irregularly.
      for(let i=0;i<190;i++){
        const x=w*rng(),y=edge+(h-edge)*rng()
        p.fillStyle=rng()>.24?'#28292a36':'#fffadc39'
        for(let j=0;j<24;j++){
          const u=x+(rng()-.5)*35,v=y+(rng()-.5)*33
          p.fillRect(u,v,1+rng()*7,1+rng()*4)
        }
      }
      if(front){
        p.textAlign='center';p.textBaseline='middle'
        p.font='900 51px "Helvetica Neue",Helvetica,Arial,sans-serif'
        for(const [i,line] of ['STAND CLEAR','OF MOVING','PLATFORM'].entries()){
          const y=247+i*58
          p.fillStyle='#6158458c';p.fillText(line,w/2+1,y+2,333)
          p.fillStyle='#efd161d9';p.fillText(line,w/2,y,333)
        }
        p.fillStyle='#55524d';p.fillRect(2,1,w-4,edge-2)
        for(let x=6;x<w-9;x+=10){
          p.fillStyle='#262522';p.fillRect(x,9,5,edge-14)
          p.fillStyle='#b8b2a5';p.fillRect(x+4,9,2,edge-14)
          p.fillStyle='#7f7b73';p.fillRect(x+6,10,2,edge-15)
        }
        p.fillStyle='#ecb42e';p.fillRect(1,0,w-2,11)
        p.fillStyle='#cfccc3';p.fillRect(4,edge-4,w-8,4)
      }
      for(let i=0;i<(front?13600:5500);i++){
        p.fillStyle=rng()>.47?'#e9e1cb49':'#29292b44'
        p.fillRect(w*rng(),h*rng(),1+rng()*6,1+rng()*2)
      }
      const leaves=front?4:2
      for(let j=0;j<leaves;j++){
        const x=j*w/leaves,l=w/leaves
        p.strokeStyle='#343432';p.lineWidth=3
        p.strokeRect(x+1.5,edge+1.5,l-3,h-edge-3)
        p.strokeStyle='#e2e1da';p.lineWidth=1
        p.strokeRect(x+3.5,edge+3.5,l-7,h-edge-7)
        for(const a of [x+10,x+l-10])for(const y of [edge+16,(h+edge)/2,h-16]){
          for(const [r,ink] of [[4.9,'#424340'],[3.5,'#8c8d89']] as const){
            p.fillStyle=ink;p.beginPath();p.arc(a,y,r,0,2*Math.PI);p.fill()
          }
          p.fillStyle='#474742';p.fillRect(a-2.6,y-.94,5.2,1.88)
        }
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,bumpScale:.006,
      roughness:.51,metalness:.34,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  }
}

// Car pitches on the other edge accumulate along a different arc. Use the
// course's 2 m sampling grid as in Traffic, anchored at the stopping mark.
export function stationing(c:Course,d:number,x:number){
  if(Math.abs(x)<1e-6)return (s:number)=>d+s
  const start=2*Math.floor((d-110)/2),metres=[0]
  let a=c.place(start,x)
  for(let t=start+2;t<d+112;t+=2){
    const b=c.place(t,x)
    metres.push(metres.at(-1)!+Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y))
    a=b
  }
  const k=(d-start)/2,j=Math.floor(k),origin=mix(metres[j],metres[j+1],k-j)
  return (s:number)=>{
    const m=s+origin,i=segment(metres,m,v=>v)
    return start+2*(i+(m-metres[i])/(metres[i+1]-metres[i]))
  }
}

class Bank {
  batch:Batch
  private mesh:T.InstancedMesh
  private parts:{x:number;z:number;dx:number;dz:number}[]=[]
  private open=0

  constructor(fixed:Batch,d:number,edge:number,floor:number,travel:Dir,side:Dir,offset:number){
    const c=fixed.course,inward=side*travel,rail=edge-inward*offset
    const at=stationing(c,d,rail)
    this.batch=new Batch(c,fixed.kit,side<0?'Downtown local':'Downtown express')
    let maxStroke=0
    for(let i=0;i<count;i++){
      const center=travel*((count-1)/2-i)*length
      // As in Course.coach, use the truck chord, not the track tangent.
      const a=c.place(at(center-truckSpacing/2),rail),b=c.place(at(center+truckSpacing/2),rail)
      const span=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/span,dz=(b.z-a.z)/span
      const nx=-inward*dz,nz=inward*dx,yaw=Math.atan2(-dx,-dz)
      const rows=fleets.map(f=>doorCentres(f,i,side,travel))
      for(let j=0;j<rows[0].length;j++){
        const lo=Math.min(...rows.map((r,k)=>r[j]-fleets[k].doorWidth/2))
        const hi=Math.max(...rows.map((r,k)=>r[j]+fleets[k].doorWidth/2))
        const u=travel*(lo+hi)/2,station=at(center-u)
        // Allow 16 cm on each jamb for stopping error. These are design
        // allowances, not surveyed plate sizes or cylinder strokes.
        const width=hi-lo+.32
        const x=(a.x+b.x)/2-u*dx+sill*nx,z=(a.z+b.z)/2-u*dz+sill*nz
        // The lip is parallel to the stopped sill, even on the end doors.
        // Hide its furthest corner inside the curved pocket at rest.
        const gap=(v:number)=>{
          const p=c.place(at(center-u-v),edge)
          return (p.x-x)*nx+(p.z-z)*nz
        }
        const stroke=Math.max(gap(-width/2),gap(0),gap(width/2))+.024
        maxStroke=Math.max(maxStroke,stroke)
        // Fixed hatch covers the tactile strip. The shadowed slot and
        // runner ends sit below its sill on the track-facing fascia.
        fixed.box('rubber',station,edge+inward*.50,floor+.004,.978,.017,width+.106,0x272524)
        fixed.face(warning,station,edge+inward*.50,floor+.014,width+.068,.962,inward*HALF,0xffffff,-HALF)
        // Keep the smaller panel out of the column shoes on both curves.
        const grid=Math.abs(station-d)/4.572
        if(Math.abs(grid-Math.round(grid))*4.572>1.02){
          fixed.box('steel',station,edge+inward*1.475,floor+.002,.709,.009,1.187,0x534f48)
          fixed.face(cover,station,edge+inward*1.475,floor+.009,1.16,.686,inward*HALF,0xffffff,-HALF)
        }
        fixed.box('rubber',station,edge-inward*.008,floor-.076,.015,.132,width+.072,0x1c1b18)
        for(const k of [-1,1]){
          const end=at(center-u+k*(width/2+.028))
          fixed.box('steel',end,edge-inward*.011,floor-.077,.031,.141,.056,0x79776d)
          for(const inset of [.061,.95])fixed.pole('steel',end,edge+inward*inset,floor+.014,.013,.004,0xc2baa3)
        }
        // One steel instance buffer per edge. Retain absolute displacements
        // so repeated cycles don't accumulate float32 translation error.
        const box=(inset:number,h:number,depth:number,height:number,color:number,along=0,w=width)=>{
          const px=x+nx*inset+dx*along,pz=z+nz*inset+dz*along
          this.batch.block('steel',px,(a.y+b.y)/2+floor+h,pz,depth,height,w,color,yaw)
          this.parts.push({x:px,z:pz,dx:stroke*nx,dz:stroke*nz})
        }
        const depth=stroke+.14
        box(depth/2,-.039,depth,.042,0x584d3f)
        box(.018,-.029,.036,.052,0xffb428)
        // Flat teeth run out towards the train. Leave the darker backing
        // visible through the narrow slots between them.
        const teeth=Math.ceil(width/.077),pitch=width/teeth
        for(let k=0;k<teeth;k++)
          box(depth/2+.02,-.013,depth-.04,.015,k%3?0xa09b8e:0x878378,(k+.5)*pitch-width/2,pitch-.012)
      }
    }
    this.mesh=this.batch.finish().group.children[0] as T.InstancedMesh
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.boundingSphere!.radius+=maxStroke
    this.move(0)
  }
  private move(t:number){
    const mat=this.mesh.instanceMatrix
    for(let i=0;i<this.parts.length;i++){
      const p=this.parts[i]
      mat.array[i*16+12]=p.x+(1-t)*p.dx
      mat.array[i*16+14]=p.z+(1-t)*p.dz
    }
    mat.needsUpdate=true
    this.open=t
  }
  update(door:number){
    // Complete the throw during the first quarter of opening and stay
    // extended until the last quarter of closing.
    const t=smoothstep(0,.25,door)
    if(t!==this.open)this.move(t)
  }
}

export class UnionFillers {
  readonly group=new T.Group()
  private fixed:Batch
  private local:Bank
  private express:Bank

  constructor(c:Course,kit:Surfaces,d:number,left:number,right:number,floor:number,localOnLeft:boolean,edge=c.nearest(d).edge){
    this.group.name='14 St–Union Sq / Downtown gap fillers'
    const fixed=this.fixed=new Batch(c,kit,'Warning hatches')
    warningPanel(fixed)
    const travel=localOnLeft?-1:1
    this.local=new Bank(fixed,d,localOnLeft?left:right,floor,travel,-1,edge)
    this.express=new Bank(fixed,d,localOnLeft?right:left,floor,travel,1,edge)
    this.group.add(fixed.finish().group,this.local.batch.group,this.express.batch.group)
  }
  update(local:number,express:number){
    this.local.update(local)
    this.express.update(express)
  }
  dispose(){
    this.group.removeFromParent()
    this.fixed.dispose()
    this.local.batch.dispose()
    this.express.batch.dispose()
  }
}
