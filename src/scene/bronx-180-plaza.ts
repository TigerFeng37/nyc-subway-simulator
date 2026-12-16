import {CylinderGeometry,SphereGeometry} from 'three'
import {PI,random,type Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate} from './union-signs.ts'
import {tree} from './streetscape.ts'
import {climb,court,estate,passage,step} from './bronx-180-plan.ts'
import {portal} from './bronx-180-hall.ts'

const granite=0xa4a194,black=0x23262b
const octagon=new CylinderGeometry(.5,.5,1,8).rotateY(PI/8)
const globe=new SphereGeometry(.5,12,8)

function flag(b:Batch){
  const d=84.993,x=0
  b.place(octagon,'cement',d,x,.291,3.367,.582,3.367,0xa4957d)
  b.place(octagon,'cement',d,x,.594,3.58,.118,3.58,0xc6b394)
  for(const [y,r,h] of [[.724,.579,.186],[.855,.47,.13],[1.049,.258,.391],[1.224,.189,.172]])
    b.pole('steel',d,x,y,r,h,0xdee0da)
  const top=12.476
  b.pole('steel',d,x,top/2+.5,.087,top-1,0xf0f4f1)
  b.place(globe,'paint',d,x,top,.334,.334,.334,0xb38a3b)
  const cloth=plate(b,'e180-stars-and-stripes',456,240,(p,w,h)=>{
    p.fillStyle='#f8f7ef';p.fillRect(0,0,w,h)
    for(let j=0;j<13;j+=2){
      p.fillStyle='#b52435';p.fillRect(0,j*h/13,w,h/13)
    }
    p.fillStyle='#183663';p.fillRect(0,0,w*.404,h*7/13)
    p.fillStyle='#fcfaf4'
    for(let j=0;j<9;j++)for(let k=0;k<(j%2?5:6);k++){
      p.beginPath();p.arc(15+k*30+(j%2)*15,10+j*13.83,3.57,0,PI*2);p.fill()
    }
  })
  b.ribbon(cloth,0xffffff,31,(t,j)=>{
    const y=top-1.673+1.398*j-t*.21+.139*Math.sin(6*t+j*.56)
    return [b.coord(d+.279*Math.sin(t*9+j*.17)-.257*t,x-2.556*t,y),t,j]
  })
}

function lamp(b:Batch,d:number,x:number){
  b.pole('column',d,x,.284,.152,.568,black)
  b.pole('column',d,x,2.721,.085,4.561,black)
  for(const y of [.613,4.851,5.466])b.pole('column',d,x,y,.172,.135,black)
  b.place(octagon,'strip',d,x,5.188,.379,.566,.379,0xffe8ad)
  for(let i=0;i<4;i++)b.pole('column',d+.127*(i>1?1:-1),x+.127*(i%2?1:-1),5.188,.018,.595,black)
  for(let i=0;i<4;i++)b.place(octagon,'column',d,x,5.502+i*.049,.531-.108*i,.077,.531-.108*i,black)
  b.place(globe,'paint',d,x,5.769,.132,.166,.132,black)
  for(const y of [3.791,4.315]){
    b.box('column',d-.23,x,y,.086,.073,.467,black)
    b.box('column',d-.444,x,y,.375,.193,.187,black,0,-.566)
    b.box('strip',d-.531,x,y+.064,.307,.157,.046,0xe9dfc9,0,-.566)
  }
}

export function plaza(state:Layout,b:Batch){
  const top=73.217,base=top+1.459,road=100.412
  const ramp=9.021,rampFoot=top+8.67
  state.rooms.push(box(passage,portal-.38,top,-7.684,7.684),
    box(passage,71.72,top,-10.146,10.146),box(court,base,road,-7.703,7.703),
    box(court,rampFoot,road,-11.87,11.87))
  run(state,b,passage,()=>{
    b.box('cement',(top+portal)/2,0,-1.17,20.561,2.298,top-portal,granite)
    b.sweep(ceramic(b,'paver'),portal,top,[[-10.286,0],[10.286,0]],0x956b59,1.41)
    for(const k of [-1,1]){
      for(let j=0;j<2;j++)b.box('cement',top-.343-j*.65,k*7.857,-.011,.239,.184,.652,granite)
      state.blocks.push(box(passage,portal-.251,71.649,k*7.739,k*10.217))
    }
  })
  run(state,b,court,()=>{
    climb(state,b,court,base,top,0,15.39,step,4,true)
    for(const k of [-1,1]){
      climb(state,b,court,rampFoot,top,k*ramp,2.218,step,0)
      b.box('cement',(rampFoot+top)/2,k*ramp,-.863,2.218,1.722,rampFoot-top,granite)
      state.blocks.push(box(court,base-.18,base+.21,7.312*k,7.931*k))
      b.box('cement',top+.796,k*7.813,.095,.366,1.263,1.643,0xa09785)
      b.box('cement',(rampFoot+top)/2,k*10.304,-.538,.419,2.537,rampFoot-top,0xa09785)
      lamp(b,base+.369,k*7.077)
      state.blocks.push(box(court,base+.191,base+.554,7.077*k-.182,7.077*k+.182))
      // The planted edges are low at the steps, rising gently against
      // the boundary railings as the forecourt widens toward the avenue.
      const mid=(road+71.553)/2
      b.box('cement',mid,k*12.474,-.596,4.053,1.633,road-71.553,0xb09f8a)
      b.box('stone',mid,k*12.487,.268,3.859,.101,road-71.553,0x645736)
      for(let j=0;j<19;j++){
        const x=k*(11.139+(j%3)*.21),d=72.567+j*1.466
        b.place(globe,'base',d,x,.412,1.04,.491,.961,j%3?0x546632:0x758147)
        b.place(globe,'base',d+.616,x+.377*k,.457,1.162,.583,1.096,j%2?0x6f773b:0x6b8642)
      }
      for(let j=0;j<115;j++)b.box('column',71.75+j*.249,k*14.68,1.846,.048,3.511,.046,black)
      for(const y of [.511,3.19,3.451])b.box('column',mid,k*14.68,y,.082,.067,road-71.553,black)
    }
    state.blocks.push(box(court,83.281,86.705,-1.696,1.696))
    b.box('cement',(road+base)/2,0,-.862,21.031,1.684,road-base,granite)
    b.sweep(ceramic(b,'paver'),base,road,[[-10.476,0],[10.476,0]],0xa87662,1.578)
    for(const x of [-7.813,-3.461,3.461,7.813])b.box('base',(road+base)/2,x,.004,.358,.011,road-base,0x726d5f)
    for(let j=0;j<4;j++)b.box('base',base+6.411*j,0,.009,20.624,.009,.287,0x736a60)
    for(const k of [-1,1])b.box('base',84.98,0,.014,.387,.011,21.891,0x6c6559,k*1.094)
    flag(b)
  })
}

// Garden between the East 180 Street portal and the south pavilion.
// Its grade rises from the old approach road to the Morris Park lawn.
export function grounds(state:Layout,b:Batch){
  const green=b.kit.has('grass')?'grass':'base',rng=random(191211)
  run(state,b,estate,()=>{
    const y=(d:number,x:number)=>-2.07+1.42*Math.max(0,Math.min(1,(d+56)/40+(x-53)/234))
    for(const [l,r] of [[53.029,56.131],[56.131,82.606],[82.606,96.187]]){
      b.ribbon(l<54?'cement':green,l<54?0xc2b19c:0x707d47,23,(t,j)=>{
        const x=j?r:l,d=(-55.958+.316*(x-53))*(1-t)-16.914*t
        return [b.coord(d,x,y(d,x)),d/4.3,x/4.3]
      })
      for(const k of [0,1])b.ribbon('cement',0xa19280,1,(t,j)=>{
        const x=l+t*(r-l),d=k?-16.914:-55.958+.316*(x-53)
        return [b.coord(d,x,j?y(d,x): -2.39),t,j]
      })
    }
    for(const x of [53.03,56.13,96.18]){
      const a=-55.958+.316*(x-53)
      b.ribbon('cement',0xb19e84,17,(t,j)=>{
        const d=a+(-16.914-a)*t
        return [b.coord(d,x,j?y(d,x)+.116:-2.361),t,j]
      })
      b.rod('cement',b.coord(a,x,y(a,x)+.116),b.coord(-16.914,x,-.534),.091,0xb7a487,.184)
    }
    for(const [d,x,h] of [[-44.77,62.19,7.6],[-41.91,76.11,6.05],[-38.12,87.7,7.5],
      [-28.42,62.61,8.11],[-26.67,91.071,7.8],[-21.37,78.327,6.45]]){
      const p=b.coord(d,x,y(d,x)-.092)
      if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,h,rng,'mid',5.624)
    }
    for(let i=0;i<22;i++){
      const x=58.12+i*1.734,d=-55.1+.316*(x-53)
      b.place(globe,'base',d,x,y(d,x)+.342,1.253+rng(),.72+rng()*.61,1.192+rng(),i%3?0x667a42:0x677441)
    }
    // Paver edge between the two raised beds and the avenue sidewalk.
    for(const [x,w] of [[-17.251,5.662],[14.91,5.357]]){
      b.box('cement',x,85.94,-1.496,28.88,1.716,w,0xad9f88)
      b.box(green,x,85.961,-.609,28.69,.116,w-.239,0x768748)
    }
  })
  run(state,b,court,()=>{
    const edge=100.412
    b.box('cement',edge+1.52,0,-.861,29.426,1.691,3.042,granite)
    b.sweep('cement',edge,edge+3.042,[[-14.71,-.009],[14.71,-.009]],0xc0b6a1,1.641)
    for(let j=-7;j<=7;j++)
      b.box('cement',edge+1.52,j*1.858,-.007,.041,.017,3.042,0x776d5f)
    b.ribbon('cement',granite,1,(t,j)=>[b.coord(edge+3.04+6.714*t,29.43*(j-.5),-1.57*t-.009),3*t,j*11])
  })
}
