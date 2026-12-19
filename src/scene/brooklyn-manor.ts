// Three layers on Jamaica Avenue, west of 104 St. The two-tone plate
// girders carry the old Rockaway Beach Branch underneath the J and Z.
import {weatheredRail} from './rail-oxide.ts'
import {manor} from '../nyc-queens-branch.ts'
import type {Course} from '../course.ts'
import {trackOffsets} from '../union.ts'
import {HALF,random,tint,type Batch} from './geometry.ts'
import {across,directions,girder} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {canvasMap} from './materials.ts'
import {plant} from './understory.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'

const oxide=0x83462d,black=0x453830
const grey=0xaaa99e,concrete=0x9e907a,top=0x54463c
const street=manor.street-manor.rail
const half=10.48,reach=105

// Common crossing point in both directions. Positive u along the
// disused railway is south, positive x is west and y=0 is its railhead.
export function manorFrame(c:Course,d:number,along=false){
  const k=c.dir,row=trackOffsets(c,d)
  const p=c.place(d,(row[0]+row.at(-1)!)*.5,0)
  const yaw=p.yaw+(k>0?0:Math.PI)+(along?0:Math.PI/2+manor.skew)
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw),y=along?p.y:manor.rail
  return (u:number)=>({x:p.x+u*dx,y,z:p.z+u*dz,dx,dz,yaw,pitch:0})
}

const sheds=[[-74,-12.52,-10.751,26.81,5.17,0x935947],
  [-77.5,-12.56,12.541,17.84,5.7,0xb59776],[13.3,100.5,-12.796,31.768,8.12,0xaf7552]]

export function manorParcel(c:Course,d:number,x:number,z:number,w:number,l:number,yaw:number){
  const p=manorFrame(c,d)(0),dx=x-p.x,dz=z-p.z
  const u=dx*p.dx+dz*p.dz,v=dz*p.dx-dx*p.dz
  const co=Math.abs(Math.cos(yaw-p.yaw)),si=Math.abs(Math.sin(yaw-p.yaw))
  const a=(w*si+l*co)/2+.2,r=(w*co+l*si)/2+.2
  if(Math.abs(u)>reach+a)return false
  return Math.abs(v)<9.36+r||u>14-a&&u<96+a&&v>10-r&&v<35+r||
    sheds.some(([start,end,edge,width])=>u>start-a&&u<end+a&&Math.sign(edge)*v<Math.abs(edge)+width+r&&
      Math.sign(edge)*v>Math.abs(edge)-r)
}

export function brooklynManor(b:Batch,d:number){
  const old=manorFrame(b.course,d),el=manorFrame(b.course,d,true)
  b.onRail(el,()=>upperSpan(b))
  b.onRail(old,()=>{
    lowerSpan(b)
    approach(b,-reach,-half)
    approach(b,half,reach)
    oldRail(b)
    buildings(b)
  })
}

function upperSpan(b:Batch){
  const girth=10.53,y=-1.059
  for(const s of directions){
    const u=s*girth
    across(b,u,-6.913,6.913,-1.422,.505,1.162,top)
    for(const k of directions){
      const x=k*5.426
      const low=manor.street-manor.over
      b.box('column',u,x,(low-1.6)/2,.418,-low-1.6,.554,top)
      b.box('cement',u,x,low+.279,.86,.723,.989,concrete)
      for(const t of directions){
        b.box('steel',u+t*.268,x,(low-1.6)/2,.615,-low-1.6,.067,top)
        b.rod('column',b.coord(u,x,-3.57),b.coord(u,x-t*1.574,-1.704),.156,top,.293)
      }
    }
    girder(b,-girth,girth,s*1.771,y,.431,1.144,top)
    girder(b,-girth,girth,s*5.895,y,.431,1.144,top)
    for(let i=0;i<3;i++){
      const a=-girth+i*girth*2/3,z=a+girth*2/3
      b.rod('column',b.coord(a,1.775*s,-.487),b.coord(z,-1.775*s,-.487),.082,top,.159)
    }
  }
}

function oldPaint(b:Batch){
  const key='brooklyn-manor-paint'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(1024,96,p=>{
    const rng=random(1908)
    p.fillStyle='#b9b4a4';p.fillRect(0,0,1024,96)
    for(let i=0;i<315;i++){
      const x=rng()*1024,y=[1,30,92][i%3]+rng()*9-3
      const area=1+rng()*19
      p.fillStyle=['#7a401c9f','#b469273c','#4229169a'][i%3]
      for(let j=0;j<22;j++){
        const a=x+(rng()-.5)*area,h=(rng()-.54)*area
        p.fillRect(a,y+h,1+rng()*3,rng()*6)
      }
      p.fillRect(x,y,rng()*1.91,rng()*36)
    }
    for(let i=0;i<1024;i+=5)for(const j of [5,26,33,89]){
      p.fillStyle='#433321';p.fillRect(i,j,1.5,1.9)
      p.fillStyle='#ebdfb7';p.fillRect(i,j+1,1,.84)
    }
  }),.018)
}

function lowerSpan(b:Batch){
  const ink=exteriorSkin(b,'concrete')
  const paint=oldPaint(b)
  for(const k of directions){
    const u=k*(half+.782)
    b.box(ink,u,0,street/2-.3,10.58,-street-.417,1.565,concrete)
    b.box('cement',u,0,-.688,10.779,.593,1.735,grey)
    for(const s of directions){
      b.box('cement',u,s*4.81,-.139,.788,.793,1.161,concrete)
      b.box('steel',k*(half-.035),s*4.364,-.863,.71,.254,1.125,black)
    }
  }
  for(const x of [-4.281,0,4.281]){
    b.box('steel',0,x,.241,.129,2.073,half*2+.963,0xa9967d)
    for(const k of directions)b.face(paint,0,x+k*.069,.241,half*2+.967,2.042,HALF*k)
    for(const h of [-.803,-.133,1.289])b.box('column',0,x,h,.394,.09,half*2+1,oxide)
    for(let j=-7;j<=7;j++)b.box('column',j*1.461,x,.234,.367,2.081,.072,oxide)
  }
  for(const s of directions){
    const x=s*2.055
    girder(b,-half,half,x-.677,-.507,.332,.633,black)
    girder(b,-half,half,x+.677,-.507,.332,.633,black)
    b.box('grime',0,x,-.258,3.944,.17,half*2+1,0x514439)
    for(let j=-16;j<=16;j++)if(s<0||j%3===0)
      b.box('sleeper',j*.643,x,-.211,2.812,.159,.241,j%4?0x574238:0x453324)
  }
}

function approach(b:Batch,a:number,z:number){
  const grass=b.kit.has('grass'),soil=grass?'grass':'bed'
  b.sweep(soil,a,z,[[-10.363,street-.496,.49],[-4.603,-.341,.81],[-2.014,-.235],
    [1.78,-.27],[4.395,-.393,.87],[10.417,street-.562,.65]],grass?0xe1d1a6:0x897054,3.66,4)
  const rng=random(a<0?2053:1204)
  for(let u=a+.547;u<z;u+=.646){
    if(rng()>.29)b.box('sleeper',u,-2.055,-.243,2.619,.166,.215,tint(black,.9+rng()*.6),rng()*.061)
    if(!b.kit.has('cityWild'))continue
    for(let j=0;j<7;j++){
      const x=rng()*10.74-5.37,r=Math.max(Math.abs(x)-4.398,0)
      plant(b,u,x,-.341-.894*r,.334+rng()*1.238,Math.floor(rng()*4),rng)
    }
  }
  if(b.kit.has('cityTree'))for(const s of directions){
    for(let u=a+3.28;u<z-2.8;u+=3.8+6*rng()){
      const x=s*(4.631+rng()*2.971)
      const p=b.coord(u,x,-.426-.86*(Math.abs(x)-4.51))
      tree(b,p.x,p.y,p.z,4.67+rng()*6.91,rng,'mid',6.57)
    }
  }
}

function oldRail(b:Batch){
  // One continuous disused track on the east half. The other bed is
  // bare apart from broken timbers between the girders.
  for(const side of directions){
    const x=-2.055+side*.7515
    b.sweep(weatheredRail(b.kit),-reach,reach,[[x-.078,-.16],[x-.034,-.141],[x-.034,0],[x+.034,0],
      [x+.034,-.141],[x+.078,-.16]],0xdab9a0,1,4.46)
  }
}

// Three low commercial roofs come right up to the earthwork. At the
// fourth corner a parking lot exposes the side of the old bank. The
// widths and roof levels here follow the aerial and the laser survey.
function buildings(b:Batch){
  const brick=exteriorSkin(b,'brick'),roof=exteriorSkin(b,'roof')
  for(const [a,z,x,w,r,color] of sheds){
    const k=Math.sign(x),y=street+r,u=a>0?a:z,d=x+k*w
    b.sweep(brick,a,z,[[x,street-.743],[x,y],[d,y],[d,street-1.72]],color,2.188)
    b.sweep(roof,a,z,[[x-.17*k,y+.069],[d+.12*k,y+.069]],0xc5c3b8,4.106,4.23)
    for(const edge of [x,d])b.box('cement',(a+z)/2,edge,y,.32,.723,z-a+.19,0x887b6b)
    for(const end of [a,z])b.box('cement',end,(x+d)/2,street+r*.5-1,w,r+2,.214,color)
    const rng=random(Math.floor(574*x))
    for(let v=a+5.73;v<z-1.4;v+=6.96){
      b.box('steel',v,x-k*.11,street+3.098,.24,.179,3.29,0x987e5b)
      b.box('grime',v,x-k*.092,street+2.49,.215,1.122,2.951,0x495053)
      if(rng()>.56)continue
      const p=x+k*(2.918+rng()*(w-5.91))
      b.box('rubber',v,p,y+.184,2.015,.202,3.07,0x584f44)
      b.box('base',v,p,y+.514,1.799,.784,2.521,0xa09a85)
      for(const h of [-.575,.575])b.pole('grime',v+h,p,y+.924,.488,.086,0x4a4745)
    }
    const face=u+(u>0?-.17:.17)
    for(let j=0;j<Math.floor(w/4.7);j++){
      const p=x+k*(2.46+j*4.76)
      b.box('grime',face,p,street+1.811,4.334,3.311,.121,0x394851)
      b.box('column',face,p,street+3.886,4.671,.745,.281,j%3?0x784332:0x416058)
    }
  }
  if(!b.kit.has('cityGround'))return
  b.box('bed',55,22.77,street-.102,23.841,.132,80.48,0x8c877c)
  for(let j=0;j<21;j++){
    const u=18.37+j*3.232
    b.box('paint',u,14.266,street-.022,5.823,.012,.082,0xbaaf8b)
    if(j%6===1)continue
    parkedCar(b,u+1.57,14.226,street-.033,b.frame(u).yaw+HALF,
      [0x485064,0xaaa7a0,0x733e37,0x5e686b,0xd8d4d1][j%5],j%4===0,j*.113,true)
  }
}
