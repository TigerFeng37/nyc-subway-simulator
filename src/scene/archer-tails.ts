// Storage east of Jamaica Center. The elevated side walks, central
// drainage and narrow equipment bays are independent of the island.
import {ArcherEnd} from '../nyc-archer.ts'
import {levelRise} from '../nyc-grades.ts'
import {mix,smoothstep} from '../lines.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {slab} from './nyc-cut-cover.ts'
import {stopBeam} from './nyc-terminal-track.ts'
import {interval,tunnelHalo,tunnelLight} from './tunnels.ts'

type Axis=(d:number)=>number
type Draw=(a:number,z:number,x:Axis,power:number)=>void
const roof=4.595,bed=-.389,foot=1.085
const west=38.12,east=47.62,inner=-6.945,outer=-8.39
const opening=(end:ArcherEnd,forward:number)=>end.station(forward,(inner+outer)/2)
const concrete=0x898881,rail=0xc09b48
const sides=[-1,1]

function serviceStair(b:Batch,end:ArcherEnd){
  const {edge,k}=end
  const at=(d:number)=>edge+k*opening(end,d),steps=31,rise=-levelRise('G05','lower')
  const tread=(east-west)/steps
  for(let i=0;i<steps;i++){
    const d=at(west+(i+.5)*tread)
    const x=end.relative(d,(inner+outer)/2)
    const y=foot-rise*(i+.5)/steps
    b.box('cement',d,x,y-.126,1.481,.252,tread+.031,0x908d83)
    b.box('steel',d+k*(tread*.5-.026),x,y,1.435,.011,.052,i%5===0?rail:0x6d6b62)
  }
  for(const side of [inner,outer]){
    for(let i=0;i<=8;i++){
      const s=west+(east-west)*i/8,d=at(s),x=end.relative(d,side),y=foot-rise*i/8
      b.pole('steel',d,x,y+.433,.024,1.131,rail)
      if(i===8)continue
      const z=at(s+(east-west)/8)
      for(const h of [.573,1.011])
        b.rod('steel',b.coord(d,x,y+h),b.coord(z,end.relative(z,side),y+h-rise/8),.041,rail)
    }
  }
}

function section(b:Batch,end:ArcherEnd,upper:boolean,a:number,z:number,draw:Draw){
  const {edge,k}=end
  const s=(d:number)=>(d-edge)*k,mid=s((a+z)/2)
  if(mid<0||mid>end.length)return
  const road=(side:number):Axis=>d=>end.tracks(d)[side<0?1:0]
  const walk=(side:number):Axis=>d=>road(side)(d)+side*1.968
  const wall=(side:number):Axis=>d=>{
    const usual=road(side)(d)+side*(side===-k&&upper?3.367:3.043)
    if(side!==-k||s(d)>73)return usual
    const extend=smoothstep(0,34,s(d))*(1-smoothstep(50,73,s(d)))
    return mix(usual,end.relative(d,-8.945),extend)
  }
  const left=wall(-1),right=wall(1)
  const pit=mid>37&&mid<49&&mid>opening(end,west)&&mid<opening(end,east)
  const lo:Axis=d=>end.relative(d,k>0?outer:inner)
  const hi:Axis=d=>end.relative(d,k>0?inner:outer)
  function deck(y:number,key:string,color:number,l:Axis,r:Axis,open:boolean){
    const surface=(p:Axis,q:Axis)=>slab(b,a,z,p,q,y,key,color,2.72,1.49)
    if(open&&pit){
      surface(l,lo)
      surface(hi,r)
    }else surface(l,r)
  }
  deck(bed,'bed',0x504d48,left,right,upper)
  deck(roof,'liner',upper?0x8a8b80:0x77756e,left,right,!upper)
  if(upper&&pit&&a<=edge+k*(west+1)&&z>edge+k*(west+1))serviceStair(b,end)
  const sideArm=mid<120
  for(const side of sides){
    const face=wall(side),path=walk(side)
    draw(a,z,road(side),mid>end.length-3.57?0:side)
    b.sweep('liner',a,z,[[0,bed,.37],[0,1.233,.56],[0,3.335],[0,roof,.56]],concrete,2.674,1.46,face)
    b.sweep('cement',a,z,[[0,bed,.44],[0,foot,.67]],0x83827a,2.371,1.65,path)
    deck(foot,'cement',0x858477,side<0?face:path,side>0?face:path,upper&&side===-k)
    for(const h of sideArm?[1.351,1.493,1.578,3.268,3.415]:[1.378,3.393])
      b.sweep('rubber',a,z,[[0,h-.036],[-side*.074,h-.031],[-side*.081,h+.027],[0,h+.041]],0x2d2c2b,1.073,1.82,face)
    if(upper&&side===-k&&mid<74){
      b.sweep('paint',a,z,[[0,foot+.005],[side*.092,foot+.005]],rail,1,1.39,path)
      for(const h of [1.626,2.161])b.sweep('steel',a,z,[[0,h-.02],[-k*.039,h-.019],[-k*.041,h+.023],[0,h+.023]],rail,1.93,1.42,path)
      interval(a,z,1.608,d=>b.pole('steel',d,path(d),1.608,.023,1.146,rail),edge)
    }
    interval(a,z,sideArm?4.572:9.144,d=>{
      const u=face(d)-side*.149
      b.box('column',d,u,2.832,.143,3.573,.164,0x585951)
      b.box('steel',d,u,3.168,.354,.052,.131,0x635e52)
    },edge)
  }
  // Alternating work lights on the catwalk. The electrical room occupies
  // the opposite bench from the steps, clear of both running envelopes.
  interval(a,z,sideArm?9.144:18.288,(d,i)=>{
    const side=i%2?k:-k,face=wall(side),u=face(d)-side*.31
    const color=tunnelLight(Math.abs(i))
    b.box('steel',d,u,3.078,.273,.243,.366,0x444440)
    b.box('lamp',d,u-side*.119,3.092,.174,.131,.294,color)
    b.face('tunnel-halo',d,u-side*.223,3.092,3.151,1.948,-side*HALF,color)
    for(const k of sides)b.face('tunnel-halo',d+k*.196,u,3.033,1.985,1.746,k>0?Math.PI:0,color)
    b.face('tunnel-halo',d,u-side*1.648,bed+.041,5.83,8.04,0,color,-HALF)
    b.face('tunnel-halo',d,u-side,roof-.019,3.612,4.672,0,color,HALF)
    if(upper&&side===k&&s(d)>83&&s(d)<119){
      const x=u+side*.177
      b.box('column',d,x,2.264,.202,2.342,1.498,0x282c28)
      b.box('steel',d,x-side*.138,2.223,.088,2.231,1.332,0x657873)
      for(let j=0;j<9;j++)b.box('rubber',d,x-side*.187,1.328+.049*j,.024,.026,.733,0x24312e)
      b.box('steel',d-k*.48,x-side*.23,2.066,.097,.195,.042,0xbebcac)
      b.box('paint',d,x-side*.193,2.728,.022,.241,.435,0xdbd6b9)
    }
  },edge)
  interval(a,z,6.096,d=>{
    const u=(road(-1)(d)+road(1)(d))/2
    b.box('cement',d,u,2.111,.406,5.093,.526,concrete)
    b.box('steel',d,u,roof-.162,1.09,.345,.942,0x6a6960)
    b.box('rubber',d,u,.459,.434,1.681,.554,0x383734)
  },edge)
}

export function archerTail(b:Batch,end:ArcherEnd,upper:boolean,a:number,z:number,draw:Draw){
  tunnelHalo(b)
  const cuts=[a,z]
  for(const u of [opening(end,west),opening(end,east),74,120,end.length-3.57,end.length]){
    const d=end.edge+end.k*u
    if(a<d&&d<z)cuts.push(d)
  }
  cuts.sort((x,y)=>x-y)
  for(let j=1;j<cuts.length;j++)if(cuts[j]-cuts[j-1]>.0001)
    section(b,end,upper,cuts[j-1],cuts[j],draw)
}

// The secondary floor is part of the station batch. It shares the same
// origin but cannot follow the primary line around the other corner.
export function otherArcherTail(ctx:BayContext,draw:Draw){
  const {b,station:{st}}=ctx
  const upper=st.nyc!.level==='upper',end=new ArcherEnd(b.course,st)
  const d=end.edge+end.k*(upper?186:end.length)
  b.onRail(d=>end.frame(d),()=>{
    archerTail(b,end,upper,Math.min(d,end.edge),Math.max(d,end.edge),draw)
    const rails=end.tracks(d)
    if(!upper)for(const x of rails)stopBeam(b,'G05',d,x,end.k)
    b.box(upper?'rubber':'cement',d+end.k*.068,(rails[0]+rails[1])/2,2.146,rails[0]-rails[1]+6.89,5.215,.144,upper?0x141615:0x565752)
  })
}
