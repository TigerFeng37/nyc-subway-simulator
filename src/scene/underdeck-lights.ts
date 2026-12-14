import {streetHeight,spanAt} from '../nyc-land.ts'
import {HALF,type Batch} from './geometry.ts'
import type {Mouth} from './curbs.ts'

type Site={row:{d:number;width:number;angle:number};arms:Mouth[]}
type Deck={track:(d:number)=>number[];concrete:boolean;plan:{a:number;z:number};avenue:boolean;
  width:number;blocked:(d:number)=>boolean}

// NYC DOT SL-MIS-002. Two channel struts run from web to web. The
// splice box and lead sit above the flat lens, inside the girder bay.
function luminaire(b:Batch,d:number,x:number,y:number,h:number,crossing:boolean){
  const lights=b.kit.structureLight?.fixtures
  if(!lights)return
  const zinc=0x909b9b,face=b.kit.has('cityLamp')?'cityLamp':'light'
  for(const k of [-1,1]){
    b.box('base',d+k*.227,x,y+.153,1.57,.061,.056,zinc)
    b.box('steel',d+k*.227,x,y+.125,1.57,.014,.083,0x828d8b)
  }
  b.box('base',d,x-.519,y+.128,.185,.138,.233,0x737b78)
  b.box('steel',d,x-.344,y+.105,.214,.029,.029,zinc)
  b.box('base',d,x,y+.081,.463,.113,.767,0x6a7779)
  b.box('rubber',d,x,y+.027,.482,.039,.788,0x252f32)
  const color=crossing?0xf1f6ff:0xfff1d9
  for(const k of [-1,1])b.box(face,d,x+k*.101,y,.184,.036,.689,color)
  lights.add(b.group,{point:b.coord(d,x,y-.02),height:h,span:0,
    yaw:b.frame(d).yaw+HALF,color,power:h*h*(crossing?2.67:1.55),radius:Math.min(25,h*2.67)})
}

// Beneath a suspended mezzanine, mount the fittings on its soffit.
// At this lower height a pair in each bay can use a shorter throw.
export function soffitLights(b:Batch,d:number,center:number,bottom:number,street:number){
  const y=bottom-.173
  for(const k of [-1,1])luminaire(b,d,center+k*3.74,y,y-street,true)
}

const bay=4.572
// Place the fixture clear of transverse members. Approach sections start
// their grid at the route origin, which swaps ends on the return trip.
// Check both grids in survey coordinates so reversal keeps the same lights.
function clearBay(mark:number,length:number,station?:number){
  const gap=(d:number,pitch:number)=>Math.abs(d-pitch*Math.round(d/pitch))
  for(let i=0;i<=12;i++)for(const k of [1,-1]){
    const u=mark+k*i*.2
    if(station===undefined?Math.min(gap(u,bay),gap(length-u,bay))>.83:gap(u-station,3*bay)>1.32)return u
  }
  return mark
}

export function underdeckLights(b:Batch,a:number,z:number,sites:Site[],deck:Deck){
  if(!b.kit.structureLight)return
  const {course:c}=b
  const convert=(s:number)=>c.dir>0?s:c.length-s
  const {plan}=deck
  const rows:number[]=[]
  for(const {row,arms} of sites){
    // Trace both curb openings back to the centreline. A staggered
    // intersection needs a row over each approach, as does a wide road.
    const centers=arms.length?arms.map(arm=>arm.d-arm.side*arm.skew*(deck.width+2)):[row.d]
    const lo=Math.min(...centers),hi=Math.max(...centers),middle=(lo+hi)*.5
    const half=Math.min(row.width/Math.max(1,2*Math.cos(row.angle)),14)+(hi-lo)*.5
    if(half>6.9){
      const offset=Math.min(half*.59,10)
      rows.push(middle-offset,middle+offset)
    }else rows.push(middle)
  }
  rows.sort((p,q)=>convert(p)-convert(q))
  function place(mark:number,crossing:boolean,index=0){
    const site=convert(mark)
    const station=site>=plan.a&&site<plan.z?convert((plan.a+plan.z)*.5):undefined
    const d=convert(clearBay(mark,c.length,station))
    if(d<a||d>=z||deck.blocked(d)||spanAt(c,d))return
    const y=deck.concrete?(station===undefined?-1.33:-1.423):-1.083
    const h=y-streetHeight(c,d)
    if(h<4.78||h>14)return
    const rails=deck.track(d)
    const first=rails[0],last=rails.at(-1)!
    if(crossing&&first-last>3){
      luminaire(b,d,first,y,h,true)
      luminaire(b,d,last,y,h,true)
    }else{
      const i=Math.floor(rails.length/2)
      const shift=rails.length%2||index%2?0:1
      luminaire(b,d,rails[c.dir>0?i-shift:rails.length-1-i+shift],y,h,crossing)
    }
  }
  for(const [i,d] of rows.entries()){
    if(!i||Math.abs(rows[i-1]-d)>5)place(convert(d),true)
  }
  if(!deck.avenue)return
  // Lower-output fittings between junctions. Give crossing lights their
  // own space even when they belong to the next streamed section.
  const start=Math.min(convert(a),convert(z))-3,end=start+z-a+6
  const pitch=bay*5
  for(let i=Math.floor(start/pitch);i*pitch<end;i++){
    const mark=(i+.5)*pitch
    if(!rows.some(d=>Math.abs(convert(d)-mark)<13))place(mark,false,i)
  }
}
