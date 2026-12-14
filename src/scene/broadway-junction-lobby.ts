import {canarsieLevel} from '../nyc-broadway-junction.ts'
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {fareControl} from './fare-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {entranceFace,exitSign,gateArrow,plate,transferFace} from './union-signs.ts'
import {member} from './outdoor-frame.ts'
import {at,blade,box,room,side,strip,run,type XY} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {local,position,roomFrame,type Axis} from './hub-plan.ts'
import {barnWidth,canopyGreen,escalators,escRun,escStart,escWidth,flightRun,fulton,jamaica,white,type Plan} from './broadway-junction-plan.ts'
import {galleryWall,joists,railWell} from './broadway-junction-shell.ts'

const height=3.328,hallX=-12.91,low=escStart,high=low+escRun
const branch='Van Sinderen Av & Fulton St'
const bankEnd=67.407,gateStart=-10.973,gateEnd=10.866
const glass=0x545350

// Intersection of each inclined wall with the wall it enters. The
// flared threshold is walkable right up to the platform hall.
export function seam(target:Axis,x:number){
  const e=escalators()
  return [-escWidth,escWidth].map(side=>{
    const v=(d:number)=>local(target,position(e,d,side))
    const start=v(0)
    const distance=(x-start.x)/(v(1).x-start.x)
    return {u:v(distance).d,distance,xy:at(e,distance,side)}
  })
}
export const upperMouth=seam(jamaica(),barnWidth)
const lowerMouth=seam(fulton(),hallX)

function inclineThroat(state:Plan,b:Batch,up:boolean){
  const mouth=up?upperMouth:lowerMouth
  const h=up?canarsieLevel:0
  const axis=escalators(h),join=up?high:low
  const pts:XY[]=[mouth[0].xy,mouth[1].xy,at(axis,join,escWidth),at(axis,join,-escWidth)]
  corridor(state,b,pts,h,height)
  run(state,b,axis,()=>{
    for(const [i,q] of mouth.entries()){
      const s=i===0?-1:1
      if(up)galleryWall(b,join,q.distance,s*escWidth,s,height,white,true)
      else b.box('cement',(q.distance+join)*.5,s*escWidth,height*.5,.157,height,join-q.distance,0x65574d)
    }
    if(up){
      const end=mouth[1].distance
      b.box('column',(join+end)/2,0,-.312,2*escWidth,.55,end-join,canopyGreen)
      joists(b,join,end,2*escWidth,height,0x504947)
      for(let d=join+1.786;d<end-5;d+=10.576){
        b.box('column',d,0,-.763,7.971,.436,.518,canopyGreen)
        for(const k of [-1,1]){
          const x=k*3.146
          b.box('column',d,x,-9.174,.433,16.642,.437,canopyGreen)
          b.box('cement',d,x,-15.94,.918,2.034,.987,0x8c7f6d)
          member(b,'column',b.coord(d,x,-3.228),b.coord(d,x-k*2.339,-.714),.287,.189,canopyGreen)
        }
      }
      const back=gateArrow(b,branch,0,false,'AC')
      const ahead=wayfinding(b,'Jamaica & Canarsie Lines','JZL')
      for(const d of [high+3.47,end-6.21])blade(b,d,0,height,3.842,ahead,back)
    }
  })
}

export function lowerLobby(state:Plan,b:Batch){
  const axis=fulton(),a=30.355,z=bankEnd
  const ind=state.lines.get('A51')!
  const entrance=box(axis,a,z,hallX,15.766)
  const holes=ind.flights.map(({o})=>({...o,axis:{...ind.axis,h:0}}))
  room(state,b,entrance,height,holes,[],.842)
  for(const [i,q] of holes.entries()){
    const flight=ind.flights[i]
    railWell(state,b,q,q.ascent!,0x53708c)
    // Tiled sides extend down to the platform soffit. At the uphill
    // edge leave room to step out onto the paid street-level concourse.
    run(state,b,q.axis,()=>{
      const d=(q.a+q.z)/2,len=q.z-q.a
      const h=-ind.axis.h-3.61
      for(const x of [q.l,q.r]){
        b.box('cement',d,x,-h/2,.135,h,len,0xc0af97)
        b.box('paint',d,x,-.387,.148,.17,len,0x475d74)
      }
      b.box('cement',q.ascent!>0?q.a:q.z,(q.l+q.r)/2,-h/2,q.r-q.l,h,.129,0xbeb49c)
      const face=plate(b,'bjt-control-down-'+flight.ctx.deck.uptown,1392,218,transferFace(
        flight.ctx.deck.uptown?'Manhattan':'Queens & Euclid Av','AC',0,true))
      const exit=gateArrow(b,branch,0,false,'JZL')
      blade(b,(q.ascent!>0?q.z:q.a)+q.ascent!*.48,(q.l+q.r)/2,height,2.524,
        q.ascent!>0?exit:face,q.ascent!>0?face:exit)
    })
  }
  side(state,b,entrance,-2,height)
  side(state,b,entrance,1,height)
  side(state,b,entrance,2,height,[[gateStart,gateEnd]])
  side(state,b,entrance,-1,height,[[lowerMouth[0].u,lowerMouth[1].u]])
  run(state,b,axis,()=>{
    b.box('cement',(a+z)/2,1.421,height+.209,29.05,.418,z-a+.41,0x928573)
    for(const x of [-11.717,-7.122,-2.274,2.398,7.226,12.12]){
      strip(b,a,z,x,height-.23,true)
    }
    for(let d=a+1.819;d<z;d+=4.572){
      b.box('column',d,1.433,height-.115,28.716,.23,.246,0x635a52)
      for(const x of [-4.58,4.58]){
        if(d<53||d>60)continue
        b.box('column',d,x,height/2,.283,height,.367,0x37434a)
        b.box('steel',d,x,.327,.369,.654,.433,0x65615c)
        state.blocks.push(box(axis,d-.213,d+.213,x-.18,x+.18))
      }
    }
    const entry=wayfinding(b,'Manhattan & Queens','AC')
    const way=exitSign(b,branch)
    blade(b,57.036,-2.241,height,3.134,way,entry)
  })
  const p=position(axis,z,0),g=roomFrame(p.u,p.v,0,-.0251)
  run(state,b,g,()=>{
    const q={...ind.ctx[0],blocks:[],b,f:0,y:height}
    fareControl(q,{a:-gateEnd,z:-gateStart,x:0,s:-1,street:branch,upper:true,lanes:9,
      highExit:true,levelExit:true,openRear:true})
    booth(q,gateStart+1.356,4.206,1,0,'A 439')
    const sign=plate(b,'bjt-Van-Sinderen',2048,220,entranceFace('Broadway Junction','ACJZL'))
    b.box('cement',0,6.734,height+.235,2.721,.477,22.816,0x847160)
    b.box('column',0,7.899,2.861,.285,.655,21.983,0x252724)
    b.face(sign,2.193,8.048,2.866,5.637,.592,HALF)
    for(const z of [gateStart,gateEnd])b.box('column',z,6.784,1.562,2.303,3.124,.291,0x926c48)
    for(let i=0;i<=8;i++){
      const d=gateStart+i*(gateEnd-gateStart)/8
      b.box('steel',d,7.727,1.35,.12,2.7,.14,0x625b51)
      if(i<8)b.box('glass',d+1.349,7.737,1.35,.069,2.7,2.623,0x99a89b)
    }
    b.box('cement',0,7.19,-.157,3.691,.306,24.184,0xb2a280)
  })
  inclineThroat(state,b,false)
}

export function machines(state:Plan,b:Batch){
  const axis=escalators(),line=state.lines.get('A51')!
  const rise=canarsieLevel
  run(state,b,axis,()=>{
    const ctx={...line.ctx[0],b,f:0,y:height}
    const bank=accessBay(b,(low+high)/2,0,0,height,1,ctx.labels,glass,false,false,false,true)
    bank.stair(0,1,1.987,'',rise,-2.556,false,undefined,'openBelow')
    const units=['ES347','ES330','ES331']
    for(const [i,name] of units.entries()){
      const x=-.755+1.653*i,down=i===2
      bank.escalator(0,1,name,rise,x,1.627,undefined,down,'',escRun)
      for(const at of [low,high]){
        const y=(at===low?0:rise)+.617
        b.box('base',at,x-.62,y,.187,.229,.073,0x372f2c)
        b.box('light',at,x-.62,y+.052,.083,.064,.078,(at===low)!==down?0x54d87a:0xe44122)
      }
    }
    for(const o of bank.openings)line.flights.push({ctx,axis,o,from:0,to:rise})
    const inset=(escRun-flightRun(rise))/2
    for(const y of [0,rise]){
      const u=y?high-inset/2:low+inset/2
      b.box('cement',u,-2.558,y-.118,2.153,.233,inset+.03,0x898981)
      state.rooms.push(box(escalators(y),u-inset/2-.76,u+inset/2+.76,-3.57,-1.56))
    }
    const tread=escRun/(Math.ceil(rise/.196)+6)
    const foot=low+tread*3,end=high-tread*3
    const heightAt=(d:number)=>rise*Math.min(1,Math.max(0,(d-foot)/(end-foot)))
    const point=(d:number,x:number,h:number)=>b.coord(d,x,heightAt(d)+h)
    const n=20,pace=escRun/n
    for(const s of [-1,1]){
      const x=s*escWidth
      for(let j=0;j<n;j++){
        const a=low+j*pace,z=a+pace,d=a+pace/2
        const h=heightAt(d)
        for(const [p,q] of [[-.821,.971],[2.173,height+.165]])
          member(b,'column',point(a,x,(q+p)*.5),point(z,x,(q+p)*.5),.208,(q-p)*.937,0x726553)
        b.box('column',a,x,heightAt(a)+1.371,.239,4.411,.193,0x514c46)
        b.box('glass',d,x,h+1.534,.023,1.713,pace,0x829f9d)
        for(const y of [.991,2.148])member(b,'steel',point(a,x,y),point(z,x,y),.265,.095,0x484039)
        if(s>0)member(b,'column',point(a,0,height),point(z,0,height),escWidth*2+.24,.211,0x514a43)
        member(b,'lamp',point(a+.018,s*1.662,height-.14),point(z-.019,s*1.662,height-.14),.148,.044,0xffefd4)
        if(s>0)member(b,'column',point(a,0,-.661),point(z,0,-.661),escWidth*2+.39,.312,0x465950)
      }
    }
    blade(b,low-.064,0,height,3.765,wayfinding(b,'Jamaica & Canarsie Lines','JZL'),gateArrow(b,branch,0,false,'AC'))
  })
  inclineThroat(state,b,true)
}
