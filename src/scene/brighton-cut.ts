// Common construction for the four-track Brighton cut. Distances in
// each station run north along the centre of the two express roads.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import {streetHeight} from '../nyc-land.ts'
import {cutRise,type CutStop} from '../nyc-brighton-cut.ts'
import {random,type Batch} from './geometry.ts'
import {avenue,roomFrame,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {member} from './outdoor-frame.ts'
import {tree} from './streetscape.ts'
import {paving} from './curbs.ts'
import {asphalt} from './sheepshead-street.ts'
import {parkedCar} from './parked-car.ts'
import {along} from './sheepshead-embankment.ts'
import {green,silver} from './sheepshead-plan.ts'
import type {Lookout} from './nyc-lookouts.ts'

export const sandstone=0xc6bba1,dark=0x44423c,steel=0x3b544a,blue=0x2a596e
const rust=0x764d39,concrete=0x918a7c
export const deck=avenue(0)
export const atStreet=(id:CutStop)=>avenue(cutRise[id])
export type Bridge={d:number;slope:number;road:number;walk:number;length?:number}
export const bridgeAxis=(q:Bridge,h:number)=>roomFrame(0,q.d,h,Math.PI/2-Math.atan(q.slope))

// Wing walls follow the diverging locals at either end. Near the stop
// the two outside rails sit below the full floor of a side platform.
export function excavation(state:Layout,b:Batch){
  const {axis,id,ctx}=state.main
  const {a,z}=ctx[0].plan,half=(z-a)/2,H=cutRise[id as CutStop]
  const island=ctx[0].deck.island,local=id==='D27'?11.537:11.49
  along(state,b,s=>{
    const {lo,hi,edge,rail}=s
    const wall=(d:number)=>{
      const p=Math.min(1,Math.max(0,(Math.abs(d)-half)/18.77))
      return island?edge(d):local+(edge(d)-local)*p
    }
    const level=(d:number)=>{
      const t=Math.max(0,Math.min(1,(Math.abs(d)-half)/24))
      return H+(streetHeight(b.course,axis.d+axis.c*d)+rail-H)*t
    }
    const w=wall(0)
    b.sweep('stone',-half,half,[[-w,rail-.394],[w,rail-.394]],0x918070,2.61)
    for(const k of directions){
      const x=(d:number)=>{
        if(id==='D27'&&k<0&&d< -81.061&&d> -151.37){
          // Follow the outside wall of the separate Woodruff passage.
          const pad=Math.min(1,(-81.061-d)/5.343,(d+151.37)/22.051)
          return -wall(d)*(1-pad)-15.212*pad
        }
        return k*wall(d)
      }
      b.grade(d=>level(d)-H,()=>b.sweep(exteriorSkin(b,'concrete'),lo,hi,[[0,rail-.898,.44],[0,.752,.69],[0,H-.319,.91],
        [k*.167,H-.173],[k*.167,H-.095]],0xb1a795,2.425,1.292,x))
      b.grade(d=>level(d),()=>{
        b.sweep('cement',lo,hi,[[-k*.133,-.289],[-k*.133,-.127],[k*.522,-.127],[k*.523,-.44]],
          sandstone,2.314,1.358,x)
        b.sweep('bed',lo,hi,[[k*.386,-.151],[k*33.43,-.151]],0x837b69,2.82,1.518,x)
      })
      const n=Math.ceil((hi-lo)/5.86)
      for(let i=0;i<n;i++){
        const d=lo+(hi-lo)*(i+.48)/n,H=level(d)
        b.box('cement',d,x(d),H/2+rail/2-.389,.367,H-rail+.192,.372,concrete)
        b.box('cement',d,x(d),H-.433,.429,.327,.54,sandstone)
        if(!island)continue
        const u=x(d)-k*.154
        b.pole('column',d,u,(H+rail-.439)/2,.068,H-rail-.641,dark)
        for(const h of [.164,1.582,2.913])b.pole('steel',d,u,h,.092,.067,silver)
      }
      if(island)for(let i=0;i<4;i++)
        b.sweep('column',lo,hi,[[-k*.21,.31+i*.127],[-k*.264,.359+i*.127],[-k*.214,.408+i*.127]],
          dark,1.596,1.221,x)
      // Approach wire above the end returns. At platform level the
      // station's own fencing and steelwork occupy these locations.
      for(const [a,z] of [[lo,-half],[half,hi]]){
        b.grade(d=>level(d),()=>{
          b.sweep(exteriorSkin(b,'wire'),a,z,[[0,-.114],[0,1.566]],dark,1.87,1.447,x)
          b.sweep('column',a,z,[[0,1.537],[k*.052,1.519],[k*.05,1.608]],steel,1.7,1.251,x)
          for(let d=a+.117;d<z;d+=2.591)b.pole('column',d,x(d),.737,.041,1.761,steel)
        })
      }
      const rng=random(376441+k*245)
      for(let d=lo+6.212;d<hi-2.121;d+=8.753+rng()*6.42){
        if(Math.abs(d)<half+8.32)continue
        const p=b.coord(d,x(d)+k*(4.917+rng()*2),level(d)-.146)
        tree(b,p.x,p.y,p.z,6.995+rng()*4.487,rng,'mid',8.714)
      }
    }
  })
}

// The curb is level on each bridge. The steep diagonal of Foster and
// Newkirk Avenues, in particular, remains visible across the cut.
export function bridge(state:Layout,b:Batch,q:Bridge,id:CutStop,publicWalk=false){
  const {road,walk,length=46.32}=q,H=cutRise[id]
  const axis=bridgeAxis(q,H),w=road+walk
  run(state,b,axis,()=>{
    asphalt(b,-length,length,-road,road,-.129)
    b.box('cement',0,0,-.333,w*2,.348,length*2,concrete)
    for(const k of directions){
      const edge=k*w
      b.sweep(paving(b.kit),-length,length,[[k*road,0],[edge,0]],0xbebaa8,1.924)
      b.box('cement',0,k*road,-.076,.138,.151,length*2,0xbbb3a8)
      b.box('column',0,edge,-.336,.219,.542,32.187,steel)
      for(const y of [-.077,-.582])
        b.box('column',0,edge,y,.339,.061,32.214,green)
      for(let i=-15;i<=15;i++){
        b.box('column',i*1.037,edge,-.313,.329,.455,.047,steel)
        for(const h of [-.176,-.488])b.box('steel',i*1.037,edge+k*.169,h,.029,.038,.054,rust)
      }
      b.box('paint',0,k*.071,-.12,.066,.012,2*length,0xd1a851)
      for(let j=0;j<4;j++){
        const d=k*(20.21+j*6.384)
        parkedCar(b,d,k*(road-1.149),-.129,b.frame(d).yaw+(k>0?0:Math.PI),
          [0x534244,0xa69c87,0x354858,0x205049][j],j===1,.61,true)
      }
      if(publicWalk)state.rooms.push(box(axis,-19.74,19.74,k*(road+.024),edge))
    }
    for(let i=-2;i<=2;i++){
      const x=w*i/3
      b.box('column',0,x,-.53,.232,.222,31.817,steel)
      b.box('column',0,x,-.617,.32,.06,31.841,green)
    }
  })
}

export function column(b:Batch,d:number,x:number,h:number,paint=green){
  for(const s of directions)b.box('column',d,x+s*.067,h*.5,.033,h,.183,paint)
  b.box('column',d,x,h*.5,.122,h,.058,paint)
  for(const [y,w,t] of [[.107,.217,.208],[.251,.245,.079],[h-.183,.196,.309],[h-.069,.239,.113]])
    b.box('column',d,x,y,w,t,w+.076,paint)
  for(const k of directions)
    member(b,'column',b.coord(d,x,h-.551),b.coord(d+.514*k,x,h-.082),.101,.126,paint)
}

export function cutViews(c:Course,st:Platform){
  const {a,z,decks,rails}=section(st),deck=decks.find(d=>!d.opposite)!
  const k=-c.dir,mid=(rails[0]+rails.at(-1)!)/2
  const id=st.nyc!.id as CutStop
  const yaw=({D27:10.4,D28:12.99,D29:-6.29,D30:-8.24,D31:-8.13})[id]
  const side=Math.sign(k*((deck.left+deck.right)/2-mid))
  function view(name:string,d:number,x:number,q:number,v:number,tilt:number,fov:number,h=cutRise[id]):Lookout{
    const bearing=(360+yaw+Math.atan2(v-x,q-d)*180/Math.PI)%360
    return {name,offset:(a+z)/2-st.d+k*d,x:mid+k*x,height:h,bearing,tilt,fov}
  }
  return {id,yaw,side,view}
}
