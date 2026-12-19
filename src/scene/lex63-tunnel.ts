// Two directional boxes under 63 Street. A returning Q shares a level
// with a returning M through the western diamonds. Beyond the switches
// each of the four tracks enters its own passage.
import type {Course,Frame} from '../course.ts'
import {eastEnd,lex63At,lex63Height,lex63Partner,lex63Return,lex63Site,lex63Tracks,lex63Width,westBox,westEnd} from '../nyc-lex63.ts'
import {mix,smoothstep} from '../lines.ts'
import {openingAt} from '../nyc-provisions.ts'
import {stationPoints} from '../nyc-station-points.ts'
import {HALF,type Batch} from './geometry.ts'
import {slab} from './nyc-cut-cover.ts'
import {stationPointDetail} from './nyc-points.ts'
import {reservedWay} from './nyc-provisions.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {interval,proportions,tunnelLight,tunnelHalo} from './tunnels.ts'

type Axis=(d:number)=>number
type Draw=(x:Axis,power:number,points?:boolean)=>void
const zero=()=>0
const roof=4.72
const under72=774

export function lex63Cuts(c:Course,a:number,z:number,cuts:number[]){
  const site=lex63Site(c)
  if(!site)return
  for(const u of [site.west,westEnd,westBox,eastEnd,site.east,...(site.q?[under72]:[])]){
    const d=site.st.d-c.dir*u
    if(d>a&&d<z)cuts.push(d)
  }
}

// An unobstructed concrete span over the points. Carry the cable trays
// and lights on the two outside walls, including where the island opens.
function chamber(b:Batch,a:number,z:number,left:Axis,right:Axis,width:Axis,provision?:Axis){
  const wallWidth=(d:number,k:number)=>provision&&k===-b.course.dir?provision(d):width(d)
  const lo=(d:number)=>left(d)-wallWidth(d,-1),hi=(d:number)=>right(d)+wallWidth(d,1)
  tunnelHalo(b)
  slab(b,a,z,lo,hi,-.392,'bed',0x514a44,1.82)
  slab(b,a,z,lo,hi,roof,'liner',0x928d88,2.12)
  const finish=tunnelFinish(b.kit,'wall')
  for(const k of [-1,1]){
    const wall=k<0?lo:hi
    const work=provision&&openingAt(b.course,(a+z)*.5,k)
    if(work){
      reservedWay(b,work,a,z,zero,wallWidth(a,k),roof)
      continue
    }
    b.sweep(finish.key,a,z,[[0,-.41,.32],[0,.55,.59],[0,2.6],[0,4.17,.76],[-k*.433,roof,.42]],
      0xb5b1ac,finish.tile,1.5,wall,d=>.65+.41*Math.cos((d-1.25)*Math.PI/7.5)**4)
    for(const h of [.79,.915,1.04,3.22]){
      const x=-k*.065
      b.sweep('rubber',a,z,[[x,h-.045],[2*x,h],[x,h+.046]],h===3.22?0x815a45:0x393937,1.74,2,wall)
    }
    interval(a,z,3.75,(d,i)=>{
      const x=wall(d)-k*.042
      b.box('steel',d,x,.921,.064,.474,.091,0x655e52)
      b.box('column',d,x,3.241,.105,.196,.136,0x514840)
      if((i%4+4)%4!==(k<0?0:2))return
      b.box('steel',d,x-k*.039,2.576,.146,.346,.317,0x584c3d)
      const light=tunnelLight(i/2)
      b.pole('lamp',d,x-k*.157,2.576,.073,.218,light)
      b.face('tunnel-halo',d,x-k*.238,2.576,1.59,1.15,-k*HALF,light)
      b.face('reflection',d,(k<0?left:right)(d),-.306,.318,1.423,0,light,-HALF)
    },1.25)
  }
  interval(a,z,3.75,d=>{
    b.box('column',d,(lo(d)+hi(d))*.5,roof-.112,hi(d)-lo(d),.224,.197,0x656260)
  },1.25)
}

export function lex63Section(b:Batch,a:number,z:number,draw:Draw){
  const c=b.course,mid=(a+z)*.5,site=lex63At(c,mid)
  if(!site)return false
  const {st}=site,at=(d:number)=>(st.d-d)*c.dir,u=at(mid)
  const width=(d:number)=>lex63Width(site.q,at(d))
  const platform=Math.abs(u)<=st.half
  if((u>=westBox&&u<=st.half)||u>under72){
    const rows=(d:number)=>lex63Tracks(site,c.dir,at(d),u)
    const right=(d:number)=>rows(d)[0],left=(d:number)=>rows(d)[1]
    const points=stationPoints(c).find(p=>p.a<mid&&mid<p.z)
    const pair=()=>{
      draw(right,points?0:1)
      draw(left,points?0:-1)
      if(platform)return
      chamber(b,a,z,left,right,width)
      if(points)stationPointDetail(b,a,z,points,rows,draw)
      // Seal the web where two single bores enter the common chamber.
      const d=st.d-c.dir*(u>under72?under72:westBox)
      if(a<=d&&d<=z)b.box('liner',d,(right(d)+left(d))/2,2.146,
        right(d)-left(d)-2*width(d)+.03,5.18,.23,0x655e56)
    }
    pair()
    if(u<=st.half)b.grade(d=>lex63Height(site,at(d)),pair)
    return true
  }

  const single=(power:number,provision?:Axis)=>{
    draw(zero,power)
    chamber(b,a,z,zero,zero,width,provision)
  }
  const branch=u>=westEnd&&u<=eastEnd
  const power=branch?-st.side:1
  // Once the T pair has fanned out, the unused Second Avenue provision
  // opens on the south wall only, outside the eastbound track.
  const passage=!site.q&&u>eastEnd?
    (d:number)=>mix(width(d),proportions(c).side,smoothstep(eastEnd,378,at(d))):undefined
  single(power,c.dir<0?passage:undefined)
  b.onRail(d=>lex63Return(c,site,d),()=>single(branch?power:-1,c.dir>0?passage:undefined))
  if(branch)for(const dir of [c.dir,-c.dir]){
    const other=(d:number):Frame=>lex63Partner(c,site,d,dir)
    b.onRail(other,()=>{
      single(st.side)
      const cap=st.d-c.dir*(u<0?westEnd+.12:eastEnd-.12)
      if(a<=cap&&cap<z)b.box('rubber',cap,0,2.16,4.36,5.16,.15,0x0c0b0b)
    })
  }
  return true
}
