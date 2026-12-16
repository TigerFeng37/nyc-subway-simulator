// Three independent platform layouts. The internal distribution corridor
// runs below the IRT but above Brighton. The northern Hanson Place and
// southern arena stairs each lead to their own Brighton mezzanines.
import type {Connection} from '../nyc-selection.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {atlanticLines,lower,pacific,overhead,stairHead} from './atlantic-plan.ts'

export function atlanticAccess(ctx:BayContext){
  const {b,id,deck,north,y,f,labels,plan:{site}}=ctx
  const line=atlanticLines.get(b)
  if(!line)return false
  line.ctx.push(ctx)
  const {d,left,right,island,uptown}=deck,mid=(left+right)/2
  const from=line.axis.h,to=id==='R31'?pacific:lower
  const local=id==='235'&&!island,east=(mid-line.axis.x)*north>0
  const bank=accessBay(b,d,mid,f,y,north,labels,site.post,false,uptown,false,true)
  const down=from>to,rise=Math.abs(from-to),roof=overhead(to)
  const routes=id==='235'?island?'45':'23':id==='D24'?'BQ':'DNR'
  const title=id==='D24'||id==='235'&&island?'Both directions':
    (id==='235'?east:uptown)?'Manhattan':'Brooklyn'
  function enter(o:Opening,link?:Connection,lift?:string){
    ctx.openings.push(o)
    line!.flights.push({ctx,o,from,to,link,lift,divided:o.r-o.l>=2.85})
  }
  function stairs(offset:number,direction:number,w:number,link?:Connection,titleOverride?:string,side=0){
    bank.stair(offset,direction,w,'',rise,side,down,link)
    const o=bank.openings.at(-1)!
    enter(o,link)
    const label=titleOverride??(id==='235'?'Exit Hanson Pl & Flatbush Av':
      id==='R31'?'Exit Pacific St & 4 Av':offset>47?'Exit only Hanson Pl & Ashland Pl':
      offset< -29?'Exit Barclays Center':'Exit Hanson Pl & Flatbush Av')
    header(ctx,o,link?connector(b,link,0,down):wayfinding(b,label,'','',down),down)
    const t=f+to-from
    header({...ctx,f:t,y:t+roof},o,wayfinding(b,title,routes,'',!down),!down)
    if(down)reveal(ctx,o,t+roof,f-.157)
    else {
      guard({...ctx,f:t},o)
      reveal(ctx,o,y,t)
      if(id==='D24'){
        // Keep the bright white returns at the Brighton stair openings.
        o.sideWall=-.009
        const tile=porcelain(b)
        for(const k of [-1,1]){
          const edge=k<0?o.l-.009:o.r+.009
          b.sweep(tile,o.a,o.z,[[edge,f,.6],[edge,f+1.62,1.27],[edge,y,.84]],0xf6f5e8,1.8288)
          b.box('base',(o.a+o.z)/2,edge,f+.079,.07,.158,o.z-o.a,0x362d2a)
          b.pipe('steel',o.a,o.z,edge,f+1.103,.031,0xb3b7af)
        }
      }
    }
  }
  function lift(offset:number,code:string,side=0,width=2.282){
    bank.elevator(offset,1,code,side,width,2.352)
    const o=bank.openings.at(-1)!
    if(down)o.opening='down'
    enter(o,undefined,code)
    const t=f+to-from
    accessBay(b,d,mid,t,t+roof,north,labels,site.post,false,uptown,false,true)
      .elevator(offset,-1,code,side,width,2.352,title+' '+routes)
  }
  if(id==='D24'){
    stairs(80.1,-1,1.922)
    stairs(66.56,1,1.938)
    stairs(18.49,-1,2.054)
    stairs(4.32,1,2.127)
    lift(-5.12,'EL307')
    stairs(-19.5,1,2.068,'to-R31')
    stairs(-41.89,1,6*.3048)
    stairs(-54.54,1,5*.3048,'to-235')
  }else if(id==='R31'){
    lift(77.49,uptown?'EL303':'EL302')
    stairs(61.173,1,2.207,'to-235')
    stairs(45.31,-1,2.27,'to-D24')
    stairs(29.744,1,2.196)
  }else if(!local){
    stairs(31.68,1,2.128)
    lift(19.682,'EL305')
    stairs(8.368,-1,2.116,'to-R31')
    stairs(-11.614,-1,2.137)
    stairs(stairHead,1,11.25*.3048,'to-D24')
  }else if(east){
    ctx.fare(46.42,'Hanson Pl & Flatbush Av • LIRR',13.342,'EL300X')
    stairs(8.29,1,2.672,'to-R31',undefined,1.042)
    lift(-6.712,'EL306',1.124)
    stairs(-18.475,-1,2.398,'to-D24',undefined,1.078)
  }else{
    stairs(23.365,1,2.197,'to-R31',undefined,-.923)
    lift(1.346,'EL304',-.893)
    stairs(-9.043,-1,2.219,undefined,undefined,-.942)
    stairs(stairHead,1,10.25*.3048,'to-D24',undefined,-.47)
  }
  return true
}
