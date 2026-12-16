// William St on the 2 and 3. The wall side of the stair wells stays on
// the Brooklyn-bound half of the island for either arrival direction.
import type {Crossing} from './paid-station.ts'
import {avenue,type Line} from './hub-plan.ts'
import {type BayContext} from './nyc-bay.ts'
import {accessBay} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {chooseTrack,gateArrow} from './union-signs.ts'
import {across} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'
import {taperWalk} from './wall-street-end.ts'
import {williamConcourse} from './wall-street-hall.ts'
import {height,roof,stairs} from './wall-street-plan.ts'

function access(ctx:BayContext,line:Line){
  const {deck,b,y,f,north,labels,openings}=ctx
  const mid=(deck.left+deck.right)/2
  const bank=accessBay(b,deck.d,mid,f,y,north,labels,0x30465c,false,deck.uptown,false,true)
  for(const {v,k,w,x,sign,detail} of stairs){
    bank.stair(v,k,w,'',height,x)
    const o=bank.openings.at(-1)!
    openings.push(o)
    line.flights.push({ctx,o,from:0,to:height})
    header(ctx,o,gateArrow(b,sign,0,false,'',detail))
    guard({...ctx,f:f+height,y:f+height+roof},o)
    reveal(ctx,o,y,f+height)
    const edge=mid+north*(x-w/2)
    const at=(t:number)=>o.ascent!>0?o.a+t:o.z-t
    const lo=at(2.398),hi=at(o.z-o.a-.147)
    if(v!==stairs[0].v){
      b.sweep(porcelain(b),Math.min(lo,hi),Math.max(lo,hi),[[edge,y-.849],[edge,f+height+roof]],0xede8da,1.829)
      b.box('steel',(hi+lo)/2,edge,y-.894,.126,.093,Math.abs(hi-lo),0xc1bcad)
    }
  }
  // The two direction blades hang between the clocks and the stair
  // backs. There is room for both legends across the island here.
  const {plan}=deck.panels,right=plan?.firstRight??north<0
  for(const v of [-49.185,31.423]){
    across(b,{d:deck.d+north*v,x:mid,roof:y,floor:f,width:2.412,height:.338},
      chooseTrack(b,'230',deck.uptown,right,plan),chooseTrack(b,'230',deck.uptown,!right,plan))
  }
}

export const wallStreet:Crossing={
  tracks:{'230':{service:'2',grid:avenue(0)}},
  access,walking:{clear:taperWalk},
  parts:[{name:'Wall Street paid mezzanines',make:williamConcourse}]
}
