// Each band and tablet is hand drawn in square tesserae. Track-facing
// piers carry HP. The slightly larger wall monograms carry the periods.
import {HALF,PI,type Batch} from './geometry.ts'
import {mosaic,diamond,porcelain,serif,frame} from './bmt-ceramic.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {black,white} from './hunters-plan.ts'

const bronze='#82603a',nut='#604734',butter='#b6a16c',dark='#432f24',pearl='#ffedd1'
const repeat=1.8288,course=.4572

function band(b:Batch,pier=false){
  const w=pier?300:900
  return mosaic(b,pier?'hunters-crown':'hunters-cornice',w,225,(p,w,h)=>{
    frame(p,w,h,[[0,dark],[6,butter],[12,bronze]])
    p.fillStyle=butter;p.fillRect(0,0,w,34);p.fillRect(0,200,w,25)
    for(const y of [5,18,33,97,199]){
      p.fillStyle=dark;p.fillRect(0,y,w,3)
      p.fillStyle='#e7d4a5';p.fillRect(0,y+3,w,3)
    }
    for(let i=0;i<(pier?1:3);i++){
      const x=i*300
      p.fillStyle=nut;p.fillRect(x,40,300,57)
      for(const s of [1,-1]){
        const v=x+150+s*98
        p.fillStyle='#edddbd';p.fillRect(v-45,46,90,43)
        p.fillStyle=bronze;p.fillRect(v-41,50,82,35)
      }
      diamond(p,x+150,67,46,26,'#c49047')
      diamond(p,x+150,67,37,20,'#365264')
    }
    p.fillStyle=dark;p.fillRect(0,104,w,95)
    for(const [a,z] of [[-1,w/2-36],[w/2-29,w/2+29],[w/2+36,w+1]]){
      p.fillStyle='#e5d7b4';p.fillRect(a,107,z-a,89)
      p.fillStyle=bronze;p.fillRect(a+5,112,z-a-10,79)
    }
  },6.8)
}

function mark(b:Batch,small=false){
  return mosaic(b,small?'hunters-hp':'hunters-stop',small?300:408,192,(p,w,h)=>{
    if(small){
      frame(p,w,h,[[0,dark],[3,nut]])
      serif(p,'HP',w/2,h*.574,172,w-29,pearl)
    }else{
      frame(p,w,h,[[0,dark],[4,butter],[23,dark],[28,'#e4c996'],[33,nut]])
      serif(p,'H.P.',w/2,h*.57,134,w-90,pearl)
    }
  },5.6)
}
function tablet(b:Batch){
  return mosaic(b,'hunters-tablet',1734,261,(p,w,h)=>{
    frame(p,w,h,[[0,dark],[4,'#8c8256'],[25,dark],[29,'#b39864'],[38,'#624536']])
    for(let i=0;i<42;i++){
      p.fillStyle='#3f382f76'
      for(const y of [0,h-25])p.fillRect(i*w/42,y,2,25)
    }
    serif(p,'HUNTERS',402,143,208,661,pearl)
    serif(p,'PT.',913,143,206,272,pearl)
    serif(p,'AVE.',1353,143,209,471,pearl)
    for(const x of [752,1084])diamond(p,x,127,11,17,pearl)
  },6.8)
}

export function huntersWall(w:Wall){
  const {a,z,s,x,illumination,ctx:{b,deck,f,y}}=w
  b.sweep(porcelain(b),a,z,[[x,f-.081,.47],[x,f+.17,1.02]],0x252321,repeat)
  b.sweep(porcelain(b),a,z,[[x,f+.17,.871],[x,f+1.548,1.122],[x,f+2.751,.944],[x,y,.758]],
    white,repeat,1.149,undefined,illumination)
  const high=2.732,low=high-course
  w.line(.178,.206,black,.016)
  const trim=band(b),name=tablet(b),hp=mark(b)
  for(let i=Math.floor((a-deck.d)/repeat);deck.d+repeat*i<z;i++){
    const start=deck.d+i*repeat,lo=Math.max(start,a),hi=Math.min(start+repeat,z)
    if(hi-lo<.001)continue
    const mid=(lo+hi)/2
    b.ribbon(trim,0xffffff,2,(t,k)=>{
      const d=lo+(hi-lo)*t
      return [b.coord(d,x+s*.018,f+low+k*course),(d-start)/repeat,k,illumination(d)]
    })
    b.box('base',mid,x+s*.017,f+high+.026,.056,.047,hi-lo,0xb6ab91)
  }
  w.bays(4.572,(d,i,free)=>{
    if(!free)return
    const index=(i+30)%6
    if(index===1||index===4){
      w.box('steel',d,1.302,1.217,1.37,.029,black)
      w.face('ad'+((i+42)%4),d,1.302,1.171,1.317,.027)
      w.box('steel',d,1.969,1.202,.038,.078,0x232420)
    }else if(index===0||index===3){
      w.face(name,d,1.837,3.984,.601,.024)
    }else if(index===2)w.name(d,1.716,2.617)
    if(index===2||index===4)w.face(hp,d,2.417,.859,.406,.029)
  })
  for(const [side,rad] of [[.117,.026],[.248,.043]])b.pipe('steel',a,z,x+side*s,y-.428,rad,0x565453)
}

export function huntersPier(ctx:BayContext,d:number,x:number){
  const {b,f,y}=ctx,r=.3048,h=y-f-.312,top=band(b,true),hp=mark(b,true)
  ctx.blocks.push({a:d-r,z:d+r,l:x-r,r:x+r})
  const size=2*r
  b.box('base',d,x,f+.11,size+.019,.22,size+.019,black)
  const sheet=porcelain(b)
  for(const k of [-1,1]){
    const side=x+k*r
    b.sweep(sheet,d-r,d+r,[[side,f+.203],[side,f+h]],white,repeat)
    b.ribbon(sheet,white,1,(t,j)=>[b.coord(d+k*r,x-r+t*size,f+.203+j*(h-.203)),
      t/3,j*(h-.203)/repeat])
    for(const [key,height,w,h0] of [[hp,1.739,.472,.305],[top,2.641,size,course]] as const){
      flushPanel(b,key,d,x,f+height,w,h0,k*(r+.005))
      b.face(key,d,side+k*.005,f+height,w,h0,k*HALF)
    }
    for(let j=0;j<3;j++){
      const u=x+k*.177
      b.box('column',d+(j-1)*.165,u,y-.404,.116,.148,.098,0x76746c,0,0,PI/4)
    }
  }
  b.box('cement',d,x,f+h-.217,size+.024,.483,size+.024,0xccc7b6)
  b.box('base',d,x,y-.318,size+.166,.126,size+.116,0xb7afa1)
  return true
}
