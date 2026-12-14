import type {Batch} from './geometry.ts'
import {willetsDistance} from '../nyc-flushing.ts'
import {streetHeight} from '../nyc-land.ts'
import {interval} from './tunnels.ts'

// NYCDOT BIN 2240507. 809 ft western viaduct, 307 ft former bascule
// and 284 ft eastern viaduct. Station zero is the middle of Willets Point.
const center=646,foot=.3048,west=center-307*foot/2,east=center+307*foot/2
const left=west-809*foot,right=east+284*foot
const gray=0x717c78,ink=0x465554,chord=0x5e706a
export const bridgePiers=[
  ...Array.from({length:16},(_,i)=>left+(west-left)*i/16),west,east,
  ...Array.from({length:6},(_,i)=>east+(right-east)*(i+1)/6)
]
export const bascule=(u:number)=>u>west-2&&u<east+2

/** Lower level, in a Batch already following the road. The upper level
 * uses the same three rails, walkways and signal system as the line. */
export function rooseveltDeck(b:Batch,a:number,z:number,axis:(d:number)=>number){
  const c=b.course,mark=a+c.dir*willetsDistance(c,a)
  const by=(u:number)=>mark-u*c.dir
  b.sweep('cement',a,z,[[-14.4,.09],[-14.4,-.47],[14.4,-.47],[14.4,.09]],0xb3ab9d,3,3,axis)
  for(const k of [-1,1]){
    const side=(d:number)=>axis(d)+k*14.23
    b.sweep('cement',a,z,[[-.23,.106],[-.23,.46],[.16,.46],[.16,-.35]],0xa6a29b,2,3,side)
    b.sweep('column',a,z,[[-.087,1.39],[-.087,1.465],[.087,1.465],[.087,1.39]],gray,2,3,side)
    b.sweep('column',a,z,[[0,.91],[0,.949]],gray,2,3,side)
    interval(a,z,2.24,d=>b.box('column',d,side(d),.901,.099,1.02,.113,ink))
    // Bike lanes between the parapet and the curb. Stop paint at the
    // approach slabs, where the streetscape resumes.
    const line=(d:number)=>side(d)-k*.4
    b.sweep('paint',a,z,[[0,.204],[-1.27*k,.204]],0x557e72,2,3,line)
    b.sweep('paint',a,z,[[-1.277*k,.204],[-1.35*k,.204]],0xcac7b8,2,3,line)
    for(const x of [5.24,10.07,13.88]){
      b.sweep('column',a,z,[[-.071,-.44],[-.071,-1.09],[-.23,-1.09],[-.23,-1.18],
        [.23,-1.18],[.23,-1.09],[.071,-1.09],[.071,-.44]],chord,2,3,d=>axis(d)+k*x)
    }
    interval(a,z,3.48,d=>b.box('column',d,axis(d)+k*13.88,-.788,.46,.627,.091,ink))
  }
  // The abutments are solid. Steel bents step down to the tidal flats.
  // The two massive bascule seats straddle both Van Wyck carriageways.
  for(const u of bridgePiers){
    const d=by(u)
    if(d<a||d>=z)continue
    const mid=axis(d),depth=b.frame(d).y+1.85
    const end=u===left||u===right,seat=u===west||u===east
    if(seat||end){
      const length=seat?8.8:2.36
      b.box('cement',d,mid,-(depth+1.06)/2,seat?25:28,depth-1.06,length,0x898372)
      b.box('cement',d,mid,-1.285,28.74,.603,length+.47,0xada599)
      for(const k of [-1,1])b.box('cement',d,mid+k*12.81,-depth/2,1.5,depth,length+.18,0x928c80)
    }else{
      b.box('column',d,mid,-1.51,28.46,.71,.75,chord)
      for(const k of [-1,1]){
        const x=mid+k*10
        b.box('cement',d,x,-depth+1.93,2.74,3.87,3.1,0x969185)
        b.box('column',d,x,-(depth+1.53)/2,.77,depth-1.51,.78,chord)
        b.box('column',d,x,-1.87,1.114,.353,1.034,ink)
        b.rod('column',b.coord(d,x,-3.71),b.coord(d,x-k*2.48,-1.72),.17,chord,.38)
      }
    }
  }
  // Columns and diagonals between road and rail on the closed leaves.
  // Link them at track height, keeping the full road envelope clear.
  for(let i=0;i<=10;i++){
    const d=by(west+(east-west)*i/10)
    if(d<a||d>=z)continue
    const mid=axis(d),top=-streetHeight(c,d)-1.23
    b.box('column',d,mid,top,19.1,.66,.42,ink)
    for(const k of [-1,1]){
      const x=mid+k*9.14
      b.box('column',d,x,top*.5,.398,top,.467,chord)
      b.box('cement',d,x,.321,.812,.658,.871,0x928f89)
      if(i===10)continue
      const next=by(west+(east-west)*(i+1)/10)
      b.rod('column',b.coord(d,x,i%2?top:.33),
        b.coord(next,axis(next)+k*9.14,i%2?.33:-streetHeight(c,next)-1.23),.174,chord,.42)
    }
  }
}
