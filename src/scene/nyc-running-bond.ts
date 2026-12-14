// Weathered running bond for the masonry landmarks. The broad wash,
// mortar joints, discolouration and runoff all use a stable material seed.
import * as T from 'three'
import {canvasMap} from './materials.ts'
import {random,type Batch} from './geometry.ts'

export function runningBond(b:Batch,w:number,h:number){
  const key='NYC running bond '+w+'×'+h
  if(!b.kit.has(key)){
    const rng=random(24531+w*h),cols=Math.round(w/.214),rows=Math.round(h/.073)
    const map=canvasMap(1024,768,(g,m,n)=>{
      g.fillStyle='#a59e90';g.fillRect(0,0,m,n)
      const dx=m/cols,dy=n/rows
      for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
        const color=72+25*rng()
        g.fillStyle='hsl('+(21+18*rng())+' '+(11+rng()*16)+'% '+color+'%)'
        g.fillRect(dx*(i+(j%2)*.5),dy*j,dx-.5,dy-.47)
      }
      const dirt=g.createLinearGradient(0,0,0,n)
      dirt.addColorStop(0,'#2717075a');dirt.addColorStop(.15,'#372b2200')
      dirt.addColorStop(.66,'#27180806');dirt.addColorStop(1,'#2928254a')
      g.fillStyle=dirt;g.fillRect(0,0,m,n)
      for(let i=0;i<220;i++){
        g.fillStyle='rgba(53,45,33,'+(.017+.125*rng())+')'
        g.fillRect(rng()*m,0,2+rng()*8,rng()**2*n)
      }
      for(let i=0;i<31;i++){
        const x=m*rng(),y=n*rng(),r=43+233*rng()
        const s=g.createRadialGradient(x,y,0,x,y,r)
        s.addColorStop(0,'#22151827');s.addColorStop(1,'#22151800')
        g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2)
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(map),roughness:.935}))
  }
  b.ownSign(key)
  return key
}
