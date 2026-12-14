import {streetHeight} from '../nyc-land.ts'
import {paving} from './curbs.ts'
import {type Batch,random} from './geometry.ts'
import {trafficPaint} from './nyc-asphalt.ts'
import {parkedCar} from './parked-car.ts'
import {roadCar,streetSeed} from './road-fleet.ts'
import {tree} from './streetscape.ts'

// The blocks flanking the El have a much wider right of way than the
// shared road under the tracks. Add only the strip between the shared
// paved margin and the facades. Keep the portal and its cut untouched.
export function boulevard(b:Batch){
  const c=b.course,st=c.scenery.find(s=>s.nyc?.id==='116')
  if(!st)return
  const rng=random(125001)
  const surface=b.kit.has('asphalt')?'asphalt':'bed',paint=trafficPaint(b.kit)
  const grade=(n:number)=>{
    const d=st.d-n*c.dir
    return c.frame(d).y+streetHeight(c,d)
  }
  b.grade(grade,()=>{
    for(const side of [-1,1]){
      const x=(e:number)=>e*side
      const openings=[[-388,side===1?7:0],[-229,7.1],[-58,side===-1?6.7:0],[14-side*7.52,11.7],
        [95,7.3],[173,5.9],[251,7.3],[331,7.3]]
      const cross=(n:number,pad:number)=>openings.some(([at,w])=>w>0&&Math.abs(n-at)<w+pad)
      b.sweep(surface,-469,345,[[x(11.94),-.028,.66],[x(12.4),.012,.93],
        [x(15.74),.031],[x(17.76),.006,.76]],0xb3b0aa,1,2.8)
      const sidewalk=(a:number,z:number)=>{
        b.sweep(paving(b.kit),a,z,[[x(17.74),-.18,.51],[x(17.74),.162],[x(18),.162],
          [x(18.015),.137,.61],[x(18.05),.145],[x(23.37),.18],[x(23.37),-.17,.6]],0xbbb7ad,1,2.6)
        for(const [u,w,tone] of [[12.13,.17,0xbda35d],[15.42,.13,0xd0cfc4]]){
          b.sweep(paint,a,z,[[x(u),.052],[x(u+w),.052]],tone,1,2.8)
        }
      }
      let start=-469
      for(const [at,half] of openings){
        if(!half)continue
        sidewalk(start,at-half)
        start=at+half
        for(const sign of [-1,1]){
          const n=at+sign*(half+1.53)
          const slope=Math.atan((grade(n+1)-grade(n-1))/2)
          for(let i=0;i<7;i++)b.box(paint,n,x(12.55+i*.78),.069,.38,.017,2.46,0xdbd8cf,0,slope)
          if(sign===-side)b.box(paint,n+sign*1.88,x(14.85),.069,5.17,.021,.415,0xdbd8cf,0,slope)
        }
      }
      sidewalk(start,345)
      for(let n=-448;n<334;n+=9.2){
        if(cross(n,6.2)||n> -51&&n<51||rng()<.27)continue
        const {kind,variation,paint}=roadCar(streetSeed(n,side*16.55),'local')
        parkedCar(b,n,x(16.6),.032,b.frame(n).yaw+(side===1?0:Math.PI),paint,kind,variation,true)
      }
      if(b.kit.has('cityTree'))for(let i=0;i<56;i++){
        const n=-462+i*14.4+rng()*3.7
        if(cross(n,4.75)||Math.abs(n)<48)continue
        const p=b.coord(n,x(18.86),.087),h=7.12+rng()*5.88
        const near=Math.abs(n)<179,slender=n>0&&side<0&&n<161
        b.box('base',n,x(18.9),.179,1.48,.071,2.08,0x494537,0,Math.atan(grade(n+.5)-grade(n-.5)))
        tree(b,p.x,p.y,p.z,slender?h*.69:h,rng,near?'mid':false,slender?4.6:9.67)
        b.face('shadow',n,x(18.16),.248,h*.89,h*.71,0,0x999999,Math.atan(grade(n+.5)-grade(n-.5))-Math.PI/2)
      }
      for(let n=-444;n<327;n+=33.6){
        if(cross(n,2.1)||Math.abs(n)<52)continue
        b.pole('base',n,x(18.27),4.27,.085,8.34,0x7b7f78)
        b.rod('base',b.coord(n,x(18.27),7.93),b.coord(n,x(16.37),8.64),.066,0x8a9190,.1)
        b.box('base',n,x(16.6),8.57,3.45,.14,.12,0x89928f)
        b.box('base',n,x(14.87),8.53,.89,.175,.47,0x979f9c)
        b.box(b.kit.has('cityLamp')?'cityLamp':'light',n,x(14.87),8.419,.62,.076,.37,0xffecc5)
      }
    }
    // The north end faces the housing courtyards and a service lot
    // beside the business school. Anchor the paving to the same slope.
    b.sweep(surface,260,321,[[-83,.04],[-23,.04]],0x989797,1,3)
    b.sweep('base',182,242,[[-81,.041],[-23,.041]],0x928b7e,1,3)
    for(const n of [186,199,212,225,238]){
      b.box('base',n,-23.75,1.2,.2,2.39,.19,0x475150)
    }
    b.sweep('base',182,242,[[-23.7,.06],[-23.7,1.99]],0x525e59,1,3)
    b.box('base',223,-40,1.47,21.9,5.14,26.3,0x8e8882)
    b.box('base',223,-40,4.14,22.45,.32,26.87,0xd8d7cb)
    for(const x of [-32,-46,-52,-66])for(let i=0;i<14;i++){
      const n=264+i*3.89
      b.box(paint,n,x,.081,5.42,.031,.144,0xe2dbc1)
      if(i===13||rng()<.33)continue
      const car=roadCar(streetSeed(x,n),'local')
      parkedCar(b,n+1.95,x,.066,b.frame(n).yaw+Math.PI/2,car.paint,car.kind,car.variation,true)
    }
    const lawn=b.kit.has('grass')?'grass':'base'
    for(const [lo,hi,x,w] of [[112,166,51,12],[123,136,30,12],[139,167,26,15],[103,119,68,28]]){
      b.sweep(lawn,lo,hi,[[x,.049],[x+w,.049]],lawn==='base'?0x56683d:0xabb284,4,3)
    }
    if(b.kit.has('cityTree'))for(const [x,n] of [
      [31,143],[36,156],[40,147],[29,123],[53,134],[58,138],[66,113],[83,111],[76,117],[39,165]
    ]){
      const p=b.coord(n,x,.029)
      tree(b,p.x,p.y,p.z,10+rng()*4.26,rng,'mid',10)
    }
  })
}
