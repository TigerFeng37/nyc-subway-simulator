import {terminalPowerGap} from './nyc-terminal.ts'
import {westRoof} from './atlas-west-roof.ts'
import {boreLight,nycBore} from './nyc-bore.ts'
import {archRoof,bay,bent,cabinet,crossoverHeader,drop,frameStyle,hangerPitch,hangerStart,masonry,roofBeam,slab,wallFrame} from './nyc-cut-cover.ts'
import {tubeAt} from '../nyc-tubes.ts'
import {sidingAt,sidingGap} from '../nyc-sidings.ts'
import {nevinsRamp} from './nevins-approach.ts'
import {stationPoints} from '../nyc-station-points.ts'
import {collegeCenter,collegeMerge,collegeYard,upperWest,yardEdge} from '../nyc-broadway-yard.ts'
import {collegeSupports} from './broadway-yard.ts'
import {crossovers} from '../nyc-crossovers.ts'
import {junctionAt,branchLevel} from '../nyc-junctions.ts'
import {specialTunnel,parkAvenue} from './nyc-tunnel.ts'
import {disused,ruinAt,trolleyAt} from '../nyc-disused.ts'
import {lampAtMouth,steinwayMouth} from './steinway-loop.ts'
import {oldChamber,oldLight,islandEnd} from './disused-chambers.ts'
import {oldIslandEnds,endLamp} from './disused-ends.ts'
import {batteryAt,batteryBox,batteryEdge} from './battery-junction.ts'
import {chambersPier} from './chambers-closed.ts'
import {wallExtension} from '../nyc-dimensions.ts'
import {yardRamp} from '../nyc-jamaica-yard.ts'
import {jamaicaFloor} from './jamaica-yard.ts'
import {churchFloor} from './church-yard.ts'
import {bedfordFloor,houstonEnds} from './ind-tails.ts'
import {pitkinAt} from '../nyc-pitkin.ts'
import {grantLead} from '../nyc-liberty.ts'
import {pitkinFloor,pitkinPost} from './pitkin.ts'
import {openingAt,widening} from '../nyc-provisions.ts'
import {crossoverSpace,emptyAisle} from '../nyc-unlaid.ts'
import {reservedWay} from './nyc-provisions.ts'
import {crossover,fourWide,lexJoin,lexLevel,railElevation,splitBroadway,splitStart,throat,trunk} from '../nyc-trackwork.ts'
import * as T from 'three'
import {Batch,HALF,PI,random,type ProfilePoint} from './geometry.ts'
import {canvasMap,latin,type Surfaces} from './materials.ts'
import {clamp,smoothstep} from '../lines.ts'
import type {Course,Platform} from '../course.ts'
import {section,trackOffsets} from '../union.ts'
import {routeLabel} from '../nyc-atlas.ts'
import {nycRoute} from '../train/fleet.ts'

// One bore type for the entire run between portals. Do not change the
// number of visible tracks halfway through a tunnel or at a chunk boundary.
const depth=(s:Platform)=>s.platformDepth??((s.ground??0)-(s.railZ??0))
export function isTube(c:Course,d:number){
  if(c.line.nyc)return !!tubeAt(c,d)
  const a=c.before(d),z=c.stations[a.index+1]
  return a.layout==='stacked'||z.layout==='stacked'||depth(a)+depth(z)>=36
}
export function proportions(c:Course){
  const {height,width}=c.line.train
  const side=width*.5+1.17,cy=height*.56
  return {roof:height+.56+width*.25,side,tubeR:side+.075,cy}
}
// Opposite cars are culled only once their trailing end has cleared the
// platform. Allow room for the longest car behind the dark portal.
export const throatLength=26
export function gapAt(c:Course,d:number){
  const s=c.nearest(d),distance=Math.abs(d-s.d)-s.half
  if(distance>=85)return 3.86
  const split=!s.outside&&s.layout!=='stacked'&&(isTube(c,s.d-s.half)||isTube(c,s.d+s.half))
  const width=s.side>0?clamp(s.width||8,7.4,11.4)-.92:0
  const extra=split?Math.max(width,2*proportions(c).tubeR+.35-3.86):width
  return 3.86+extra*(1-smoothstep(split?throatLength:0,85,distance))
}
export function interval(a:number,b:number,step:number,fn:(d:number,i:number)=>void,off=0){
  for(let i=Math.ceil((a-off)/step);i*step+off<b-1e-5;i++)fn(i*step+off,i)
}
const warm=0xffc377
export const tunnelLight=(n:number)=>n%5===0||n%11===0?warm:n%3===0?0xecf4eb:0xbbd5ff

// In a wide box the express tracks also have a bank of ceiling lamps.
// Use the closest fixture for the moving point light. Its origin is just
// clear of the lens so the housing doesn't absorb the entire light pool.
function pendant(tracks:number[],s:number){
  const j=Math.floor(tracks.length/2)
  return (tracks[j-1]+tracks[j])*.5+s*.78
}
function loopLamp(c:Course,d:number,s:number){
  return disused(c).loop?.find(p=>p.side===s&&d>=p.d-7.5&&d<p.d+7.5)
}
export function runningLight(c:Course,d:number,i:number):{d?:number;x:number;y:number;color:number;intensity?:number}|undefined{
  const tube=tubeAt(c,d),s=i%2===0?-1:1
  if(tube){
    const lamp=boreLight(tube,i)
    return {...lamp,x:lamp.x-s*.16}
  }
  // The abandoned platform, stacked approach and Broadway dive use their
  // own lighting and fittings, separate from the stock box sections.
  const u=trunk(c,d)
  const old=ruinAt(c,d)
  if(old&&!islandEnd(old))return oldLight(c,old,d,i)
  if(old&&i%2===0)return endLamp(old,trackOffsets(c,d),1,i)
  if(fourWide(c)&&u>lexJoin&&u<lexLevel||
    splitBroadway(c)&&u>splitStart&&u<throat)return
  const {side,roof}=proportions(c),tracks=trackOffsets(c,d)
  const mouth=loopLamp(c,d,s)
  if(mouth){
    const lens=lampAtMouth(mouth)
    return {...lens,x:trackOffsets(c,lens.d).at(s<0?-1:0)!+s*(side+lens.x)}
  }
  const wall=tracks.at(s<0?-1:0)!+s*(side-.52)
  const provision=openingAt(c,d,s)
  if(provision)return {x:wall+s*Math.min(1.62,widening(provision,d)*.53),y:2.68,color:tunnelLight(i)}
  if(tracks.length>=3&&Math.abs(pendant(tracks,s))<Math.abs(wall))
    return {x:pendant(tracks,s),y:roof-.74,color:tunnelLight(i)}
  return {x:wall,y:2.55,color:tunnelLight(i)}
}

// The drain reuses the floor texture. Lower normal strength leaves wet
// catches of light on the water without making all the trackbed glossy.
export function drain(kit:Surfaces){
  const key='wet-bed'
  if(!kit.has(key)){
    const m=(kit.material('bed') as T.MeshStandardMaterial).clone()
    m.roughness=.22;m.metalness=.38;m.normalScale.setScalar(.13)
    kit.set(key,m)
  }
  return key
}

// A single transparent sheet of streaks with no baked lighting. Wall sweeps
// put their height along U and their distance along the track along V.
function runoff(kit:Surfaces){
  const key='seepage'
  if(!kit.has(key)){
    const map=kit.keep(canvasMap(256,512,(ctx,w,h)=>{
      const rng=random(8314)
      for(let i=0;i<26;i++){
        const seam=rng()*h,top=.4+rng()*.58
        const ink=i%6===0?'#a57945':i%3===0?'#726a4e':'#141814'
        ctx.fillStyle=ink
        for(let k=0;k<21;k++){
          const bottom=Math.max(0,top-rng()*.83)
          ctx.globalAlpha=.035+rng()*.14
          ctx.fillRect(bottom*w,seam+(rng()-.5)*30,(top-bottom)*w,1+rng()*4)
        }
      }
      ctx.globalAlpha=1
    }))
    map.wrapS=map.wrapT=T.RepeatWrapping
    kit.set(key,new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.28}))
  }
  return key
}

// A complete flanged iron ring is one shared instance, including the lip
// that casts a shadow along the cylinder instead of a chain of short pipes.
const arcStart=-.34*PI,arcLength=1.68*PI,segments=32
const rib=new T.LatheGeometry([new T.Vector2(1,-.5),new T.Vector2(.966,-.42),
  new T.Vector2(.966,.42),new T.Vector2(1,.5)],segments,arcStart+HALF,arcLength)
rib.rotateX(HALF)
const bolt=new T.CylinderGeometry(.5,.5,1,6)
const lens=new T.CylinderGeometry(.5,.5,1,16)
const hood=new T.CylinderGeometry(.5,.5,1,10,1,true,-HALF,PI)
const spandrel=new T.Shape()
spandrel.moveTo(-1,0);spandrel.lineTo(-1,1);spandrel.lineTo(1,1);spandrel.lineTo(1,0)
spandrel.absarc(0,0,.988,0,PI,false)
const archFace=new T.ShapeGeometry(spandrel,segments)
const blindEnd=new T.CircleGeometry(1,segments)
type Light=(d:number,x:number,y:number)=>number

function archProfile(r:number,cy:number){
  const arch:ProfilePoint[]=[]
  for(let i=0;i<=segments;i++){
    const t=arcStart+i*arcLength/segments
    arch.push([r*Math.cos(t),cy+r*Math.sin(t)])
  }
  return arch
}
export function returnBore(b:Batch,a:number,z:number,st:Platform){
  const c=b.course,{tubeR:r,cy}=proportions(c)
  const x=gapAt(c,st.d)
  const fade=(d:number)=>.54*(1-smoothstep(0,throatLength,Math.abs(d-st.d)-st.half))
  b.sweep('liner',a,z,archProfile(r,cy),0x756e69,2.85,2,()=>x,fade)
  b.sweep('bed',a,z,[[-r,-.39],[r,-.39]],0x474444,2.6,2,()=>x,fade)
  interval(a,z,1.524,d=>b.place(rib,'column',d,x,cy,r,r,.084,0x302e2c))
}
function bore(b:Batch,a:number,z:number,r:number,cy:number,light:Light){
  b.sweep('liner',a,z,archProfile(r,cy),0x928f85,2.85,1.5,undefined,light)
  for(const side of [-1,1]){
    const wall:ProfilePoint[]=[]
    for(let i=3;i<=10;i++){
      const t=arcStart+i*arcLength/segments
      wall.push([side*(r-.018)*Math.cos(t),cy+(r-.018)*Math.sin(t)])
    }
    b.sweep(runoff(b.kit),a,z,wall,0x817e70,4.5,1.5,undefined,light)
  }
  for(let i=4;i<segments;i+=4){
    const t=arcStart+i*arcLength/segments,cs=Math.cos(t),sn=Math.sin(t)
    b.sweep('rubber',a,z,[[r*cs-.032*sn,cy+r*sn+.032*cs],[(r-.036)*cs,cy+(r-.036)*sn],
      [r*cs+.032*sn,cy+r*sn-.032*cs]],0x4b413b,1,1.5)
  }
  interval(a,z,1.524,(d,j)=>{
    const heavy=j%5===0
    b.place(rib,'column',d,0,cy,r,r,heavy?.162:.069,heavy?0x534e46:0x3c3936)
    if(j%2)return
    for(let i=2;i<segments;i+=3){
      const t=arcStart+i*arcLength/segments
      b.place(bolt,'steel',d,(r-.057)*Math.cos(t),cy+(r-.057)*Math.sin(t),.054,heavy?.183:.09,.054,0x96816a,0,HALF)
    }
  })
}

const signalSpacing=137.5,signalOrigin=42
// The lower end plates fit between the tracks on a straight. Omit the
// entire post on bends where either end of a rigid car could sweep into it.
function fitsPost(c:Course,d:number,x:number){
  const h=c.lengthOfCar*.5
  for(const z of [-h,0,h])for(const s of [-1,1] as const){
    if(c.bodyEdge(d+z,z,s)+.22>x)return false
  }
  return true
}
function boxTunnel(b:Batch,a:number,z:number,wall:number,h:number,light:Light){
  const c=b.course,other=(d:number)=>gapAt(c,d)
  for(const s of [-1,1]){
    const x=s*wall,at=s>0?other:undefined
    b.sweep('cement',a,z,[[x,-.4,.22],[x,.15,.53],[x,1.3],[x,3.2],[x,h-.44,.67],[x-s*.38,h,.33]],
      0xaaa294,2.9,1.5,at,light)
    b.sweep(runoff(b.kit),a,z,[[x-s*.015,.09],[x-s*.015,h-.45]],0xb7b0a5,4.7,1.5,at,light)
    b.sweep('grime',a,z,[[x-s*.32,h-.08],[x-s*.42,h-.26],[x-s*.61,h-.26],[x-s*.61,h]],
      0x675b50,1.8,2,at,light)
  }
  // A continuous soffit closes the space over the island approaches too.
  b.sweep('liner',a,z,[[-wall,h,.3],[0,h],[3.86,h],[wall+15,h,.43]],0x827d76,2.8,1.5,undefined,light)
  b.sweep('grime',a,z,[[-.16,h],[-.16,h-.36],[.16,h-.36],[.16,h]],0x5b5046,1.6,2,d=>other(d)*.5)
  interval(a,z,4.572,(d,i)=>{
    const x=other(d)*.5,span=x*2+wall*2
    const paint=i%7===0?0x544239:0x424948
    b.box('column',d,x,h-.18,span,.31,.073,paint)
    b.box('steel',d,x,h-.35,span,.042,.308,0x6e5a48)
    b.box('column',d,x,h-.028,span,.052,.27,0x342f2b)
    for(const s of [-1,1]){
      const edge=x+s*(x+wall-.061)
      b.box('column',d,edge,h*.48,.147,h,.16,paint)
      b.box('steel',d,edge-s*.078,h*.48,.037,h,.28,0x554b42)
      b.box('column',d,edge-s*.21,h-.43,.48,.21,.38,paint)
    }
    const nearestSignal=signalOrigin+signalSpacing*Math.round((d-signalOrigin)/signalSpacing)
    if(Math.abs(d-nearestSignal)<.58||!fitsPost(c,d,x))return
    const y=h/2-.27
    b.box('column',d,x,y,.214,h-.21,.047,0x302c29)
    for(const s of [-1,1]){
      b.box('column',d,x+s*.122,y,.036,h-.22,.264,paint)
      b.rod('column',b.coord(d,x+s*.11,h-.91),b.coord(d,x+s*.88,h-.36),.082,paint,.114)
      for(const fy of [.31,.46,h-.97,h-.82])for(const near of [-1,1]){
        b.place(bolt,'steel',d+near*.082,x+s*.143,fy,.046,.032,.046,0x866f56,0,0,HALF)
      }
    }
    b.box('cement',d,x,-.127,.397,.54,.54,0x766d65)
    b.box('steel',d,x,.16,.382,.056,.42,0x59463a)
    b.box('column',d,x,h-.438,.56,.14,.405,paint)
    if(i%3===0){
      b.box('paint',d,x,1.03,.291,.128,.277,0xdbad4f)
      b.box('paint',d,x,1.22,.291,.039,.277,0xdbad4f)
    }
  })
}

// The utility racks follow the curved lining rather than hovering in a
// common vertical plane. Keep a continuous ledge underneath both banks.
function utilities(b:Batch,a:number,z:number,s:number,tube:boolean,wall:number,cy:number,light:Light,shift?:(d:number)=>number){
  const at=shift??((d:number)=>s>0&&!tube?gapAt(b.course,d):0)
  const edge=(y:number)=>s*(tube?Math.sqrt(wall*wall-(y-cy)**2):wall)
  const inset=(y:number,u:number)=>edge(y)-s*u
  const walk=s*(b.course.line.train.width*.5+(tube?.49:.54)),top=tube?.508:.214
  b.sweep('cement',a,z,[[walk,-.38,.45],[walk,top-.038],[walk+s*.045,top],[s*(wall+.02),top,.45]],
    0x928879,1.7,2,at,light)
  b.sweep('grime',a,z,[[walk-s*.012,top-.06],[walk-s*.012,top+.003],[walk+s*.098,top+.003]],0x8b6952,1,2,at)
  // A high supply main sits on the carrier angles, clear of the lamp housings.
  const pipeY=tube?3.19:3.47,pipeX=inset(pipeY,.27)
  b.sweep('grime',a,z,[[pipeX-.079,pipeY],[pipeX-.056,pipeY+.056],[pipeX,pipeY+.079],[pipeX+.056,pipeY+.056],
    [pipeX+.079,pipeY],[pipeX+.056,pipeY-.056],[pipeX,pipeY-.079],[pipeX-.056,pipeY-.056],[pipeX-.079,pipeY]],
    s<0?0x8b4532:0x716e60,1.4,2,at,light)
  const levels=[.64,.758,.87,.98,1.35,1.48,1.61,1.96,2.07]
  levels.forEach((y,i)=>{
    const x=inset(y,.215+(i%2)*.028),r=i===4?.061:i>6?.033:.044
    const color=i===4?0x8c4933:i>6?0x737371:i===3?0x493b30:0x302d2e
    if(shift&&i<4){
      const sag=.046+i*.011
      b.grade(d=>sag*drop(d),()=>b.sweep('rubber',a,z,[
        [x,y+r],[x-s*r*.8,y+r*.68],[x-s*r,y],[x-s*r*.8,y-r*.68],[x,y-r]],
        color,1,hangerPitch/4,at,light))
    }else b.sweep(i>6?'steel':'rubber',a,z,[[x-r,y],[x-r*.5,y+r],[x+r*.5,y+r],[x+r,y],
      [x+r*.5,y-r],[x-r*.5,y-r],[x-r,y]],color,1,2.5,at,light)
  })
  interval(a,z,hangerPitch,(d,i)=>{
    const dx=at(d)
    for(const [lo,hi] of [[.5,1.09],[1.19,2.15]]){
      b.rod('steel',b.coord(d,dx+inset(lo,.122),lo),b.coord(d,dx+inset(hi,.122),hi),.032,0x766e65,.053)
    }
    for(const y of [.56,1.266,1.9]){
      b.box('steel',d,dx+inset(y,.205),y,shift?.432:.327,.043,.06,0x88725e)
      b.box('steel',d,dx+inset(y,.35),y+.071,.025,.147,.056,0x635749)
    }
    if(i%2===0){
      b.box('steel',d,dx+inset(pipeY,.163),pipeY-.104,.427,.049,.084,0x675748)
      b.place(bolt,'column',d,dx+pipeX,pipeY,.205,.096,.205,0x3e3935,0,HALF)
    }
    if((i+s)%10===0){
      const x=dx+inset(1.55,.386)
      if(shift)return cabinet(b,d,i,x,s)
      b.box('paint',d,x,1.55,.17,.616,.49,i%3?0x685e51:0x95422f)
      b.box('steel',d,x-s*.1,1.55,.044,.563,.441,0x746d5d)
      b.box('base',d,x-s*.14,1.55,.044,.135,.044,0x282824)
      b.box('dim',d,x-s*.125,1.713,.006,.076,.23,0xb1a687)
      for(const off of [-.145,.145])b.pole('rubber',d+off,x,1.187,.043,.14,0x322f2b)
    }
  },hangerStart)
}

export function tunnelHalo(b:Batch){
  const kit=b.kit
  if(!kit.has('tunnel-halo'))kit.set('tunnel-halo',new T.MeshBasicMaterial({
    map:kit.material('shadow').map,transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending
  }))
}

function fittings(b:Batch,a:number,z:number,tube:boolean,wall:number,cy:number,offset?:(d:number,s:number)=>number,
                  tracks?:(d:number)=>number[]){
  const c=b.course,kit=b.kit
  tunnelHalo(b)
  // Match the moving point-light pool in World, including negative distances.
  interval(a,z,7.5,(d,i)=>{
    const s=i%2===0?-1:1,at=offset?offset(d,s):s>0&&!tube?gapAt(c,d):0
    if(tracks&&loopLamp(c,d,s))return
    const x=at+s*((tube?Math.sqrt(wall*wall-(cy-2.55)**2):wall)-.228)
    const color=tunnelLight(i),lamp=x-s*.118
    b.box('steel',d,x+s*.145,color===warm?2.69:2.55,.292,.095,.094,0x59524b)
    if(color===warm){
      b.box('column',d,x,2.69,.35,.084,.239,0x5a4e43)
      b.pole('lamp',d,lamp,2.55,.064,.214,color)
      for(const y of [2.46,2.57])b.pole('steel',d,lamp,y,.081,.014,0x736956)
      for(const off of [-.052,.052])b.box('steel',d+off,lamp-s*.06,2.55,.014,.216,.014,0x765741)
    }else{
      b.box('column',d,x,2.55,.158,.176,1.35,0x767168)
      b.box('lamp',d,lamp,2.55,.081,.085,1.24,color)
      for(const off of [-.606,0,.606])b.box('steel',d+off,lamp,2.55,.105,.121,.032,0x62584e)
    }
    b.face('tunnel-halo',d,lamp-s*.085,2.55,color===warm?1.44:2.81,1.24,-s*HALF,color)
    b.face('reflection',d,at,-.306,.314,color===warm?1.2:2.32,0,color,-HALF)
    const rails=tracks?.(d)
    if(rails&&rails.length>=3){
      const u=pendant(rails,s),roof=proportions(c).roof
      b.box('column',d,u,roof-.238,.12,.508,.095,0x454038)
      b.box('column',d,u,roof-.498,.318,.112,1.041,0x696559)
      b.box('lamp',d,u,roof-.574,.186,.067,.872,color)
      for(const off of [-.426,.426])b.box('steel',d+off,u,roof-.567,.272,.091,.035,0x766856)
      b.face('tunnel-halo',d-.48,u,roof-.592,1.65,1.09,0,color)
    }
  },1.25)
  interval(a,z,60.96,d=>{
    // A hundred-foot station number below the route and running track.
    const id=(c.line.code.startsWith('NYC')?routeLabel(c.line.code):nycRoute(c.line.train.code))+(c.dir===1?'1':'2')
    const marker=Math.round(c.chainage(d)/30.48)
    const key='chain-'+id+'-'+marker
    if(!kit.has(key))kit.sign(key,canvasMap(192,224,(ctx,w,h)=>{
      ctx.fillStyle='#272826';ctx.fillRect(0,0,w,h)
      ctx.fillStyle='#d5d3c4';ctx.fillRect(6,6,w-12,h-12)
      ctx.fillStyle='#1c1b19';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.font='800 90px '+latin;ctx.fillText(id,w/2,h*.27,w*.87)
      ctx.fillRect(15,h/2,w-30,5)
      ctx.font='800 83px '+latin;ctx.fillText(String(marker),w/2,h*.76,w*.89)
    }),.43)
    b.ownSign(key)
    const x=offset?offset(d,1)+wall-.54:-wall+.54
    b.box('steel',d,x,1.8,.305,.368,.041,0x433f39)
    b.box('steel',d,x+(offset?.27:-.21),1.8,offset?.61:.44,.043,.035,0x5c544d)
    b.face(key,d-.024,x,1.8,.293,.345,0)
  },3.53)
  interval(a,z,signalSpacing,d=>{
    const x=offset?offset(d,1)+wall-.607:tube?wall-.607:gapAt(c,d)*.5
    if(!tube&&!fitsPost(c,d,x))return
    b.pole('steel',d,x,.71,.049,1.91,0x605957)
    b.box('column',d,x,1.77,.295,.822,.164,0x242524)
    b.box('column',d,x,tube?.586:-.056,.347,tube?.174:.676,.31,0x484641)
    for(let j=0;j<3;j++){
      const y=2.023-j*.25
      b.place(hood,'rubber',d-.158,x,y,.218,.235,.218,0x211f1d,0,-HALF)
      b.place(lens,'steel',d-.096,x,y,.205,.039,.205,0x716358,0,HALF)
      b.place(lens,j===0?'light':'paint',d-.125,x,y,.155,.023,.155,
        j===0?new T.Color(.036,2.74,1.18):j===1?0x4b3721:0x431e16,0,HALF)
    }
    b.face('tunnel-halo',d-.279,x,2.023,.557,.557,0,0x4bff99)
  },signalOrigin)
}

export function tunnel(b:Batch,a:number,z:number,tube:boolean){
  const {tubeR,roof,side,cy}=proportions(b.course),wall=tube?tubeR:side
  const light:Light=(d,x,y)=>{
    const phase=(d-1.25)*PI/7.5
    const facing=x<0?1:-1,pool=(.5+.5*facing*Math.cos(phase))**3
    return (.44+.78*pool)*(.48+.52*clamp(y/1.28,0,1))*(.93+.07*Math.sin(d*.24))
  }
  const st=b.course.nearestScenery((a+z)/2)
  if(st.nyc){
    if(nycBore(b,a,z,roof)||specialTunnel(b,a,z,roof))return
    parkAvenue(b,a,z,roof)
    const style=frameStyle(st.nyc.id),box=section(st)
    const frames=new Map<number,number[]>()
    const offsets=(d:number)=>{
      let row=frames.get(d)
      if(!row){row=trackOffsets(b.course,d,st,(a+z)/2);frames.set(d,row)}
      return row
    }
    const old=ruinAt(b.course,(a+z)/2)
    if(old){
      if(!islandEnd(old))return oldChamber(b,old,a,z,roof,wall,offsets)
      oldIslandEnds(b,old,a,z,roof,offsets)
    }
    const yardSide=st.nyc.id==='A57'&&grantLead(b.course,(a+z)/2)?b.course.dir:0
    const outer=(d:number,s:number)=>offsets(d).at(s<0?-1:0)!+(yardSide===s?s*3.86:0)
    if(st.nyc.id==='640')chambersPier(b,a,z,b.course.dir>0?box.a:box.z,d=>outer(d,-b.course.dir),wall,roof)
    const ramp=nevinsRamp(b,st,a,z,wall,roof,outer)
    const college=st.nyc.id==='115'||st.nyc.id==='114'?upperWest(b.course):undefined
    const yard=college&&collegeYard(college,(a+z)/2)
    const merge=college&&collegeMerge(college,(a+z)/2)
    const battery=batteryAt(b.course,(a+z)/2)
    if(battery)batteryBox(b,battery,a,z,d=>(outer(d,-1)+outer(d,1))/2,roof,wall)
    const edge=battery?(d:number,s:number)=>batteryEdge(battery,s,outer(d,s)):
      yard?(d:number,s:number)=>yardEdge(college,d,s):ramp?.edge??outer
    const left=openingAt(b.course,(a+z)/2,-1),right=openingAt(b.course,(a+z)/2,1)
    const loop=trolleyAt(b.course,(a+z)/2)
    // The outside walls move with the two outer rails. No divider can
    // cross a running track, even in the approach to a wide island.
    for(const s of [-1,1]){
      const at=(d:number)=>edge(d,s)
      if(loop?.side===s){
        steinwayMouth(b,loop,a,z,at,wall,roof)
        continue
      }
      const provision=s<0?left:right
      if(provision){
        tunnelHalo(b)
        reservedWay(b,provision,a,z,at,wall,roof)
        continue
      }
      masonry(b,a,z,s,wall,roof,at,style)
      utilities(b,a,z,s,false,wall,cy,light,at)
    }
    const u=trunk(b.course,(a+z)/2)
    const crest=disused(b.course).crest
    const dip=crest!==undefined&&Math.abs((a+z)/2-crest)<168&&b.course.line.code==='NYC1'
    const bed=fourWide(b.course)&&u>510&&u<1440?-.91:-.39
    const west=(d:number)=>edge(d,-1)-wall-(left?0:.3)
    const east=(d:number)=>edge(d,1)+wall+(right?0:.3)
    const arms=junctionAt(b.course,(a+z)/2)
    const upper=arms.find(q=>q.kind==='upper')
    const lower=arms.find(q=>q.kind==='lower')
    const floor=()=>slab(b,a,z,ramp?.side===-1?ramp.inside:west,ramp?.side===1?ramp.inside:east,bed,'bed',0x474444,2.6)
    const ceiling=()=>slab(b,a,z,west,east,roof,'liner',0x726d65,2.8)
    const sealed=st.nyc.id==='F14'&&houstonEnds(b,st,a,z,offsets,roof)
    const leads=yardRamp(b.course,(a+z)/2)
    const church=st.nyc.id==='F27'&&churchFloor(b,a,z,offsets,west,east,bed)
    const wells=church||leads&&jamaicaFloor(b,a,z,leads,offsets,west,east,bed)
    const pitkin=pitkinAt(b.course,(a+z)/2)
    const pocket=st.nyc.id==='G33'&&bedfordFloor(b,st,a,z,offsets,west,east,bed)||
      pitkin&&pitkinFloor(b,pitkin,a,z,offsets,west,east,bed,roof)
    if(lower)b.grade(d=>branchLevel(lower,d),floor)
    else if(dip){
      b.grade(d=>railElevation(b.course,d,1),floor)
      for(const s of [-1,1])b.sweep('liner',a,z,[[s*wall,-1.1],[s*wall,-.45]],0x564838,1.86,.82,d=>edge(d,s))
    }else if(!pocket&&!wells)floor()
    const passage=!upper&&westRoof(b,st,a,z,roof,west,east)
    if(upper)b.grade(d=>branchLevel(upper,d),ceiling)
    else if(!passage)archRoof(b,a,z,roof,west,east,style)
    if(upper||lower)for(const i of offsets((a+z)/2).keys()){
      if(arms.some(q=>q.index===i))continue
      if(upper)b.sweep('liner',a,z,[[-2.095,roof],[2.095,roof]],0x726d65,2.8,1.5,d=>offsets(d)[i])
      if(lower)b.sweep('bed',a,z,[[-2.095,bed],[2.095,bed]],0x474444,2.6,1.5,d=>offsets(d)[i])
    }
    const siding=sidingAt(b.course,(a+z)/2)
    const points=stationPoints(b.course).filter(x=>x.a<z&&a<x.z)
    const cross=crossovers(b.course).find(x=>x.a<z&&a<x.z)
    interval(a,z,bay,(d,i)=>{
      const tracks=offsets(d),x=(yard||battery?edge(d,1):tracks[0])+wall,l=(yard||battery?edge(d,-1):tracks.at(-1)!)-wall
      if(upper)tracks.forEach((p,i)=>{if(!arms.some(q=>q.index===i))roofBeam(b,d,roof,p,3.86,style)})
      else if(!passage||!passage.beam(d))roofBeam(b,d,roof,(l+x)/2,x-l,style)
      if(!right&&loop?.side!==1)wallFrame(b,d,i,roof,x,1,style)
      if(!left&&loop?.side!==-1)wallFrame(b,d,i,roof,l,-1,style)
      // At 138 St the 251 leg ends before 255. Keep both rows of
      // columns clear of the converging rails until JM is gone.
      if(st.nyc!.id==='416'&&arms.some(q=>q.key==='416/621'))return
      if(pitkin)return pitkinPost(b,pitkin,tracks,d,i,roof,bed)
      if(yard)collegeSupports(b,college,d,i,roof,bed)
      if(merge){
        bent(b,d,i,collegeCenter(college,d)+college.dir*1.93,1,roof,bed,style)
        return
      }
      for(let j=1;j<tracks.length;j++){
        if(st.nyc!.id==='230'&&(st.d-d)*b.course.dir<=st.half+wallExtension&&(st.d-d)*b.course.dir>=st.half)continue
        if(battery&&(!battery.mouth||battery.switches))continue
        if(sealed||(leads||church||old)&&(j===1||j===tracks.length-1))continue
        if(st.nyc!.id==='G33'&&tracks.length===4&&j===2&&(pocket||tracks[1]-tracks[2]<3.7))continue
        if(passage&&j!==2&&passage.support(d))continue
        if(arms.some(q=>q.kind==='merge'&&j===Math.max(q.index,q.target)))continue
        if(crossoverSpace(st.nyc!.id,b.course.dir,box,d,j)){
          const lo=j+1<tracks.length?(tracks[j]+tracks[j+1])/2:l
          const hi=j>1?(tracks[j-1]+tracks[j-2])/2:x
          crossoverHeader(b,d,i,roof,lo,hi,style)
          continue
        }
        if(points.some(q=>j===Math.max(q.i,q.j)))continue
        if(siding&&j===siding.pair+1){
          const center=(tracks[j]+tracks[j-1])/2
          if(d>=siding.start&&d<=siding.finish){
            // Split the support row on either side of the layup road.
            for(const k of [j-1,j])if(!sidingGap(siding,d,k))
              bent(b,d,i,(tracks[k]+center)/2,j,roof,bed,style)
            continue
          }
          if(siding.leads.some(p=>p.a<=d&&d<=p.z))continue
        }
        if(cross&&(j===Math.max(cross.first,cross.last)||j===Math.max(cross.returnIn,cross.returnOut)))continue
        if(b.course.line.nyc&&terminalPowerGap(b.course,d,j-1)&&terminalPowerGap(b.course,d,j))continue
        if(j!==2&&splitBroadway(b.course)&&u>crossover[0]&&u<crossover[1])continue
        const mid=(tracks[j]+tracks[j-1])/2
        if(Math.abs(mid)<2.4&&!fitsPost(b.course,d,Math.abs(mid)))continue
        const former=st.nyc!.id==='635'&&u<2128.6&&j===(b.course.dir>0?1:3)
        if((former||emptyAisle(st.nyc!.id,j))&&tracks[j-1]-tracks[j]>6.11){
          for(const x of [tracks[j]+1.93,tracks[j-1]-1.93])bent(b,d,i,x,j,roof,bed,style)
        }else if(lower?.key==='R23/R24'){
          // The center row stands on the lower floor. Keep its foot and
          // shoe at rail height as the steel web lengthens above them.
          const depth=j===2?branchLevel(lower,d):0
          if(j===2||i%2===0)b.grade(()=>depth,()=>bent(b,d,i,mid,j,roof-depth,bed,style))
        }else bent(b,d,i,mid,j,roof,dip?bed+railElevation(b.course,d,1):bed,style)
      }
    })
    fittings(b,a,z,false,wall,cy,edge,offsets)
    return
  }
  b.sweep('bed',a,z,[[-wall-.4,-.39],[tube?wall+.2:wall+15,-.39]],0x474444,2.6)
  if(tube)bore(b,a,z,tubeR,cy,light)
  else boxTunnel(b,a,z,wall,roof,light)
  for(const s of [-1,1])utilities(b,a,z,s,tube,wall,cy,light)
  fittings(b,a,z,tube,wall,cy)
}

export function portal(b:Batch,d:number,tube:boolean,returnDir=0){
  const c=b.course,{roof,side,tubeR,cy}=proportions(c)
  const other=gapAt(c,d),h=tube?tubeR+cy:roof,wall=tube?tubeR:side
  const center=tube&&!returnDir?0:other*.5
  for(const s of [-1,1]){
    const x=center+s*(wall+center+.43)
    b.box('cement',d,x,h/2,.96,h+1,.55,0x88827d)
    b.box('column',d,x-s*.434,h*.5,.132,h+.27,.615,0x423f39)
    for(let i=0;i<7;i++){
      b.box('paint',d,x-s*.425,.84+i*.274,.156,.129,.632,0xd2a141)
    }
  }
  if(tube){
    for(const x of returnDir?[0,other]:[0]){
      b.place(archFace,'cement',d,x,cy,tubeR,tubeR,1,0x817c76)
      b.place(rib,'steel',d,x,cy,tubeR,tubeR,.67,0x5c554d)
    }
    if(returnDir){
      b.box('liner',d,center,h/2,other-2*wall,h+1,.26,0x7a736e)
      b.place(blindEnd,'gloom',d+returnDir*throatLength,other,cy,tubeR,tubeR,1)
    }
  }
  b.box('cement',d,center,h+.835,center*2+2*wall+4.5,1.78,.7,0x7a7c78)
  b.box('steel',d,center,h-.102,center*2+2*wall,.15,.764,0x403732)
  for(const s of [-1,1]){
    const x=center+s*(wall+center-.19)
    b.box('dim',d,x,.54,.13,.22,.66,0xffbd42)
  }
}
export function gateOfTunnel(b:Batch,d:number){
  const c=b.course
  if(!c.tunnel(d))return
  const st=c.nearest(d),tube=isTube(c,d)
  const dir=tube&&!st.outside&&st.layout!=='stacked'?Math.sign(d-st.d):0
  portal(b,d,tube,dir)
}
