// Jamaica–179 Street relay. The upper and lower ladders are rendered
// on their own grades, even where all eight tracks share a plan view.
import {mix,smoothstep} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {hillsideRelay,relayCenter,relayDistance,relayEnd,relayExit,relayFrame,relayInner,
  relayLocal,relayLower,relayLowerEnd,relayLowX,relayMark,relayNew,relayOuter,relayPortal,
  relaySide,relayTopX,relayUpper,relayUpperEnd,relayY} from '../nyc-hillside.ts'
import {type Batch,HALF} from './geometry.ts'
import {bay,bent,frameStyle,masonry,roofBeam,slab,wallFrame} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {stopBeam} from './nyc-terminal-track.ts'
import {interval,proportions,tunnelHalo,tunnelLight} from './tunnels.ts'
import {yardWells,darkRoad,type Axis} from './yard-well.ts'

type Draw=(x:Axis,power:number,points:boolean)=>void
type Move={a:number;z:number}
const bed=-.39,sides=[-1,1],style=frameStyle('F01')
const shelf=2.485,curb=1.965
const active=(p:Move,s:number)=>s>=p.a&&s<p.z

// The four storage tracks are visible together past the final switch.
// Stretch the bay pitch for the last two hundred metres.
function pendants(b:Batch,a:number,z:number,mid:number,center:Axis,roof:number,lower:boolean){
  const every=bay*(mid>354?20:8)
  const color=lower?0xdeceaa:0xc8dad9
  interval(a,z,every,(d,i)=>{
    const x=center(d)+(i%2?1:-1)*(mid<relayPortal?1.67:3.65)
    const y=roof-.473
    b.box('steel',d,x,y+.058,.252,.133,1.273,style.iron)
    b.box('lamp',d,x,y-.036,.171,.073,1.159,color)
    for(const k of sides){
      b.box('steel',d+k*.473,x,y+.226,.038,.416,.038,style.rust)
      b.face('tunnel-halo',d+k*.656,x,y,2.145,1.188,k>0?Math.PI:0,color)
    }
    b.face('tunnel-halo',d,x,bed+.032,7.942,11.687,0,color,-HALF)
    b.face('tunnel-halo',d,x,roof-.022,4.341,7.071,0,color,HALF)
    b.face('reflection',d,x,bed+.044,1.123,3.325,0,color,-HALF)
  })
}

function shell(b:Batch,a:number,z:number,mid:number,center:Axis,left:Axis,right:Axis,
               floor:boolean,roof:number,lower:boolean){
  tunnelHalo(b)
  const pool=(d:number)=>.81+1.24*(.5+.5*Math.cos(2*Math.PI*d/(bay*(mid>354?20:8))))**2
  if(floor)slab(b,a,z,left,right,bed,'bed',lower?0x58524c:0x524b44,2.6,1.5,pool)
  slab(b,a,z,left,right,roof,'liner',0x766e66,2.8,1.5,pool)
  pendants(b,a,z,mid,center,roof,lower)
  for(const k of sides){
    const x=k<0?left:right
    if(mid>354)b.sweep('liner',a,z,[[0,bed,.39],[0,2.61],[0,roof,.54]],style.wall,2.42,2.409,x)
    else masonry(b,a,z,k,0,roof,x,style)
  }
  interval(a,z,bay*(mid>354?5:2),(d,i)=>{
    const x=center(d),l=left(d),r=right(d)
    roofBeam(b,d,roof,x,r-l,style)
    if(mid<354)for(const k of sides)wallFrame(b,d,i,roof,k<0?l:r,k,style)
    const cross=lower?relayLowX:relayTopX
    if(mid<cross.a-1||mid>cross.z+1){
      if(mid<354)bent(b,d,i,x,0,roof,bed,style)
      else b.box('column',d,x,roof/2,.138,roof,.192,style.iron)
    }
    if(i%3===0){
      const k=i%2?-1:1,w=(k<0?l:r)-k*.285
      const color=tunnelLight(i)
      b.box('steel',d,w,2.616,.175,.49,.164,style.iron)
      b.pole('lamp',d,w-k*.064,2.617,.079,.317,color)
      b.face('tunnel-halo',d,w-k*.211,2.59,3.61,2.94,-k*HALF,color)
      for(const s of sides)b.face('tunnel-halo',d+s*.125,w-k*.075,2.61,1.218,1.968,s>0?Math.PI:0,color)
      if(floor)b.face('tunnel-halo',d,w-k*1.918,bed+.031,3.707,7.13,0,color,-HALF)
    }
  })
}

export function hillsideSection(b:Batch,a:number,z:number,draw:Draw){
  const site=hillsideRelay(b.course)
  if(!site)return false
  const q=site
  const s=(d:number)=>relayDistance(q,d),at=(u:number)=>relayMark(q,u)
  const mid=s((a+z)/2)
  if(mid<q.st.half||mid>=relayEnd)return false
  const upper:Axis=d=>relayY(s(d),false),lower:Axis=d=>relayY(s(d),true)
  const center:Axis=d=>relayCenter(q,s(d))
  const road=(k:number,m:Axis):Axis=>d=>center(d)+k*m(s(d))
  const lead=(k:number)=>road(k,relayLocal)
  const topSide=(k:number)=>road(k,u=>shelf+mix(relayLocal(u),relayOuter(u),smoothstep(relayPortal,232,u)))
  const lowSide=(k:number)=>road(k,u=>shelf+relayLocal(u))
  const {roof}=proportions(b.course)
  const open=mid<relayPortal

  function turnout(p:Move,from:Axis,to:Axis,route?:Axis,trail=true,ties=true){
    if(!active(p,mid))return
    const shift=route??(d=>mix(from(d),to(d),pointProgress(p,s(d))))
    const lo=at(p.a),hi=at(p.z)
    draw(shift,0,true)
    turnoutGear(b,a,z,Math.min(lo,hi),Math.max(lo,hi),lo<hi?from:to,lo<hi?to:from,
      shift,lo<hi||trail,hi<lo||trail,ties,'service')
  }
  function scissors(p:Move){
    if(!active(p,mid))return
    const l=road(-1,relayInner),r=road(1,relayInner)
    turnout(p,l,r)
    turnout(p,r,l,undefined,true,false)
  }
  function straight(x:Axis,power:number,cap:number){
    if(mid>=cap)return
    if(mid>354)darkRoad(b,a,z,x)
    else draw(x,power,false)
    const d=at(cap)
    // Own the bumper in the last segment of each rail, in either dir.
    if(Math.abs((q.dir>0?a:z)-d)<.0001)stopBeam(b,'F01',d,x(d),-q.dir,true)
  }
  function endWall(top:boolean){
    const d=at(relayEnd-.113)
    if(a<=d&&d<z){
      if(top){
        // Timber screen beyond the four upper bumpers.
        for(let i=-24;i<=24;i++)b.box('sleeper',d,center(d)+i*.323,2.254,.321,5.441,.177,
          [0x735339,0x886744,0x604633,0x73553b,0x795f44][Math.abs(i)%5])
        for(const h of [.67,2.181,4.284])b.box('sleeper',d+q.dir*.136,center(d),h,15.812,.191,.121,0x57402e)
      }else b.box('cement',d,center(d),2.254,16.041,5.441,.216,0x514c44)
      for(const k of sides)b.box('column',d+q.dir*.162,center(d)+k*3.624,2.317,.21,5.212,.153,0x494541)
    }
  }
  b.onRail(d=>relayFrame(b.course,q,d),()=>{
    b.grade(upper,()=>{
      shell(b,a,z,mid,center,topSide(-1),topSide(1),!open,roof,false)
      for(const k of sides){
        const inner=road(k,relayInner),outer=road(k,relayOuter)
        const p=relayUpper[relaySide(q,k)]
        straight(inner,active(p,mid)||active(relayTopX,mid)?0:-k,relayUpperEnd)
        // D5 and D6 are already present behind the heel of the two
        // diagonals from the express tracks. Both have short dead ends.
        if(mid>=p.stub){
          straight(outer,active(p,mid)?0:k,relayUpperEnd)
          const d=at(p.stub)
          if(Math.abs((q.dir>0?z:a)-d)<.0001)stopBeam(b,'F01',d,outer(d),q.dir,true)
        }
        turnout(p,inner,outer)
      }
      scissors(relayTopX)
      endWall(true)
    })
    if(open)yardWells(b,a,z,lead,topSide(-1),topSide(1),bed,lower,at(relayPortal),upper,curb)
    b.grade(lower,()=>{
      if(!open){
        shell(b,a,z,mid,center,lowSide(-1),lowSide(1),true,roof,true)
        // On looking back from the lower level, only the two openings
        // under the original local tracks lead up to the platforms.
        const d=at(relayPortal)
        if(Math.abs((q.dir>0?z:a)-d)<.0001){
          const w=relayLocal(relayPortal)-curb
          b.box('cement',d,center(d),(roof+bed)/2,2*w,roof-bed,.185,0x6c6961)
          for(const k of sides)b.box('cement',d,lead(k)(d)+k*(curb+shelf)/2,(roof+bed)/2,
            shelf-curb,roof-bed,.185,0x6c6961)
        }
      }
      for(const k of sides){
        const j=relaySide(q,k),start=relayLower[j],ret=relayExit[j]
        const main=lead(k),inside=road(k,relayInner)
        straight(main,active(start,mid)||active(ret,mid)?0:k,relayLowerEnd)
        if(active(start,mid))turnout(start,main,inside,road(k,u=>relayNew(u,j)),false)
        if(mid>=start.z)straight(inside,active(relayLowX,mid)||active(ret,mid)?0:-k,relayLowerEnd)
        turnout(ret,inside,main)
      }
      scissors(relayLowX)
      endWall(false)
    })
  })
  return true
}
