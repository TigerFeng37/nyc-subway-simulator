import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import type {FareHall} from './fare-control.ts'
import {helpPoint} from './nyc-furniture.ts'
import {finish,windbreak} from './outdoor-profile.ts'
import {wprWindow} from './wpr-windows.ts'
import {junctionPortal} from '../nyc-broadway-junction.ts'

// s points into the wall. The two cleats seat in the finish, the controls
// look out into the aisle. Only the projecting case obstructs walking.
export function wallHelpPoint({b,f,blocks}:BayContext,d:number,wall:number,s:number){
  helpPoint(b,d,wall-s*.08,f,s,'wall')
  const front=wall-s*.19
  blocks.push({a:d-.12,z:d+.12,l:Math.min(wall,front),r:Math.max(wall,front)})
}

// At an open stair or a low exterior rail, extend a section of the guard
// into a steel windscreen. Both uprights clamp to the existing railing.
function screen({b,f}:BayContext,d:number,wall:number,s:number){
  b.box('steel',d,wall+s*.019,f+1.307,.038,1.858,.728,0x939c9b)
  for(const k of [-1,1]){
    const p=d+k*.348
    b.box('column',p,wall+s*.035,f+1.261,.071,1.96,.052,0x424e50)
    for(const h of [.42,1.024])b.box('steel',p,wall+s*.051,f+h,.147,.065,.081,0xbcbebb)
  }
  b.box('column',d,wall+s*.035,f+2.238,.072,.044,.749,0x424e50)
}

// The guard across a closed end runs transversely to the rails.
export function endHelpPoint({b,f,blocks}:BayContext,d:number,x:number,k:number){
  const wall=d-k*.074
  b.box('steel',wall+k*.019,x,f+1.307,.728,1.858,.038,0x939c9b)
  for(const s of [-1,1]){
    b.box('column',wall+k*.035,x+s*.348,f+1.261,.052,1.96,.071,0x424e50)
    for(const h of [.862,1.149])b.box('steel',d,x+s*.348,f+h,.081,.065,.147,0xbcbebb)
  }
  b.box('column',wall+k*.035,x,f+2.238,.749,.044,.072,0x424e50)
  helpPoint(b,wall-k*.08,x,f,k,'end')
  blocks.push({a:Math.min(d,d-k*.264),z:Math.max(d,d-k*.264),l:x-.12,r:x+.12})
}

function clear(ctx:BayContext,d:number,wall:number,s:number,back?:Opening){
  const {deck,openings,blocks}=ctx
  if(d<deck.a+.55||d>deck.z-.55)return false
  if((s>0?wall-deck.left:deck.right-wall)<1.31)return false
  const near=(o:Rect)=>o.l<Math.max(wall,wall-s*.84)+.02&&o.r>Math.min(wall,wall-s*.84)-.02
  return !blocks.some(o=>near(o)&&o.a<d+.41&&o.z>d-.41)&&
    !openings.some(o=>o!==back&&near(o)&&o.a<d+.93&&o.z>d-.93)
}

// A pair of calls can share opposite sides of the same enclosure. Never
// pack several units along one short wall just to fill a furniture slot.
const occupied=new WeakMap<Opening,number>()
function islandPoint(ctx:BayContext,target:number){
  const {id,b,f,deck,openings,north}=ctx
  let best:{o:Opening,d:number,wall:number,s:number,score:number}|undefined
  for(const o of openings){
    if(o.ramp||!o.ascent||o.r<=deck.left||o.l>=deck.right)continue
    const {sideWall,ascent}=o
    if(sideWall===undefined&&(o.opening!=='down'||!o.rise||o.motor))continue
    const head=ascent>0?o.z:o.a
    // The tiled enclosure lies under the high end of a rising flight.
    // On elevators use the steel mullion, clear of the entrance doors.
    const positions=sideWall==='lift'?[(o.z-o.a)/2+(id==='B08'?.67:0)]:
      sideWall==='post'?[.54]:sideWall===undefined?[2.23,1.41,3.08]:[.79,1.28,1.89,2.63]
    const inset=typeof sideWall==='number'?sideWall:sideWall==='lift'?0:-.024
    const preferred=target>deck.d?north:-north
    const used=occupied.get(o)
    for(const s of [preferred,-preferred]){
      if(used===s||used===0)continue
      const wall=(s>0?o.l:o.r)+s*inset
      for(const u of positions){
        const d=head-ascent*u
        if(!clear(ctx,d,wall,s,o))continue
        const score=Math.abs(d-target)+(used?60:0)+(sideWall===undefined||sideWall==='post'?12:0)
        if(!best||score<best.score)best={o,d,wall,s,score}
        break
      }
    }
  }
  if(!best)return false
  const {o,d,wall,s}=best
  occupied.set(o,occupied.has(o)?0:s)
  if(o.sideWall===undefined)screen(ctx,d,wall,s)
  // Grated flights have a load-bearing steel upright at the high end.
  if(o.sideWall==='post'){
    b.box('steel',d,wall+s*.021,f+1.14,.042,2.264,.912,0x848c88)
    for(const k of [-1,1])b.box('column',d+k*.442,wall+s*.033,f+1.14,.074,2.28,.051,0x394c48)
    b.box('column',d,wall+s*.033,f+2.283,.074,.046,.937,0x394c48)
  }
  wallHelpPoint(ctx,d,wall,s)
  return true
}

// Project posters and projecting wall piers onto the local tangent. The
// street grid and the furniture bays often use different pitches.
function obstructions({b,f,deck}:BayContext,d:number,x:number){
  const p=b.frame(d),origin=b.coord(d,x,f)
  const spans:{a:number,z:number}[]=[]
  for(const {flat,instances} of b.panels())for(const [matrix] of instances){
    const e=matrix.elements,h=e[13]-origin.y,half=Math.abs(e[5])*.5
    if(h+half<.46||h-half>2.09||half<.053||Math.abs(e[9])>.01)continue
    const dx=e[12]-origin.x,dz=e[14]-origin.z
    const along=dx*p.dx+dz*p.dz
    if(Math.abs(along)>12)continue
    const side=(dx*p.dz-dz*p.dx)*deck.inward
    const length=flat?0:Math.abs(e[8]*p.dx+e[10]*p.dz)
    const w=length+Math.abs(e[0]*p.dx+e[2]*p.dz)
    if(flat){
      if(Math.abs(side)>.53||w<.14||w>3.6&&h>2)continue
    }else{
      const width=Math.abs(e[0]*p.dz-e[2]*p.dx)+Math.abs(e[8]*p.dz-e[10]*p.dx)
      if(side+width*.5<.063||side-width*.5>.71||w>3.84||half<.18)continue
    }
    spans.push({a:d+along-w*.5-.18,z:d+along+w*.5+.18})
  }
  return spans
}

export function platformHelpPoint(ctx:BayContext,target:number,halls:FareHall[]=[]){
  const {deck,north,station,b,id,f}=ctx
  if(deck.island)return islandPoint(ctx,target)
  const {inward:s,rearScreen,rearPanel}=deck,edge=s>0?deck.right:deck.left
  const style=station.st.outside?finish(ctx):undefined
  const panels=obstructions(ctx,target,edge)
  for(let i=0;i<=56;i++){
    const d=target+north*(i%2?-1:1)*Math.ceil(i/2)*.307
    if(panels.some(p=>d>p.a&&d<p.z))continue
    if(halls.some(h=>Math.abs(h.x-edge)<.5&&d+.6>h.a&&d-.6<h.z))continue
    const u=(d-deck.d)*b.course.dir
    if(id==='L22'&&u>junctionPortal[0]-.62&&u<junctionPortal[1]+.62)continue
    if(id>='204'&&id<='220'&&wprWindow(id,(d-(ctx.plan.a+ctx.plan.z)/2)*north,deck.uptown))continue
    const kind=style&&windbreak(ctx,d,style)
    let guard=kind==='rail'||kind==='wire'
    let wall=edge+s*(guard?-.046:style?.034:0)
    if(rearScreen){
      guard=d<rearScreen.a+.35||d>rearScreen.z-.35
      wall=guard?rearScreen.end:rearScreen.face
    }
    // Stand proud of the diagonals on the Aquarium windscreen and the
    // heavy frame on the Mosholu and Broad Channel screens.
    if(id==='D42')wall=edge-s*.166
    if(id==='H04'||id==='402')wall=edge-s*.109
    if(id==='710')wall=edge-s*.078
    if(rearPanel){
      const face=rearPanel(d)
      if(face===undefined)continue
      wall=face
      guard=false
    }
    if(!clear(ctx,d,wall,s))continue
    // A recessed pane needs a steel back above the projecting sill.
    if(guard)screen(ctx,d,wall,s)
    else if(rearScreen||rearPanel||id==='H04'||id==='710'||id==='D42'||id==='402'){
      const depth=Math.abs(wall-edge)+.043
      b.box('steel',d,wall+s*depth/2,f+1.338,depth,1.734,.239,0x777f7c)
    }
    wallHelpPoint(ctx,d,wall,s)
    return true
  }
  return false
}
