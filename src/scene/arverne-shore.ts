import * as T from 'three'
import {mix,smoothstep} from '../lines.ts'
import {random,tint} from './geometry.ts'
import {accent} from './shore-finish.ts'
import {ShoreBatch,beachMaterial,type Point} from './arverne-surfaces.ts'
import {coast} from './arverne-coast.ts'
import {surfLine} from './arverne-surf.ts'

const board=4.56,half=6.096,steel=0x586164
export function duneHeight(x:number,z:number){
  const d=coast(x,2)-z,street=coast(x,1)
  const t=smoothstep(street,street+59,z)
  const hum=.24*Math.sin(x*.168+z*.132)+.12*Math.cos(x*.33-z*.41)+.19*Math.sin(x*.04+z*.118)
  const bare=smoothstep(18104,18130,x)*(1-smoothstep(18869,18918,x))
  return 2.24-.63*smoothstep(18356,18629,x)*smoothstep(0,94,d)+t*(.58+hum)*(1-bare*.89)+(1-smoothstep(6,46,d))*(1.24+bare*.41)
}

function beach(b:ShoreBatch){
  const pos:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[]
  const rng=random(139)
  let last=0
  for(let x=16200;x<=20000;x+=x>=17340&&x<=19110?5:25){
    const road=coast(x,1),deck=coast(x,2),line=surfLine(x)
    const start=pos.length/3
    const put=(z:number,y:number,paint:number,power:number)=>{
      pos.push(x,y,z);uv.push((x-18000)/18,(z-16000)/17)
      const color=tint(paint,power)
      colors.push(color.r,color.g,color.b)
    }
    // The elevated edge of the preserve comes down to the avenue.
    // Outside it, keep homes and existing streets on their own grades.
    const reserve=smoothstep(17310,17395,x)*(1-smoothstep(18977,19093,x))
    const back=mix(deck-23,road,reserve)
    put(back-.76,.81,0x766e50,1)
    for(let i=0;i<=9;i++){
      const z=mix(back,deck-20,i/9)
      const green=0x818256,sand=0xcab48d
      const bare=x>18112&&x<18883
      const tone=z>deck-40?sand:bare?(x>18204?0x988e60:0x998657):(Math.sin(x*.058+z*.071)<-.27?0x9e985e:green)
      put(z,duneHeight(x,z),tone,.78+.49*rng())
    }
    put(deck-9,4.08+.14*Math.sin(x*.32),0xb9ab87,.94)
    put(deck+7,4.21,0xd3b887,1)
    put(deck+11,4.24,0xd9c39f,1)
    put(deck+24+2*Math.cos(x*.31),3.06,0xe5d0ab,.89+.19*rng())
    put(mix(deck,line,.47),2.29,0xe3ccab,.98+.07*rng())
    put(mix(deck,line,.78),1.29,0xe1c79d,.89+.16*rng())
    put(line-9,.42,0xb9a58a,.83+.15*rng())
    put(line-1,.12,0x9f8f7d,.94)
    put(line+5,-.38,0x817768,.72)
    if(start)for(let i=1;i<pos.length/3-start;i++){
      const a=last+i,c=start+i
      indices.push(a-1,a,c,c,c-1,a-1)
    }
    last=start
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  b.ownMesh(geo,beachMaterial(b)).name='Arverne • foredunes and strand'
}

function boardwalk(b:ShoreBatch){
  const rng=random(44)
  // A concrete deck between the promenade and the post-Sandy dune.
  // Poles belong to the landward side, benches to the ocean side.
  for(let x=16300;x<19800;x+=18.288){
    const e=x+18.288,a=coast(x,2),c=coast(e,2)
    const p=(r:number,h:number):Point=>[x,board+h,a+r]
    const q=(r:number,h:number):Point=>[e,board+h,c+r]
    b.quad(p(-half,-1),q(-half,-1),q(-half,0),p(-half,0),0x938b7e)
    b.quad(p(half,0),q(half,0),q(-half,0),p(-half,0),tint(0xc5bfb2,.9+.14*rng()))
    b.quad(p(-half+1.2,.051),q(-half+1.2,.051),q(-half+.53,.051),p(-half+.53,.051),0x6f8c90)
    for(const r of [-half,half]){
      const h=r===half?.56:.84
      b.quad(p(r,.01),q(r,.01),q(r,.22),p(r,.22),0x949081)
      b.quad(p(r,h),q(r,h),q(r,h+.115),p(r,h+.115),0x626a66)
    }
    if(x<17320||x>19100)continue
    const az=.5*(a+c)
    for(let j=0;j<6;j++){
      const t=j/6
      b.block('base',x+18.288*t,board+.48,mix(a,c,t)-half,.093,.96,.111,steel)
    }
    if(Math.round((x-16300)/18.288)%2===0){
      const z=a-half-.15
      b.block('base',x,board+4.48,z,.149,9.13,.149,0xb0b4ad)
      b.block('base',x,board+8.63,z+.62,.146,.132,1.46,0x949c9a)
      b.block('base',x,board+8.61,z+1.44,.58,.26,1.24,0x4b5862)
      accent(b,x,board+8.48,z+1.35,0xffedc6,1.36)
    }
    if(rng()>.24)b.block('base',x+9.14,board+.42,az+4.48,3.37,.74,.56,0x84684e)
  }
  // Blue accessible mats over the restored sand at Beach 44 and 52.
  for(const x of [17714,18090,18566,18820]){
    const z=coast(x,2)
    b.path([[x,z+5.3],[x-14,z+8],[x-23,z+18],[x-29,z+26]],2.29,
      (xx,zz)=>4.41-1.18*smoothstep(11,24,zz-coast(xx,2)),0x6daec6)
  }
}

const rock=new T.IcosahedronGeometry(.5)
function groins(b:ShoreBatch){
  const rng=random(387),obj=new T.Object3D()
  // The stone structures are oblique to the local shore. Each begins
  // partly buried, then steps into dark wet armor near its seaward tip.
  for(const [a,c,x,z] of [[17291,16123,17315,16276],[17566,16108,17583,16247],[17761,16145,17767,16194],
    [17998,16093,18007,16225],[18242,16055,18256,16206],[18475,16052,18489,16199],
    [18712,16038,18726,16177],[19066,15994,19082,16103],[19320,15987,19335,16086]]){
    b.path([[a,c],[x,z]],7.86,.43,0x4e5456)
    const n=Math.round(Math.hypot(a-x,c-z)/4.34)
    for(let j=0;j<n;j++)for(const s of [-1,1]){
      const t=(j+rng()*.47)/n,d=s*(1.28+rng()*1.28)
      obj.position.set(mix(a,x,t)+d,.32+rng()*.26,mix(c,z,t))
      obj.rotation.set(.23*rng(),rng()*6.28,.13*rng())
      obj.scale.set(6+rng(),2.06+rng()*.66,6+rng()*2)
      obj.updateMatrix()
      b.add(rock,'base',obj.matrix,tint(t<.3?0x887e75:0x63625e,.61+rng()*.69))
    }
  }
}

export function rockawayShore(b:ShoreBatch){
  beach(b)
  boardwalk(b)
  groins(b)
}
