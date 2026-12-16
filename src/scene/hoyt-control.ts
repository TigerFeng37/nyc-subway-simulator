// N108 sits between the white-tile paid crossover and the long public
// corridor under Schermerhorn Street. The wide end gate is open so that
// the three street landings can be explored within the station scene.
import {HALF,PI,type Batch} from './geometry.ts'
import type {Layout,Axis} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {controlEntry,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {label} from './nyc-sign-graphics.ts'

export const fenceLine=10.92,wideLane=5.167
const iron=0x302f2f,alum=0xa4a6a4,navy=0x18366a

function screen(b:Batch){
  return plate(b,'hoyt-reader',126,168,(p,w,h)=>{
    p.fillStyle='#121622';p.fillRect(0,0,w,h)
    label(p,'OMNY',63,28,31,106,undefined,'center')
    for(let i=0;i<4;i++){
      p.strokeStyle='#82f1d3';p.lineWidth=6
      p.beginPath();p.arc(37,86,18+11*i,-.71,.71);p.stroke()
    }
    label(p,'Tap here',63,139,22,98,undefined,'center')
  })
}

function agent(state:Layout,b:Batch,axis:Axis){
  const d=11.953,x=13.536
  const key=plate(b,'hoyt-agent',704,112,(p,w,h)=>{
    p.fillStyle='#15213f';p.fillRect(0,0,w,h)
    label(p,'Station Agent',23,55,64,443)
    label(p,'N108',538,55,51,145)
  })
  b.box('steel',d,x,.561,2.371,1.122,2.41,alum)
  b.box('paint',d,x,.892,2.383,.272,2.428,navy)
  b.box('column',d,x,1.131,2.47,.063,2.494,0x434649)
  b.box('steel',d,x,2.464,2.464,.122,2.523,alum)
  b.box('paint',d,x,2.376,2.462,.063,2.513,navy)
  b.box('lamp',d,x,2.371,1.484,.049,1.447,0xe1eccd)
  for(const k of [-1,1]){
    b.box('glass',d+k*1.185,x,1.736,2.34,1.181,.038,0xa1c0cd)
    b.box('glass',d,x+k*1.151,1.736,.038,1.181,2.365,0x9dbfc9)
    for(const j of [-1,1])
      b.box('steel',d+k*1.179,x+j*1.158,1.736,.101,1.217,.097,alum)
    b.face(key,d+k*1.246,x,2.175,1.816,.289,k>0?PI:0)
  }
  b.box('column',d+.356,x+.136,1.358,.127,.394,.606,0x35393a)
  b.box('steel',d,x-.965,1.28,.429,.278,.065,alum)
  b.box('steel',d,x-.967,1.28,.068,.278,.435,alum)
  b.box('steel',d,x+.074,2.647,.093,.51,.086,0x5f6061)
  state.blocks.push(box(axis,d-1.269,d+1.269,x-1.25,x+1.25))
}

function pickets(b:Batch,a:number,z:number,x:number){
  const n=Math.ceil((z-a)/.156)
  for(let i=0;i<=n;i++){
    const d=a+(z-a)*i/n
    const full=i%8===0||i===n
    b.box('column',d,x,1.299,full?.082:.03,2.598,full?.071:.029,iron)
    if(full)continue
    const sign=i%8<4?1:-1
    for(const h of [.466,2.13])
      b.rod('column',b.coord(d,x,h-.174),b.coord(d+sign*.152,x,h+.159),.016,iron,.035)
  }
  for(const y of [.106,.327,2.266,2.548])b.box('column',(a+z)/2,x,y,.074,.073,z-a,iron)
}

export function control(state:Layout,b:Batch,axis:Axis,a:number,z:number,y:number){
  const x=fenceLine,d=wideLane,start=d+.89,pitch=.908,end=start+5*pitch
  run(state,b,axis,()=>{
    const key=screen(b)
    pickets(b,a,d-.781,x)
    pickets(b,end+.097,z,x)
    state.blocks.push(box(axis,a,d-.772,x-.089,x+.089),box(axis,end+.081,z,x-.089,x+.089))
    state.blocks.push(box(axis,start-.163,end+.162,x-.756,x+.756))
    // The open blue gate leaf rests at right angles to the fence.
    const u=d-.733
    for(let j=0;j<=10;j++)b.box('column',u,x+.139*j,1.069,.037,2.137,.036,iron)
    for(const h of [.141,1.218,2.117])b.box('column',u,x+.692,h,1.392,.071,.064,iron)
    b.box('paint',u+.049,x+.647,1.029,1.187,.095,.088,0xe5b638)
    state.blocks.push(box(axis,u-.067,u+.09,x,x+1.403))
    for(let j=0;j<=5;j++){
      const m=start+j*pitch
      b.box('steel',m,x,.071,1.457,.142,.245,0x777b7c)
      b.box('steel',m,x,.513,1.374,.916,.211,alum)
      b.box('chrome',m,x,.969,1.478,.102,.238,0xbec6c6)
      for(const k of [-1,1]){
        b.box('rubber',m,x+k*.568,1.108,.156,.247,.211,0x222326)
        b.face(key,m,x+k*.651,1.106,.146,.194,k*HALF)
        b.box('light',m,x+k*.653,1.212,.013,.014,.155,0x5ae6ba)
      }
      if(!j)continue
      b.box('rubber',m-.14,x,.779,.322,.313,.155,0x29282a)
      for(let i=0;i<3;i++){
        const t=i*Math.PI*2/3
        b.rod('chrome',b.coord(m-.153,x,.798),b.coord(m-.528-.21*Math.cos(t),
          x+.367*Math.sin(t),.528+.271*Math.cos(t)),.023,0xbebfbd)
      }
    }
    const mid=(start+end)/2
    b.box('column',mid,x,2.389,.081,.392,2.95,iron)
    for(const s of [-1,1])b.box('steel',mid+s*1.043,x,(y+2.537)/2,.021,y-2.537,.021,iron)
    b.face(wayfinding(b,'Exit Hoyt St & Bond St'),mid,x-.045,2.388,2.937,.378,-HALF)
    b.face(controlEntry(b,'ACG'),mid,x+.045,2.388,2.937,.378,HALF)
    agent(state,b,axis)
  })
}
