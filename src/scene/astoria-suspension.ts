import * as T from 'three'
import {type Parkway,streetDatum,queensTower,wardsTower,roadEnd} from './astoria-alignment.ts'

// The lattice bands are separated by a 29 m high opening. The upper
// crosshead is at 96 m, below the tapering caps on the two legs.
const girder=0x4f6971,flange=0x82999d,shadow=0x354953
const sides=[-1,1],half=14.87,anchor=204.216
function tower(b:Parkway,d:number){
  const y=(height:number)=>height-streetDatum-b.frame(d).y
  for(const side of sides){
    const x=side*half
    b.box('base',d,x,y(5),8.8,23,12,0x988e7d)
    b.box('base',d,x,y(15),7.3,5.6,9.6,0xada699)
    b.box('astoriaTower',d,x,y(57),2.58,82,4.2,girder)
    for(const edge of sides){
      b.box('base',d,x+edge*1.33,y(56.8),.38,82.4,4.64,flange)
      b.box('base',d-2.24,x+edge*.68,y(57),.24,81.9,.32,shadow)
    }
    b.box('astoriaTower',d,x,y(99),2.62,5,3.74,girder)
    b.box('base',d,x,y(103),1.64,3.38,2.6,flange)
    b.box('base',d,x,y(104.85),1.02,1.15,1.64,girder)
    b.box('red',d,x,y(105.78),.84,.82,.84)
  }
  for(const level of [54.7,90.48]){
    const x0=half-1.2,width=x0/2
    for(const height of [level,level+5.64]){
      b.box('astoriaTower',d,0,y(height),half*2,1,3,girder)
      b.box('base',d-.15,0,y(height+.55),half*2,.24,3.12,flange)
    }
    for(let j=0;j<4;j++){
      const x=-x0+width*j
      for(const s of sides){
        const p=s===1?x:x+width,q=s===1?x+width:x
        b.rod('base',b.coord(d-1.15,p,y(level)),b.coord(d-1.15,q,y(level+5.64)),.31,girder,.63)
      }
      if(j)b.box('base',d,x,y(level+2.82),.52,5.64,2.28,shadow)
    }
  }
  for(let i=-2;i<=2;i++)
    b.box('base',d,i*5.49,y(75.48),.32,29.84,.52,girder)
  b.box('base',d,0,y(74.93),half*2,.32,.58,flange)
  for(const s of sides)
    b.rod('base',b.coord(d,s*13.5,y(90.5)),b.coord(d,-s*1.2,y(60.5)),.17,girder,.38)
}

export function suspension(b:Parkway){
  if(!b.kit.has('astoriaTower')){
    b.kit.set('astoriaTower',new T.MeshStandardMaterial({roughness:.68,emissive:0x86a9ca,emissiveIntensity:0}))
    b.kit.set('astoriaCable',new T.MeshBasicMaterial({color:0x626c71}))
  }
  const flood=b.kit.material('astoriaTower') as T.MeshStandardMaterial
  const beads=b.kit.material('astoriaCable')
  tower(b,queensTower)
  tower(b,wardsTower)
  const start=queensTower-anchor,end=wardsTower+anchor
  const span=wardsTower-queensTower
  // Fit to the cable crowns, quarter points, sag and saddles in the
  // New York City lidar returns. Suspender spacing follows the truss bays.
  const top=(d:number)=>{
    const t=(d-queensTower)/span
    const k=Math.max(0,queensTower-d,d-wardsTower)/anchor
    return (k?97.6-94.2*k+40.5*k*k:55.45+42.15*(2*t-1)**2)-streetDatum-b.frame(d).y
  }
  for(const side of sides){
    const x=side*half
    for(const [a,z,n] of [[start,queensTower,22],[queensTower,wardsTower,46],[wardsTower,end,22]]){
      for(let j=0;j<n;j++){
        const d=a+(z-a)*j/n,e=a+(z-a)*(j+1)/n
        const head=b.coord(d,x,top(d))
        b.rod('base',head,b.coord(e,x,top(e)),.37,shadow,.78)
        if(j%2===1)b.box('astoriaCable',d,x,top(d)+.22,.84,.94,.81)
        if(j)b.rod('base',head,b.coord(d,x,-.7),.116,girder,.27)
        b.rod('base',b.coord(d,x,-.5),b.coord((d+e)/2,x,-5.14),.26,girder,.49)
        b.rod('base',b.coord((d+e)/2,x,-5.14),b.coord(e,x,-.5),.26,girder,.49)
      }
    }
    const sx=side*15.45
    b.sweep('base',start,end,[[sx,-4.72],[sx,-5.56]],girder,1,25)
    b.sweep('base',237,roadEnd,[[sx,1.03],[sx,-.67],[sx-side,-.67,.6]],flange,1,14)
    for(const [a,z] of [[237,start],[end,roadEnd]]){
      b.sweep('base',a,z,[[sx,-.55],[sx,-3.26,.75]],girder,1,12)
      for(let d=a+19;d<z;d+=36){
        const height=b.frame(d).y+10
        b.box('base',d,x*.74,-height/2-1.3,2.7,height,2.88,0x8f8e81)
        b.box('base',d,x*.7,-3.65,9.4,1.27,3.28,0xaba38f)
      }
    }
  }
  for(const d of [start,end]){
    b.box('base',d,0,-21,34.5,40,33,0x89877b)
    for(const s of sides){
      b.box('base',d,s*half,2,4.15,12.32,22,0xa49e8e)
      b.box('base',d,s*half,8.36,4.8,.94,23,0xbdb7a8)
    }
  }
  return (night:number)=>{
    const light=T.MathUtils.smoothstep(night,.28,.8)
    flood.emissiveIntensity=.54*light
    beads.color.setRGB(.12+2.03*light,.145+1.96*light,.171+1.71*light)
  }
}
