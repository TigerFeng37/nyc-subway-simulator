// One linear, seamless mask for the whole world. R = multi-scale relief,
// G = chips and pitting, B = fissures, A = embedded dirt and scuff arcs.
// Alpha carries data, not coverage. Each material chooses its own pitch.
import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from 'three'
import {random} from './geometry.ts'
import type {Surfaces} from './materials.ts'

const span=1024,wrap=span-1
const maps=new WeakMap<Surfaces,DataTexture>()
let pixels:Uint8Array<ArrayBuffer> | undefined

function relief(data:Uint8Array){
  const roll=random(149219)
  // Subdivide the periodic lattice in place. Add progressively finer
  // grain only at the new samples so the work stays linear in area.
  const field=new Float32Array(span*span)
  for(let j=0;j<span;j+=128)for(let i=0;i<span;i+=128)field[span*j+i]=(roll()-.5)*122
  let gain=80
  for(let p=64;p>=1;p/=2){
    for(let j=0;j<span;j+=2*p){
      const top=j*span,mid=(j+p)*span,bottom=((j+2*p)&wrap)*span
      for(let i=0;i<span;i+=2*p){
        const next=(i+2*p)&wrap
        const a=field[top+i],b=field[top+next],c=field[bottom+i],d=field[bottom+next]
        field[top+i+p]=(a+b)*.5+(roll()-.5)*gain
        field[mid+i]=(a+c)*.5+(roll()-.5)*gain
        field[mid+i+p]=(a+b+c+d)*.25+(roll()-.5)*gain
      }
    }
    gain*=.87
  }
  for(let i=0;i<field.length;i++){
    const rough=field[i]
    const chipped=Math.max(0,.5-Math.abs(field[(i+63*span)%field.length])*.011)
    data[4*i]=Math.min(255,Math.max(0,Math.round(128+rough)))
    data[4*i+1]=Math.min(255,Math.max(0,Math.round((rough+chipped*52-57)*7)))
  }
}

function traces(data:Uint8Array){
  const roll=random(876522)
  // Stamp a feathered brush wrapping across tile edges. Taper the pressure
  // along each path. A crack occasionally branches into a thinner vein.
  function dab(channel:number,x:number,y:number,size:number,pressure:number){
    const radius=size+.51
    for(let j=Math.ceil(y-radius);j<=y+radius;j++)for(let i=Math.ceil(x-radius);i<=x+radius;i++){
      const ink=Math.min(1,radius-Math.sqrt((i-x)**2+(j-y)**2))
      const at=4*((j&wrap)*span+(i&wrap))+channel
      if(ink>0)data[at]=Math.max(data[at],Math.round(ink*pressure))
    }
  }
  function split(x:number,y:number,angle:number,length:number,r:number,branches:boolean){
    let heading=angle
    for(let i=0;i<length;i++){
      if(i%7===0)heading+=.34*(angle-heading)+(roll()-.5)*1.13
      const a=heading+(roll()-.5)*1.06
      x+=.87*Math.cos(a);y+=.87*Math.sin(a)
      const width=r*(.73+.43*roll())*(1-i/length*.91)
      dab(2,x,y,width,246)
      if(branches&&roll()<.012)split(x,y,a+(roll()>.5?1:-1)*.92,25+roll()*100,width*.81,false)
    }
  }
  for(let i=0;i<15;i++){
    const x=roll()*span,y=roll()*span,angle=roll()*Math.PI,w=.67+roll()*.88
    split(x,y,angle,61+roll()*267,w,true)
    split(x,y,angle+Math.PI,25+roll()*124,w*.95,true)
  }
  // Heel scuffs in groups of short parallel, interrupted sweeps.
  for(let i=0;i<102;i++){
    const x=roll()*span,y=roll()*span,angle=roll()*Math.PI*2
    const radius=17+roll()*129,arc=(9+roll()*47)/radius
    const dark=31+roll()**2*213,count=2+roll()*7
    for(let j=0;j<count;j++){
      const r=radius+roll()*7,start=angle+arc*roll()*.4,end=start+arc*(.45+roll()*.43)
      for(let a=start;a<end;a+=.81/r){
        const ink=Math.sin((a-start)/(end-start)*Math.PI)
        dab(3,x+r*Math.cos(a),y+r*Math.sin(a),.47+roll()*.79,ink*dark*(.55+.45*roll()))
      }
    }
  }
  // Compressed dirt with irregular edges and satellite flecks.
  for(let i=0;i<132;i++){
    const x=roll()*span,y=roll()*span,r=.6+roll()**2*4.4,shade=76+roll()*179
    for(let k=0;k<19;k++)dab(3,x+(roll()-.5)*r*1.75,y+(roll()-.5)*r,r*(.14+.53*roll()),shade)
    for(let k=0;k<7;k++)dab(3,x+(roll()-.5)*28,y+(roll()-.5)*18,.38+roll()*.53,shade*.71)
  }
}

export function wearMap(kit:Surfaces){
  const existing=maps.get(kit)
  if(existing)return existing
  if(!pixels){
    pixels=new Uint8Array(span*span*4)
    relief(pixels)
    traces(pixels)
  }
  const map=kit.keep(new DataTexture(pixels,span,span))
  map.name='Surface wear'
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter
  map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true
  maps.set(kit,map)
  return map
}
