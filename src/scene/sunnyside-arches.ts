import type {Layout} from './hub-plan.ts'
import {run,box} from './hub-room.ts'
import {type Batch,PI,HALF} from './geometry.ts'
import {slab} from './willets-point-steel.ts'
import {label,plate} from './union-signs.ts'
import {type Sunnyside,rail,limits,curb,outer,grey,ochre,warm,green,stone,base} from './sunnyside-plan.ts'

// The concrete viaduct has two full-depth arches, one on each side of
// the boulevard median. The transverse ribs have a shallower radius.
const face=6.084
export function band(b:Batch,a:number,z:number,x:number,k:number,y:number){
  const d=(a+z)/2,n=Math.max(1,Math.round((z-a)/.562))
  b.box('cement',d,x,y,.091,.449,z-a,warm)
  b.box('paint',d,x+k*.047,y,.039,.321,z-a,ochre)
  for(let i=0;i<n;i++)b.box('paint',a+(z-a)*(i+.5)/n,x+k*.083,y,.029,.222,(z-a)/n-.092,green)
  for(const q of [a+.102,z-.102])b.box('cement',q,x+k*.076,y,.083,.391,.137,warm)
}

function pier(state:Layout,b:Batch,site:Sunnyside,d:number,s:number){
  const x=s*(face-.583),top=-4.165,h=top-site.street
  b.box('cement',d,x,top-h/2,1.209,h,1.502,stone)
  b.box('cement',d,x,site.street+.286,1.494,.771,1.765,grey)
  for(const y of [site.street+.761,top-.639])b.box('cement',d,x,y,1.436,.192,1.714,warm)
  for(const k of [-1,1]){
    b.box('cement',d,x+k*.623,top-h/2,.087,h-1.836,.868,base)
    b.box('cement',d,x+k*.674,top-h/2,.024,h-1.946,.753,stone)
  }
  state.blocks.push(box(curb(site),d-.894,d+.894,x-.773,x+.773))
}

// Build a continuous barrel over a single bay without burying the
// underpass itself. The end walls and soffit share every spring point.
function bay(b:Batch,a:number,z:number){
  const u=a+.713,v=z-.713,d=(u+v)/2,r=(v-u)/2
  const spring=-5.012,rise=Math.min(3.027,r*.541)
  const top=-1.862
  const x=(t:number)=>d-r*Math.cos(t*PI)
  const h=(t:number)=>spring+rise*Math.sin(t*PI)
  for(const k of [-1,1]){
    const edge=k*face,inside=k*(face-1.094)
    b.box('cement',d,edge-k*.551,-1.677,1.162,.754,z-a,stone)
    b.box('cement',d,edge+k*.21,-1.26,.42,.473,z-a,warm)
    band(b,u,v,edge,k,-1.726)
    for(const side of [edge,inside])b.ribbon('cement',stone,24,(t,j)=>
      [b.coord(x(t),side,j?top:h(t)),x(t)/1.942,(j?top:h(t))/1.942])
    b.ribbon('cement',base,24,(t,j)=>[b.coord(x(t),j?edge:inside,h(t)),t*9,j])
    b.ribbon('cement',warm,24,(t,j)=>[b.coord(x(t),edge+k*.03,h(t)+j*.147),t*9,j])
    for(const p of [a,z]){
      b.box('cement',p,k*(face-.562),-3.297,1.189,3.293,1.43,stone)
      for(let i=0;i<9;i++){
        const x=k*(face+i*.344),h=-2.13+Math.sqrt(i/9)*1.217
        b.box('cement',p,x,h,.361,.392,.331,stone)
      }
    }
  }
  // Central span and two curving transverse haunches above the sidewalk.
  for(const s of [-1,1]){
    const step=(t:number)=>s*(3.17+1.984*Math.sin(HALF*t))
    const rise=(t:number)=>-3.909+2.248*Math.cos(HALF*t)
    b.ribbon('cement',grey,12,(t,j)=>[b.coord(j?a-.169:a+.169,step(t),rise(t)),t*2,j])
    for(const k of [-1,1])b.ribbon('cement',stone,12,(t,j)=>
      [b.coord(a+k*.17,step(t),j?-1.594:rise(t)),t*2,j])
  }
  b.box('cement',a,0,-1.536,6.449,.364,.383,stone)
  b.box('steel',d,0,-1.872,.556,.184,.986,green)
  b.box('lamp',d,0,-1.996,.469,.089,.876,0xffe6b4)
}

// The freestanding metal SUNNYSIDE sign fronts 46 St on the north side
// of Queens Blvd. Face its letters out toward the commercial blocks.
function arch(b:Batch,site:Sunnyside){
  const y=site.street,center=site.plaza!,x=-27.937,ivory=0xddd2aa,iron=0x633f32
  const key=plate(b,'sunnyside-metal-letters',1480,383,(p,w,h)=>{
    p.fillStyle='#754736';p.fillRect(0,0,w,h)
    const word='SUNNYSIDE'
    for(let i=0;i<word.length;i++){
      const t=(i-4)/4
      p.save();p.translate(w*.5+t*628,136+t*t*109);p.rotate(.303*t)
      label(p,word[i],2,6,154,142,'#251e14','center')
      label(p,word[i],0,0,154,142,'#f0eee2','center');p.restore()
    }
  })
  const placard=plate(b,'sunnyside-banner',273,794,(p,w,h)=>{
    p.fillStyle='#205476';p.fillRect(0,0,w,h)
    for(let i=0;i<22;i++){
      p.beginPath();p.ellipse(w/2,h*.492,111,27,i*.16,0,2*PI);p.strokeStyle=i%2?'#df9f43':'#449fa5';p.lineWidth=4;p.stroke()
    }
    label(p,'SUNNYSIDE',136,634,38,256,'#ffda87','center')
    label(p,'Shines',136,685,43,204,'white','center')
  })
  for(const k of [-1,1]){
    const d=center+k*4.282
    b.box('column',d,x,y+4.104,.333,8.225,.291,ivory)
    b.box('cement',d,x,y+.323,.598,.803,.641,grey)
    b.box('paint',d+k*.812,x,y+6.635,.102,2.71,1.091,green)
    for(const h of [5.212,8.083])b.box('column',d+k*.704,x,y+h,.079,.087,1.481,ivory)
    for(const s of [-1,1])b.face(placard,d+k*.812,x+s*.06,y+6.635,1.088,2.673,s*HALF)
  }
  b.box('column',center,x,y+8.032,.243,.226,11.61,ivory)
  b.box('column',center,x,y+6.963,.451,1.029,4.337,iron)
  for(const k of [-1,1])b.face(key,center,x+k*.236,y+6.989,4.321,1.109,k*HALF)
  const at=(t:number,r:number)=>b.coord(center-r*Math.cos(t),x,y+3.586+r*Math.sin(t))
  for(let i=0;i<26;i++)for(const r of [2.84,3.171])
    b.rod('column',at(PI*i/26,r),at(PI*(i+1)/26,r),.117,ivory)
  for(const k of [-1,1])for(const j of [0,1,2]){
    const d=center+k*(.471+j*.887)
    const h=2.827-j*.712
    b.box('column',d,x,y+7.545+h/2,.186,h+.836,.171,ivory)
    for(let i=0;i<16;i++)b.box('steel',d,x,y+8.099+i*h/16,.293,.046,.242,iron)
  }
}

export function concreteArches(state:Layout,b:Batch,site:Sunnyside){
  const houses=site.houses.map(h=>limits(site,h))
  const path=[-site.half,...houses.flatMap(({a,z})=>[a,z]),site.half]
  run(state,b,rail,()=>{
    for(let i=1;i<path.length;i+=2){
      const a=path[i-1],z=path[i],length=z-a
      if(length<.119)continue
      slab(b,a,z,-outer,outer,-1.339,.451,0x9c9583,0,'cement')
      for(const k of [-1,1]){
        const x=k*(outer-.142)
        b.box('cement',(a+z)/2,x,-.769,.372,1.209,length,stone)
        b.box('cement',(a+z)/2,x+k*.17,-.953,.161,.125,length,warm)
        for(let v=a+1.829;v<z-.141;v+=3.658)b.box('cement',v,x+k*.211,-.731,.096,1.189,.184,warm)
      }
      if(length<6)continue
      const n=Math.max(1,Math.round(length/13.949))
      for(let j=0;j<n;j++)bay(b,a+length*j/n,a+length*(j+1)/n)
      for(let j=0;j<=n;j++)for(const k of [-1,1])pier(state,b,site,a+length*j/n,k)
    }
    if(site.id==='714')arch(b,site)
  })
}
