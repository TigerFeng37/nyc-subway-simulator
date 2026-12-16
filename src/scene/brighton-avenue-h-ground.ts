// The Brighton Line crosses the Bay Ridge freight cut just south of
// the old Manhattan Beach Junction, then passes over the Avenue H walk.
import {hFreight,hAngle} from '../nyc-avenue-h.ts'
import {random,type Batch} from './geometry.ts'
import {mapped,roomFrame,street,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions,spans} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {along,bank,crossing,edgeCap,planting,fullAbutment} from './sheepshead-embankment.ts'
import {green,ground,navy,silver} from './sheepshead-plan.ts'
import {asphalt} from './sheepshead-street.ts'
import {paving} from './curbs.ts'
import {parkedCar} from './parked-car.ts'
import {tree} from './streetscape.ts'

const y=6.08,stone=0xa69b89,iron=0x4d5750,far=5.512
const from=-91,to=93
function branch(state:Layout,b:Batch){
  const axis=roomFrame(0,hFreight,-y,Math.PI/2+hAngle)
  run(state,b,axis,()=>{
    const concrete=exteriorSkin(b,'concrete')
    b.sweep('stone',from,to,[[-5.69,-.33],[-1.783,-.316],[-1.126,-.256],[1.126,-.256],
      [1.783,-.316],[5.69,-.33]],0x9e917c,2.194,1.618)
    for(const k of directions){
      const x=k*far,r=k*.7515
      b.sweep(concrete,from,to,[[x,-.51,.49],[x,y-.211],[x+k*.439,y-.211]],stone,2.391)
      b.sweep('cement',from,to,[[x-.126,y-.348],[x-.126,y+.028],[x+.173,y+.028]],0xc7b599)
      for(let d=from+.9;d<to;d+=4.572)b.box('cement',d,x,y/2-.274,.344,y+.123,.314,0x756958)
      for(const [a,z] of [[from,-12.914],[12.914,to]]){
        b.sweep(exteriorSkin(b,'wire'),a,z,[[x,y+.036],[x,y+1.93]],iron,1.95)
        for(const h of [.086,1.927])b.pipe('column',a,z,x,y+h,.039,iron)
        for(let d=a;d<z;d+=2.615)b.pole('steel',d,x,y+.969,.044,1.981,iron)
      }
      b.sweep('grime',from,to,[[r-.074,-.151],[r-.026,-.118],[r-.029,-.012],[r+.032,-.012],
        [r+.029,-.118],[r+.073,-.151]],0x895236,1,1.628)
      b.sweep('steel',from,to,[[r-.034,-.024],[r-.029,0],[r+.029,0],[r+.034,-.024]],0xad9b89,1,1.628)
    }
    for(let d=from+.294;d<to;d+=.692)b.box('sleeper',d,0,-.222,2.596,.143,.219,0x604934)
    for(const d of [from,to]){
      b.box('base',d,0,y/2-.217,2*far,y+.12,.185,0x272622)
      b.box('cement',d,0,y-.453,2*far,.434,7.127,0x857d74)
      b.box('column',d+Math.sign(-d)*3.56,0,y-.554,2*far,.605,.294,iron)
    }
  })
}

function approach(state:Layout,b:Batch){
  const {axis,flights,ctx}=state.main
  const holes=flights.filter(f=>!f.axis).map(f=>mapped(axis,f.o,ground))
  const {a,z}=ctx[0].plan,half=(z-a)/2
  along(state,b,s=>{
    const {lo,hi,rail,edge}=s,w=edge(0)
    run(state,b,ground,()=>{
      spans(-half,half,-w,w,holes,(a,z,l,r)=>{
        b.sweep('stone',a,z,[[l,rail-.395],[r,rail-.395]],0x917f70,2.6,1.813)
      })
    })
    for(const [a,z] of [[lo,-half],[half,hi]])
      b.sweep('cement',a,z,[[-1,rail-.413],[1,rail-.413]],stone,1.72,1.31,undefined,undefined,undefined,edge)
    const bottom=b.course.frame(axis.d).y
    for(const [a,z] of [[lo,-40],[-19,hi]]){
      b.grade(d=>bottom-b.course.frame(axis.d+axis.c*d).y,()=>{
        b.sweep('bed',a,z,[[-40,-.272],[40,-.272]],0x817d6e,3.314,2.162)
      })
    }
    const south=hFreight-6.395,north=hFreight+6.395
    crossing(b,s,south,north,false)
    fullAbutment(b,s,south,-1)
    fullAbutment(b,s,north,1)
    for(const k of directions){
      const east=k>0,start=east?15.449:39.692,end=east?64.896:105.762
      for(const [a,z] of [[lo,south],[north,start],[end,hi]]){
        bank(b,s,a,z,k)
        if(a>=end)planting(b,s,east?87.389:124.24,z,k)
        else planting(b,s,a,z,k)
      }
      edgeCap(b,{...s,hi:start},k)
      edgeCap(b,{...s,lo:end},k)
    }
  })
  run(state,b,ground,()=>{
    const wall=exteriorSkin(b,'concrete')
    for(const [a,z,x] of [[15.449,46.237,10.997],[39.692,59.819,-11.334],[64.742,105.768,-11.314]]){
      b.sweep(wall,a,z,[[x,-.372,.71],[x,2.792],[x,3.896]],0xb2a795,2.029)
      for(const y of [.228,2.336,3.851])b.box('cement',(a+z)/2,x,y,.215,.172,z-a,stone)
    }
    b.box('cement',62.274,0,2.491,25.963,.197,4.949,0x91816d)
    for(const k of directions){
      const x=k*12.735
      b.box('column',62.274,x,2.664,.276,.593,5.245,iron)
      for(const y of [2.429,2.933])b.box('column',62.274,x,y,.392,.069,5.411,green)
      for(let i=-4;i<=4;i++)b.box('column',62.274+i*.582,x,2.661,.387,.438,.073,green)
      for(const d of [59.771,64.801]){
        b.box('cement',d,x,1.172,.507,2.591,.398,0xad9372)
        b.box('cement',d,x,2.157,.626,.315,.551,0xd3b994)
      }
    }
  })
}

function avenue(state:Layout,b:Batch){
  run(state,b,street(0),()=>{
    for(const k of directions){
      const east=k>0,start=east?28.147:31.148
      const a=east?70.168:68.19,z=east?78.709:76.824
      const lo=east?start:-71,hi=east?71:-start
      asphalt(b,lo,hi,-z,-a,-.149)
      for(const [l,r] of [[-a,east?-61.26:-60.024],[-z-3.96,-z]]){
        b.sweep(paving(b.kit),lo,hi,[[l,-.002],[r,-.002]],0xc8c2b6,1.992)
        const x=l===-a?l:r
        b.box('cement',(lo+hi)/2,x,-.076,.178,.153,hi-lo,0xb0a893)
      }
      for(let i=0;i<4;i++){
        const d=k*(start+3.575+i*6.475)
        parkedCar(b,d,-a-1.241,-.148,b.frame(d).yaw+(east?0:Math.PI),
          [0x96938c,0x2f3842,0x761f15,0x435354][i],i===0,.47,true)
      }
    }
  })
  run(state,b,ground,()=>{
    const rng=random(4151)
    for(const [d,x] of [[75.686,17.891],[85.072,22.163],[39.845,22.84],[82.79,-27.368],
      [117.789,-24.311],[93.362,-24.592],[59.941,-33.025],[82.671,38.378],[71.577,25.865]]){
      const p=b.coord(d,x,-.212)
      tree(b,p.x,p.y,p.z,7.664+rng()*4.395,rng,'mid',8.112)
    }
    b.box('base',78.441,20.143,-.031,15.237,.223,15.797,0x596b41)
    for(let i=0;i<6;i++){
      const d=69.552,x=14.63+2.433*i
      b.pole('column',d,x,.432,.084,.888,navy)
      b.pole('steel',d,x,.804,.088,.069,silver)
      state.blocks.push(box(ground,d-.079,d+.079,x-.079,x+.079))
    }
  })
}

export function avenueHgrounds(state:Layout,b:Batch){
  branch(state,b)
  approach(state,b)
  avenue(state,b)
}
