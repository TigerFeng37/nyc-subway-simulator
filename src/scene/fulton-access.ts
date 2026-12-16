// The narrow island under William Street is reached from two separate
// mezzanines. The long IND island carries the only public route between
// the two sides of Nassau. Keep the transfer choices at the stair lips.
import type {Connection} from '../nyc-selection.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {gateArrow} from './union-signs.ts'
import {ac,broad,eastStairs,el732,fultonLines,hallHeight,indLifts,loft,westStairs,williamStairs,
  willY,type FLine} from './fulton-plan.ts'

function island(ctx:BayContext,line:FLine){
  const {b,deck,f,y,north,labels,openings,plan}=ctx
  const ind=line.id==='A38'
  const x=(deck.left+deck.right)/2
  const bank=accessBay(b,deck.d,x,f,y,north,labels,plan.site.post,false,deck.uptown,false,true)
  const a=ind?ac:0,z=ind?0:loft,rise=z-a
  const top={...ctx,f:f+rise,y:f+rise+hallHeight}
  const landing=accessBay(b,deck.d,x,top.f,top.y,north,labels,plan.site.post,false,deck.uptown,false,true)
  const record=(o:Opening,link?:Connection,lift?:string,to=z)=>{
    openings.push(o)
    line.flights.push({ctx,o,from:a,to,link,lift})
  }
  for(const [u,t] of ind?[...westStairs,...eastStairs]:williamStairs){
    const offset=ind?-u:u-willY
    const k=ind?-t:t
    const width=ind?u< -86?2.521:2.057:1.635
    const link:Connection|undefined=ind?
      u< -44?'to-418':u<40?'to-M22':'to-229':
      u>0||u< -60?undefined:u> -25?'to-A38':u> -37?'to-M22':'to-418'
    bank.stair(offset,k,width,'',rise,0,false,link,ind?undefined:'grate')
    const o=bank.openings.at(-1)!
    record(o,link)
    const street=ind?u< -62?'Fulton St & Broadway':u<42?'Nassau St':'William St':
      u< -59?'John St & William St':'Fulton St & William St'
    const key=!link||ind&&(u< -86||u>67)?gateArrow(b,street,0,false,ind?u<0?'45':'23':''):
      connector(b,link)
    header(ctx,o,key,false,!!link&&Math.abs(u)<60)
    // The opposite face of the stair gives both directions, including
    // the Manhattan and Brooklyn sides of the same island.
    const back=deck.panels.stairReturn(o.ascent!>0)
    header(top,o,back,true)
    guard(top,o)
    reveal(ctx,o,y,top.f)
  }
  const lifts:[number,string][]=ind?indLifts:[[el732,'EL732']]
  for(const [u,code] of lifts){
    const east=code==='EL719',end=code==='EL721'
    const offset=ind?-u:u-willY,dir=east?1:-1
    const width=ind?2.342:2.026,depth=2.443
    bank.elevator(offset,dir,code,0,width,depth,east?'Broad St J/Z':end?'William St':ind?'Jamaica-bound J/Z':'Mezzanine',true)
    const o=bank.openings.at(-1)!
    const extra=east?broad:end?loft:0
    record(o,undefined,code,z+extra)
    if(!extra)landing.elevator(offset,-dir,code,0,width,depth,ind?'A/C':'2/3',true)
    else{
      const roof=top.f+extra
      const upper=accessBay(b,deck.d,x,roof,roof+hallHeight,north,labels,plan.site.post,false,deck.uptown,false,true)
      upper.elevator(offset,-dir,code,0,width,depth,'A/C',true)
    }
    reveal(ctx,o,y,top.f+extra)
  }
}

export function fultonAccess(ctx:BayContext){
  const line=fultonLines.get(ctx.b)
  if(!line)return false
  line.ctx.push(ctx)
  if(line.id==='A38'||line.id==='229')island(ctx,line)
  else if(ctx.id==='M22'){
    // Street control at the southern end of the Broad St platform.
    // Both transfers leave the side of the deck through the same
    // aperture. There is no public interlevel stair on Nassau Street.
    const {deck,b,f,north}=ctx
    if(deck.uptown)return true
    const d=deck.d-75.401*north,x=(deck.left+deck.right)/2
    const s=-north
    b.box('column',d,x,f+2.585,2.451,.419,.122,0x192124)
    b.face(wayfinding(b,'Exit John St & Nassau St'),d-s*.065,x,f+2.585,2.425,.394,s>0?0:Math.PI)
    b.face(deck.panels.name,d+s*.065,x,f+2.585,2.425,.394,s>0?Math.PI:0)
    for(const k of [-1,1])b.box('column',d,x+.886*k,f+3.072,.042,.966,.056,0x3a3837)
  }
  return true
}
