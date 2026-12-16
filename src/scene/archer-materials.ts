// The red-and-cream checks belong to the Sutphin crossover. The orange
// stack-bond texture runs vertically at the Van Wyck station instead.
import {MeshStandardMaterial,RepeatWrapping,DoubleSide} from 'three'
import {canvasMap} from './materials.ts'
import {type Batch,random} from './geometry.ts'

type Finish='check'|'amber'|'bronze'|'panel'|'turned'|'slat'
export function archerMaterial(b:Batch,finish:Finish){
  const key='archer-'+finish
  if(b.kit.has(key))return key
  const turned=finish==='turned',big=finish==='panel'
  const t=canvasMap(512,512,(p,w,h)=>{
    const rnd=random(19881211)
    if(turned){
      // Overlapping brushed circles on the stainless column jackets.
      p.fillStyle='#837f77';p.fillRect(0,0,w,h)
      for(let y=-1;y<=8;y++)for(let x=-1;x<=8;x++){
        const a=x*64,b=y*64+(x%2?32:0)
        const spin=(.1+rnd()*.74)*Math.PI
        for(let i=0;i<48;i++){
          const theta=spin+i*Math.PI/24,f=Math.round(179+58*Math.cos(2*theta+spin)+rnd()*11)
          p.fillStyle='rgb('+f+','+f+','+(f-3)+')'
          p.beginPath();p.moveTo(a,b);p.arc(a,b,38,theta,theta+.158);p.fill()
        }
        p.strokeStyle='#37363242';p.beginPath();p.arc(a,b,37.9,0,2*Math.PI);p.stroke()
      }
      return
    }
    if(finish==='slat'){
      p.fillStyle='#151617';p.fillRect(0,0,w,h)
      for(let x=0;x<w;x+=32){
        p.fillStyle='#817969';p.fillRect(x,0,28,h)
        p.fillStyle='#fff9e8';p.fillRect(x,0,21,h)
        p.fillStyle='#e1d4c0';p.fillRect(x+21,0,3,h)
      }
      return
    }
    const step=big?128:finish==='check'?32:64,dy=big||finish==='check'?step:step/2
    p.fillStyle=big?'#16171a':'#69605a';p.fillRect(0,0,w,h)
    for(let j=0;j<h/dy;j++)for(let i=-1;i<w/step;i++){
      const x=i*step+(step===dy?0:(j%2)*step/2),y=j*dy
      const white=(i+j)%2===0
      p.fillStyle=big?'#545456':finish==='check'?white?'#ffeacb':'#88372d':
        finish==='amber'?'#fa8445':'#ceb48b'
      p.fillRect(x+1,y+.9,step-1.7,dy-1.63)
      p.fillStyle='rgba(52,31,9,'+(rnd()*.175)+')'
      p.fillRect(x+1,y+1,step-2,dy-2)
      p.fillStyle=big?'#0d0c0c64':'#ffedc562';p.fillRect(x+1.1,y+1,1,dy-2)
      p.fillStyle=big?'#94908a':'#170d0c42';p.fillRect(x+1,y+dy-2.1,step-2,1.36)
    }
  })
  t.wrapS=t.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),bumpMap:t,bumpScale:turned?.00097:.0041,
    roughness:turned?.337:big?.82:.37,metalness:turned?.49:.048}))
  return key
}

export function archerCanopy(b:Batch){
  const key='archer-polycarbonate'
  if(!b.kit.has(key)){
    const t=canvasMap(128,128,(p,w,h)=>{
      p.fillStyle='#e7e6d6';p.fillRect(0,0,w,h)
      for(let x=0;x<w;x+=4){
        p.fillStyle='#d0d0be';p.fillRect(x,0,1,h)
        p.fillStyle='#f8f6ec';p.fillRect(x+2,0,1,h)
      }
      p.fillStyle='#838578';p.fillRect(0,0,w,2)
    })
    t.wrapS=t.wrapT=RepeatWrapping
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),roughness:.51,metalness:.065,
      side:DoubleSide,transparent:true,opacity:.694,depthWrite:false}))
  }
  return key
}

