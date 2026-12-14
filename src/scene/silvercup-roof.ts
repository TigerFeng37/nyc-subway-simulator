import * as T from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {signRack} from './silvercup-sign.ts'

const roof=signRack.y
export const bakerySlab={x:4.69,z:1.85,w:85.38,d:18.08}
const slab={...bakerySlab,w:bakerySlab.w-.16,d:bakerySlab.d-.16}
const coolers=[3.02,5.98]
export const bakeryVents=[-33.15,-24,-19,32,37,40.3]
const shed={x:13.36,z:-4.31,w:7.95,d:4.91}

// On a white membrane roof the steel feet and equipment curbs make a
// strong contact shadow. Bake into the sheet in lot coordinates once.
function membrane(b:Batch){
  const kit=b.kit,key='silvercup-membrane'
  if(!kit.has(key)){
    const rng=random(52557)
    const map=canvasMap(1024,224,(g,w,h)=>{
      g.fillStyle='#c7c5bd';g.fillRect(0,0,w,h)
      for(let i=0;i<18;i++){
        const y=h*i/18
        g.fillStyle='rgba(58,55,51,'+(.134*rng())+')';g.fillRect(0,y,w,12.44)
        g.fillStyle='#4a423540';g.fillRect(0,y,w,.84)
        for(let j=rng()*121;j<w;j+=123)g.fillRect(j,y,.89,h/18)
      }
      for(let i=0;i<1130;i++){
        g.fillStyle=rng()<.25?'#3f393018':'#fff9ef17'
        g.fillRect(rng()*w,rng()*h,1+rng()*11,1+rng()*3)
      }
      function contact(x:number,z:number,a:number,d:number,spread=.61){
        const u=.5+(x-slab.x)/slab.w,v=.5+(z-slab.z)/slab.d
        g.fillStyle='#2c27241e'
        for(let i=8;i>0;i--){
          const dx=(a+spread*i/4)/slab.w,dy=(d+spread*i/4)/slab.d
          g.fillRect((u-dx/2)*w,(v-dy/2)*h,w*dx,h*dy)
        }
      }
      for(const s of [-1,1]){
        contact(slab.x,slab.z+s*slab.d/2,slab.w,.26)
        contact(slab.x+s*slab.w/2,slab.z,.26,slab.d)
      }
      for(let i=-8;i<=8;i++){
        const x=signRack.x+i*signRack.pitch
        if(i%2!==0){contact(x,signRack.z+.23,.34,.39,.26);continue}
        for(const z of signRack.footings)contact(x,signRack.z-z,.59,.64,.49)
        contact(x,signRack.z+3.2,.12,5.7,.5)
      }
      contact(shed.x,shed.z,shed.w,shed.d,1.25)
      for(const x of coolers)contact(x,7.14,2.91,3.4,1.5)
      contact(-36.68,.63,4.08,5.33,1.45)
      contact(-37.18,8.93,4.44,4.14)
      contact(44.47,-5.98,4.09,7.77)
      for(const x of bakeryVents){
        contact(x,6.71,1.35,1.55);contact(x,10.39,.37,.31)
      }
    })
    kit.set(key,new T.MeshStandardMaterial({map:kit.keep(map),roughness:.92}))
  }
  b.ownSign(key)
  b.block(key,slab.x,roof-.009,slab.z,slab.w,.062,slab.d)
}

export function bakeryRoof(b:Batch){
  membrane(b)
  // The inner faces meet the brick parapet and the projecting coping.
  for(const s of [-1,1]){
    b.block('base',slab.x,roof+.47,slab.z+s*slab.d/2,slab.w+.31,.94,.31,0x867767)
    b.block('base',slab.x+s*slab.w/2,roof+.47,slab.z,.31,.94,slab.d,0x867767)
  }
  const tube=(x:number,y:number,z:number,a:number,h:number,d:number,r:number,col:number)=>
    b.rod('base',new T.Vector3(x,y,z),new T.Vector3(a,h,d),r,col)
  // The stair penthouse closes the north end of the sign roof.
  b.block('base',43.62,23.88,-2.021,1.11,2.34,.146,0x56473d)
  b.block('base',43.62,25.12,-1.91,1.51,.152,.58,0x5f5446)
  b.block('base',45.38,24.57,-2.051,.91,.81,.15,0x433d37)
  for(let i=0;i<4;i++)b.block('base',45.38,24.29+.185*i,-1.95,.93,.08,.152,0x8b7660)
  tube(46.18,22.68,-1.99,46.18,25.93,-1.99,.079,0x483e32)
  // The twin cooler has the higher flat top at about 32.3 m NAVD88.
  // The adjoining low unit to its left and exposed pipework sit below it.
  for(const x of coolers){
    b.block('base',x,roof+.22,7.14,2.95,.44,3.42,0x433e39)
    b.block('base',x,24.1,7.14,2.87,2.26,3.29,0x858780)
    b.block('base',x,25.43,7.14,2.85,1.96,3.36,0xa6acac)
    b.block('base',x,25.44,8.824,.042,1.71,.052,0x848884)
    b.block('base',x+.88,26.15,8.832,.434,.165,.04,0x606464)
    b.block('base',x,26.42,7.14,2.94,.123,3.49,0x828481)
    b.block('base',x,24.59,8.82,2.85,.159,.107,0x585c5a)
    for(const s of [-1,1]){
      b.block('base',x+s*1.327,25.5,8.821,.092,1.72,.074,0x86888a)
      b.block('base',x+s*.65,23.86,8.793,1.13,1.08,.095,0x414846)
      for(let i=0;i<5;i++)b.block('base',x+s*.65,23.46+i*.2,8.86,1.13,.077,.092,0x94958a)
    }
    tube(x,26.46,7.14,x,26.6,7.14,1.067,0x696966)
    tube(x,26.59,7.14,x,26.624,7.14,.961,0x343632)
    for(let i=-2;i<=2;i++)b.block('base',x,26.64,7.14+i*.37,2*Math.sqrt(1-(i*.37)**2),.044,.052,0x969587)
    const fan=x+(x<4.5?-.92:.92)
    tube(fan,24.62,8.82,fan,24.62,9.04,.388,0x696e6c)
    tube(fan,24.62,9.036,fan,24.62,9.09,.314,0x373a38)
    for(let i=-1;i<=1;i++)b.block('base',fan,24.62+i*.139,9.1,.567,.034,.045,0x7d807a)
    b.block('base',x+.28,24.42,9.01,.428,.72,.422,0x777c71)
    tube(x+.28,24.74,9.05,x+.28,25.31,9.05,.042,0x686961)
    tube(x+.28,25.31,9.05,x+.28,25.31,8.82,.042,0x686961)
  }
  b.block('base',1.17,24.01,7.14,.96,2.67,2.32,0x969990)
  for(const z of [4.16,4.54]){
    tube(-1.87,23.28,z,9.17,23.28,z,.139,0xb8b4aa)
    for(const x of coolers){
      const a=x+(z<4.3?-.19:.19)
      tube(a,23.28,z,a,23.28,6.17,.141,0x9e9c96)
    }
  }
  tube(9.17,23.28,4.54,9.17,23.28,-3.05,.139,0x958e83)
  tube(9.17,23.28,-3.05,9.71,23.28,-3.05,.139,0x958e83)
  for(const x of [-1.78,1.99,5.89,9.12])b.block('base',x,22.91,4.33,.28,.46,.94,0x60584f)
  // Weathered access room tucked between the front and back posts.
  b.block('base',shed.x,24.08,shed.z,shed.w,2.81,shed.d,0xaf8c65)
  b.block('base',shed.x,25.42,shed.z,shed.w+.14,.101,shed.d+.12,0x51493e)
  b.block('base',shed.x,25.568,shed.z,shed.w+.23,.186,shed.d+.18,0xb2b0a7)
  for(let i=2;i<=4;i++){
    const x=signRack.x+i*signRack.pitch
    b.block('base',x,25.67,signRack.z+.23,.59,.14,.61,0x463e36)
  }
  b.block('base',10.29,23.91,-1.807,1.37,2.35,.103,0x94231a)
  b.block('base',10.29,24.65,-1.743,.49,.43,.039,0xcbbfb1)
  for(const x of [12.68,15.8]){
    const screen=x<13?0x999e9c:0x545c5c
    b.block('base',x,24.24,-1.83,1.61,1.35,.13,0x484b45)
    for(let j=0;j<6;j++)b.block('base',x,23.72+.2*j,-1.74,1.67,.092,.127,screen)
  }
  // Projectors on the 22nd Street coping. The short shoe darkens the
  // contact on the brick and the metal hood shades the recessed lens.
  for(const x of bakeryVents){
    b.block('base',x,23.19,10.52,.37,1.03,.34,0x4b4843)
    b.block('base',x,23.73,10.83,.123,.11,.88,0x4f4c45)
    b.block('base',x,23.84,11.36,.47,.39,.307,0x413e38)
    b.block('base',x,23.83,11.524,.359,.273,.03,0xa29d8c)
    b.block('base',x,24.058,11.438,.514,.063,.427,0x55544f)
  }
}

