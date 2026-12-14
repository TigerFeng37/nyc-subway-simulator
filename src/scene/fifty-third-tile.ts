// Original glazed fields, riffing on the scale and sightlines of the
// mosaic above the E/F escalators. No art or photographs are embedded.
import {HALF,random,type Batch} from './geometry.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {blade,box,room,run,side,strip} from './hub-room.ts'
import type {Layout,Axis} from './hub-plan.ts'
import type {Opening} from './nyc-bay.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'

const dark=0x363635,alloy=0xb6b8b6

function abstract(b:Batch,series:number){
  return mosaic(b,'F11-ceramic-'+series,1728,352,(p,w,h)=>{
    const colors=['#15517c','#59acc3','#e8b714','#eed73c','#ca5040','#92396a','#36558c']
    const rnd=random(51+series)
    p.fillStyle=series?'#d4dedf':'#eaebd8';p.fillRect(0,0,w,h)
    for(let i=0;i<17;i++){
      const ox=w*rnd(),oy=h*rnd(),angle=2*Math.PI*rnd()
      const r=45+rnd()*140
      p.lineWidth=7+21*rnd()
      p.strokeStyle=colors[(i*5+series)%7];p.fillStyle=colors[(i*3+1)%7]
      if(i%3){
        p.beginPath()
        p.ellipse(ox,oy,r,r*.45,angle,0,Math.PI*2)
        if(i%2)p.fill()
        p.stroke()
      }else{
        p.beginPath();p.moveTo(ox,oy)
        for(let j=0;j<18;j++){
          const v=((j+series)%4)*Math.PI*.5
          p.lineTo(ox+j*33+Math.cos(v)*97,oy+Math.sin(v)*167)
        }
        p.stroke()
      }
    }
  },5,'atlas-')
}

export function stairTile(b:Batch,o:Opening,h:number,paint:number){
  const k=o.ascent!,run=o.z-o.a,tilt=o.rise!/(run-2.1)
  const n=Math.round((run-2.1)/2.436),ds=(run-2.1)/n
  const rng=random(538),colors=[0x344e85,0xe8bb58,0x98b6ba,0x6f969e,0xd1c6ae,paint]
  // Coloured flecks in the white side-wall tile follow the two step combs.
  for(const s of [-1,1]){
    const x=s===1?o.l+.058:o.r-.058
    for(let i=0;i<n;i++){
      const u=1.05+(i+.5)*ds,d=(k===1?o.a:o.z)+k*u
      for(let j=0;j<5;j++){
        const t=rng()*ds-ds/2
        const y=h+1.25+(u+t-1.05)*tilt+Math.floor(rng()*5)*.123
        b.box('paint',d+k*t,x,y,.018,.115,.112,colors[Math.floor(rng()*colors.length)])
      }
    }
  }
}

export function glassArcade(state:Layout,b:Batch,axis:Axis,a:number,z:number,l:number,w:number,y:number){
  const r=l+w,behind=l-5.62,mid=l+w/2,d=(a+z)/2
  const q=box(axis,a,z,behind,r)
  room(state,b,q,y)
  // The glass is the fare boundary. The far side can be seen, but the
  // player cannot walk around or through the glazed partition.
  state.blocks.push(box(axis,a,z,behind,l))
  for(const i of [-1,1])side(state,b,q,i,y,[],0x6a7580)
  for(const i of [-2,2])side(state,b,q,i,y,[[l,r]])
  state.rooms.push(box(axis,a-.8,a+.8,l,r),box(axis,z-.8,z+.8,l,r))
  run(state,b,axis,()=>{
    b.box('steel',d,l,.111,.129,.222,z-a,alloy)
    b.box('column',d,l,y-.172,.122,.344,z-a,dark)
    const n=32,span=(z-a)/n
    for(let i=0;i<n;i++){
      const x=a+span*(i+.5)
      b.box('glass',x,l,y/2,.018,y-.14,span-.036,0xbfdada)
      b.box('steel',x-span/2,l,y/2,.077,y,.044,alloy)
      for(const h of [.893,1.326])b.box('paint',x,l,h,.035,.044,span,0xd2cdba)
      if(i%2)continue
      b.box('column',x,behind+1.073,y/2,.849,y,.837,0x6b6050)
      b.box('steel',x,behind+1.073,.169,.899,.338,.887,0x9d998b)
      b.box('cement',x,behind+1.073,y-.194,1.302,.388,1.286,0xcecabf)
      b.box('base',x,r-.076,y-.132,.15,.264,.624,0x627575)
    }
    for(const k of [-1,1]){
      strip(b,a+.295,z-.295,mid+k*.935,y-.058)
      strip(b,a+.226,z-.226,l-2.81+k*1.286,y-.129,true)
    }
    // Contrasting strips of paving continue from 52 Street to the turn.
    for(const x of [l+.25,r-.25])b.box('paint',d,x,.004,.166,.007,z-a,0x524a40)
    for(let u=a+1.56;u<z-1.1;u+=3.121){
      b.box('column',u,mid,y-.062,w,.125,.211,0x867e71)
      b.box('steel',u,mid,.006,w,.011,.024,0x837361)
    }
    for(const u of [a+3.57,z-4.3])
      blade(b,u,mid,y,3.222,connector(b,'to-F11'),wayfinding(b,'Uptown & Downtown','6'))
  })
}

export function decorate53(state:Layout,b:Batch,axis:Axis,y:number){
  run(state,b,axis,()=>{
    for(const [i,d] of [51.56,65.279,79.01,92.731,106.462,120.183,133.904].entries()){
      const s=i%2?-1:1,x=s*8.536
      b.box('steel',d,x,1.531,.055,2.606,13.826,alloy)
      b.face(abstract(b,i%2),d,x-s*.036,1.532,13.718,2.489,-s*HALF)
    }
    for(const [a,z] of [[12,165.5],[168.55,216.62]]){
      for(let d=a+3.187;d<z-.8;d+=6.096){
        b.box('cement',d,0,y-.067,17.13,.13,.368,0xc4bdaf)
        if(d>139&&d<154||d<44||d>170&&d<186)continue
        for(const x of [-6.622,6.622]){
          state.blocks.push(box(axis,d-.277,d+.277,x-.277,x+.277))
          const tile=porcelain(b)
          b.box(tile,d,x,y/2,.474,y,.474,0xe0dacf)
          b.box('base',d,x,.108,.528,.216,.528,0x373934)
          b.box('steel',d,x,y-.14,.553,.28,.553,alloy)
        }
      }
    }
    for(const d of [41.977,79.835,112.667,153.27]){
      for(const x of [-3.964,3.872]){
        const arrow=d<75?1:d<111?-1:1
        blade(b,d,x,y,2.95,wayfinding(b,'Queens & Manhattan','EF'),connector(b,'to-630',arrow))
      }
    }
    blade(b,175.432,0,y,3.602,wayfinding(b,'Queens & Manhattan','EF'),wayfinding(b,'Exit 3 Av & 53 St'))
  })
}
