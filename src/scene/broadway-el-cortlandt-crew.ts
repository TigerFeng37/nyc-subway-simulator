import {type Batch,PI,HALF} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {plate,label} from './union-signs.ts'
import {deck,black} from './broadway-el-plan.ts'

const zinc=0x9a9e99,rail=0x3e524d,belt=0xc13f37

export function crew(state:Layout,b:Batch){
  run(state,b,deck,()=>{
    // The crew wing clears both running lines. The stepped service
    // bays are confined to the space beyond the end of the island.
    const a=-87.411,z=-72.319,u=(a+z)/2
    b.box('column',u,0,5.526,15.736,3.596,z-a,zinc)
    b.box('column',u,0,7.387,16.101,.212,z-a+.427,0x565a53)
    for(const k of [-1,1]){
      const x=7.884*k
      b.box('column',u,x,6.701,.148,.314,z-a,belt)
      for(let h=3.863;h<7.246;h+=.183)b.box('column',u,x,h,.089,.023,z-a,0x717976)
      for(let i=0;i<4;i++){
        const d=a+2.129+i*3.722
        b.box('column',d,x,5.769,.083,1.527,1.92,rail)
        b.box('glass',d,x+k*.076,5.762,.061,1.369,1.746,0x4d6b70)
        b.box('column',d,x+k*.116,5.727,.041,1.41,.077,rail)
      }
      for(const x of [k*1.877,k*6.092]){
        b.box('column',u,x,3.501,.283,.387,z-a+.163,rail)
        for(const d of [a+.357,z-.476])b.box('column',d,x,1.674,.211,3.368,.173,rail)
      }
      for(let i=0;i<5;i++){
        b.box('column',z+.029,k*(7.017-i*1.142),6.679-i*.565,1.131,.531,.127,belt)
        b.box('column',z+.036,k*(7.036-i*1.14),6.379-i*.566,1.657,.076,.132,0xe5dfd1)
      }
    }
    for(let j=0;j<3;j++){
      const length=1.443*j+1.308,height=3.742+1.512*j,d=a-length/2
      b.box('paint',d,0,7.388-height/2,3.877-j*.744,height,length,zinc)
      b.box('column',a-length,0,7.354,4.026-j*.744,.147,.327,rail)
    }
    b.box('column',-95.413,0,2.529,2.623,4.972,4.314,0x847562)
    b.box('column',-95.413,0,5.075,3.004,.162,4.727,rail)
    for(let j=0;j<3;j++)b.box('glass',-97.584,(j-1)*.744,3.627,.65,1.448,.114,0x628384)
  })
}

// Surviving scroll at the south end of the unused east platform.
// Curved lamp arms and the shallow shades face the historic iron rail.
export function scroll(state:Layout,b:Batch){
  run(state,b,deck,()=>{
    const x=8.655
    for(const d of [-79.122,-68.145,-57.168]){
      b.pole('column',d,x,1.499,.055,3.034,rail)
      for(const y of [.118,.473,1.376,2.913])b.pole('column',d,x,y,.114,.122,rail)
      const arch=(a:number)=>b.coord(d,x-.562+.562*Math.cos(a),2.954+.521*Math.sin(a))
      for(let i=0;i<12;i++)b.rod('column',arch(i*PI/12),arch((i+1)*PI/12),.033,rail)
      b.pole('column',d,x-1.126,2.961,.105,.233,rail)
      b.pole('column',d,x-1.126,2.831,.216,.076,rail)
      b.pole('lamp',d,x-1.126,2.773,.147,.053,0xffefce)
    }
    const name=plate(b,'cortlandt-scroll',774,162,(p,w,h)=>{
      p.fillStyle='#233631';p.fillRect(0,0,w,h)
      p.lineWidth=4;p.strokeStyle='#a19f81';p.strokeRect(8,9,w-16,h-18)
      label(p,'242ND ST.',w/2,h/2,91,w-75,'#e1dbc3','center')
    })
    const d=-75.217
    b.box('column',d,x,1.941,.176,.707,3.326,black)
    b.face(name,d,x-.096,1.942,3.18,.678,-HALF)
    for(const k of [-1,1]){
      b.pole('column',d+k*1.674,x,1.982,.046,1.876,rail)
      const t=(v:number)=>{
        const r=.054+.018*v
        return b.coord(d+k*(.971+r*Math.cos(v)),x,2.56+r*Math.sin(v))
      }
      for(let i=0;i<29;i++)b.rod('column',t(i*.343),t((i+1)*.343),.029,rail)
      b.rod('column',t(9.945),b.coord(d+k*1.649,x,2.811),.031,rail)
    }
  })
}
