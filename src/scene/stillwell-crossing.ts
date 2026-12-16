import {PI,type Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {crossingSigns} from './stillwell-signs.ts'
import {stationLifts} from './paid-wells.ts'
import {facing} from './sheepshead-plan.ts'
import {member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {decks,lines,upper,overpass,blue,pearl,silver,mint} from './stillwell-platform.ts'

// The footbridge is in the open, just past the signal cabin and the
// northern edge of the three photovoltaic vaults. The lift doors on
// the outer islands face south at the platform and north on the bridge.
export function footbridge(state:Layout,b:Batch){
  const a=overpass.lift+2.451/2,z=overpass.stairs-stairRun(upper.h)/2
  const d=(a+z)/2,end=25.073,h=3.018
  state.rooms.push(box(upper,a-.441,z+.441,-end,end))
  stationLifts(state,b)
  run(state,b,upper,()=>{
    b.box('cement',d,0,-.128,2*end,.254,z-a,0xb9b29f)
    crossingSigns(b,d,false)
    const gable=(x:number)=>{
      b.box('column',d,x,h-.103,.157,.204,z-a+.216,blue)
      for(const s of directions){
        const edge=s>0?z:a
        member(b,'column',b.coord(edge,x,h),b.coord(d,x,h+.514),.172,.197,blue)
        member(b,'column',b.coord(edge,x,h-.897),b.coord(edge-s*.833,x,h-.114),.103,.154,blue)
      }
    }
    for(let j=-10;j<=10;j++){
      const x=j*end*.1
      gable(x)
      if(j%2===0)b.box('lamp',d,x,2.851,.23,.125,3.456,0xffeed1)
      b.box('steel',d,x,.003,.026,.009,z-a,silver)
    }
    for(const s of directions){
      const edge=s>0?z:a
      const arch=(t:number,x:number,y:number)=>b.coord(edge+t*(d-edge),x,h+t*.514+y)
      for(const y of [-.141,0])b.ribbon(y?'liner':'column',y?pearl:mint,14,(t,e)=>
        [arch(t,(e?1:-1)*(end+.297),y),t*2.172,e*28.41])
      b.box('column',edge,0,-.347,end*2+.477,.549,.268,blue)
      b.box('steel',edge,0,-.514,end*2+.656,.117,.341,silver)
      b.box('column',edge,0,h-.102,end*2+.636,.263,.284,blue)
      for(const x of decks){
        const sign=facing(b,d,x,s)
        if(s>0)sign.box('paint',0,0,2.451,2.795,.542,.128,0x161c21)
        sign.sign(wayfinding(b,s>0?'Manhattan':x===decks[0]?'To D platform':x===decks[3]?'To ramps & Exit':'To trains',lines[decks.indexOf(x)]),.077,0,2.45,2.742,.488,1)
      }
      // Only two south openings, each in line with an elevator car.
      let prev=-end
      const wall=(l:number,r:number)=>{
        if(r-l<.05)return
        state.blocks.push(box(upper,edge-.047,edge+.047,l,r))
        const x=(l+r)/2,n=Math.ceil((r-l)/1.193)
        b.box('column',edge,x,.423,r-l,.836,.175,blue)
        b.box('glass',edge,x,1.861,r-l,2.012,.086,0x84aca8)
        for(let i=0;i<=n;i++)b.box('column',edge,l+(r-l)*i/n,1.481,.082,2.91,.212,mint)
        for(const y of [.114,.794,1.115,2.369])b.box('column',edge,x,y,r-l,.087,.217,silver)
      }
      for(const x of s>0?decks:[decks[0],decks[3]]){
        wall(prev,x-1.33)
        prev=x+1.33
        for(const k of directions)b.box('column',edge,x+k*1.367,1.486,.136,3.014,.238,blue)
      }
      wall(prev,end)
      const x=end*s
      state.blocks.push(box(upper,a,z,x-.046,x+.046))
      b.box('column',d,x,.473,.134,.947,z-a+.377,blue)
      b.box('glass',d,x,1.918,.062,2.014,z-a+.117,0x80a39e)
      for(let j=-3;j<=3;j++)b.box('column',d+j*(z-a)/6,x,1.51,.156,3.02,.107,mint)
      for(const y of [1.04,2.44])b.box('steel',d,x,y,.172,.111,z-a+.154,silver)
      const text=s===1?'Exit via ramps':'West End'
      b.face(wayfinding(b,text,s===1?'N':'D'),d,x-s*.117,.607,2.76,.462,-s*PI/2)
    }
    // Vertical supports sit on the islands between the two tracks.
    for(const x of decks)for(const j of directions)for(const s of directions){
      const v=d+j*2.936,u=x+s*1.807
      b.box('column',v,u,-upper.h/2,.271,upper.h,.319,blue)
      b.box('steel',v,u,-upper.h+.213,.394,.425,.427,silver)
      member(b,'column',b.coord(v,u,-1.997),b.coord(v,u+s*(u*s>23?.53:1.959),-.357),.203,.178,blue)
    }
  })
}
