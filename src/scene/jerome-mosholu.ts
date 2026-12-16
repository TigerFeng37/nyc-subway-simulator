import {atlasGround} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {concourse,enclosedHall,stationBooth,paidGate} from './outdoor-concourse.ts'
import {member,type Axis} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,streetStair} from './outdoor-vestibule.ts'
import {gateArrow} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {green,red,cream,iron} from './jerome-plan.ts'
import {bars,bents,rotors,vendor} from './jerome-steel.ts'
import {mosholuLift,parkwayDrop,northPlans,parkway,parkwayArt,streetRise} from './jerome-north-plan.ts'
import {parkwayGlass} from './jerome-north-art.ts'

const zinc=0xb5bab8,glass=0x99c7c3
export function mosholuScreen(ctx:BayContext,x:number){
  const {b,north,deck}=ctx,s=deck.uptown?1:-1
  const {out,at,mid}=concourse(ctx,0)
  const lo=-22.356,hi=21.063
  const frames=out((lo+hi)/2,north*(x-mid),s)
  for(const h of [.093,.789,2.629])frames.box('column',0,0,h,hi-lo,.078,.121,green)
  for(let j=0;j<=28;j++)frames.box('column',0,(j/28-.5)*(hi-lo),1.343,.078,2.619,.121,green)
  const {entry,door}=mosholuLift(s)
  const mesh=exteriorSkin(b,'wire')
  const width=7.263
  let end=lo
  for(const [i,d] of [...parkwayArt,hi+width/2].entries()){
    const start=d-width/2
    b.sweep(mesh,Math.min(at(end),at(start)),Math.max(at(end),at(start)),[[x,ctx.f],[x,ctx.f+2.657]],0x607373,1.127)
    end=d+width/2
    if(d>hi)break
    const a=out(d,north*(x-mid)-s*.103,s)
    const key=parkwayGlass(b,i+(s>0?0:3))
    for(const k of [-1,1])a.sign(key,.026*k,0,1.332,width,2.407,k)
    for(let j=0;j<=7;j++)a.box('column',0,(j/7-.5)*width,1.349,.073,2.627,.151,green)
    for(const h of [.116,.789,2.551])a.box('column',0,0,h,width,.061,.144,green)
  }
  return [[lo,hi],[entry,door]].map(pair=>pair.map(at).sort((a,b)=>a-b))
}

export function surround(a:Axis,s:number,floor:number,top:number,header?:string){
  const {box,sign}=a
  const d=1.245*s
  const sill=header?floor+2.643:floor
  if(header){
    for(const k of [-1,1]){
      box('steel',d,k*.889,floor+1.139,.576,2.268,.112,zinc)
      box('glass',d+s*.079,k*.945,floor+1.287,.298,1.816,.031,glass)
      box('steel',d+s*.094,k*.653,floor+1.118,.075,2.249,.094,zinc)
    }
    box('rubber',d+s*.082,-.815,floor+1.198,.182,.52,.124,iron)
    box('light',d+s*.157,-.815,floor+1.14,.071,.071,.018,0xfeb440)
    box('lamp',d+s*.108,0,floor+2.223,1.187,.047,.163,0xfffbe3)
    box('steel',d,0,floor+2.446,2.316,.366,.162,zinc)
    box('rubber',d+s*.122,0,floor+2.446,2.267,.337,.097,iron)
    sign(header,d+s*.179,0,floor+2.446,2.215,.322,s)
  }
  if(sill<top-.03)box('glass',d,0,(sill+top)/2,2.341,top-sill,.086,glass)
}

function lift(ctx:BayContext,s:number){
  const {b}=ctx,{d,x,entry,door,code}=mosholuLift(s)
  const {along,out}=concourse(ctx,0),a=along(d,x)
  const east=s>0,base=east?-streetRise:-parkwayDrop
  const word=wayfinding(b,east?'Woodlawn':'Manhattan & Brooklyn','4',code)
  // EL523 has three stops with the lower door opening onto the
  // street apron. EL524 opens toward the fare hall at the north end.
  if(east){
    surround(a,1,base,-parkwayDrop,entryBoard(b,'Mosholu Parkway','4',true))
    surround(a,-1,base,-parkwayDrop)
  }
  surround(a,-1,-parkwayDrop,0,east?word:undefined)
  surround(a,1,-parkwayDrop,0,east?undefined:word)
  surround(a,-1,0,2.971,gateArrow(b,east?'Mezzanine & street':'Mezzanine',0,true))
  surround(a,1,0,2.971)
  const {box}=a
  box('column',0,0,3.543,2.761,1.155,2.798,0x797f7b)
  box('paint',0,0,4.184,2.887,.154,2.977,red)
  for(const k of [-1,1]){
    box('glass',0,1.209*k,(2.979+base)/2,.097,2.979-base,2.475,glass)
    box('steel',0,1.23*k,(2.979+base)/2,.105,2.979-base,.087,iron)
    for(const t of [-1,1])box('steel',1.262*t,1.191*k,(2.979+base)/2,.183,2.979-base,.156,zinc)
    for(let h=base+.195;h<2.932;h+=1.342)box('steel',0,1.201*k,h,.158,.109,2.496,zinc)
    for(let j=0;j<9;j++)box('steel',0,1.386*k,3.102+j*.107,.047,.057,2.143,zinc)
  }
  const length=door-entry,width=Math.abs(x)+1.327-(east?10.579:10.449)
  const h=out((entry+door)/2,x+1.327*s,s)
  h.box('cement',-width/2,0,-.162,length,.324,width+.045,0xa5a18d)
  h.box('paint',-width/2,0,2.856,length+.211,.146,width+.246,red)
  h.box('steel',-width/2,0,2.669,length,.151,width+.061,zinc)
  h.box('glass',0,0,1.283,length,2.602,.107,glass)
  h.box('glass',-width/2,-s*length/2,1.287,.077,2.611,width,glass)
  const rem=width-2.572
  if(rem>.05)h.box('glass',-width+rem/2,s*length/2,1.297,.08,2.612,rem,glass)
  for(let j=0;j<=3;j++)h.box('steel',0,(j/3-.5)*length,1.273,.117,2.697,.177,iron)
  for(const y of [.168,.945,2.569]){
    h.box('steel',0,0,y,length,.15,.185,zinc)
    h.box('steel',-width/2,-s*length/2,y,.138,.15,width,zinc)
  }
  for(const k of [-1,1]){
    h.box('lamp',-width/2,k*.877,2.554,.178,.072,width-.157,0xfff9e2)
    h.box('column',-width,k*length/2,1.271,.174,2.668,.157,green)
  }
  h.box('rubber',-width,0,2.374,length,.421,.166,iron)
  h.sign(gateArrow(b,'Elevator to mezzanine',0,true),-width-.091,0,2.374,length-.103,.381,-1)
  if(east){
    // The street rises to meet the lift. Grade beyond this apron is
    // lower in the general avenue model.
    const rise=ctx.f-streetRise-atlasGround(ctx.id)
    box('cement',3.083,0,base-rise/2,3.917,rise+.005,9.182,0xbeb6aa)
    for(const k of [-1,1]){
      box('glass',4.354,1.846*k,base+.538,.039,1.072,6.183,glass)
      box('steel',4.354,1.843*k,base+1.089,.084,.069,6.186,iron)
      for(let j=0;j<=5;j++)
        box('steel',1.445+j*1.19,1.843*k,base+.538,.064,1.072,.077,iron)
    }
    box('glass',2.579,0,base+2.838,3.532,.079,2.478,glass)
    for(let j=0;j<6;j++)member(b,'steel',a.at(1.351,j*.651-1.628,base+2.831),
      a.at(3.826,j*.651-1.628,base+2.793),.085,.231,zinc)
    member(b,'cement',a.at(7.429,0,base-.162),a.at(25.32,0,base-rise-.168),3.912,.352,0xb7b2ad)
  }
}

function exit(ctx:BayContext,s:number,k:number){
  const {b}=ctx,{along,out,h}=concourse(ctx,parkwayDrop)
  const north=k>0,main=north&&s>0
  const x=north?s*17.257:s>0?15.56:-17.97
  const foot=north?s>0?46.71:45.12:s>0?-46.48:-43.76
  const low=main?parkwayDrop-streetRise:atlasGround(ctx.id)-h
  const direction=north&&s<0?-1:k
  const run=Math.abs(low)*1.692+1.354,start=foot-direction*run
  const gate=north?s>0?29.971:40.835:-34.411,width=north?6.582:8.022
  const edge=north?15.652:10.886
  const entry=out(gate,s*(edge-.712),s)
  if(!north&&s<0)rotors(entry,width,parkway(gate),3)
  else paidGate(entry,width,3,parkway(gate),'4',gateArrow(b,parkway(gate),0,north))
  vendor(entry,2.091,.978)
  const lo=Math.min(gate-width/2,start-(direction>0?2.16:0))
  const hi=Math.max(gate+width/2,start+(direction<0?2.16:0))
  const len=hi-lo,extra=Math.abs(x)-edge+1.411
  const arm=out((hi+lo)/2,s*edge,s)
  const bypass=extra-2.799
  arm.box('cement',bypass/2,0,-.173,len,.335,bypass+.066,0xa59e91)
  const end=direction>0?lo:hi
  out((end+start)/2,s*edge,s).box('cement',bypass+1.397,0,-.173,Math.abs(start-end),.335,2.824,0xa59e91)
  arm.box('paint',extra/2,0,2.661,len,.149,extra+.243,red)
  arm.box('lamp',extra/2,0,2.511,len-.179,.099,.188,0xfffbe4)
  bars(out((hi+lo)/2,s*(edge+extra),s),len,2.602)
  const a=along(start,x,direction)
  streetStair(a,0,run,0,2.37,0,low,green)
  for(const j of [-1,1]){
    const u=j*1.203
    member(b,'column',a.at(0,u,2.66),a.at(run,u,low+2.693),.117,.162,green)
    for(let n=0;n<=4;n++)a.box('column',run*n/4,u,low*n/4+1.243,.094,2.791,.133,green)
  }
  member(b,'paint',a.at(0,0,2.729),a.at(run+.446,0,low+2.72),2.678,.11,red)
  a.box('rubber',run,0,low+2.343,2.426,.41,.118,iron)
  a.sign(entryBoard(b,'Mosholu Parkway','4',main),run+.067,0,low+2.343,2.37,.392,1)
  if(main)a.box('cement',run+.436,0,(low+atlasGround(ctx.id)-h)/2,3.261,low+h-atlasGround(ctx.id),2.967,0xaba696)
}
export function mosholu(ctx:BayContext){
  const {out,rect}=concourse(ctx,parkwayDrop)
  const brick=exteriorSkin(ctx.b,'brick')
  const {d,x}=mosholuLift(1)
  for(const house of northPlans['402'].houses){
    const main=house.start>0,k=main?1:-1
    const door:[number,number,number][]=main?[[1,29.971,6.582],[-1,40.835,6.582]]:[[-1,-34.411,8.022],[1,-34.411,8.022]]
    enclosedHall(ctx,parkwayDrop,{...house,door,color:green,base:cream,pane:glass},
      main?[rect(d-1.289,d+1.289,x-1.295,x+1.295)]:[])
    for(const s of [-1,1]){
      exit(ctx,s,k)
      const [,v,w]=door.find(([sign])=>sign===s)!
      for(const [a,z] of [[house.start,v-w/2],[v+w/2,house.end]]){
        const side=out((a+z)/2,s*(house.right+.067),s)
        side.box(brick,0,0,.236,z-a,1.16,.119,0xa7785b)
      }
    }
  }
  bents(ctx,[18.125,27.317,42.284,49.127],8.55,15.682,parkwayDrop)
  bents(ctx,[-45.825,-36.619,-30.047],7.437,10.945,parkwayDrop)
  stationBooth(out(45.712,-13.882),0,0,green)
  for(const s of [-1,1])lift(ctx,s)
}
