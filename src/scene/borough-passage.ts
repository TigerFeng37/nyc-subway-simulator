// The short, level IRT transfer has a 110 ft mosaic on each side.
// These are original geometric studies of movement, water and bicycles
// using the installation's materials and palette.
import {HALF,PI,random,type Batch} from './geometry.ts'
import {type Layout,avenue,roomFrame} from './hub-plan.ts'
import {along} from './nyc-sign-placement.ts'
import {at,run,line,blade,strip,type XY} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {wayfinding} from './union-stairs.ts'
import {bluePier} from './borough-details.ts'
import {connection,expressWall,joralemon,passage,top} from './borough-plan.ts'

const red='#ca343b',ink='#282a38',sky='#4698ac',blue='#244586',pool='#0d978e'
const length=110*.3048
const panelHeight=1307*.3048**2/(2*length)
const express=joralemon(0)
export const muralAxis=roomFrame(passage.x,passage.d,0,Math.atan2(-express.c,express.s))

function sheet(b:Batch,i:number){
  return mosaic(b,'passage-'+i,768,288,(p,w,h)=>{
    const rng=random(1217+i)
    p.fillStyle='#fdfcf2';p.fillRect(0,0,w,h)
    for(let n=0;n<42;n++){
      p.fillStyle=n%3?'#e8e9db66':'#b9cfd166'
      p.fillRect(Math.floor(rng()*w/5)*5,Math.floor(rng()*h/5)*5,5+Math.floor(rng()*7)*5,5)
    }
    const arc=(x:number,y:number,r:number,c:string,t:number,a=0,z=2*PI)=>{
      p.beginPath();p.arc(x,y,r,a,z)
      p.lineWidth=t;p.strokeStyle=c;p.stroke()
    }
    // Fragments run off the lower and upper edges of the ceramic band.
    if(i===0||i===3){
      const x=i?407:283,y=i?346:-57
      for(const [j,c] of [pool,'#459c9a',blue,sky,'#50afb5'].entries())arc(x,y,96+29*j,c,21)
      for(let j=0;j<12;j++)arc(x+294*Math.sin(.3*j),y+288*Math.cos(.3*j),7,ink,4)
      arc(619,107,42,red,6)
    }else if(i===1||i===4){
      const x=i===1?171:424
      p.save();p.translate(x,135);p.rotate(i===1?-.336:.391)
      for(const u of [0,180]){
        arc(u,38,60,ink,6);arc(u,38,54,blue,2)
        for(let j=0;j<15;j++){
          const a=j*PI*2/15
          p.beginPath();p.moveTo(u,38);p.lineTo(u+58*Math.sin(a),38+58*Math.cos(a))
          p.lineWidth=1.5;p.strokeStyle='#726a60';p.stroke()
        }
      }
      p.beginPath()
      for(const [u,v] of [[0,38],[85,38],[61,-39],[0,38],[61,-39],[157,-39],[85,38],
        [157,-39],[180,38],[149,-70],[180,-70]])p.lineTo(u,v)
      p.lineJoin='round';p.strokeStyle=red;p.lineWidth=7;p.stroke()
      p.fillStyle=ink;p.fillRect(36,-48,46,9);arc(85,38,13,ink,5)
      p.restore()
      for(let j=0;j<5;j++)arc(i===1?604:158,127,15+j*20,j%2?red:pool,5,.613,4.12)
    }else{
      p.save();p.translate(367,174);p.rotate(i===2?-.313:.412)
      for(let j=0;j<4;j++){
        p.strokeStyle=[sky,blue,pool,red][j];p.lineWidth=[29,7,18,9][j]
        const v=-61+j*28
        p.beginPath();p.moveTo(-310,v);p.quadraticCurveTo(-96,v-126,75,v)
        p.quadraticCurveTo(183,v+71,317,v+11);p.stroke()
      }
      for(const k of [-1,1])for(let j=0;j<16;j++)
        arc(k*(22+j*17),k*(79+26*Math.sin(j*.35)),k>0?7:4,ink,3)
      p.restore()
    }
  },5,'borough-')
}

export function mural(state:Layout,b:Batch){
  const half=passage.width/2,splay=half/express.c
  const points:XY[]=[[passage.x,passage.d-splay],[passage.x,passage.d+splay],
    at(express,connection+half,expressWall),at(express,connection-half,expressWall)]
  corridor(state,b,points,0,top)
  // Each IRT station has a taller roof. A header closes the soffit
  // above each end of the passage, even looking up from the train.
  run(state,b,avenue(0),()=>{
    const {d,x}=passage
    b.box('cement',d,x,(3.61+top)/2,.149,3.61-top,2*splay+.096,0xc6c4b2)
    b.box('column',d,x,top-.019,.176,.077,2*splay+.113,0x344f55)
    along(b,{d,x:x+.168,floor:0,roof:top,width:3.132,height:.489},
      wayfinding(b,'Manhattan','45'),1)
  })
  run(state,b,express,()=>{
    b.box('cement',connection,expressWall,(3.61+top)/2,.146,3.61-top,2*half+.096,0xd7d4bf)
    b.box('column',connection,expressWall,top-.022,.172,.081,2*half+.129,0x29485a)
    for(const k of [-1,1])bluePier(b,connection+k*(half+.176),expressWall-.073,top)
  })
  const tiles=Array.from({length:6},(_,i)=>sheet(b,i))
  for(const i of [0,1])line(state,b,points[i],points[3-i],0,len=>{
    const s=i?-1:1
    b.sweep(porcelain(b),0,len,[[0,0,.74],[0,1.715,1.083],[0,top,.723]],0xf1f2e8,1.8288)
    b.box('base',len/2,0,.106,.09,.212,len,0x526469)
    const n=Math.round(len/4.9),w=len/n
    for(let j=0;j<n;j++){
      const k=(i?2+j:7-j)%6
      b.face(tiles[k],(j+.5)*w,s*.024,1.367,w+.004,panelHeight,s*HALF)
    }
    for(const y of [1.367-panelHeight/2,1.367+panelHeight/2])
      b.box('chrome',len/2,s*.023,y,.016,.026,len,0x9eadae)
    for(const x of [.18,.333,.46])b.pipe('steel',0,len,s*x,top-.165,.052,0x646461)
    for(let d=.751;d<len;d+=2.4384){
      b.box('column',d,s*.281,top-.237,.562,.046,.058,0x4d5458)
      b.pole('steel',d,s*.557,top-.118,.013,.231,0x5c6568)
    }
  })
  run(state,b,muralAxis,()=>{
    for(const k of [-1,1])strip(b,1.694,length-.051,k*.891,top-.037)
    for(const d of [4.128,length-3.427]){
      blade(b,d,0,top,2.703,wayfinding(b,'Eastern Parkway','45'),wayfinding(b,'Borough Hall & Court St','23R'))
    }
  })
  return [{axis:muralAxis,a:1.093,z:length-.829,lanes:[-.733,.733],spacing:11.36}]
}
