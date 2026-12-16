// Washington Cemetery. The fence returns use OSM 1065359514–516 and
// the entrance drives along McDonald Avenue. Monuments are individually
// generated, with denser rows and capstones nearest the platforms.
import {atlasGround} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {random,tint,HALF} from './geometry.ts'
import {fence} from './outdoor-walls.ts'
import {concourse} from './outdoor-concourse.ts'

const stone=[0x766e69,0xb1aaa1,0x414242,0x887572,0xc7bfae,0x939082,0xaca599]

export function washington(ctx:BayContext){
  const {b}=ctx,{at,x}=concourse(ctx,0)
  const h=atlasGround(ctx.id)-.143
  const border=(u:number,a:number,z:number)=>{
    const d=at(a),e=at(z)
    fence(b,Math.min(d,e),Math.max(d,e),x(u),h,2.172,0x282d2b)
    b.box('cement',(d+e)/2,x(u),h-.259,.233,1.066,z-a,0x696663)
  }
  border(13.421,-143.91,5.96)
  border(-13.413,-151.114,-43.4)
  border(-15.127,4.17,22.56)
  border(-15.127,32.13,84.15)
  border(-15.127,89.73,132.3)
  for(const s of [-1,1]){
    for(let i=0;i<34;i++){
      const rng=random(32937+369*i+s*491)
      const x0=(i<7?16.137+i*2.521:36.24+(i-7)*4.213)*s
      const pitch=i<7?1.393:i<13?2.174:i<22?3.506:4.796
      // Bay Parkway widens at the corner. Keep the north-west access
      // drive, the office beside the east entrance and the street clear.
      const crossing=7.045+x0*(s<0?1.332:1.029)
      for(let v=-143.18+rng()*2;v<128;v+=pitch){
        if(s>0&&(v>crossing-16.459||v> -19&&x0<58))continue
        if(s<0&&(Math.abs(v-crossing)<21.3||v>0&&x0> -18))continue
        if(s<0&&(Math.abs(v-28)<4.5||Math.abs(v-87)<3.6||Math.abs(v-42+x0*.18)<2.1))continue
        if(Math.abs(v+85.46)<2.252||Math.abs(v+49.58)<2.393||rng()<.081)continue
        const d=at(v+rng()*.22),u=x(x0+rng()*.311-.15)
        const n=rng(),size=n>.958?2.173:n>.912?1.378:.626+rng()*.612
        const w=(pitch<2?.64:i<22?.959:1.379)+rng()*.297
        const c=tint(stone[Math.floor(rng()*stone.length)],.84+.259*rng())
        const angle=HALF+(rng()-.5)*.197
        b.box('cement',d,u,h+(size-.806)/2,w,size+.806,i<7?.239:.36,c,angle)
        if(i<7||n>.912){
          b.box('cement',d,u,h+.144,w+.167,.309,.541,tint(c,.686),angle)
          if(n>.674)b.box('cement',d,u,h+size+.042,w+.103,.131,.369,c,angle)
          if(n>.958)b.box('cement',d,u,h+size+.238,w*.612,.372,.292,tint(c,.912),angle)
        }
      }
    }
  }
}
