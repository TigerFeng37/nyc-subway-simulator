// Eighth Avenue over a full intermediate hall over Sixth Avenue. The
// two up-only machines bypass the mezzanine. Glazed doors and their
// identifier stay in the same shaft position on all three landings.
import {HALF,random,type Batch} from './geometry.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {center} from './atlas-sas-layout.ts'
import {atBottom,shaft,type Routewell} from './atlas-service-stairs.ts'
import {serviceSeparation} from '../nyc-stacks.ts'
import {accessBay} from './union-stairs.ts'
import {serviceHall,hallBounds} from './atlas-service-hall.ts'
import {westExits} from './atlas-west-exits.ts'
import {plate} from './union-signs.ts'
import {arrow} from './nyc-sign-graphics.ts'

const mid=4.35,clearance=3.19
type Wells={stairs:Routewell[];lifts:Rect[]}
const wells=new WeakMap<Batch,Wells>()

// The blue elevator directions at West Fourth are painted on the floor
// immediately inside the yellow strip, between two adjacent columns.
function floorArrows(ctx:BayContext){
  const {deck,north,b,f}=ctx
  for(const s of [-1,1]){
    const x=(s>0?deck.left:deck.right)+s*1.055
    for(const offset of [-11.43,6.858]){
      const d=deck.d+north*offset
      const dir=-north*s*Math.sign(offset)
      const key=plate(b,'atlas-west4-paint-'+dir,1380,302,(p,w,h)=>{
        const rng=random(895),blue='#466688',white='#faf5df'
        p.fillStyle='#d5a943';p.fillRect(0,0,w,h)
        p.fillStyle=blue;p.fillRect(15,15,w-30,h-30)
        const icon=dir>0?161:w-161
        p.fillStyle=white;p.fillRect(icon-99,51,198,199)
        p.strokeStyle=blue;p.lineWidth=9;p.strokeRect(icon-65,119,130,103)
        for(const k of [-1,1]){
          arrow(p,icon+k*33,88,26,0,k===1,blue)
        }
        p.fillStyle=blue
        for(const xx of [icon-41,icon,icon+41]){
          p.beginPath();p.arc(xx,143,11,0,Math.PI*2);p.fill()
          p.fillRect(xx-12,159,24,29)
          for(const k of [-1,1])p.fillRect(xx+k*7-5,187,10,25)
        }
        arrow(p,dir>0?w-154:154,151,107,dir,false,white)
        p.textAlign='center';p.fillStyle=white
        p.font='bold 157px Helvetica, Arial, sans-serif';p.fillText('Elevator',w/2,157,698)
        p.font='bold 73px Helvetica, Arial, sans-serif';p.fillText('Exit',w/2,239)
        for(let i=0;i<1250;i++){
          p.fillStyle=rng()>.5?'#34323337':'#e3d8c624'
          p.fillRect(w*rng(),h*rng(),1+12*rng(),1+4*rng())
        }
      })
      b.face(key,d,x,f+.009,3.513,.769,s*HALF,0xe4e2dc,-HALF)
      for(const k of [-1,1]){
        b.box('base',d+1.596*k,x+s*.551,f+.005,.243,.009,.254,0x736855)
        b.box('paint',d+1.596*k,x+s*.551,f+.011,.213,.004,.22,0xb99551)
      }
    }
  }
}

export function westFourth(ctx:BayContext){
  const {b,deck,north,labels,f,y,id}=ctx
  floorArrows(ctx)
  const low=atBottom(ctx)
  const x=center(deck.left,deck.right),height=serviceSeparation(id)
  const label=deck.uptown?'Uptown & The Bronx':'Downtown & Brooklyn'
  const shared=wells.get(b)??{stairs:[],lifts:[]}
  wells.set(b,shared)
  const {stairs,lifts}=shared
  const machine=deck.uptown?'ES325':'ES326'
  const elevator=deck.uptown?'EL335':'EL334'
  // The two rows of shafts meet different points along the common
  // concourse. Keep both stairs visible from each direction along it.
  for(const d of [-68,-31.148,7,55,80]){
    stairs.push(shaft(ctx,x,d,d<=0?1:-1,2.183,0,mid,
      ['8 Avenue','ACE',true],[label,'BDFM']))
  }
  for(const d of [-52,-17,19,68]){
    stairs.push(shaft(ctx,x,d,d<0?-1:1,2.144,mid,height,
      [label,'ACE',true],['6 Avenue','BDFM']))
  }
  stairs.push(shaft(ctx,x,37,1,1.718,0,height,
    ['8 Avenue','ACE',true],['No Entry',''],machine))
  const lift=(h:number,top:number,caption:string)=>{
    const bay=accessBay(b,deck.d,x,f+h,top,north,labels,ctx.plan.site.post)
    bay.elevator(-4,-1,elevator,0,2.219,2.467,caption)
    return bay.openings[0]
  }
  const cab=lift(0,y,low?'To 8 Avenue & street':'To 6 Avenue')
  ctx.openings.push(cab)
  if(!low)return westExits(ctx)
  lifts.push(lift(mid,f+mid+clearance,'To both platforms'))
  if(deck.opposite){
    serviceHall(ctx,mid,clearance,hallBounds(ctx,-94.2,94.2,10.48),stairs,lifts)
  }
}
