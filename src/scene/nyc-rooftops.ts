// New York's rooftop silhouettes. Positions and diameters come from the
// 2022 water-tank layer. Staves, legs, inspection ladders, chimneys and
// air handlers are secondary detail derived from each roof's dimensions.
import * as T from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {RoofProbe} from './nyc-envelope.ts'
import {airHandler} from './roof-finish.ts'

const cylinder=new T.CylinderGeometry(.5,.5,1,24)
const cap=new T.ConeGeometry(.5,1,24)
const shape=new T.Object3D()

function staves(b:Batch){
  const key='Cedar tank staves'
  if(!b.kit.has(key)){
    const map=canvasMap(512,256,(g,w,h)=>{
      const roll=random(1664)
      g.fillStyle='#685040';g.fillRect(0,0,w,h)
      for(let i=0;i<64;i++){
        const wood=39+roll()*35
        g.fillStyle='hsl('+(22+roll()*10)+' '+(9+roll()*21)+'% '+wood+'%)'
        g.fillRect(i*8,0,7.4,h)
        for(let n=0;n<20;n++){
          g.fillStyle=roll()>.57?'#170f0b18':'#fff1cf13'
          g.fillRect(i*8+roll()*7,roll()*h,1,roll()*118)
        }
      }
      const grime=g.createLinearGradient(0,0,0,h)
      grime.addColorStop(0,'#251e1a91');grime.addColorStop(.075,'#2924201b')
      grime.addColorStop(.81,'#2a262000');grime.addColorStop(1,'#2b292159')
      g.fillStyle=grime;g.fillRect(0,0,w,h)
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.95}))
  }
  b.ownSign(key)
  return key
}

export function tankProbes(records?:Int16Array[]){
  return records?.map(([dx,dz])=>({x:dx*.1,z:dz*.1,level:-Infinity}))
}

export function tankOnRoof(b:Batch,record:Int16Array,probe:RoofProbe,x:number,z:number,base:number,
    height:number,detail:boolean){
  const deck=base+probe.level
  if(!Number.isFinite(deck)||Math.abs(probe.level-height)>10)return false
  const diameter=record[4]*.1,cover=Math.min(.98,diameter*.19)
  const bottom=Math.max(deck+.223,record[2]*.1)
  const top=record[3]*.1
  if(bottom>deck+7.6||top-bottom-cover<1.45)return false
  x+=probe.x;z+=probe.z
  const enclosure=top-bottom-cover
  const steel=0x373836,ring=0x342f2c
  const drum=(g:T.BufferGeometry,key:string,center:number,size:number,h:number,color:number)=>{
    shape.position.set(x,center,z);shape.rotation.set(0,0,0);shape.scale.set(size,h,size)
    shape.updateMatrix();b.add(g,key,shape.matrix,color)
  }
  drum(cylinder,detail?staves(b):'base',bottom+enclosure*.5,diameter,enclosure,detail?0xe1c6ae:0x735745)
  drum(cap,'base',top-cover*.5,diameter+.253,cover,0x625e59)
  const gap=bottom-deck
  b.block('base',x,bottom-.093,z,diameter,.196,diameter,steel)
  for(const a of [-1,1])for(const k of [-1,1]){
    const u=x+diameter*.315*a,v=z+diameter*.315*k
    b.block('base',u,deck+gap*.5-.092,v,.192,gap+.185,.192,steel)
    if(detail&&gap>.81){
      b.block('base',u,deck+.095,v,.534,.193,.534,0x7e786c)
      b.rod('base',new T.Vector3(u,deck+.2,v),
        new T.Vector3(x-diameter*.315*a,bottom-.2,v),.053,steel,.124)
    }
  }
  if(!detail)return true
  for(const t of [.051,.153,.26,.464,.682,.881,.956])
    drum(cylinder,'base',bottom+enclosure*t,diameter+.046,.054,ring)
  const length=top-deck
  b.block('base',x,bottom-.5*gap,z,.273,gap+.25,.273,0x504c48)
  for(const q of [-.203,.203])b.block('base',x+q,deck+length*.5,z+diameter*.512+.125,
    .047,length,.058,ring)
  const steps=Math.round(length/.344)
  for(let i=1;i<steps;i++)b.block('base',x,deck+length*i/steps,z+diameter*.512+.125,
    .449,.035,.045,ring)
  return true
}

// Beyond the nearest buildings the viewer resolves a roof's staggered
// outline, ducts and sunlit caps long after the access doors disappear.
// Reuse the existing opaque box draw and stay within the building plan.
export function roofline(b:Batch,x:number,z:number,w:number,l:number,y:number,yaw:number,
  year:number,key:number,near:boolean){
  if(Math.min(w,l)<4.1)return
  const cs=Math.cos(yaw),sn=Math.sin(yaw),rng=random(key)
  const part=(a:number,d:number,t:number,width:number,h:number,len:number,c:number)=>
    b.block('base',x+cs*a+sn*d,y+t,z-sn*a+cs*d,width,h,len,c,yaw)
  const masonry=year>0&&year<1970
  const c=masonry?[0x916950,0xa27463,0x725042,0x85745b,0xb29b80][key%5]:0x908e85
  if(masonry||rng()<.27){
    const h=.82+1.61*rng(),u=(key%2?-1:1)*(w*.5-.69),v=l*(rng()-.5)*.65
    part(u,v,h*.5,.636,h,1.045,c)
    part(u,v,h,.734,.171,1.13,0xc0b59d)
    if(near)for(const side of [-1,1])part(u,v+side*.236,h+.201,.33,.323,.331,0x7d4831)
  }
  if(!near&&rng()<.69){
    const size=Math.min(4.35,w*.281),u=w*(rng()-.5)*.38,v=l*(rng()-.5)*.526
    const h=w>10&&l>9&&rng()>.43?2.63:.73+.83*rng()
    const width=Math.min(l*.32,2.69)
    part(u,v,h*.46,size,h,width,h>2?c:0x83827d)
    part(u,v,h,size+.143,.165,width+.108,h>2?0x50483f:0xb8b7af)
    if(h<2)part(u,v+width*.5,h*.53,size*.785,h*.56,.032,0x424643)
  }
}

// Narrow flat lots without surveyed tanks. Keep a clear strip around
// the parapets and leave the chimney side of the building unobstructed.
// Local +Z follows the long dimension regardless of the survey heading.
export function rowRoof(b:Batch,x:number,z:number,w:number,l:number,top:number,yaw:number,key:number){
  const across=Math.min(w,l),run=Math.max(w,l)
  if(across<3.9||run<6.4||w>6&&l>7)return
  const rng=random(Math.imul(key,0x7feb352d)^0xb8a73d59),kind=rng()
  if(kind>=.76)return
  const angle=yaw+(w>l?Math.PI*.5:0),cs=Math.cos(angle),sn=Math.sin(angle)
  const end=rng()<.5?1:-1
  const v=end*(run*.5-2.61)*(.31+.68*rng())
  const side=w>l?(rng()<.5?-1:1):(key%2?1:-1)
  const u=side*(across*.5-1.27)*(.37+.59*rng())
  const box=(a:number,d:number,y:number,width:number,h:number,len:number,c:number,mat='base')=>
    b.block(mat,x+cs*a+sn*d,top+.173+y,z-sn*a+cs*d,width,h,len,c,angle)
  const zinc=[0x93938c,0x8b918c,0x9d9485,0xaaa8a1,0x797a77][Math.floor(5*rng())]
  const oxide=rng()<.36?0x794f39:0x5b5852
  const tar=0x292829
  function vent(a:number,d:number){
    // Folded rain hood with an open throat above a tarred curb.
    const neck=.24+.33*rng()
    box(a,d,.012,.679,.036,.675,tar)
    box(a,d,neck*.5+.026,.378,neck,.385,zinc)
    box(a,d,neck+.039,.494,.056,.505,oxide)
    box(a,d,neck+.127,.371,.126,.369,0x292a28)
    box(a,d,neck+.228,.607,.091,.608,zinc)
    box(a,d,neck+.29,.542,.043,.548,zinc)
  }
  if(kind<.28){
    // A compact single-fan package unit on runners. The service box
    // and conduit turn down into their own sealed roof penetration.
    const size=.89+.26*rng(),h=.69+.24*rng(),d=v+.873
    box(u,v,.012,size+.26,.037,1.44,tar)
    for(const k of [-1,1])box(u+k*size*.356,v,.107,.121,.166,1.32,oxide)
    box(u,v,.179+h*.5,size,h,1.145,zinc,airHandler(b.kit))
    box(u,v,.2+h,size+.057,.075,1.21,0xb1b1ac,airHandler(b.kit))
    box(u,v+.627,.513,.295,.302,.143,oxide)
    box(u,d,.026,.298,.073,.278,tar)
    box(u,d,.225,.067,.351,.067,0x797670)
    box(u,d-.095,.39,.067,.069,.249,0x797670)
  }else if(kind<.53){
    // Galvanized hatch cover, folded lip, hinge straps and pull.
    box(u,v,.011,1.203,.035,1.532,tar)
    box(u,v,.148,.907,.246,1.247,oxide)
    box(u,v,.29,.989,.091,1.342,zinc)
    for(const k of [-1,1])box(u-.399,v+.424*k,.338,.229,.037,.082,0x574f45)
    box(u+.376,v,.369,.042,.074,.206,oxide)
  }else vent(u,v)
  if(run>14&&kind<.53&&rng()<.53)vent(-u*.48,-end*run*(.13+.15*rng()))
}
