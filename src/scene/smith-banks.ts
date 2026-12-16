// Working escalators and the three straight stair flights beside each
// group. All four paths share the same flat landing at each end.
import {clamp} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {axis as structure} from './outdoor-frame.ts'
import {shroud} from './outdoor-smith-entry.ts'
import {type Axis,type Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {enamel,label,plate} from './union-signs.ts'
import {hood} from './smith-plan.ts'

const steel=0xc0c0bb,ink=0x262725
const left=-3.516,right=-1.508
const center=(left+right)/2

function footway(state:Layout,b:Batch,axis:Axis,length:number,rise:number){
  const landing=1.135,span=(length-2*landing)/3,pitch=span+landing
  const count=Math.round(rise/(3*.169)),r=rise/(3*count),t=span/count
  const profile=(fraction:number)=>{
    let y=0
    for(let i=0;i<3;i++)y+=clamp((length*fraction-i*pitch)/span,0,1)/3
    return y
  }
  const o={a:0,z:length,l:left,r:right,rise,opening:'up' as const,ascent:-1}
  state.main.flights.push({ctx:state.main.ctx[0],axis,o,from:axis.h,to:axis.h+rise,profile})
  const at=(u:number)=>length-u
  for(let i=0;i<3;i++){
    const start=i*pitch,h=rise*i/3
    for(let j=0;j<count;j++){
      const d=at(start+(j+.5)*t),y=h+(j+1)*r
      b.box('base',d,center,y-.128,1.932,.256,t+.008,0x545650)
      b.box('steel',d,center,y-.019,1.926,.039,t+.031,0x898983)
      const warn=j===0||j===count-1
      b.box(warn?'paint':'rubber',d+t/2-.035,center,y+.003,1.901,.011,.067,warn?0xf2bd31:0x3a3832)
    }
    if(i!==2)b.box('cement',at(start+span+landing/2),center,h+rise/3-.146,1.936,.297,landing+.013,0x98998c)
    for(const x of [left+.078,right-.078]){
      const startAt=at(start),endAt=at(start+span)
      for(const [y,key] of [[.952,'chrome'],[.685,'steel']] as const){
        b.rod(key,b.coord(startAt,x,h+y),b.coord(endAt,x,h+rise/3+y),.034,steel)
        if(i!==2)b.pipe(key,endAt-landing,endAt,x,h+rise/3+y,.034,steel)
      }
      for(let j=0;j<=6;j++)b.pole('steel',at(start+span*j/6),x,h+rise*j/18+.483,.023,.966,steel)
    }
  }
}

function endSign(b:Batch,d:number,s:number,h:number,x:number,id:number){
  const enter=s*id>0
  const tag=plate(b,'smith-ES'+Math.abs(id)+'-'+s,352,122,(p,w,k)=>{
    enamel(p,w,k)
    p.fillStyle=enter?'#59cf91':'#cf3f2f'
    p.beginPath();p.arc(62,65,39,0,2*Math.PI);p.fill()
    p.fillStyle='#fff';p.fillRect(39,59,46,11)
    if(enter){
      p.fillRect(55,44,14,45)
      p.beginPath();p.moveTo(40,59);p.lineTo(62,32);p.lineTo(84,59);p.fill()
    }
    label(p,'ES'+Math.abs(id),124,70,69,201)
  })
  b.box('rubber',d,x,h+2.327,.838,.295,.055,ink)
  flushPanel(b,tag,d,x,h+2.327,.795,.274,s*.033)
  for(const k of [-1,1])b.box('steel',d,x+k*.292,h+2.72,.026,.613,.023,steel)
}

export function smithBank(state:Layout,b:Batch,q:Axis,length:number,high:number,ids:number[]){
  const ctx=state.main.ctx[0],rise=high-q.h
  run(state,b,q,()=>{
    shroud(structure(b,b.coord(0,0,rise),b.coord(length,0,0)),rise)
    const bank=accessBay(b,0,0,0,rise+2.678,1,ctx.labels,steel,false,false,true,true)
    footway(state,b,q,length,rise)
    for(const [i,id] of ids.entries()){
      const x=-.651+i*1.653
      bank.escalator(length/2,-1,'ES'+Math.abs(id),rise,x,1.617,undefined,id<0,'',length)
      const o=bank.openings.at(-1)!
      const flat=3/(Math.ceil(rise/.196)+6)
      const profile=(t:number)=>clamp((t-flat)/(1-2*flat),0,1)
      state.main.flights.push({ctx,axis:q,o,from:q.h,to:high,profile})
      endSign(b,.342,-1,rise,x,id)
      endSign(b,length-.342,1,0,x,id)
    }
    for(const s of [-1,1]){
      const d=s>0?length-.21:.21,h=s>0?0:rise
      const sign=s>0?wayfinding(b,'Trains','FG'):wayfinding(b,'Exit Smith St & 9 St','','',true)
      b.box('rubber',d,center,h+2.315,1.97,.389,.065,ink)
      flushPanel(b,sign,d,center,h+2.315,1.939,.357,s*.041)
      for(const k of [-1,1])b.box('steel',d,center+k*.757,h+2.698,.037,.52,.034,steel)
    }
    for(const s of [-1,1]){
      const x=(hood-.182)*s
      for(let i=0;i<18;i++){
        const a=i*length/18,z=(i+1)*length/18,ya=rise*(1-a/length),yz=rise*(1-z/length)
        b.ribbon('steel',0xb3b5af,1,(t,k)=>[b.coord(a+t*(z-a),x,ya+t*(yz-ya)-.642+k*3.657),t,k])
        b.box('steel',a,x-s*.019,ya+1.105,.033,3.687,.052,0x777c77)
      }
    }
  })
}
