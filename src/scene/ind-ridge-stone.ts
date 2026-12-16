// Rusticated stone on the two 181 St pavilions, angular mouldings at
// Fort Washington Avenue and rougher fieldstone at Fort Tryon Park.
import {MeshStandardMaterial} from 'three'
import {canvasMap} from './materials.ts'
import {type Batch,PI,random} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {label,plate} from './union-signs.ts'
import {streetName} from './ind-west-street.ts'

const dark=0x323632,brass=0xb9a36a
const rubble=[0x887c64,0x8b7967,0x918d76,0x8c8265,0x918b79,0x887968,0x897c68,0x837361]
const block=[0xb39f88,0xaf9e84,0xab9c86,0xad9a7e,0xb5a18b,0xb6a58b]
function tone(rng:()=>number,rough:boolean){
  const colors=rough?rubble:block
  return colors[Math.floor(rng()*colors.length)]
}
export function facing(b:Batch,d:number,l:number,r:number,y:number,h:number,rough:boolean){
  const rand=random(16531+Math.round(d*51+l*25))
  const n=Math.max(1,Math.round(h/(rough?.376:.459))),rise=h/n
  b.box('cement',d-.213,(l+r)/2,y+h*.5,r-l,h,.413,rough?0x645949:0x917b68)
  for(let j=0;j<n;j++){
    let x=l
    const p=j%2?.612:1
    while(x<r-.02){
      const w=(rough?.46+.586*rand():.871)*(x===l?p:1)
      const length=Math.min(w+.32>r-x?r-x:w,r-x)
      b.box('base',d+.023+rand()*(rough?.061:.009),x+length/2,y+(j+.5)*rise,
        length-.019,rise-.022,.125,tone(rand,rough),0,0,rough?(rand()-.5)*.047:0)
      x+=length
    }
  }
}

function lamp(b:Batch,d:number,x:number,y:number){
  b.box('column',d,x,y,.286,.831,.148,dark)
  b.box('lamp',d+.167,x,y,.263,.604,.259,0xffd397)
  for(const k of [-1,1]){
    b.box('column',d+.307,x+k*.119,y,.022,.604,.036,dark)
    b.box('column',d+.136,x,y+k*.312,.352,.091,.437,dark)
  }
  b.box('column',d+.133,x,y+.398,.247,.084,.296,dark)
}

export function archStones(b:Batch,d:number,x:number,y:number,rad:number,tall:number,
  rough:boolean,pointed=false,inset=false){
  const rng=random(Math.round(x*317+d*515)+945)
  const steps=pointed?18:28,w=rough?.401:.279
  const point=(i:number)=>{
    const u=i/steps*2-1,a=PI*u/2
    return pointed?[x+rad*u,y+tall*(1-Math.abs(u))]:[x+rad*Math.sin(a),y+tall*Math.cos(a)]
  }
  const ply=inset?.091:.236
  const p0=(j:number,q:number)=>{
    const [a,h]=point(j)
    return [a+(a-x)*q/rad,h+(h-y)*q/tall]
  }
  for(let i=0;i<steps;i++){
    const [x1,h1]=p0(i,w*.5),[x2,h2]=p0(i+1,w*.5)
    const dy=h2-h1,dx=x2-x1,angle=Math.atan2(dy,dx)
    b.box('base',d,(x1+x2)*.5,(h1+h2)*.5,Math.hypot(dx,dy)-.009,w,ply+.052*rng(),tone(rng,rough),0,0,angle)
    if(!rough){
      for(const q of [-.031,w+.032]){
        const a=p0(i,q),z=p0(i+1,q)
        b.rod('base',b.coord(d+.126,a[0],a[1]),b.coord(d+.126,z[0],z[1]),.044,0xcfbc9f,.086)
      }
      const lo=p0(i,.044),hi=p0(i+1,w-.044)
      b.rod('base',b.coord(d+.132,lo[0],lo[1]),b.coord(d+.132,hi[0],hi[1]),.024,0xddc492,.051)
    }
  }
  for(const k of [-1,1]){
    const c=x+k*(rad+w/2)
    b.box('base',d,c,y*.5,w,y,ply,rough?0x74634c:0xb59f7f)
    if(!rough){
      const m=Math.floor(y/.323)
      for(let i=0;i<m;i++)for(const s of [-1,1]){
        b.rod('base',b.coord(d+.121,c+s*.115,i*y/m),
          b.coord(d+.121,c-s*.115,(i+1)*y/m),.035,0xdac49a,.064)
      }
      for(const t of [-1,1])b.box('base',d+.116,c+t*.167,y/2,.046,y,.054,0xead5a8)
    }
    b.box('base',d,c,y-.059,w+.154,.176,ply+.172,rough?0x957a62:0xcab692)
  }
}

// The open leaves leave a real path. Closed leaves carry small glass
// panes, recessed rails and a brass kick plate at floor height.
function leaves(state:Layout,b:Batch,axis:Axis,d:number,x:number,w:number,green:boolean){
  const oak=green?0x21483d:0x6a3923,panel=green?0x162e29:0x4f2718
  const free=Math.min(.977,w*.611)
  for(const k of [-1,1]){
    const size=w-free,c=x+k*(free+size/2)
    state.blocks.push(box(axis,d-.312,d+.361,c-size/2,c+size/2))
    b.box('paint',d,c,1.156,size,2.312,.193,oak)
    const n=Math.max(1,Math.round(size/.816))
    for(let j=0;j<n;j++){
      const mid=c-size*.5+(j+.5)*size/n,u=size/n
      for(const v of [-1,1]){
        const at=d+.113*v
        b.box('paint',at,mid,.549,u-.131,.66,.034,panel)
        b.box('glass',at,mid,1.601,u-.157,1.113,.039,0x334946)
        b.box('steel',at,mid,.107,u-.023,.186,.021,brass)
        b.box('steel',at+v*.073,mid,.925,u-.027,.086,.104,brass)
        for(const t of [1.384,1.794])b.box('paint',at+v*.023,mid,t,u,.045,.041,oak)
        b.box('paint',at+v*.023,mid,1.601,.047,1.164,.039,oak)
      }
    }
    b.box('paint',d-.241,x+k*(free+.014),1.16,.091,2.32,.781,oak)
  }
  b.box('column',d,x,2.341,2*w,.108,.221,dark)
}

export function verticalSubway(b:Batch,d:number,x:number,base:number){
  const sign=plate(b,'ind-art-deco-subway',166,852,(p,w,h)=>{
    p.fillStyle='#deddb9';p.fillRect(0,0,w,h)
    for(const [j,t] of [...'SUBWAY'].entries())label(p,t,w/2,81+j*138,139,148,'#184538','center')
  })
  b.box('base',d,x,base+.838,.971,1.824,.819,0xb8a68d)
  b.box('column',d+.42,x,base+.963,.599,2.387,.375,0x214635)
  flushPanel(b,sign,d+.42,x,base+.971,.447,2.261,.203)
  for(const j of [-1,1]){
    b.box('base',d+.121,x+j*.524,base+.601,.164,1.341,.566,0xd2bc9b)
    b.box('column',d+.368,x,base+.965+j*1.171,.788,.107,.555,dark)
  }
}

export function vestibule(state:Layout,b:Batch,axis:Axis,d:number,style:'diamond'|'twin'|'bennett'){
  const ridge=style==='diamond',park=style==='bennett'
  const height=ridge?5.863:park?5.251:4.469
  const rad=ridge?2.834:park?2.631:1.351
  const xs=ridge||park?[0]:[-1.579,1.579]
  const outer=ridge?6.966:park?6.934:5.148,edge=rad+xs.at(-1)!
  for(const k of [-1,1]){
    facing(b,d,k<0?-outer:edge,k<0?-edge:outer,0,height,park)
    lamp(b,d+.217,k*(edge+.795),2.368)
    if(!park){
      b.box('base',d-.073,k*(outer-.197),height*.512,.481,height*1.024,.819,0xc6ac89)
      b.box('base',d+.082,k*(outer-.181),height+.111,.725,.235,.681,0xddc59f)
    }
  }
  const sign=streetName(b,{name:park?'190 Street':'181 Street',routes:'A',accessible:!park})
  if(xs.length===2)facing(b,d,-.228,.228,0,height,false)
  for(const x of xs){
    const arch=ridge?2.172:park?1.51:1.231
    facing(b,d-.532,x-rad,x+rad,2.369,height-2.369,park)
    b.box('paint',d-.293,x,2.796,rad*2,.921,.071,park?0x214c42:0x4f3226)
    leaves(state,b,axis,d-.319,x,rad,park)
    archStones(b,d+.148,x,2.743,rad,arch,park,ridge)
    const width=Math.min(3.713,2*rad-.122)
    b.box('column',d-.051,x,2.724,width+.092,.799,.321,0x141515)
    flushPanel(b,sign,d-.051,x,2.724,width,.694,.169)
    if(park){
      for(const j of [-1,0,1]){
        b.box('steel',d-.186,x+j*1.021,3.337,.847,.264,.287,0x77796e)
        b.box('lamp',d-.029,x+j*1.021,3.317,.748,.152,.061,0xffe9c8)
      }
    }else if(ridge){
      for(const j of [0,1])for(const k of [-1,1]){
        const p=b.coord(d+.173,x+k*(rad+.643+j*.259),2.719)
        const q=b.coord(d+.173,x,5.438+j*.235)
        b.rod('base',p,q,.083,0xceb994,.157)
      }
    }
  }
  if(!park){
    b.box('base',d-.074,0,height,outer*2+.451,.325,.962,0xc7ac8d)
    for(let i=0;i<3;i++)b.box('base',d-.063,0,height+.182+.173*i,outer*1.341-i*1.827,.192,.763,0xcdb89a)
    verticalSubway(b,d+.158,0,height-.033)
  }
}

export function ivy(b:Batch){
  const key='ind-valley-ivy'
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(832,414,(p,w,h)=>{
      const rng=random(5248)
      const shade=['#233a20','#32491f','#416328','#4e712c','#779346','#546732','#6b7336']
      p.strokeStyle='#4e4226'
      for(let i=0;i<147;i++){
        const x=w*rng(),l=h*(.334+rng()*.604),s=rng()-.5
        p.lineWidth=1+rng()*2
        p.beginPath();p.moveTo(x,0)
        for(let j=0;j<l;j+=7){
          const y=j/l
          const mid=x+s*j*.33+Math.sin(y*7)*6
          p.lineTo(mid,j)
        }
        p.stroke()
        for(let j=0;j<l;j+=10){
          const y=j/l,a=x+s*j*.33+Math.sin(y*7)*6
          p.save();p.translate(a,j)
          p.rotate((j%20?1:-1)*(.713+rng()*.764))
          const q=(.52+rng()*.483)*(1-y*.39)
          p.scale(q,q)
          p.fillStyle=shade[Math.floor(rng()*shade.length)]
          p.beginPath();p.moveTo(0,0);p.lineTo(-13,-3);p.lineTo(-9,5);p.lineTo(-16,11)
          p.lineTo(-6,11);p.lineTo(0,25);p.lineTo(5,12);p.lineTo(16,9)
          p.lineTo(9,6);p.lineTo(12,-3);p.closePath();p.fill()
          p.fillStyle='rgba(202,199,107,.39)';p.fillRect(0,0,1.2,17)
          p.restore()
        }
      }
    }))
    b.kit.set(key,new MeshStandardMaterial({map,alphaTest:.381,roughness:.876,alphaToCoverage:true}))
  }
  return key
}
