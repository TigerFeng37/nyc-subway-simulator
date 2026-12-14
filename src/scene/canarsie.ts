import type {BayContext} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {lorimerVestibules} from './canarsie-vestibule.ts'
export {canarsieWall} from './canarsie-wall.ts'
export {canarsieColumn,canarsieDetails} from './canarsie-structure.ts'

// Local offsets increase toward Manhattan, west along 14 St.
export function canarsieAccess(ctx:BayContext){
  const {b,id,deck,f,y,north,labels}=ctx
  const {left,right,d,inward,uptown}=deck
  const x=deck.island?(left+right)/2:(inward>0?right:left)-inward*1.31
  const {stair,elevator,openings,upper}=accessBay(b,d,x,f,y,north,labels,ctx.plan.site.post)
  if(id==='L01'){
    const ind=wayfinding(b,'Exit 8 Av & 14 St','ACE')
    stair(42,1,2.48,ind,upper,0,false,'to-A31')
    stair(32,-1,2.48,ind,upper,0,false,'to-A31')
    elevator(20,1,'EL224')
  }else if(id==='L06'){
    stair(64,1,2.32,wayfinding(b,'Exit 1 Av & 14 St'))
    ctx.fare(-62,'Avenue A & 14 St',18,uptown?'EL292':'EL293')
  }else if(id==='L08'){
    const bedford=wayfinding(b,'Exit Bedford Av & N 7 St')
    stair(58,1,2.41,bedford)
    stair(46,-1,2.41,bedford)
    elevator(37,1,'EL358')
    stair(-63,-1,2.41,wayfinding(b,'Exit Driggs Av & N 7 St'))
  }else if(id==='L10')lorimerVestibules(ctx)
  ctx.openings.push(...openings)
}
