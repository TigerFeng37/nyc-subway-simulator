// The piers at 15 Street have a glazed, rounded wrap and an inverted
// curve under each cap. Continue the same pair through the floor above.
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {HALF,type Batch} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {postNotices} from './nyc-sign-placement.ts'
import {blockTile} from './atlas-tiles.ts'
import {slab} from './atlas-sas-layout.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext,Opening} from './nyc-bay.ts'

const white=0xf2efe6,stone=0x747168
function wrap(rings:number[][]){
  const pts:number[]=[],uv:number[]=[],tri:number[]=[]
  for(const [j,[r,h]] of rings.entries()){
    const q=r-.033
    const outline=[[-q,-r],[q,-r],[r,-q],[r,q],[q,r],[-q,r],[-r,q],[-r,-q],[-q,-r]]
    for(const [i,[x,z]] of outline.entries()){
      const a=pts.length/3
      pts.push(x,h,z)
      uv.push(h*2.26,(Math.floor(i/2)+(i%2?.962:.038))/4)
      if(i&&j)tri.push(a-10,a-1,a,a-10,a,a-9)
    }
  }
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(pts,3))
  shape.setAttribute('uv',new Float32BufferAttribute(uv,2))
  shape.setIndex(tri);shape.computeVertexNormals()
  return shape
}

const shaft=wrap([[.305,0],[.305,1]])
const crown=wrap([[.306,0],[.314,.103],[.335,.182],[.367,.247],[.42,.304],[.489,.344],[.588,.37]])

export function windsorPier(b:Batch,d:number,x:number,f:number,y:number){
  const top=y-.508
  b.box('cement',d,x,f+.116,.626,.232,.626,stone)
  b.place(shaft,porcelain(b),d,x,f+.231,1,top-f-.23,1,white)
  b.place(crown,'base',d,x,top,1,1,1,0xe2ded1)
  b.box('base',d,x,y-.077,1.18,.154,1.18,0xe2ded1)
  b.face('shadow',d,x,f+.015,1.37,1.37,0,0xffffff,-HALF)
}

export function windsorColumn(ctx:BayContext,d:number,x:number,i:number){
  const {b,deck,blocks,f,y,openings}=ctx
  if(openings.some(o=>d>o.a-.644&&d<o.z+.644))return true
  windsorPier(b,d,x,f,y-.166)
  blocks.push({l:x-.314,r:x+.314,a:d-.314,z:d+.314})
  if(i%2===0)postNotices(b,deck,d,x,f,i/2,.61)
  return true
}

export function windsorWall({ctx:{b,north},stop,face,box,line,bays,band,border,s}:Wall){
  const tile=porcelain(b),caption=blockTile(b,stop,'15TH ST')
  // Three full yellow rows even though this is a local station.
  const h=1.9812,z=h+3*.1524
  line(.153,.249,0x312e2b,.017,'cement')
  line(h-.056,z+.086,border,.016,tile)
  line(h,z,band,.022,tile)
  bays(4.572,(d,i,free)=>{
    if(!free)return
    if((i+39+(s*north>0?2:0))%6!==2){
      face(caption,d,h-.16,1.067,.1524,.034)
      return
    }
    // Recessed high vent grilles. Brown returns close the field
    // where the trim is broken, white brick below the grille.
    box('column',d,2.143,2.683,1.471,.063,0x2f2d28)
    box('rubber',d,2.144,2.596,1.364,.034,0x131719,.061)
    for(let j=0;j<14;j++)box('steel',d,1.505+j*.097,2.58,.044,.064,0x514e46,.083)
    for(const k of [-1,1]){
      box('column',d+k*.653,2.141,.051,1.406,.098,0x423d37,.079)
      box('base',d+k*1.377,2.21,.079,.609,.052,border)
    }
  })
}

export function windsorCeiling({b,y,deck,openings}:BayContext){
  const {a,z,left,right,island,inward}=deck
  const l=left+(island||inward>0?.728:0),r=right-(island||inward<0?.728:0)
  const h=y-.291
  slab({a,z,l,r},openings,(a,z,l,r)=>{
    b.sweep('base',a,z,[[l,h],[r,h]],0xe9e5df,1.524)
  })
}

export function windsorStair({b,f,y}:BayContext,o:Opening,grip=0xffb92e){
  const run=o.z-o.a,k=o.ascent!,rise=o.rise!,ink=0x333837
  const at=(u:number)=>k>0?o.a+u:o.z-u
  const half=(run-1.16)/2
  const pts=[[-.29,0],[0,0],[half,rise/2],[half+1.16,rise/2],[run,rise],[run+.29,rise]]
  const x=(o.l+o.r)/2,w=o.r-o.l
  b.box('paint',at(-.017),x,f+.075,w-.166,.148,.021,0xe89627)
  b.ribbon(porcelain(b),white,1,(t,u)=>[b.coord(at(run+.106),o.l+w*t,f+u*(y-f-.287)),t*w/1.829,u*(y-f-.287)/1.829])
  b.box('cement',at(run+.128),x,f+.115,w,.23,.052,stone)
  b.box('column',at(run+.123),x,f+1.522,.834,.88,.041,0x524b45)
  b.box('paint',at(run+.157),x,f+1.522,.78,.821,.029,0x93877b)
  for(const j of [-1,1])b.box('paint',at(run+.176),x+j*.31,f+1.52,.047,.715,.016,0xa84b31)
  for(const s of [-1,1]){
    const x=s<0?o.l+.135:o.r-.135
    for(let j=1;j<pts.length;j++){
      const [a,l]=pts[j-1],[z,h]=pts[j]
      b.rod('paint',b.coord(at(a),x,f+l+.936),b.coord(at(z),x,f+h+.936),.036,grip)
      if(j===1||j===5)continue
      const n=Math.ceil((z-a)/.129)
      for(let i=0;i<n;i++){
        const t=i/n
        b.box('column',at(a+t*(z-a)),x+s*.084,f+l+t*(h-l)+.505,.025,.794,.025,ink)
      }
      for(const y of [.135,.883])
        b.rod('column',b.coord(at(a),x+s*.084,f+l+y),b.coord(at(z),x+s*.084,f+h+y),.025,ink)
    }
  }
}
