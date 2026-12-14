// Union Square, IRT. Walkable and visible geometry come from the same
// bridge footprints. Longitudinal offsets here are measured *south* from
// the downtown island centre, even in the uptown travelling frame.
import type {Connection} from '../nyc-selection.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Deck,Opening,Rect} from './nyc-bay.ts'
import {clamp} from '../lines.ts'

export type Edge=Rect&{guard:boolean}
type Portal=Rect&{station:'R20'|'L03'}
export type SharedPortal=Rect&{station:Connection;height?:number}
type Gallery={rise:number;rooms:Rect[];edges:Edge[];posts:Rect[];portals:SharedPortal[];flights?:Set<Opening>;shafts?:Opening[]}
const galleries=new WeakMap<Batch,Gallery>()
// Concourse walkers reserve the same clear floor as a player.
export const galleryCirculation=(b:Batch)=>galleries.get(b)

function inside({a,z,l,r}:Rect,d:number,x:number,pad=0){
  return d>a-pad&&d<z+pad&&x>l-pad&&x<r+pad
}
function rect(a:number,z:number,l:number,r:number){
  return {a:Math.min(a,z),z:Math.max(a,z),l:Math.min(l,r),r:Math.max(l,r)}
}

export function galleryPlan(b:Batch,plan:BayContext['plan'],y:number,shafts:Opening[]){
  const dir=b.course.dir
  const dt=plan.decks[dir>0?0:1],ut=plan.decks[dir>0?1:0]
  const at=(s:number)=>dt.d+dir*s
  const x=(dt.left+dt.right)/2,u=(ut.left+ut.right)/2
  const west=dir>0?plan.right:plan.left,east=dir>0?plan.left:plan.right
  const span=(a:number,z:number,l:number,r:number)=>rect(at(a),at(z),l,r)
  const north=span(11,19,east,west),south=span(57,74,east,west)
  const link=span(19,57,west-dir*3.62,west)
  const rooms=[
    north,south,link,
    // North arm follows the downtown curve. A second, shorter arm points
    // back from the 14 St crossing, leaving a void between its two stairs.
    span(-27,-8,x-1.85,x+1.85),span(-8,11,x-2.59,x+2.59),
    span(33,45,x-1.63,x+1.63),span(45,57,x-2.54,x+2.54),
    span(19,57,u-2.23,u+2.23),span(74,88,u-1.84,u+1.84)
  ]
  const atrium=span(-35,96,east,west)
  const slabs:Rect[]=[],edges:Edge[]=[],posts:Rect[]=[]
  const bounds=rooms.concat(shafts)
  const cuts=(v:number[])=>[...new Set(v)].sort((a,b)=>a-b)
  const ds=cuts(bounds.flatMap(r=>[r.a,r.z])),xs=cuts(bounds.flatMap(r=>[r.l,r.r]))
  const lane=(d:number,x:number)=>rooms.some(r=>inside(r,d,x))&&!shafts.some(r=>inside(r,d,x))
  // Cut the union of the rooms on exact jambs. Classify each exposed edge
  // as full-height grille, short stair guard, or the open head of a stair.
  const edge=(a:number,z:number,l:number,r:number)=>{
    if(l===r&&(l===east||l===west))return
    const shaft=shafts.find(s=>inside(s,(a+z)/2,(l+r)/2,.0001))
    if(shaft&&a===z&&a===(shaft.ascent!>0?shaft.z:shaft.a))return
    const guard=!!shaft
    const prev=edges.find(e=>e.guard===guard&&
      ((l===r&&e.l===l&&e.r===r&&e.z===a)||(a===z&&e.a===a&&e.z===z&&e.r===l)))
    if(prev){prev.z=z;prev.r=r}
    else edges.push({a,z,l,r,guard})
  }
  const sample=(a:number[],i:number)=>i<0||i+1>=a.length?Infinity:(a[i]+a[i+1])/2
  for(let i=0;i+1<ds.length;i++){
    const a=ds[i],z=ds[i+1],d=sample(ds,i)
    let slab:Rect|undefined
    for(let j=0;j+1<xs.length;j++){
      const l=xs[j],r=xs[j+1],x=sample(xs,j)
      if(!lane(d,x)){slab=undefined;continue}
      if(slab)slab.r=r
      else slabs.push(slab={a,z,l,r})
      if(!lane(d,sample(xs,j-1)))edge(a,z,l,l)
      if(!lane(d,sample(xs,j+1)))edge(a,z,r,r)
      if(!lane(sample(ds,i-1),x))edge(a,a,l,r)
      if(!lane(sample(ds,i+1),x))edge(z,z,l,r)
    }
  }
  const rise=y-plan.site.floor+.37
  // Fold the paid part of the fare halls and the first turns of the
  // Broadway passage into navigation, keeping clear of the turnstiles.
  // They have their own pavement and walls outside the track roof.
  const entry=(s:number,width:number,x:number,inward:number,depth:number,street:string,display=false)=>{
    const q=span(s-width/2,s+width/2,x,x-depth*inward)
    for(const d of [q.a,q.z])posts.push(rect(d-.09,d+.09,q.l,q.r))
    posts.push(rect(q.a,q.z,x-depth*inward,x-depth*inward))
    return {...q,x,s:inward,street,display}
  }
  const entries=[
    entry(15,6.48,east,dir,.96,'15 St & Union Sq East'),
    entry(65.6,11.42,east,dir,.96,'14 St & 4 Av'),
    entry(15,6.26,west,-dir,6.64,''),
    entry(38,33,west,-dir,2.76,'',true),
    entry(65.6,9.66,west,-dir,6.64,'')
  ]
  const walls:Rect[]=[]
  for(const side of [east,west]){
    let d=atrium.a
    for(const q of entries.filter(v=>v.x===side).sort((p,q)=>p.a-q.a)){
      walls.push(rect(d,q.a,side,side))
      d=q.z
    }
    walls.push(rect(d,atrium.z,side,side))
  }
  posts.push(...walls)
  const portals:Portal[]=[{...span(13.62,16.38,west+dir*4.17,west+dir*6.64),station:'R20'},
                          {...span(63.95,67.25,west+dir*4.17,west+dir*6.64),station:'L03'}]
  galleries.set(b,{rise,rooms:[...rooms,...entries],edges,posts,portals,shafts})
  return {rooms,slabs,edges,posts,at,dir,x,u,east,west,north,south,link,atrium,rise,walls,entries,portals}
}
export type GalleryPlan=ReturnType<typeof galleryPlan>

// Each Broadway/Canarsie transfer opens onto a short return landing.
// References use the same rectangles as the floor and ceiling cuts. Street
// entrances, closed lift doors and unconnected passages remain solid.
type Landing={room:Rect;direction:number;rise:number;station:Connection;motor:number}
const landings=new WeakMap<Batch,Map<Opening,Landing>>()
export const escalatorRate=.43

// A pair of machines in line has a flat return on the intermediate level.
// Keep each plateau at the same distance as its physical comb plates.
const profiles=new WeakMap<Opening,(s:number)=>number>()
export function beltProfile(o:Opening,profile:(s:number)=>number){
  profiles.set(o,profile)
}

// Paid-side vestibules extend beyond the rear wall of a side platform.
// Register the architectural limits with at least .7 m of overlap into
// the deck so the two inset walking regions meet at an open doorway.
type Alcove=Rect&{rise?:(x:number,d:number)=>number}
const alcoves=new WeakMap<Batch,Alcove[]>()
export function registerAlcove(b:Batch,room:Rect,rise?:Alcove['rise']){
  const list=alcoves.get(b)??[]
  list.push({...rect(room.a,room.z,room.l,room.r),rise})
  alcoves.set(b,list)
}

// Continuous public mezzanines use real stair and escalator rectangles.
// Closed elevator shafts remain barriers on both levels.
export function registerSharedGallery(b:Batch,rise:number,rooms:Rect[],holes:Rect[],flights:Opening[],
                                      portals:SharedPortal[]=[]){
  galleries.set(b,{rise,rooms,edges:[],posts:holes,portals,flights:new Set(flights)})
}

export function registerLanding(b:Batch,o:Opening,rise:number,station:Connection,motor=0,depth=2.27){
  const list=landings.get(b)??new Map<Opening,Landing>()
  const direction=o.ascent!*Math.sign(rise),head=direction>0?o.z:o.a
  const room=rect(head,head+direction*depth,o.l+.302,o.r-.302)
  list.set(o,{room,direction,rise,station,motor})
  landings.set(b,list)
}

// Overhead directions share the same target as the walkable landing.
export function landingConnection(b:Batch,o:Opening){
  return landings.get(b)?.get(o)?.station
}

// A portal is actionable only at the correct transfer elevation. A
// passenger on the platform beneath a passage cannot change lines.
export function galleryTransfer(b:Batch,d:number,x:number,height:number){
  const g=galleries.get(b)
  const portal=g?.portals.find(q=>Math.abs(height-(q.height??g.rise))<.002&&inside(q,d,x))
  if(portal)return portal.station
  const transfers=landings.get(b)
  if(transfers)for(const q of transfers.values()){
    if(Math.abs(height-q.rise)<.002&&inside(q.room,d,x,.0001))return q.station
  }
}

// Smooth the treads at walking speed while leaving the half landing flat.
// A valid step must enter at the foot from a platform or at the head from
// a gallery. Its side railing and any central divider stay impassable.
export function galleryWalk(b:Batch,d:number,x:number,height:number,forward:number,across:number,
                            openings:Opening[],blocks:Rect[],decks:Deck[],dt=0){
  const g=galleries.get(b),transfers=landings.get(b),bays=alcoves.get(b)
  if(!g&&!transfers&&!bays)return
  if(dt>0&&transfers)for(const [o,passage] of transfers){
    if(passage.motor&&inside(o,d,x)&&through(o,x))forward+=passage.direction*passage.motor*dt*escalatorRate
  }
  if(dt>0&&g?.flights)for(const o of g.flights){
    if(o.motor&&inside(o,d,x)&&through(o,x))forward+=o.ascent!*o.motor*dt*escalatorRate
  }
  if(!forward&&!across)return {d,x,height}
  const count=Math.max(1,Math.ceil(Math.hypot(forward,across)/.075))
  const direction=(q:Opening)=>transfers?.get(q)?.direction??q.ascent!*(g&&g.rise<0?-1:1)
  function barred(q:Opening,v:number,w:number){
    if(q.ramp||!inside(q,v,w,.26))return false
    if(!g&&!transfers?.has(q)||g?.flights&&!g.flights.has(q))return true
    return !through(q,w)||(direction(q)>0?v>q.a:v<q.z)
  }
  function walk(v:number,w:number){
    const slope=openings.find(q=>!q.ramp&&inside(q,v,w))
    if(slope){
      const transfer=transfers?.get(slope)
      if(!g&&!transfer||g?.flights&&!g.flights.has(slope))return
      const rise=transfer?.rise??g!.rise
      const length=slope.z-slope.a,run=(length-1.16)/2
      const forward=direction(slope)>0
      const s=forward?v-slope.a:slope.z-v
      const t=forward?d-slope.a:slope.z-d
      if(!through(slope,w))return
      if(!inside(slope,d,x)){
        if(height===0?t>.0001:Math.abs(height-rise)>.002||t<length-.0001)return
      }
      const profile=profiles.get(slope)
      height=profile?profile(s):transfer?.motor||slope.motor?rise*clamp((s-1.05)/(length-2.1),0,1):
        rise*.5*(clamp(s/run,0,1)+clamp((s-run-1.16)/run,0,1))
    }else{
      // Crossing a lip must finish at the correct level. Leaving a flight
      // laterally is prohibited even on a frame with a long walking stride.
      const current=openings.find(q=>!q.ramp&&inside(q,d,x))
      let level=height
      if(current){
        if(w<=current.l||w>=current.r)return
        const transfer=transfers?.get(current)
        if(!transfer&&!g)return
        level=(v>=current.z)===(direction(current)>0)?transfer?.rise??g!.rise:0
      }
      if(level===0||bays?.some(q=>q.rise&&inside(q,d,x,-.26)&&Math.abs(q.rise(x,d)-level)<.002)){
        const room=bays?.find(q=>inside(q,v,w,-.26))
        if(!room&&!decks.some(q=>v>=q.a+1.6&&v<=q.z-1.6&&w>=q.left+.41&&w<=q.right-.41))return
        level=room?.rise?.(w,v)??0
        if(blocks.some(rect=>inside(rect,v,w,.25)))return
        if(openings.some(q=>barred(q,v,w)))return
      }else if(g){
        if(!g.rooms.some(q=>inside(q,v,w,.0001))||g.edges.some(e=>inside(e,v,w,.26))||
          g.posts.some(p=>inside(p,v,w,.25)))return
      }else{
        if(!transfers||!onLanding(transfers,v,w,level))return
      }
      height=level
    }
    d=v;x=w
  }
  for(let i=0;i<count;i++){
    walk(d+forward/count,x)
    walk(d,x+across/count)
  }
  return {d,x,height}
}

function onLanding(transfers:Map<Opening,Landing>,d:number,x:number,y:number){
  for(const q of transfers.values())if(Math.abs(q.rise-y)<.002&&inside(q.room,d,x,.0001))return true
  return false
}

function through(o:Opening,x:number){
  if(x<=o.l+.31||x>=o.r-.31)return false
  const w=o.r-o.l,offset=Math.abs(x-(o.l+o.r)/2)
  if(o.lanes===3)return Math.abs(offset-w/6)>.19
  return w<2.85||offset>.19
}
