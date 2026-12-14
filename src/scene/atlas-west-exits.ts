import type {BayContext,Opening} from './nyc-bay.ts'
import {center} from './atlas-sas-layout.ts'
import {rect} from './atlas-deep-layout.ts'
import {northLength,passageWidth,southLength} from './atlas-west-roof.ts'
import {hall} from './atlas-stack-bank.ts'
import {registerFlight,registerLevel} from './atlas-levels.ts'
import {hanger,pier} from './atlas-service-hall.ts'
import {porcelain} from './bmt-ceramic.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'
import {PI} from './geometry.ts'

const width=passageWidth,green=0x194a39
const rampRise=4.138

// Leave a signed opening in the headwall at each end of each island.
function neck(ctx:BayContext,at:number,x:number,dir:number,street:string,accessible:boolean){
  const {f,b,deck}=ctx
  const half=(deck.right-deck.left)*.5
  const key=gateArrow(b,street,0,accessible)
  hanger(ctx,at-dir*.591,x,f+3.133,dir,key,2.537)
  for(const side of [-1,1]){
    const u=x+side*(width/2-.037)
    const trim=half-width/2
    b.box('column',at,u,f+1.564,.147,3.129,.226,green)
    b.box('cement',at,u,f+.101,.197,.202,.251,0x4e4e47)
    b.box('cement',at,x+side*(half-trim/2),f+1.662,trim,3.327,.21,0x827f72)
    b.box('paint',at-dir*.114,x+side*(half-trim/2),f+2.221,trim,.112,.037,green)
    for(const t of [.098,.671,1.112]){
      b.box('paint',at-dir*.129,x+side*(half-trim/2),f+t,trim,.056,.049,0xe2bb4b)
    }
    b.box('column',at-dir*.129,x+side*(half-.064),f+.568,.068,1.13,.052,0x7d7560)
  }
  registerLevel(ctx,0,[rect(at-dir*2,at,x-width/2+.236,x+width/2-.236)])
}

function southRamp(ctx:BayContext,x:number,at:number,s:number){
  const {b,f,openings}=ctx
  const w=width/2,end=at+s*southLength
  const gate='W 3 St & 6 Av'
  neck(ctx,at,x,s,gate,true)
  const o:Opening={...rect(at,end,x-w,x+w),opening:'up',rise:rampRise,ascent:s,ramp:true}
  openings.push(o)
  registerFlight(ctx,o,0,rampRise,t=>t/southLength)
  const clear=3.082
  const tile=porcelain(b),add=b.frame(at).y-b.course.frame(at).y
  b.grade(d=>add+(d-at)*s*rampRise/southLength,()=>{
    const {a,z}=o
    b.sweep('cement',a,z,[[x-w,f-.214],[x-w,f],[x+w,f],[x+w,f-.214]],0x9d988c,1.524,.616)
    b.sweep('cement',a,z,[[x-w,f+clear],[x+w,f+clear]],0xbab4a5,1.829,.616)
    for(const k of [-1,1]){
      const edge=x+k*w
      b.sweep(tile,a,z,[[edge,f,.622],[edge,f+1.614,1.27],[edge,f+clear]],0xebe9db,1.8288,.616)
      b.sweep('liner',a,z,[[edge+k*.028,-.41-rampRise],[edge+k*.028,f+clear]],0x595754,1.524,.616)
      for(const [h,t,c] of [[.133,.266,0x3a3d3a],[2.238,.153,green],[2.389,.029,green]]){
        b.sweep('paint',a,z,[[edge-k*.015,f+h-t/2],[edge-k*.015,f+h+t/2]],c)
      }
      const u=edge-k*.133
      for(const h of [.7,.978])b.pipe('steel',a,z,u,f+h,.032,0xbabab5)
      for(const d of [a,z])for(const h of [.7,.978]){
        b.box('steel',d,u+k*.061,f+h,.148,.058,.057,0xc2b18d)
        b.box('steel',d,u+k*.104,f+h,.041,.139,.148,0x9a8c6c)
      }
      for(let d=a+.242;d<z;d+=1.524){
        b.box('steel',d,u+k*.065,f+.671,.144,.056,.064,0xbabab5)
        b.box('steel',d,u+k*.032,f+.817,.053,.306,.056,0xbabab5)
      }
    }
    for(let d=a+.404;d<z-.262;d+=1.524){
      b.box('cement',d,x,f+clear-.078,width,.175,.146,0x969085)
      b.box('column',d,x,f+clear-.191,.351,.105,1.538,0x666460)
      for(const k of [-1,1])b.box('lamp',d,x+k*.073,f+clear-.253,.106,.052,1.467,0xfffce7)
    }
  })
}

function upperHall(ctx:BayContext,front:number,mid:number){
  const {b,f,north:k,plan}=ctx
  const h=f+rampRise,y=h+3.172
  const blocks=[]
  for(const deck of plan.decks){
    const u=center(deck.left,deck.right)
    const up=(u-mid)*k>0
    const title=up?'Uptown, The Bronx & Queens':'Downtown & Brooklyn'
    const key=towardTransfer(b,title,'ACEBDFM',true)
    // The doors in the transverse return frame the two long ramps.
    // On the paid side the service board points down the correct ramp.
    hanger(ctx,front-k*.564,u,y,k,key,2.683)
    const out=gateArrow(b,'W 3 St & 6 Av',-1,true)
    b.face(out,front-k*.509,u,y-.653,2.683,.373,k>0?PI:0)
    for(const offset of [1.225,7.721]){
      const d=front-k*offset
      const x=mid+(up?k:-k)*3.311
      pier(ctx,d,x,h,y,green)
      blocks.push(rect(d-.163,d+.163,x-.156,x+.156))
    }
  }
  // Two back-to-back direction boards in the cross passage and a
  // concrete curb along the blind end below the dark green tile stripe.
  const x=mid-k*9.207,d=front-k*5.205
  const toGates=(arrow:number)=>gateArrow(b,'W 3 St & 6 Av',arrow,true)
  hanger(ctx,d,mid,y,k,toGates(1),2.418)
  b.face(toGates(-1),d+k*.054,mid,y-.653,2.418,.373,k>0?PI:0)
  b.box('base',d,x-k*.071,h+.089,.229,.178,10.41,0x3b3932)
  for(const u of [-2.13,2.13]){
    b.box('base',front-k*10.286,mid+u,h+.121,4.257,.242,.184,0x3b3932)
  }
  registerLevel(ctx,rampRise,[],blocks)
}

export function westExits(ctx:BayContext){
  const {north,deck,plan,station}=ctx
  const half=station.st.half
  const x=center(deck.left,deck.right)
  const street='Waverly Pl & 6 Av'
  const at=deck.d+north*half
  const l=x-width/2,r=x+width/2
  neck(ctx,at,x,north,street,false)
  hall(ctx,0,half,half+northLength,l,r,[{l,r}],[],{dir:1,street})
  // A short marker records the flat exit for the hanging direction
  // boards. The gates themselves constrain the walk in the room beyond.
  ctx.openings.push({a:at-.045,z:at+.045,l,r,ramp:true,opening:'up'})
  southRamp(ctx,x,deck.d-north*half,-north)
  if(!deck.opposite)return
  const portals=plan.decks.map(d=>{
    const u=center(d.left,d.right)
    return {l:u-width/2,r:u+width/2}
  })
  const mid=center(plan.left,plan.right)
  const from=-half-southLength
  hall(ctx,rampRise,from-10.41,from,mid-9.362,mid+9.362,[],portals,
    {side:north,street:'W 3 St & 6 Av',lift:'EL333',lanes:6})
  upperHall(ctx,deck.d+north*from,mid)
}
