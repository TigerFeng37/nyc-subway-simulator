import type {BayContext,Opening} from './nyc-bay.ts'
import type {Connection} from '../nyc-selection.ts'
import {across} from './nyc-sign-placement.ts'
import {poweredWell} from './paid-wells.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {reveal,escalatorCasing} from './atlas-service-stairs.ts'
import {center} from './atlas-sas-layout.ts'
import {connector} from './union-gallery-signs.ts'
import {flushingDirections,stairPanel} from './union-signs.ts'
import {escalatorRun,escalatorStart,grandLines,lex,lift,mid,seven,sevenCenter,split,
  thirdStair,under,westMid,type GLine} from './grand-plan.ts'

// The newer mezzanine has nine stairways to the downtown tracks and
// eight to the uptown tracks. Numbers and clear widths from Table 9-11
// of the 343 Madison FEIS. Offsets fit the original diagonal pier bays.
type Flight=[id:number,offset:number,direction:1|-1]
export const southStairs:Flight[]=[
  [10,72.076,-1],[12,60,1],[14,47,-1],[16,34,1],[18,21.68,-1],
  [20,-26,1],[22,-41,-1],[24,-56,1],[26,-71,-1]
]
export const northStairs:Flight[]=[
  [13,69,1],[15,53,-1],[17,37,1],[19,21.64,-1],
  [21,-26,1],[23,-41,-1],[25,-56,1],[27,-71,-1]
]
export const uFlights=[-7.514,7.514]
export const liftOffset=-16.67
export const archHeight=5.894
export const upperRoof=3.357
export const underRoof=2.386

function localAccess(ctx:BayContext,line:GLine){
  const {b,f,y,deck,north,labels,plan,openings}=ctx
  const up=deck.uptown
  const x=center(deck.left,deck.right)
  const bank=accessBay(b,deck.d,x,f,y,north,labels,plan.site.post,false,up,false,true)
  const destination=up?'Uptown & The Bronx':'Downtown & Brooklyn'
  const back=(down:boolean)=>wayfinding(b,destination,'456','',down)
  function link(o:Opening,to:number,link?:Connection,lift?:string){
    line.flights.push({ctx,o,from:lex,to,link,lift})
    openings.push(o)
  }
  for(const [id,offset,dir] of up?northStairs:southStairs){
    const width=(id===27?5:id===26?6:id<12?6.42:id<20?7.5:6.5)*.3048
    bank.stair(offset,dir,width,'',-lex,0,false,'to-901')
    const o=bank.openings.at(-1)!
    link(o,0,'to-901')
    const key=offset>42?stairPanel(b,deck.panels,offset,false,'S'):
      wayfinding(b,'Grand Central Terminal','S7')
    header(ctx,o,key,false,offset<=42)
    const upper={...ctx,f:f-lex,y:f-lex+upperRoof}
    header(upper,o,back(true),true)
    guard(upper,o)
    reveal(ctx,o,y,f-lex)
  }
  // The two pairs face inward onto a common passage BELOW the four
  // Lexington tracks. The uptown flights gained width in the 2025 work.
  for(const offset of uFlights){
    bank.stair(offset,Math.sign(offset),up?2.2098:1.829,'',lex-under,0,true,'to-723')
    const o=bank.openings.at(-1)!
    link(o,under,'to-723')
    header(ctx,o,connector(b,'to-723',0,true),true)
    const floor=f+under-lex
    const k=o.ascent!,d=(k>0?o.a:o.z)-k*.252
    const word=back(false)
    across(b,{d,x,roof:floor+underRoof,floor,width:1.768,height:.258,clearance:2.077},
      k>0?word:labels.name,k<0?word:labels.name)
    reveal(ctx,o,floor+underRoof,f-.158)
  }
  const code=up?'EL206':'EL205'
  bank.elevator(liftOffset,1,code,0,2.26,2.412,undefined,true)
  const o=bank.openings.at(-1)!
  poweredWell(o)
  link(o,0,undefined,code)
  const top=accessBay(b,deck.d,x,f-lex,f-lex+upperRoof,north,labels,plan.site.post,false,up,false,true)
  top.elevator(liftOffset,-1,code,0,2.26,2.412,destination,true)
  reveal(ctx,o,y,f-lex)
}

function flushingAccess(ctx:BayContext,line:GLine){
  const {b,f,deck,north,labels,plan,openings}=ctx
  const m=center(deck.left,deck.right)
  // Positive d is always towards Flushing for this bay.
  const bank=accessBay(b,deck.d,m,f,f+archHeight,north,labels,plan.site.post,false,false,false,true)
  const elevated={...ctx,y:f+archHeight-.12}
  function link(to:number,link?:Connection,lift?:string){
    const o=bank.openings.at(-1)!
    openings.push(o)
    line.flights.push({ctx,o,from:seven,to,link,lift})
    return o
  }
  for(const s of [-1,1]){
    const down=s>0,code=down?'ES207':'ES209'
    const title=down?'No Entry':'Shuttle & Exit'
    bank.escalator(escalatorStart-escalatorRun/2-sevenCenter,-1,code,westMid-seven,
      s*1.515,1.691,down?undefined:'to-901',down,title,escalatorRun)
    const o=link(westMid,down?undefined:'to-901')
    o.exposed=8.24
    escalatorCasing(ctx,{o,ctx,low:0,high:westMid-seven,up:[title,down?'':'S'],down:['7','7']},5.73)
    guard({...ctx,f:f+westMid-seven},{...o,z:o.ascent!<0?o.a+o.exposed:o.z,
      a:o.ascent!>0?o.z-o.exposed:o.a})
    header(elevated,o,wayfinding(b,title,down?'':'S',code))
  }
  bank.elevator(lift-sevenCenter,1,'EL244',0,2.26,2.41,undefined,true)
  const shaft=link(0,undefined,'EL244')
  poweredWell(shaft)
  reveal(ctx,shaft,f+archHeight-.08,f-seven)
  // The original two stair pairs and the new third opening all lead
  // south over the Queens track. The central landing is shared.
  for(const [i,u] of split.entries()){
    const span=Math.round((mid-seven)/.33)*.568+1.16
    const width=i===0?1.9812:i===1?1.829:2.302
    for(const k of [-1,1]){
      bank.stair(u-sevenCenter+k*(span/2+1.438),-k,width,'',mid-seven,0,false,'to-631','openBelow')
      const o=link(mid,'to-631')
      // The track choice hangs beyond the foot of the stairs, wide
      // enough to read from the landing. Turning around reveals the exit.
      const ascent=o.ascent!,d=(ascent>0?o.a:o.z)-ascent*.41
      const exit=wayfinding(b,'Exit Grand Central Terminal|Metro-North, LIRR','S456')
      const tracks=flushingDirections(b,ascent*north<0)
      across(b,{d,x:m,floor:f,roof:f+archHeight-.12,width:11*.3048,height:13.625*.0254,
        clearance:2.292},ascent>0?exit:tracks,ascent>0?tracks:exit)
    }
  }
  // The enlarged east stair splits at a median handrail, then turns
  // south to the long escalators and separate Third Avenue fare area.
  for(const s of [-1,1]){
    bank.stair(thirdStair-sevenCenter,1,2.286,'',mid-seven,1.144*s,false,undefined,'openBelow')
    link(mid)
  }
  const q=bank.openings.at(-1)!,sign=wayfinding(b,'Exit 3 Avenue & E 42 St')
  const d=(north>0?q.a:q.z)-north*.328
  const reverse=flushingDirections(b,false)
  across(b,{d,x:m,floor:f,roof:f+archHeight-.13,width:3.744,height:.43,clearance:2.196},
    north>0?sign:reverse,north>0?reverse:sign)
}

export function grandAccess(ctx:BayContext){
  const line=grandLines.get(ctx.b)
  if(!line)return false
  line.ctx.push(ctx)
  if(line.id==='631')localAccess(ctx,line)
  if(line.id==='723')flushingAccess(ctx,line)
  return true
}
