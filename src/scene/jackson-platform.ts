import {type Batch,HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {plate,label} from './union-signs.ts'

// Original layered colour fields for the seven windscreen groups.
// Views of the neighbourhood still show through the thinner layers.
function prism(b:Batch,i:number){
  const key=plate(b,'jackson-prism-'+i,408,512,(p,w,h)=>{
    const light=p.createLinearGradient(0,0,0,h)
    for(const [j,color] of ['#97b4c6','#d2bf96','#5e6c9d','#365a96','#32a3c4'].entries()){
      light.addColorStop(j/4,color)
    }
    p.fillStyle=light;p.fillRect(0,0,w,h)
    const glow=p.createLinearGradient(-79+i*51,-168,69-i*42,178)
    for(const [j,color] of ['#ffdd46','#69dcce','#ffc1ed','#e8ed90','#81cea0','#b1a7d2'].entries()){
      glow.addColorStop(j/5,color)
    }
    p.save();p.translate(w/2,h/2-22+i*16);p.rotate((i-1)*.637)
    p.beginPath();p.ellipse(0,0,115,189,0,0,Math.PI*2)
    p.fillStyle=glow;p.fill()
    p.beginPath();p.ellipse(0,12,97,146,0,0,Math.PI*2)
    p.fillStyle='#ccf7ff76';p.fill()
    p.strokeStyle='#ffeaee84';p.lineWidth=5;p.stroke();p.restore()
    p.fillStyle='#dfedff4b'
    for(const y of [54,62,146,438,464,472,489])p.fillRect(0,y,w,6)
    for(let j=0;j<w;j+=4)p.fillRect(j,0,.633,h)
  })
  const mat=b.kit.material(key)
  mat.transparent=true;mat.opacity=.76;mat.depthWrite=false
  return key
}

// Recessed white panels in bottle-green channels. Full names take a
// three-bay recess with a thin strip of daylight below the roof truss.
export function broadwayPanels(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,north,deck}=ctx
  const steel=0x1e413a,green=0x204539,pale=0xede8dd
  const n=Math.max(1,Math.round((z-a)/1.215)),w=(z-a)/n,wall=x-s*.039
  const edge=(i:number)=>north>0?a+w*i:z-w*i
  const hi=2.694
  b.sweep('column',a,z,[[wall,f+.062,.39],[wall,f+.621,.98],[wall,f+1.22,1.02]],pale,1.2)
  const name=plate(b,'jackson-wind-name',1420,217,(p,w,h)=>{
    p.fillStyle='#0b1112';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,12,w,3)
    label(p,'74 St–Broadway',32,115,161,1349)
  })
  const art=[8,20,32,44,80,104,116]
  for(const h of [.072,1.161,1.24,hi-.023]){
    b.box('column',(a+z)/2,wall+s*.021,f+h,.133,.073,z-a,green)
    b.box('steel',(a+z)/2,wall+s*.091,f+h-.029,.041,.018,z-a,steel)
  }
  for(let i=0;i<=n;i++){
    const d=edge(i)
    b.box('column',d,wall+s*.038,f+hi/2,.126,hi+.043,.089,green)
    b.box('steel',d,wall+s*.084,f+hi/2,.084,hi,.033,steel)
    if(i%3===0)b.box('column',d,wall,f+1.584,.161,3.184,.128,green)
    if(i===n)break
    const middle=edge(i+.5)
    const start=deck.uptown?art.find(j=>i>=j&&i<j+3):undefined
    if(start!==undefined){
      const image=prism(b,i-start)
      for(const k of [-1,1])b.face(image,middle,wall+k*.008,f+1.993,w-.036,1.401,k*HALF)
    }else b.box('column',middle,wall,f+1.961,.048,1.454,w,pale)
    b.box('column',middle,wall+s*.053,f+.603,.042,1.102,.041,green)
    for(const h of [.142,1.092,1.319,hi-.09]){
      b.box('steel',middle,wall+s*.051,f+h,.044,.021,w-.053,green)
    }
    if(i%12===2&&i+3<=n){
      const u=edge(i+1.5)
      const clear=!ctx.openings.some(q=>u>q.a-1.868&&u<q.z+1.868)
      if(!clear)continue
      b.box('column',u,wall+s*.156,f+2.312,.154,.523,2.947,steel)
      b.face(name,u,wall+s*.241,f+2.312,2.874,.465,s*HALF)
      b.box('lamp',u,wall+s*.125,f+2.631,.107,.048,2.712,0xffebc8)
    }
  }
}
