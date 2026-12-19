// Lexington Av at 125 St. The Jerome and Pelham roads share two levels,
// separate around the descending express, then enter four river tubes.
import type {Course} from '../course.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {tubeAt} from '../nyc-tubes.ts'
import {lex125,lex125At,lexChain,lexBox,lexFly,lexFork,lexLevel,lexMouth,
  lexOffset,lexRoads,lexScissors,lexX,eastHarlem,localJoin,southFork,southLink,upperFly,upperLink,
  spur,type LexRoad} from '../nyc-lex125.ts'
import type {Batch} from './geometry.ts'
import type {DrawRail} from './way.ts'
import {irtBore,irtSize} from './irt-bore.ts'
import {stopBeam} from './nyc-junction.ts'
import {turnoutGear} from './nyc-points.ts'

// At the transition from a wide chamber to separate bores, close only
// the area between the outside faces of the two running passages.
const partitions:[number,LexRoad[]][]=[
  [lexFork.z,['J1','P2']],[lexFork.z,['P3','J4','L3']],[lexFly.a,['P3','L3']],
  [lexBox.a,['J1','J4']],[lexBox.z,['J1','J4']],
  [-eastHarlem.upper,['P3','L4B','J4']],[-eastHarlem.lower,['L1S','J1','P2']],
  [-upperFly.a,['P3','L4B']],[-localJoin.a,['L1S','P2']],
  [-eastHarlem.express,['J1','J4']],[-eastHarlem.local,['P2','P3']],[-eastHarlem.spread,['P2','P3']],
  [-eastHarlem.end,['P2','J1']],[-eastHarlem.end,['J4','P3']]
]

export function lex125Cuts(c:Course,a:number,z:number,cuts:number[]){
  const p=lex125(c)
  if(!p)return
  for(const u of [lexFork.a,lexFork.z,lexFly.a,lexBox.a,lexScissors.a,lexScissors.z,lexFly.z,lexBox.z,lexMouth,
    -southFork.a,-southLink.a,-southFork.z,-upperLink.a,-upperLink.z,-spur.a,-spur.z,-upperFly.a,
    -localJoin.a,-localJoin.z,...Object.values(eastHarlem).map(t=>-t)]){
    const d=p.d-u*p.dir
    if(d>a&&d<z)cuts.push(d)
  }
}

type Axis=(d:number)=>number
export function lex125Section(b:Batch,a:number,z:number,draw:DrawRail){
  const mid=(a+z)/2,p=lex125At(b.course,mid)
  if(!p)return false
  const k=p.dir,s=(d:number)=>lexChain(p,d),u=s(mid)
  const x=(r:LexRoad)=>(d:number)=>lexOffset(p,s(d),r)
  for(const [mark,roads] of partitions){
    const d=p.d-k*mark
    if(d<a||d>z||d===z&&mark!==-eastHarlem.end)continue
    const y=lexLevel(p,mark,roads[0]),h=irtSize.roof+.42
    for(let i=1;i<roads.length;i++){
      const one=lexOffset(p,mark,roads[i-1]),two=lexOffset(p,mark,roads[i])
      const width=Math.abs(one-two)-2*irtSize.half,center=(one+two)/2
      if(width<=0)continue
      b.box('cement',d,center,y+2.12,width+.026,h,.23,0x77695b)
      if(width<.4)continue
      for(const side of [-1,1]){
        const edge=center+side*(width/2-.078)
        b.box('column',d,edge,y+2.12,.152,h,.324,0x544438)
        for(let i=0;i<3;i++)b.box('paint',d,edge,y+.827+i*.29,.117,.102,.33,0xcdb478)
      }
    }
  }
  const mouth=p.d-k*lexMouth
  if(mouth>=a&&mouth<=z){
    const radius=tubeAt(b.course,mouth)!.radius
    for(const r of lexRoads)for(const side of [-1,1]){
      const edge=lexOffset(p,lexMouth,r)+side*(irtSize.half+radius)/2
      b.box('cement',mouth,edge,2.12,radius-irtSize.half+.023,irtSize.roof+.42,.217,0x695e51)
    }
  }
  const room=(west:LexRoad,east:LexRoad,tracks:()=>void)=>b.grade(
    d=>lexLevel(p,s(d),west),()=>{
      irtBore(b,a,z,x(west),x(east),false)
      tracks()
    })
  const single=(r:LexRoad,feed:number)=>room(r,r,()=>
    draw(x(r),feed*k,false,r==='L3'||r==='L1S'||r==='L4B'?'service':'running'))
  const connect=(points:typeof lexFork,from:Axis,to:Axis,route:Axis,lead:boolean,trail:boolean,active=false)=>{
    const dir=k*Math.sign(u)
    const start=p.d-dir*points.a,end=p.d-dir*points.z,use=active?'running':'service'
    draw(route,0,true,use)
    if(start<end)turnoutGear(b,a,z,start,end,from,to,route,lead,trail,true,use)
    else turnoutGear(b,a,z,end,start,to,from,route,trail,lead,true,use)
  }
  if(u<0){
    const t=-u,{upper,lower,express,local,spread}=eastHarlem
    const uptown=x('P3'),downtown=x('P2'),east=x('J4'),west=x('L1S'),pocket=x('L4B')
    if(t<lower){
      room('L1S','P2',()=>{
        draw(west,k,false,t<southFork.a?'running':'service')
        draw(downtown,-k)
        if(t<southFork.a)return
        if(t>southFork.z){draw(x('J1'),0);return}
        const center=(d:number)=>k*(lexX(p,-southFork.z,'J1')-lexX(p,s(d),p.own))
        connect(southFork,west,center,x('J1'),true,true,true)
        if(t>southLink.a)connect(southLink,downtown,center,
          d=>mix(downtown(d),center(d),pointProgress(southLink,-s(d))),true,false)
      })
    }else if(t<express)single('J1',1)
    else room('J1','J4',()=>{
      draw(x('J1'),k)
      draw(east,-k)
    })
    if(t<upper){
      room('P3','J4',()=>{
        draw(uptown,k)
        draw(east,-k)
        if(t>=spur.a){
          draw(pocket,0,false,'service')
          const d=p.d+k*spur.a
          if(Math.abs((k>0?a:z)-d)<.001)stopBeam(b,d,-k,pocket(d))
        }
        if(t>upperLink.a&&t<upperLink.z)connect(upperLink,east,pocket,
          d=>mix(east(d),pocket(d),pointProgress(upperLink,-s(d))),true,true)
      })
    }else if(t<express)single('J4',-1)
    // The ordinary local station kit owns 116 St and both approach
    // walls. Through trains remain in their own two-track room below.
    if(t>=local&&t<spread)return p.own==='J1'||p.own==='J4'
    if(t>=upper){
      if(t<upperFly.a){
        single('P3',1)
        single('L4B',-1)
      }else if(t<spur.z)room('P3','L4B',()=>{
        draw(uptown,k)
        connect({a:upperFly.a,z:spur.z},pocket,uptown,pocket,false,true)
      })
      else single('P3',-1)
    }
    if(t>=lower){
      if(t<localJoin.a){
        single('P2',-1)
        single('L1S',1)
      }else if(t<localJoin.z)room('L1S','P2',()=>{
        draw(downtown,-k)
        connect(localJoin,west,downtown,west,false,true)
      })
      else single('P2',1)
    }
    return true
  }
  if(u<lexFork.z){
    room('J1','P2',()=>{
      draw(x('J1'),k)
      draw(x('P2'),-k)
    })
    room('P3','L3',()=>{
      draw(x('P3'),k)
      draw(x('L3'),-k,false,u<lexFork.a?'running':'service')
      if(u<lexFork.a)return
      // The two facing points meet in the center. There is no stock
      // track down the middle until both legs reach it.
      const center=(d:number)=>-k*lexX(p,s(d),p.own)
      const west=x('P3')
      connect(lexFork,x('L3'),center,x('J4'),true,false,true)
      connect(lexFork,west,center,d=>mix(west(d),center(d),pointProgress(lexFork,s(d))),true,false)
    })
    return true
  }
  if(u>=lexBox.a&&u<lexBox.z){
    room('J1','J4',()=>{
      const one=x('J1'),four=x('J4')
      draw(one,k)
      draw(four,-k)
      if(u<lexScissors.a||u>lexScissors.z)return
      for(const [from,to] of [[one,four],[four,one]])
        connect(lexScissors,from,to,d=>mix(from(d),to(d),pointProgress(lexScissors,s(d))),true,true)
    })
  }else{
    single('J1',1)
    single('J4',-1)
  }
  single('P2',1)
  if(u<lexFly.a){
    single('P3',1)
    single('L3',-1)
  }else if(u<lexFly.z){
    // One upper chamber throughout the merge above the lower scissors.
    room('P3','L3',()=>{
      const local=x('P3'),east=x('L3')
      draw(east,-k,false,'service')
      connect(lexFly,local,east,local,false,true,true)
    })
  }else single('P3',-1)
  return true
}
