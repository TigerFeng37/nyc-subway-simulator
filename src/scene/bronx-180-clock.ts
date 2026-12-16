// Pilastered shield above the NYW&B central arcade.
import {SphereGeometry} from 'three'
import {PI,type Batch} from './geometry.ts'
import {ivory} from './bronx-180-plan.ts'
import {dialClock} from './hub-clock.ts'
export {clockUpdate} from './hub-clock.ts'

const relief=new SphereGeometry(.5,14,9),edge=0xd9c9ad

export function mercury(b:Batch,d:number){
  const h=7.048
  b.box('base',d+.112,0,h,2.571,2.219,.219,0xe0d0b6)
  for(const side of [-1,1]){
    const x=1.339*side
    b.box('base',d+.168,x,h,.396,2.093,.361,ivory)
    for(const [y,w,t] of [[6.004,.565,.136],[7.931,.581,.119],[8.068,.746,.103]])
      b.box('base',d+.242,x,y,w,t,.409,edge)
    const foot=b.coord(d+.281,x*1.132,8.132)
    b.rod('base',foot,b.coord(d+.308,side*.318,8.652),.113,ivory,.153)
    b.rod('base',b.coord(d+.239,x,8.173),b.coord(d+.239,side*.377,8.497),.132,edge,.219)
    // Scroll ends wind back on themselves at the broken pediment.
    for(const [cx,cy,r] of [[1.526,7.239,.34],[.637,6.277,.291],[.739,7.828,.312],[.396,8.318,.207]]){
      b.ribbon('base',ivory,26,(t,k)=>{
        const a=t*PI*2.42,rad=r*(1.24-t)+k*.076
        return [b.coord(d+.379,side*(cx+rad*Math.sin(a)),cy+rad*Math.cos(a)),t,k,.92+.16*k]
      })
    }
    for(let j=0;j<3;j++){
      const xx=side*(.315+j*.062)
      b.place(relief,'base',d+.376,xx,8.626-j*.061,.57-j*.054,.116,.246,ivory,0,0,.467*side)
    }
  }
  b.place(relief,'base',d+.36,0,8.515,.451,.526,.411,edge)
  b.place(relief,'base',d+.428,0,8.706,.485,.219,.419,ivory)
  b.place(relief,'base',d+.566,0,8.504,.086,.152,.143,ivory)
  b.box('base',d+.201,0,5.927,1.544,.148,.449,ivory)
  dialClock(b,d+.464,h)
}
