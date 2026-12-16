// Narrow interlocking tower in the Nereid photographs. The upper
// glazing sits behind the overhang of a four-sided standing-seam roof.
import type {Frame} from '../course.ts'
import {streetHeight} from '../nyc-land.ts'
import {wtX,wtTower,wtElevation,type Wakefield} from '../nyc-wakefield.ts'
import type {Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'

export function nereidTower(b:Batch,q:Wakefield){
  const d=q.mark-q.k*wtTower
  const h=wtElevation(b.course,d,1)
  const p=b.course.place(d,wtX(q.k,wtTower,-4.334),h)
  const dx=-q.k*p.dx,dz=-q.k*p.dz,base=streetHeight(b.course,d)-h
  const frame=(u:number):Frame=>({...p,x:p.x+u*dx,z:p.z+u*dz,dx,dz,pitch:0,yaw:Math.atan2(-dx,-dz)})
  b.onRail(frame,()=>{
    const ochre=0xb39357,trim=0xd2ad68,oil=0x56432e,sash=0x412f20
    const window=0x52534e,cap=0x9e3625
    for(const x of [-1.423,1.423])for(const a of [-1.53,1.53]){
      b.box('column',a,x,base/2,.356,-base,.353,oil)
      b.box('cement',a,x,base+.215,.796,.461,.793,0x8d7e6b)
    }
    b.box('column',0,0,-.265,4.456,.456,4.159,oil)
    b.box('paint',0,0,4.548,3.641,9.112,3.794,ochre)
    for(let i=0;i<43;i++)b.box('paint',0,0,.117+i*.163,3.712,.033,3.836,0x876d42)
    for(const y of [.188,2.97,5.29,5.676,6.454,6.821,8.943])
      b.box('paint',0,0,y,3.998,.125,4.154,trim)
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        b.box('paint',s*1.877,k*1.821,4.512,.175,9.035,.176,trim)
        const x=k*.755
        for(const y of [1.458,4.191,7.912]){
          const top=y>7,w=top?1.411:.857,t=top?1.843:1.362
          b.box('column',1.956*s,x,y,w+.192,t+.18,.117,sash)
          b.box('paint',2.038*s,x,y,w,t,.079,window)
          b.box('column',x,1.934*s,y,.124,t+.15,w+.169,sash)
          b.box('paint',x,2.021*s,y,.088,t,w,window)
          for(const a of [-1,1]){
            b.box('paint',2.087*s,x+w*a/6,y,.041,t,.054,trim)
            b.box('paint',x+w*a/6,s*2.082,y,.046,t,.042,trim)
          }
          for(const a of [-1,0,1]){
            b.box('paint',2.085*s,x,y+a*t/4,w,.046,.047,oil)
            b.box('paint',x,2.078*s,y+a*t/4,.069,.054,w,oil)
          }
        }
      }
    }
    const sign=plate(b,'nereid-old-blue',852,238,(ctx,w,h)=>{
      ctx.fillStyle='#143968';ctx.fillRect(0,0,w,h)
      label(ctx,'WARNING',w/2,70,89,w-114,'#fff','center')
      label(ctx,'Do not lean over edge of platform',w/2,171,67,w-47,'#fff','center')
    })
    b.face(sign,-2.145,0,3.039,2.789,.797,0)
    b.box('column',0,0,9.054,5.167,.176,5.159,oil)
    const point=(i:number,t:number,r:number)=>i%2===0?
      b.coord(r*(i===0?-1:1),r*(2*t-1),10.367-.469*r):
      b.coord(r*(2*t-1),r*(i===1?-1:1),10.367-.469*r)
    for(let i=0;i<4;i++){
      b.ribbon('paint',cap,13,(t,j)=>[point(i,t,j?2.685:.175),t*3,j])
      for(let n=0;n<13;n++)b.rod('column',point(i,n/13,.164),point(i,n/13,2.717),.032,0x642815,.049)
    }
    b.box('column',0,0,10.311,.448,.469,.448,cap)
    b.box('steel',0,0,10.587,.575,.101,.574,oil)
  })
}
