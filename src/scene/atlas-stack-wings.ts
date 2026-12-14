// On Central Park West the stairs and turnstiles sit in recesses to the
// west of the tracks. The boarding strip continues past each recess.
// Eastern Parkway has a pair of stairs sharing one central paid area.
import {clamp} from '../lines.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext,Opening,Rect} from './nyc-bay.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {rect} from './atlas-deep-layout.ts'
import {registerCrossSlope,registerLevel} from './atlas-levels.ts'
import {link} from './atlas-stack-stairs.ts'
import {fareControl} from './fare-control.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import {fossil} from './atlas-inlays.ts'
import {groundEntrance} from './atlas-stack-gates.ts'

const steel=0x9e9f9b,ink=0x222626
type Wing={at:number;dir:number;exit:string;drop?:boolean;pair?:boolean}
const wings:Record<string,Wing[]>={
  A18:[{at:-1.4,dir:1,exit:'103 Street & Central Park West'}],
  A19:[{at:-18.9,dir:-1,exit:'96 Street',drop:true},{at:70.4,dir:1,exit:'97 Street'}],
  A20:[{at:-76.3,dir:-1,exit:'86 Street'},{at:7.2,dir:1,exit:'87 Street'},{at:78.3,dir:1,exit:'88 Street'}],
  A21:[{at:-80.5,dir:-1,exit:'77 Street • Museum'},{at:70.6,dir:1,exit:'81 Street'}],
  A22:[{at:-77.5,dir:-1,exit:'70 Street'},{at:74.6,dir:1,exit:'72 Street',drop:true}],
  '248':[{at:6.831,dir:1,exit:'Nostrand Avenue',pair:true}],
  '249':[{at:-.479,dir:1,exit:'Kingston Avenue',pair:true}],
  L20:[{at:-29.2,dir:1,exit:'Wilson Av & Moffat St',pair:true}]
}

const plans=new WeakMap<Batch,Rect[]>()
export function sideRecesses(b:Batch){return plans.get(b)}

// Lower and upper shells own only their part of the side well. Every
// tread is drawn once by link(), with the return rail on the upper floor.
export function recess(ctx:BayContext,start:number,end:number,depth:number,
                       gap?:{at:number;width:number}){
  const {f,y,b,id,deck,north,openings}=ctx
  const s=deck.inward,rear=s>0?deck.right:deck.left
  const at=(v:number)=>deck.d+north*v
  const far=rear+s*depth
  const room=rect(at(start),at(end),rear,far)
  const list=plans.get(b)??[]
  list.push(room)
  plans.set(b,list)
  const blocks:Rect[]=[]
  const tile=porcelain(b)
  const cpw=id.startsWith('A')
  const top=id==='L20'&&deck.level===0
  const field=top?0xc1b396:0xfdfbf0
  const trim=cpw?0x253965:id==='249'?0xa67e40:id==='L20'?0x32695e:0x3f6354
  const surface=top?'cement':tile
  const mid=center(room.l,room.r)
  const bounds=rect(at(start),at(end),rear-s*1.024,far)
  slab(room,openings.filter(o=>o.opening!=='up'),(a,z,l,r)=>{
    b.sweep('bed',a,z,[[l,f],[r,f]],cpw?0x9a938a:0xa99e91,1.829)
    b.sweep('cement',a,z,[[l,f-.163],[r,f-.163]],0x726f68,2.13)
  })
  const holes=openings.filter(o=>o.opening!=='down')
  slab(room,holes,(a,z,l,r)=>{
    b.sweep('cement',a,z,[[l,y],[r,y]],0xb4ae9e)
    const light=far-s*.434
    if(light>l+.116&&light<r-.116){
      b.sweep('column',a,z,[[light-.138,y-.133],[light+.138,y-.133]],0x575756)
      for(let d=a+.041;d<z-.109;d+=1.524){
        const length=Math.min(1.464,z-d-.038)
        b.box('lamp',d+length/2,light,y-.167,.216,.056,length,0xfff8e6)
      }
    }
  })
  for(let d=room.a+.718;d<room.z;d+=3.048){
    if(holes.some(h=>h.a<d+.158&&h.z>d-.158&&h.l<room.r&&h.r>room.l))continue
    b.box('column',d,mid,y-.089,depth,.178,.237,0x7b786e)
    b.box('lamp',d,mid,y-.208,depth-.729,.05,.143,0xffffee)
  }
  for(const d of [room.a,room.z]){
    const dir=d===room.a?1:-1
    b.box(surface,d,mid,center(f,y),depth+.021,y-f,.156,field)
    b.box('base',d,mid,f+.098,depth,.196,.173,ink)
    b.box('paint',d,mid,f+2.238,depth,.155,.176,trim)
    b.box('column',d,rear,center(f,y),.237,y-f,.225,ctx.plan.site.post)
    b.box('cement',d,rear,f+.12,.257,.24,.263,0x757064)
    blocks.push(rect(d-.076,d+.076,rear,far))
    if(cpw)b.face(blockTile(b,atlasStops[id],id==='A21'?'MUSEUM':id==='A18'?'103':'CENTRAL PARK WEST'),
      d+dir*.096,mid,f+1.721,id==='A18'?.457:id==='A21'?.914:2.591,.152,dir>0?PI:0)
  }
  function backing(a:number,z:number){
    if(z-a<.003)return
    b.sweep(surface,a,z,[[far,f,.7],[far,f+1.521,1.08],[far,y,.8]],field,1.829)
    const line=(lo:number,hi:number,c:number,u=.013)=>{
      const x=far-s*u
      b.sweep('paint',a,z,[[x,f+lo],[x,f+hi]],c)
    }
    line(0,.182,ink)
    line(2.127,2.342,ink)
    line(2.158,2.311,trim,.021)
    if(z-a>3.211&&id!=='A21'){
      b.box('rubber',center(a,z),far-s*.038,f+1.605,.065,.546,2.587,ink)
      b.face(deck.panels.name,center(a,z),far-s*.081,f+1.605,2.543,.53,-s*HALF)
    }
    blocks.push(rect(a,z,far,far))
  }
  if(gap){
    const mid=at(gap.at),lo=mid-gap.width*.5,hi=mid+gap.width*.5
    backing(room.a,lo)
    backing(hi,room.z)
    for(const d of [lo,hi])blocks.push(rect(d-.081,d+.081,far,far+s*3))
  }else backing(room.a,room.z)
  registerLevel(ctx,0,[bounds],blocks)
  return {far,room}
}

// The full-time fare controls at 96 and 72 Streets are four steps below
// the upper platform. At all other openings the gates are on the flat.
function gates(ctx:BayContext,d:number,x:number,w:number,street:string,drop=false){
  const {b,f,y,deck:{inward:s}}=ctx
  const run=drop?1.152:0
  const depth=drop?.649:0,edge=x+s*run
  const a=d-w/2,z=d+w/2
  const room=rect(a,z,x-.114*s,edge+s*.731)
  const barrier=edge+s*.829
  const walls=[rect(a,z,barrier,barrier)]
  if(drop){
    for(let i=0;i<4;i++){
      const u=x+s*(i+.5)*.288,h=f-depth*(i+1)/4
      b.box('cement',d,u,h-.083,.289,.166,w,0xa09a8e)
      b.box('steel',d,u+s*.122,h-.013,.047,.028,w,steel)
      b.box('paint',d,u+s*.035,h+.004,.047,.007,w,i===0||i===3?0xfbce44:0x393837)
    }
    for(let i=0;i<=3;i++){
      const position=a+.106+i*(w-.212)/3
      const point=(v:number,h:number)=>b.coord(position,x+s*run*v,f+h-v*depth)
      for(const v of [0,1])b.rod('steel',point(v,0),point(v,1.037),.031,steel)
      for(const h of [.579,1.048])b.rod('chrome',point(0,h),point(1,h),.026,steel)
      walls.push(rect(position-.041,position+.041,x,edge))
    }
    for(const u of [a,z])b.box('tile',u,center(x,edge),center(f-depth,y),run,y-f+depth,.148,0xece5d9)
    b.box('cement',d,center(x,edge),y,run,.094,w,0xb7b0a4)
    b.box('column',d,x,f-depth*.5,.057,depth,w,0x918c80)
    registerCrossSlope(ctx,room,u=>-depth*clamp((u-x)*s/run,0,1))
  }
  const levelExit=ctx.id==='L20'
  const museum=ctx.id==='A21'&&street.startsWith('77')
  const highExit=ctx.id==='A19'&&street.startsWith('97')
  fareControl({...ctx,f:f-depth},{a,z,x:edge,s:-s,street,upper:true,levelExit,highExit})
  if(levelExit||museum)groundEntrance(ctx,d,edge,w,museum)
  registerLevel(ctx,0,[room],walls)
}

function deposits(b:Batch,sea:boolean){
  return mosaic(b,'A21-'+(sea?'sea':'strata'),1344,472,(p,w,h)=>{
    const pigments=sea?['#aed0ce','#5e9ca8','#307e97','#235772','#24435d','#102d40']:
      ['#dcd7b3','#c8996f','#9f5d3a','#8a7955','#644332','#3e352d']
    for(let row=0;row<6;row++){
      p.beginPath();p.moveTo(0,h)
      for(let u=0;u<=w;u+=8)p.lineTo(u,-24+row*81+Math.sin(u*.008+row*.45)*18+Math.cos(u*.021+row)*7)
      p.lineTo(w,h);p.fillStyle=pigments[row];p.fill()
    }
    if(sea)for(let i=0;i<37;i++){
      const x=(i*173)%w,y=85+(i*109)%(h-142)
      p.fillStyle=i%3?'#c5ba81':'#e0d3ad'
      p.beginPath();p.ellipse(x,y,11,4,.23,0,2*PI);p.fill()
      p.beginPath();p.moveTo(x+7,y+1);p.lineTo(x+18,y-3);p.lineTo(x+16,y+10);p.fill()
    }
  },10,'atlas-')
}

function geology(ctx:BayContext,o:Opening,sea:boolean,far:number){
  const {b,f,deck}=ctx
  const skin=deposits(b,sea)
  const mid=center(o.a,o.z),s=deck.inward
  // Strata at the north end and water at the museum side. Face the
  // actual liner of the staircase, not a plane across the open stair.
  if(deck.level===1){
    const side=s>0?o.r:o.l
    b.face(skin,mid,side-s*.011,f+4.608,o.z-o.a-.062,1.638,-s*HALF)
    b.face(skin,mid,far-s*.031,f+1.24,9.128,1.657,-s*HALF)
  }
  b.face(fossil(b,sea?1:0),mid,far-s*.046,f+1.229,3.176,1.536,-s*HALF)
}

// Closely spaced iron balusters at Kingston and Nostrand follow the
// two pitches and the horizontal landing. Retain the hollow stair sides.
function parkwayRail(ctx:BayContext,o:Opening){
  const {b,f,deck}=ctx
  const run=o.z-o.a,half=(run-1.16)/2,dir=o.ascent!
  const d=dir>0?o.a:o.z,x=deck.inward>0?o.l+.079:o.r-.079
  const n=Math.ceil(run/.151),rise=o.rise!
  for(let j=0;j<=n;j++){
    const u=j*run/n
    const h=f+rise*.5*(clamp(u/half,0,1)+clamp((u-half-1.16)/half,0,1))
    b.pole('column',d+dir*u,x,h+.464,j%6===0?.023:.011,.87,ink)
  }
  b.box('base',center(o.a,o.z),x,f+2.668,.082,.559,2.571,ink)
  b.face(deck.panels.name,center(o.a,o.z),x-deck.inward*.053,f+2.668,2.54,.529,-deck.inward*HALF)
}

export function stackWings(ctx:BayContext){
  const {id,deck,north}=ctx
  const lower=deck.level===1,s=deck.inward,rear=s>0?deck.right:deck.left
  const wilson=id==='L20'
  const cpw=id.startsWith('A')
  for(const q of wings[id]??[]){
    const {at,dir,exit,pair,drop}=q
    const slots=pair?[[at-8.61,1],[at+8.61,wilson?1:-1]]:[[at,dir]]
    const title:[string,string]=cpw?[lower?'Uptown & The Bronx':'Downtown & Brooklyn','BC']:
      wilson?[lower?'Canarsie':'Manhattan','L']:[lower?'New Lots Av':'Manhattan','3']
    const wells=slots.map(([at,dir])=>link(ctx,at,dir,cpw?2.298:2.179,rear+s*1.571,title))
    const span=pair?18.31:10.972
    const gate=lower===wilson?{at:pair?at:at+dir*6.612,width:drop||id==='A20'&&at>70?5.41:pair?7.697:6.53}:undefined
    const {far}=recess(ctx,at-span,at+span,gate?4.697:3.612,gate)
    if(gate)gates(ctx,deck.d+north*gate.at,far,gate.width,exit,drop)
    for(const o of wells){
      if(id==='A21')geology(ctx,o,at<0,far)
      if(lower&&!cpw&&!wilson)parkwayRail(ctx,o)
    }
  }
}
