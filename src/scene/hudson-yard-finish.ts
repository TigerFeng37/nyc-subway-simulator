import {random,type Batch} from './geometry.ts'
import {finish} from './atlas-sas-surfaces.ts'

// Brushed stainless and perforated ceiling trays pick up cool indirect
// light from the full-length coves even outside the nearest light's range.
export function inox(b:Batch){
  return finish(b,'hudson-inox',256,256,(p,w,h)=>{
    const rng=random(1934)
    const g=p.createLinearGradient(0,0,w,h)
    for(const [t,c] of [[0,'#aaacaf'],[.27,'#c0c2c3'],[.79,'#b5b7b9'],[1,'#bbbdbf']] as const)g.addColorStop(t,c)
    p.fillStyle=g;p.fillRect(0,0,w,h)
    for(let i=0;i<h;i++){
      p.fillStyle=rng()<.5?'#e7eef712':'#262e3611'
      p.fillRect(0,i,w,1)
    }
  },.38,.41,.26)
}
export function enamel(b:Batch){
  return finish(b,'hudson-crown',256,256,(p,w,h)=>{
    p.fillStyle='#e5e9ed';p.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){
      p.fillStyle='#8998a3';p.fillRect(i,j,1,1)
    }
  },.492,.29,.51)
}
