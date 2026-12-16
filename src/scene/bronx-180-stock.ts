// Non-boardable R142 sets. The side panels use the IRT three-door
// pattern and mirror the door stations on intermediate cars.
import {CylinderGeometry,DoubleSide,MeshStandardMaterial} from 'three'
import {getTrainSpec} from '../train/fleet.ts'
import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {canvasMap} from './materials.ts'
import {estate} from './bronx-180-plan.ts'
import {active,berths,through,westRail,yardHeight,type Curve} from './bronx-180-tracks.ts'
import {fanFit,storage} from './bronx-180-unionport.ts'

const spec=getTrainSpec('Y')
const name='east180-r142-layup',numbers=name+'-numbers'
const wheel=new CylinderGeometry(.5,.5,1,8).rotateZ(Math.PI/2)

function panels(b:Batch){
  b.ownSign(name)
  b.ownSign(numbers)
  if(b.kit.has(name))return
  const plates=canvasMap(512,96,p=>{
    p.fillStyle='#202326';p.fillRect(0,0,512,96)
    p.fillStyle='#eaeaea';p.font='bold 19px sans-serif'
    for(let j=0;j<32;j++)p.fillText(String(6411+j),64*(j%8)+10,24*(j>>3)+19)
  })
  b.kit.set(numbers,new MeshStandardMaterial({map:b.kit.keep(plates),side:DoubleSide,roughness:.53}))
  const map=canvasMap(1280,384,p=>{
    const rect=(x:number,y:number,w:number,h:number,c:string,r=0)=>{
      p.fillStyle=c
      if(!r){p.fillRect(x,y,w,h);return}
      p.beginPath();p.roundRect(x,y,w,h,r);p.fill()
    }
    const window=(x:number,y:number,w:number,h:number)=>{
      rect(x-2,y-2,w+4,h+4,'#d3d4cf',5)
      rect(x,y,w,h,'#191d20',5)
      rect(x+3,y+3,w-6,h-6,'#27353f',4)
      rect(x+3,y+4,w-6,h*.535,'#4b606c',3)
      rect(x+5,y+4,w-12,3,'#667a83')
    }
    const gradient=p.createLinearGradient(0,0,0,192)
    for(const [i,c] of ['#969997','#bcc2c4','#d3d4d1','#bebfbc','#a6a29b','#99978f','#656967'].entries())
      gradient.addColorStop(i/6,c)
    for(let j=0;j<2;j++){
      p.save();p.translate(0,j*192)
      p.fillStyle=gradient;p.fillRect(0,0,1280,192)
      rect(0,1,1024,5,'#414745')
      for(const y of [10,32,111,156,175])rect(0,y,1024,1,'#727373')
      for(const x of [0,1012])rect(x,4,12,171,'#b0a79b')
      const openings=j?spec.coachLeft!:spec.doors
      let edge=17
      const windows=(a:number,z:number)=>{
        const n=z-a>157?2:1,w=(z-a)/n
        for(let i=0;i<n;i++)window(a+w*i+7,41,w-14,67)
      }
      for(const d of openings){
        const x=512+d*1024/(spec.length-.341),w=spec.doorWidth*1024/(spec.length-.341)
        windows(edge,x-w*.5-4)
        rect(x-w*.5-3,23,w+6,156,'#303337',3)
        rect(x-w*.5,26,w,147,'#b6b4af',3)
        rect(x-1.4,26,2.8,148,'#353535')
        for(const k of [-1,1]){
          window(x+k*w*.25-w*.185,40,w*.37,69)
          rect(x+k*w*.25-w*.173,158,w*.346,2,'#e3e0da')
        }
        edge=x+w*.5+4
      }
      windows(edge,1007)
      rect(27,12,56,18,'#202326',1)
      rect(124,10,32,19,'#f5e6d5')
      for(let i=0;i<5;i++)rect(124,10+4*i,32,2,'#ac3938')
      rect(124,10,14,10,'#244770')
      rect(539,12,123,16,'#171b1c',2)
      p.fillStyle='#345d91';p.beginPath();p.arc(897,138,13,0,Math.PI*2);p.fill()
      // Dark, unlit route disc and vertical cab-end red cheeks.
      if(!j){
        rect(1024,0,256,135,'#20282e')
        for(const x of [1024,1263])rect(x,5,17,153,'#b52e2a')
        rect(1067,4,35,28,'#0c151b',13)
      }
      for(const x of [1042,1204]){
        window(x,38,59,63)
        rect(x,109,58,20,'#282d30',5)
        rect(x+5,113,13,12,'#8f3428',5)
        rect(x+31,113,19,12,'#aa9d81',4)
      }
      rect(1106,8,92,165,'#262d31',4)
      rect(1111,12,82,157,'#8c908e',4)
      window(1117,34,70,76)
      for(const y of [116,132,153])rect(1117,y,70,4,'#44484a')
      p.restore()
    }
  })
  b.kit.set(name,new MeshStandardMaterial({map:b.kit.keep(map),side:DoubleSide,roughness:.43,metalness:.28}))
}

function set(b:Batch,path:Curve,start:number,count:number,first?:number){
  const near=first!==undefined
  const f=spec,len=f.length-.357,r=f.width/2,y0=.907,y1=f.height-.227
  let foot=start
  for(let i=0;i<count;i++){
    const cab=i%5===0||i%5===4
    const slope=(path(foot+12)[0]-path(foot)[0])/12
    const c=1/Math.hypot(1,slope),s=slope*c,yaw=-Math.atan(slope)
    const d=foot+f.length*.5*c,[x,h]=path(d)
    foot+=f.length*c
    const pos=(a:number,u:number,y:number)=>b.coord(d+a*c-u*s,x+a*s+u*c,h+y)
    const solid=(a:number,y:number,w:number,hi:number,len:number,color:number)=>
      b.box('base',d+c*a,x+s*a,h+y,w,hi,len,color,yaw)
    for(const k of [-1,1]){
      const row=(!cab&&k<0)||i%5===4?1:0
      b.ribbon(name,0xffffff,1,(t,j)=>[pos(k*(t-.5)*len,k*r,j?y1:y0),.8*t,(j+1-row)*.5])
      if(first!==undefined){
        const id=first+i
        b.ribbon(numbers,0xffffff,1,(t,j)=>[
          pos(k*(-.4741+.055*t)*len,k*(r+.007),y1-.365+.215*j),((id%8)+t)/8,1-((id>>3)+1-j)/4])
      }
      const drive=i%5===0&&k<0||i%5===4&&k>0
      b.ribbon(name,0xffffff,1,(t,j)=>[pos(k*len*.5,-k*(2*t-1)*r,j?y1:y0),.8+.2*t,(j+Number(drive))*.5])
    }
    solid(0,y1+.049,2.669,.13,len,0x959894)
    solid(0,y1+.141,2.42,.169,len-.135,0x969792)
    solid(0,.759,2.558,.312,len-.053,0x313738)
    solid(0,.599,.554,.254,f.length+.072,0x493d37)
    if(near)solid(.052,.557,2.273,.527,7.322,0x565651)
    for(const k of [-1,1]){
      solid(k*f.truckSpacing/2,.434,near?2.061:2.54,.546,2.791,0x2b2d2b)
      solid(k*4.528,f.height+.075,1.807,.186,2.956,0x838681)
      if(near){
        for(const j of [-1,1])for(const side of [-1,1]){
          const axle=k*f.truckSpacing/2+j*.932
          b.place(wheel,'base',d+axle*c-side*s*1.045,x+axle*s+side*c*1.045,
            h+.412,.239,.808,.808,0x484844,yaw)
          if(first<10)b.rod('base',pos(axle,side*1.061,.407),pos(axle,side*1.234,.407),.132,0x2e3134)
        }
        solid(k*4.523,f.height+.181,1.388,.044,2.113,0x515550)
        solid(k*3.15,f.height+.152,1.319,.058,.139,0xbbbcb6)
      }
    }
  }
}

export function stabledR142(b:Batch,path:Curve,start:number,count:number){
  panels(b)
  set(b,path,start,count)
}

export function layups(state:Layout,b:Batch){
  run(state,b,estate,()=>{
    panels(b)
    // Keep the closest road empty so the visitor can see the fan.
    const height=yardHeight(active(state,b,0),westRail)
    let first=0
    for(const [track,d,n] of [[1,-35.2,10],[3,-24.1,5],[4,17.2,5],[6,-31.91,10]]){
      const path=through(berths[track])
      set(b,u=>[path(u)[0],height(u)],d,n,first)
      first+=n
    }
    const fit=fanFit(active(state,b,2))
    for(const [track,d,n] of [[1,444,5],[3,450,10],[5,443,5],[6,491,5],[10,445,10],[12,489,5],[15,453,10],[18,477,5]])
      set(b,fit(storage[track]),d,n)
  })
}
