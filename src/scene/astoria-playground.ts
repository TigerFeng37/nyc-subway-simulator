import * as T from 'three'
import {canvasMap} from './materials.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {random} from './geometry.ts'
import {tree} from './streetscape.ts'
import type {Parkway} from './astoria-alignment.ts'

// The short side of Hoyt Playground borders 31 Street. Two full courts
// and one half court occupy the strip nearest Hoyt Avenue North.
const hoops=[25,52,71.5,91,105]
const fence=0x343f3a
function courtMap(){
  return canvasMap(768,768,(p,size)=>{
    const scale=size/90
    p.setTransform(scale,0,0,-scale,-48*scale,110*scale)
    const fill=(x:number,d:number,w:number,l:number,color:string)=>{
      p.fillStyle=color;p.fillRect(x,d,w,l)
    }
    const ring=(x:number,d:number,r:number)=>{
      p.beginPath();p.arc(x,d,r,0,Math.PI*2);p.stroke()
    }
    p.strokeStyle='#cdccaf';p.lineWidth=.136
    fill(48,20,90,90,'#797669')
    fill(49,21,58,88,'#626159')
    fill(105,21,32,87,'#46532d')
    fill(110,27,23,23,'#3d4851')
    fill(109,85,26,20,'#373e45')
    fill(50,22,1.8,86,'#424f2c')
    for(const [d,l] of [[25,27],[71.5,19.5],[96,9]]){
      fill(53,d,14,l,'#555354')
      p.strokeRect(53,d,14,l)
      if(l>10){
        p.strokeRect(53,d,14,l*.5)
        ring(60,d+l*.5,1.69)
      }
    }
    for(const [i,d] of hoops.entries()){
      const s=i===0||i===2?1:-1
      p.save()
      p.beginPath();p.rect(53,d,14,8.6*s);p.clip()
      fill(58.05,d,3.9,s*5.68,'#327398')
      p.strokeRect(58.05,d,3.9,s*5.68)
      ring(60,d+s*5.68,1.94);ring(60,d+s*1.61,6.49)
      p.restore()
    }
    fill(79,41,22,44,'#596952')
    p.strokeRect(79,41,22,44);p.strokeRect(79,41,22,22)
    ring(90,63,4.71);ring(90,63,1.88)
    for(const d of [41,85])p.strokeRect(84.68,d,10.64,d===41?7.9:-7.9)
    fill(76,95,27,10,'#958c75')
    // Fine aggregate, seams and the worn paint under the rims.
    const rng=random(66596)
    for(let i=0;i<9600;i++)
      fill(48+rng()*90,20+rng()*90,.07+.29*rng(),.065+.24*rng(),rng()<.5?'#5946323b':'#dfdec31c')
  })
}

export function hoytPlayground(b:Parkway){
  if(!b.kit.has('astoriaCourts')){
    const map=b.kit.keep(courtMap())
    b.kit.set('astoriaCourts',new T.MeshStandardMaterial({map,roughness:.94}))
  }
  b.onHoyt(()=>{
    b.box('cement',65,90,-1.21,96,2.36,90.2,0xcfc6b5)
    b.face('astoriaCourts',65,93,0,90,90,0,0xffffff,-Math.PI/2)
    for(const x of [50,72,106,136]){
      const h=x===50?3.02:4.65
      b.sweep(exteriorSkin(b,'wire'),21,109,[[x,.09],[x,h]],fence,2.56,7)
      b.box('base',65,x,h,.086,.085,88,fence)
      b.box('base',65,x,.085,.108,.13,88,fence)
      for(let j=0;j<=22;j++)b.box('base',21+4*j,x,h*.5,.084,h,.082,fence)
    }
    for(const d of [21,109]){
      b.box('base',d,93,3.02,86,.08,.11,fence)
      for(let x=50;x<=136;x+=4)b.box('base',d,x,1.5,.08,3,.08,fence)
    }
    for(const [i,d] of hoops.entries()){
      const s=i===0||i===2?1:-1
      b.box('base',d-s*.5,60,1.71,.12,3.42,.141,0x374846)
      b.box('base',d+s*.355,60,3.35,.12,.15,1.76,0x58615a)
      b.box('base',d+s*1.22,60,3.44,1.81,1.04,.081,0xd3d2c5)
      b.box('base',d+s*1.28,60,3.28,.64,.44,.053,0x545857)
      b.box('base',d+s*1.32,60,3.28,.54,.34,.037,0xd3d2c5)
      const hoop=(j:number)=>b.coord(d+s*(1.56+.232*Math.cos(j*Math.PI/4)),60+.232*Math.sin(j*Math.PI/4),3.047)
      for(let k=0;k<8;k++)b.rod('base',hoop(k),hoop(k+1),.029,0xc45628,.05)
    }
    for(const d of [41,85]){
      for(const x of [86.5,93.5])b.box('base',d,x,1.17,.128,2.34,.12,0xcaccc0)
      b.box('base',d,90,2.34,7.1,.123,.14,0xcaccc0)
    }
    b.box('cement',100,89.5,2.82,26,5.64,.31,0xf2e8d1)
    b.box('cement',29,91,2.47,11.4,4.94,6.08,0xe6d8bc)
    b.box('base',29,91,5.01,11.87,.28,6.47,0x625c53)
    for(const d of [58,66])for(const x of [56,61,66]){
      b.box('base',d,x,.4,2.22,.21,.59,0x334238)
      b.box('base',d+.24,x,.72,2.22,.62,.09,0x424d45)
    }
    if(b.kit.has('cityTree')){
      const rng=random(7373)
      for(const x of [49.43,73,107,128])for(let d=26;d<110;d+=8+8*rng()){
        const p=b.coord(d,x,0),h=5.1+7.76*rng()
        tree(b,p.x,p.y,p.z,h,rng)
        b.face('shadow',d,x,.07,h*.93,h*1.17,0,0xffffff,-Math.PI/2)
      }
    }
  },.14)
}

// A parked bus in the westbound lay-by and the passenger shelter at the
// edge of the courts. Transit-blue lower panels and a pale rooftop HVAC.
export function hoytStop(b:Parkway){
  const ink=0x192b39,blue=0x214f81,white=0xe7e8df
  b.onHoyt(()=>{
    const d=58,x=40.21
    b.face('shadow',d,x,.08,4.72,15.92,0,0xffffff,-Math.PI/2)
    b.box('base',d,x,1.17,2.52,1.41,12.1,blue)
    b.box('base',d,x,2.19,2.51,1.47,12.08,ink)
    b.box('base',d,x,2.993,2.51,.24,12.06,white)
    b.box('base',d-2.1,x,3.286,2.12,.374,6.04,0xbabcd0)
    b.box('base',d-3.79,x,3.476,1.78,.035,1.92,0x484f55)
    b.box('base',d+3.41,x,3.213,1.25,.204,1.36,white)
    b.box('base',d-6.061,x,1.7,2.33,.64,.072,white)
    b.box('base',d-6.098,x,2.47,1.68,.42,.065,ink)
    for(const side of [-1,1]){
      const edge=x+side*1.265
      b.box('base',d,edge,1.34,.021,.117,11.99,0xe9a726)
      b.box('base',d,edge,1.113,.021,.25,11.99,0x5195b1)
      for(let i=-5.8;i<6;i+=1.22)b.box('base',d+i,edge,2.103,.044,1.24,.095,0x101618)
      for(const u of [d-3.9,d+3.72]){
        const wheel=(q:number)=>b.coord(u,x+side*q,.556)
        b.rod('base',wheel(1.058),wheel(1.297),.512,0x16191c)
        b.rod('base',wheel(1.294),wheel(1.319),.307,0x737a82)
      }
      b.box('red',d-6.093,x+side*1.046,1.14,.18,.33,.072)
    }
    for(const u of [d-.86,d+4.92])b.box('base',u,x+1.295,1.49,.065,2.14,1.23,ink)
  })
  b.onHoyt(()=>{
    b.box('base',62,43.61,2.61,2.11,.127,5.82,0x858a86)
    b.box('base',62,43.9,.546,.48,.123,3.73,0x73787d)
    for(const d of [59.19,64.81]){
      b.box('base',d,44.29,1.34,.116,2.58,.118,0x818680)
      b.box('base',d,43.58,1.33,1.61,2.48,.075,0x49555d)
      b.box('base',d-.063,43.57,1.35,1.34,2.06,.064,0x449397)
    }
    b.box('base',65.85,42.52,1.68,.082,3.36,.081,0x949a9e)
    b.box('base',65.85,42.52,3.02,.079,.847,.544,blue)
    b.box('base',65.85,42.52,2.47,.073,.274,.544,white)
  },.14)
}
