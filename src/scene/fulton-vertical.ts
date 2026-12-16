// Transfers beyond the platform stair wells. Switch back twice at the
// Broad Street side of Nassau. To reach the William Street mezzanine,
// the fixed stair shares the slope with two powered lanes.
import type {Batch} from './geometry.ts'
import {avenue,local,position,type Axis,type Room} from './hub-plan.ts'
import {installLift} from './hub-lift.ts'
import {block,box,run} from './hub-room.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header,stairRun} from './atlas-stack-stairs.ts'
import {escalatorCasing,reveal} from './atlas-service-stairs.ts'
import {broad,cross,grade,hallHeight,lex,loft,type FLine,type Plan} from './fulton-plan.ts'
import type {Opening} from './nyc-bay.ts'

export const firstTurn=11.362
export const turnHead=firstTurn+stairRun(broad/2)
export const turnWidth=2.335
export const turnLane=turnWidth/2+.158
export const westLink=-150.037
export const eastLink=-127.293
export const willBank=83.563
export const willMotor=11.354
export const southMS=-151.682
export const southMezz=-58.554
export const es364=13.108
export const transitMS=-114.576
export const transitBank=13.748
export const transitLanding=-119.622
export const upperBank=-106.103
export const upperLength=13.27

type Link={
  axis:Axis;from:number;dir:number;x:number;to:number;width?:number
  motor?:string;length?:number;down?:boolean;upTitle:string;upRoutes?:string
  backTitle:string;backRoutes?:string;open?:boolean
}

function add(state:Plan,b:Batch,line:FLine,q:Link){
  const {axis,to,motor,x,dir,from,down,upTitle,upRoutes='',backTitle,backRoutes=''}=q
  run(state,b,axis,()=>{
    const atrium=from===transitMS||x===transitLanding||from===upperBank
    const base=atrium?(axis.h===lex?grade-lex-.599:lex-1.007):hallHeight
    const ctx={...line.ctx[0],b,f:0,y:base}
    const bank=accessBay(b,0,0,0,hallHeight,1,ctx.labels,0x48616a,false,false,false,true)
    const rise=to-axis.h
    if(motor){
      const length=q.length!
      bank.escalator(from+dir*length/2,dir,motor,rise,x,q.width??1.677,
        undefined,down,upTitle,length)
    }else{
      bank.stair(from+dir*stairRun(rise)*.5,dir,q.width??2.395,'',rise,x,false,undefined,'openBelow')
    }
    const o=bank.openings[0]
    const top={...ctx,f:rise,y:rise+(atrium?(to===grade?4.973:grade-lex-.599):hallHeight)}
    line.flights.push({ctx,o,from:axis.h,to,axis})
    const upper=wayfinding(b,down?'No Entry':upTitle,down?'':upRoutes,motor)
    const lower=wayfinding(b,motor&&!down?'No Entry':backTitle,motor&&!down?'':backRoutes,motor,true)
    header(ctx,o,upper)
    header(top,o,lower,true)
    guard(top,o)
    if(motor&&!q.open){
      o.exposed=o.z-o.a-3.167
      escalatorCasing(ctx,{o,ctx,low:0,high:rise,up:[upTitle,upRoutes],down:[backTitle,backRoutes]},hallHeight)
    }else if(!q.open)reveal(ctx,o,base,rise)
  })
}

// The A/C lifts pass sealed intermediate landings. Their through cars
// serve just the platform and the named mezzanine, even when the shaft
// crosses one of the shorter transfer passages on the way up.
function elevators(state:Plan,b:Batch){
  for(const id of ['A38','229'] as const){
    const line=state.lines.get(id)!,grid=line.axis
    for(const {lift,o,from,to} of line.flights){
      if(!lift)continue
      const k=o.ascent!
      const p=position(grid,k>0?o.a:o.z,(o.l+o.r)/2)
      const axis={...p,d:0,x:0,c:k*grid.c,s:k*grid.s}
      const upper=lift==='EL719'?'Broad St-bound J/Z':lift==='EL720'?'Jamaica-bound J/Z':'William St mezzanine'
      installLift(state,b,{axis,code:lift,width:o.r-o.l-.282,depth:o.z-o.a,door:1.213,
        rise:to-from,through:true,labels:[id==='229'?'2/3 platform':'A/C platform',upper]})
    }
  }
}

export function vertical(state:Plan,b:Batch){
  elevators(state,b)
  const broadLine=Array.from(state.lines.values()).find(q=>q.id.startsWith('M22')&&q.axis.h>0)!
  const near=state.lines.get('418')!,east=state.lines.get('229')!
  const eastPassage={upTitle:'Broad St',upRoutes:'JZ',backTitle:'William Street',backRoutes:'AC23'}
  add(state,b,broadLine,{axis:cross(0),from:firstTurn,dir:1,x:-turnLane,
    to:broad/2,width:turnWidth,...eastPassage})
  add(state,b,broadLine,{axis:cross(broad/2),from:turnHead,dir:-1,x:turnLane,
    to:broad,width:turnWidth,...eastPassage})
  const william={upTitle:'William Street',upRoutes:'23',backTitle:'Fulton Center',backRoutes:'ACJZ45'}
  add(state,b,east,{axis:cross(0),from:willBank,dir:1,x:-2.842,to:loft,...william})
  for(const k of [-1,1])add(state,b,east,{axis:cross(0),from:willBank,dir:1,x:3.184+k*.876,
    to:loft,length:willMotor,motor:k<0?'ES367':'ES368',down:k<0,...william})
  const west={upTitle:'Downtown & Brooklyn',upRoutes:'45',backTitle:'Nassau Street',backRoutes:'ACJZ'}
  const uptown={upTitle:'Uptown & The Bronx',upRoutes:'45',backTitle:'Nassau Street',backRoutes:'ACJZ'}
  const rise=stairRun(lex)
  add(state,b,near,{axis:cross(0),from:westLink-rise,dir:1,x:0,to:lex,...west})
  add(state,b,near,{axis:cross(0),from:eastLink+rise,dir:-1,x:0,to:lex,...uptown})
  add(state,b,near,{axis:avenue(0),from:southMezz,dir:1,x:southMS,to:lex,
    length:es364,motor:'ES364',...west})
  add(state,b,near,{axis:avenue(0),from:southMezz,dir:1,x:southMS-2.196,to:lex,...west})
  add(state,b,near,{axis:cross(0),from:transitMS,dir:1,x:47.824,to:lex,
    length:transitBank,motor:'ES363X',...uptown,open:true})
  add(state,b,near,{axis:cross(0),from:transitMS,dir:1,x:50.041,to:lex,...uptown,open:true})
  add(state,b,near,{axis:avenue(0),from:-18.59,dir:-1,x:transitLanding,to:lex,...uptown})
  // The public stair and paired escalators below the cable net run
  // between the upper lobby and the street entrance at Fulton Street.
  for(const k of [-1,1])add(state,b,near,{axis:cross(lex),from:upperBank,dir:1,x:17.227+k*.873,
    to:grade,motor:k<0?'ES360X':'ES362X',length:upperLength,down:k<0,
    upTitle:'Exit Fulton St & Broadway',backTitle:'Subway',backRoutes:'45AC',open:true})
  add(state,b,near,{axis:cross(lex),from:upperBank,dir:1,x:20.225,
    to:grade,upTitle:'Exit Fulton St & Broadway',backTitle:'Subway',backRoutes:'45AC',open:true})
}

// Shared aperture masks are also used for collisions on both landings.
// Each platform has its own obstacle set, so only register the part
// of a flight which touches a public mezzanine here.
export function holes(state:Plan,q:Room,roof=false){
  const list:Room[]=[]
  const cut=(axis:Axis,o:Opening)=>{
    const p=position(axis,(o.a+o.z)/2,(o.l+o.r)/2)
    const {d,x}=local(q.axis,p)
    if(d<=q.a||d>=q.z||x<=q.l||x>=q.r)return
    const h=box({...axis,h:q.axis.h},o.a,o.z,o.l,o.r)
    block(state,h,o.rise?.26:0)
    list.push(h)
  }
  for(const line of state.lines.values())for(const link of line.flights){
    const h=q.axis.h
    if(link.lift){
      if(link.from<h&&(link.to>h||link.to===h&&!roof))cut(line.axis,link.o)
    }else if((roof?link.from:link.to)===h)cut(link.axis??line.axis,link.o)
  }
  return list
}
