// The Jamaica mezzanine was lengthened for a third stair to each island.
// The larger Canarsie island is reached by the two arms of the crossover.
// Its other side opens directly onto the paid passage, without a climb.
import {canarsieLevel,fultonLevel,junctionRise} from '../nyc-broadway-junction.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {accessBay} from './union-stairs.ts'
import {gateArrow,transferFace,plate} from './union-signs.ts'
import {connector} from './union-gallery-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {bridge,bridgeCenter,canopyGreen,flightRun,orient,parts,tower} from './broadway-junction-plan.ts'

function header(ctx:BayContext,o:Opening){
  const {b,id,f,y}=ctx
  const k=o.ascent!,d=(k>0?o.a:o.z)+k*.017,x=(o.l+o.r)*.5
  const w=o.r-o.l-.011,h=Math.min(.342,w*.167),base=f+2.246
  const sign=gateArrow(b,'Van Sinderen Av & Fulton St',0,false,id==='J27'?'ACL':id==='L22'?'ACJZ':'JZL')
  const other=id==='A51'?plate(b,'bjt-fulton-return-'+ctx.deck.uptown,1344,218,
    transferFace(ctx.deck.uptown?'Manhattan':'Queens & Euclid Av','AC',0,true)):
    connector(b,id==='J27'?'to-L22':'to-J27',0,false)
  b.box('rubber',d,x,base,w+.024,h+.023,.066,0x202226)
  flushPanel(b,sign,d,x,base,w,h,-k*.038)
  flushPanel(b,other,d,x,base,w,h,k*.038)
  for(const s of [-1,1])b.box('steel',d,x+s*w*.341,(y+base)/2,.024,y-base,.024,0x3e3832)
}

export function junctionAccess(ctx:BayContext){
  const {b,id,deck,f,y,labels,openings}=ctx
  const line=parts.get(b)
  if(!line)return false
  line.ctx.push(ctx)
  const k=orient(id,b.course.dir)
  const center=(deck.left+deck.right)*.5
  const stair=(d:number,ascent:number,rise:number,w:number,to:number)=>{
    const bank=accessBay(b,deck.d,center,f,y,k,labels,canopyGreen,false,false,false,true)
    bank.stair(d,ascent,w,'',rise,0,false,undefined,id==='A51'?undefined:'openBelow')
    const o=bank.openings[0]
    openings.push(o)
    line.flights.push({ctx,o,from:line.axis.h,to})
    header(ctx,o)
  }
  if(id==='A51'){
    stair(deck.uptown?41.64:43.53,1,-fultonLevel,2.746,0)
  }else if(id==='J27'){
    for(const [d,s] of [[31.72,1],[51.42,1],[75.12,-1]])stair(d,s,junctionRise,1.956,canarsieLevel)
  }else if(deck.island){
    for(const s of [-1,1])
      stair(bridgeCenter-s*(3.102+flightRun(tower)*.5),s,tower,2.327,bridge)
  }
  return true
}
