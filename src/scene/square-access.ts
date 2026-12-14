// Measured stair clusters from ways 509025003–12, 509025019–30,
// 509025049–55 and 509025061. The two short southern Broadway stairs
// turn at separate landings. Only the Canarsie escalator is a single
// continuous rise from platform to the high IRT fare mezzanine.
import type {BayContext,Opening} from './nyc-bay.ts'
import {accessBay,unionStairs,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {squareLines,high,northHall,landing,roof,type Stop} from './square-plan.ts'

export function squareAccess(ctx:BayContext){
  const {b,id,deck,north,f,y,labels}=ctx
  const line=squareLines.get(b)
  if(!line)return false
  line.ctx.push(ctx)
  const {d,left,right,uptown}=deck,x=(left+right)/2
  const from=line.axis.h
  function record(o:Opening,to:number,link?:Stop,lift?:string){
    ctx.openings.push(o)
    line!.flights.push({ctx,o,from,to,link,lift,divided:o.r-o.l>=2.85})
  }
  if(id==='635'){
    for(const o of unionStairs(b,'635',d,x,f,y,north,labels,uptown))record(o,high)
    return true
  }
  const green=0x255643,gold=0xbda354,paint=id==='R20'?green:gold
  const bank=accessBay(b,d,x,f,y,north,labels,paint,false,uptown,false,true)
  const routes=id==='R20'?'NQRW':'L'
  const back=id==='L03'?'8 Av & Brooklyn':uptown?'Uptown & Queens':'Downtown & Brooklyn'
  function lift(offset:number,code:string){
    bank.elevator(offset,id==='L03'?1:-1,code,0,2.39,2.48)
    const o=bank.openings.at(-1)!
    record(o,high,undefined,code)
    const h=f+high-from
    const other=accessBay(b,d,x,h,h+roof(high),north,labels,paint,false,uptown,false,true)
    other.elevator(offset,id==='L03'?-1:1,code,0,2.39,2.48,back+' '+routes)
    reveal(ctx,o,y,h)
  }
  function up(offset:number,direction:number,width:number,to:number,title:string,link?:Stop,
    side=0,escalator=false){
    const down=to<from,rise=Math.abs(from-to),h=f+to-from
    if(escalator)bank.escalator(offset,direction,'ES219',rise,side,width,link)
    else bank.stair(offset,direction,width,'',rise,side,down,link)
    const o=bank.openings.at(-1)!
    record(o,to,link)
    const key=link==='L03'?connector(b,'L03'):wayfinding(b,title,link==='635'?'456':link?'NQRW':'','',down)
    header(ctx,o,key,down)
    const upper={...ctx,f:h,y:h+roof(to)}
    header(upper,o,escalator?wayfinding(b,'No Entry'):wayfinding(b,back,routes,'',!down),!down)
    if(down)reveal(ctx,o,h+roof(to),f-.14)
    else{
      reveal(ctx,o,y,h)
      guard(upper,o)
    }
  }
  if(id==='R20'){
    up(uptown?58:61,1,2.38,northHall,'Exit 16 St & Union Sq West')
    up(46,1,2.38,northHall,'Exit 16 St & Union Sq West')
    up(-32,-1,2.42,high,'Exit 15 St & Union Sq West','635')
    lift(-54,uptown?'EL219':'EL220')
    up(-62,-1,2.42,high,'Exit 14 Street','635')
    up(-76,1,2.42,high,'Exit 14 Street','635')
    up(-87,1,2.54,landing,'','L03')
  }else{
    up(54,1,2.78,landing,'Exit 14 St & University Place')
    up(41,1,2.78,landing,'Exit 14 St & University Place')
    up(5.75,1,2.61,landing,'Downtown & Brooklyn','R20')
    up(-5.75,-1,2.61,landing,'Uptown & Queens','R20')
    up(-34,-1,2.57,landing,'Exit 14 St & 4 Av','635',-.947)
    up(-46.28,1,2.51,landing,'Exit 14 St & 4 Av','635',-.947)
    up(-37.7,-1,1.68,high,'Exit 14 St & 4 Av','635',1.565,true)
    lift(-53.04,'EL218')
  }
  return true
}
