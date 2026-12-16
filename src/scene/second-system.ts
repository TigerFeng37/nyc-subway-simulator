// Visible undersides and changes in structure from the unbuilt IND
// crossings. Only the volume seen from the working station is modeled.
// u is metres north from the platform centre. The shell is skew to both
// the platform edges and the beam lines in the working station.
import type {BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {postPair} from './nyc-sign-placement.ts'
import {mix} from '../lines.ts'

type Bounds=Pick<BayContext['plan'],'a'|'z'|'left'|'right'>
type Section={limit:number;h:number}
type Shell={north:number;south:number;height:number;skew:number;start:number;parts:Section[]}
const eastBroadway:Shell={
  south:25,north:55,height:.826,skew:.377,start:31.412,
  parts:[{limit:35.767,h:.464},{limit:39.627,h:0},{limit:43.487,h:0},{limit:47.842,h:.464}]
}
const utica:Shell={
  south:-18.75,north:18.75,height:1.71,skew:-.238,start:-13.38,
  parts:[{limit:-9.52,h:0},{limit:-3.86,h:1.084},{limit:0,h:0},
    {limit:3.86,h:0},{limit:9.52,h:1.084},{limit:13.38,h:0}]
}
const iron=0x49433e,flange=0x726657
export const houston={south:7.192,north:49.73,height:3.489}
export function indShell(id:string){return id==='F16'?eastBroadway:id==='A48'?utica:undefined}

export function crossingHeight(id:string,plan:Bounds,d:number,x:number,k:number){
  const u=(d-(plan.a+plan.z)/2)*k
  if(id==='F14')return u>houston.south&&u<houston.north?houston.height:0
  const shell=indShell(id)
  if(!shell)return 0
  const v=u-shell.skew*k*(x-(plan.left+plan.right)/2)
  if(v<shell.start)return shell.height
  return shell.parts.find(p=>p.limit>v)?.h??shell.height
}

// A cross-section swept across the *width* of the running station.
// Follow the rail frame at each sample so masonry stays tight to both
// walls. The two ends of this roof meet normal slab beyond the skew.
export function shellRoof(ctx:BayContext,shell:Shell){
  const {b,plan:{left,right,a,z},north:k,y}=ctx
  const center=(a+z)*.5,middle=(left+right)*.5
  const steps=Math.ceil((right-left)/1.53)
  const at=(v:number,x:number,skew=true)=>center+k*v+(skew?shell.skew*(x-middle):0)
  const slab=(start:number,end:number,h:number,first=false,last=false)=>{
    const height=y+h
    b.ribbon('cement',h===0?0x8b847a:0xc7baaa,steps,(t,j)=>{
      const x=mix(left,right,t),d=j?at(end,x,!last):at(start,x,!first)
      return [b.coord(d,x,height),d/2.4384,x/2.4384]
    })
    for(const x of [left,right]){
      const lo=at(start,x,!first),hi=at(end,x,!last)
      if(h)b.sweep('cement',Math.min(lo,hi),Math.max(lo,hi),[[x,y-.021,.69],[x,height,.49]],0xbcb09d,1.82)
    }
    if(first||last)return
    for(let v=start+1.524;v<end-.53;v+=1.524){
      b.ribbon('column',0x5a5146,steps,(t,j)=>{
        const x=mix(left,right,t),d=at(v+.089*j,x)
        return [b.coord(d,x,height-.059),x,j]
      })
    }
  }
  const web=(v:number,from:number,to:number)=>{
    const low=y+Math.min(from,to),high=y+Math.max(from,to)
    if(high>low)b.ribbon('cement',0x9b9383,steps,(t,j)=>{
      const x=mix(left,right,t)
      return [b.coord(at(v,x),x,j?high:low),x/1.829,j]
    })
    // Heavy built-up transverse girder with separate bottom flange.
    for(let i=0;i<steps;i++){
      const l=mix(left,right,i/steps),r=mix(left,right,(i+1)/steps)
      for(const [h,depth,width,color] of [[-.071,.198,.127,iron],[-.174,.061,.337,flange]])
        b.rod('column',b.coord(at(v,l),l,low+h),b.coord(at(v,r),r,low+h),depth*.5,color,width)
    }
  }
  let u=shell.start,h=shell.height
  slab(shell.south,u,h,true)
  for(const p of shell.parts){
    web(u,h,p.h)
    slab(u,p.limit,p.h)
    h=p.h;u=p.limit
  }
  web(u,h,shell.height)
  slab(u,shell.north,shell.height,false,true)
  // The active IND lighting rows continue straight below the crossing.
  for(const x of ctx.plan.rails)for(let u=shell.south+1.1;u<shell.north;u+=4.572){
    const d=center+k*u,tall=crossingHeight(ctx.id,ctx.plan,d,x,k)+.335
    b.pole('column',d,x,y-.322+tall/2,.034,tall,iron)
  }
}

// Between the large First Avenue mezzanine and the west stairs at
// Houston the supports are deeper, more widely spaced and partly clad.
export function houstonColumn(ctx:BayContext,d:number,x:number,i:number){
  const {b,deck,blocks,f,y}=ctx
  const raised=crossingHeight('F14',ctx.plan,d,x,ctx.north)
  if(!raised)return false
  if(i%2)return true
  const top=y+raised-.239,w=.579
  b.box('cement',d,x,(top+f)*.5,w,top-f,w,0xa9a08c)
  b.box('column',d,x,(y+f-.252)/2,w+.026,y-f-.223,w+.026,0x485980)
  b.box('cement',d,x,f+.143,.656,.286,.661,0x524d48)
  b.box('column',d,x,y-.248,.697,.145,.681,0x514f51)
  b.box('cement',d,x,top-.159,.845,.363,.823,0x918673)
  for(const s of [-1,1]){
    b.box('column',d,x+s*.291,y+.17,.049,1.029,.17,iron)
    b.rod('column',b.coord(d,x,top-.81),b.coord(d,x+s*.95,top),.096,0x665f54,.158)
  }
  postPair(b,deck.panels.pole,d,x,f+1.672,w+.026,.337,.341)
  blocks.push({a:d-.346,z:d+.346,l:x-.346,r:x+.346})
  return true
}

// No visible stair survives to the South Fourth Street shell. Patches
// are flush with the walking surface and never become an exit or a hole.
export function broadwayPatch(ctx:BayContext){
  const {b,deck,north,f,y}=ctx,s=deck.inward
  const wall=s>0?deck.right:deck.left
  const d=deck.d+north*81.92,w=1.726,run=7.618
  const x=wall-s*(w*.5+.191)
  const a=d-run/2,z=d+run/2
  if(a<deck.a||z>deck.z||ctx.openings.some(o=>o.a<z&&o.z>a&&o.l<x+w/2&&o.r>x-w/2))return
  b.sweep('cement',a,z,[[x-w/2,f+.007],[x+w/2,f+.007]],0xb5a997,1.5,1.2)
  for(const k of [-1,1]){
    const p=x+k*w/2
    b.sweep('grime',a,z,[[p-.018,f+.009],[p+.018,f+.009]],0x65584a)
    b.box('grime',d+k*run/2,x,f+.009,w,.008,.042,0x5d554e)
  }
  for(let i=0;i<4;i++){
    const u=d-2.91+i*1.873
    b.box('grime',u,x,f+.009,w,.006,.014,0x817360)
    for(const k of [-1,1])b.box('steel',u,x+k*.673,f+.012,.096,.016,.089,0x776756)
  }
  // A paler run of replacement tile follows the old sloped stringer.
  const material=porcelain(b),l=wall-s*.026
  for(let i=0;i<25;i++){
    const u=d+(i-12)*.3048*north
    const low=f+.19+Math.max(0,i-4)*.088
    const high=Math.min(y-.286,low+.615)
    b.sweep(material,u-.1524,u+.1524,[[l,low],[l,high]],i%7?0xe4dfca:0xe6e0d0,1.829)
  }
  b.sweep('cement',a,z,[[x-w/2,y-.071],[x+w/2,y-.071]],0x897e73,1.8288)
}
