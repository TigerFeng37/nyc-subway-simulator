import {MeshStandardMaterial} from 'three'
import {drawBullet} from '../nyc-brand.ts'
import {HALF,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {porcelain} from './bmt-ceramic.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {label,plate,transferFace} from './union-signs.ts'
import {iron,lime,sage} from './franklin-plan.ts'

export function turnSign(b:Batch,word:string,routes:string,k:number){
  return plate(b,'franklin-turn-'+[word,routes,k].join('-'),1344,218,transferFace(word,routes,k))
}

// Two tile courses of pale green with the much darker green borders
// carried from the IND platforms around the return to the stairwell.
export function tileLine(b:Batch,a:number,z:number,x:number,side:number){
  const y=2.48
  b.sweep(porcelain(b),a,z,[[x+side*.031,y-.1524],[x+side*.031,y+.1524]],lime,1.8288)
  for(const k of [-1,1])b.box('paint',(a+z)/2,x+side*.035,y+k*.184,.017,.064,z-a,0x345730)
}

// Original leaded-glass studies for the 29 lights in the upper walk.
// The colours flow between panes. Each bank shares one translucent map.
function colour(b:Batch,offset:number,count:number){
  const key='franklin-glass-'+offset
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(count*144,256,p=>{
    const palette=['#ffe065','#ea4c24','#ac2276','#742aa6','#263b99','#0989c1','#3fd9bf','#eaf6cb']
    const lead='#1e2026'
    for(let i=0;i<count;i++){
      const j=i+offset,rng=random(62791+j*857)
      p.save();p.translate(144*i,0)
      p.beginPath();p.rect(0,0,144,256);p.clip()
      p.fillStyle=lead;p.fillRect(0,0,144,256)
      const grid=Array.from({length:8},(_,y)=>Array.from({length:5},(_,x)=>
        [36*x+(x&&x<4?rng()*33-16:0),y*256/7+(y&&y<7?rng()*29-14:0)] as const))
      const facet=(vertices:(readonly [number,number])[],shade:string,width=3.9)=>{
        p.beginPath()
        for(const [x,y] of vertices)p.lineTo(x,y)
        p.closePath();p.fillStyle=shade;p.fill()
        p.strokeStyle=lead;p.lineWidth=width;p.stroke()
      }
      for(let y=0;y<7;y++)for(let x=0;x<4;x++){
        const a=grid[y][x],z=grid[y][x+1],c=grid[y+1][x+1],d=grid[y+1][x]
        const m=Math.floor(11+2.86*Math.sin(.783*j+.83*y+.17*x)+rng()*2)
        facet([a,z,c,d],palette[m%8])
        if(rng()>.4)facet(rng()>.5?[a,c,d]:[a,z,d],palette[(m+2+Math.floor(rng()*3))%8],3)
      }
      p.translate(72,143+Math.sin(j*.716)*44)
      p.rotate(.74*Math.sin(j*2.54))
      if(j%4===1){
        for(const s of [-1,1]){
          facet([[0,-13],[52*s,-69],[69*s,-35],[53*s,5],[4*s,13]],'#ffb633',5)
          facet([[0,8],[53*s,6],[61*s,37],[33*s,59],[7*s,23]],'#ce245c',5)
          facet([[39*s,-37],[52*s,-47],[53*s,-27],[34*s,-14]],'#7c1974')
        }
        facet([[-8,-29],[8,-29],[5,21],[0,40],[-6,17]],lead)
      }else if(j%4===3){
        p.strokeStyle=lead;p.lineWidth=26
        p.beginPath();p.moveTo(-26,-81);p.lineTo(-25,31)
        p.bezierCurveTo(-23,90,30,90,30,34);p.lineTo(30,3);p.stroke()
        p.strokeStyle='#f4b32d';p.lineWidth=15;p.stroke()
        facet([[-40,1],[-34,-39],[-65,-84],[14,-84],[-17,-39],[-16,1]],'#ffd950',5)
        facet([[-65,-84],[-55,-96],[4,-96],[14,-84],[-1,-77],[-52,-77]],'#b73525')
      }else{
        for(let k=0;k<9;k++){
          p.rotate(Math.PI*2/9)
          facet([[0,0],[-14,-27],[0,-63],[14,-27]],palette[(k+j)%4])
        }
      }
      p.restore()
    }
  }))
  b.kit.set(key,new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.52,
    transparent:true,opacity:.91,depthWrite:false,roughness:.19,metalness:.12}))
  return key
}

// A solid recessed dado below either wire mesh or glazed sash windows.
export function sash(b:Batch,a:number,z:number,x:number,y:number,kind:'colour'|'mesh'|'glass'='glass'){
  const art=kind==='colour',n=art?29:Math.ceil((z-a)/1.195),pitch=(z-a)/n
  const d=(a+z)/2,sill=kind==='mesh'?.968:.776,span=z-a
  b.box('column',d,x,sill/2,.078,sill,span,sage)
  if(kind==='mesh')b.sweep(exteriorSkin(b,'coastal-wire'),a,z,[[x,sill],[x,y]],0x868e82,.665)
  else b.box('glass',d,x,(y+sill)/2,.019,y-sill,span,0xb8cecb)
  if(art)for(let j=0;j<n;j+=6){
    const count=Math.min(6,n-j),w=pitch*count,mid=a+pitch*j+w/2
    const key=colour(b,j,count)
    for(const k of [-1,1])b.face(key,mid,x+k*.027,1.541,w,1.372,k*HALF)
  }
  for(const h of [.108,sill,2.257,y-.094])
    b.box('column',d,x,h,.144,.139,span,sage)
  if(!art)for(const v of [1.273,1.763,kind==='mesh'?2.57:2.686])
    b.box('column',d,x,v,.058,.029,span,iron)
  for(let i=0;i<=n;i++){
    const u=a+i*pitch
    b.box('column',u,x,y/2,.131,y,i%3?.086:.147,sage)
    if(i===n)continue
    b.box('column',u+pitch/2,x,sill/2,.116,sill-.248,pitch-.196,0x47695a)
    const base=art?2.257:sill
    for(const f of art?[.5]:[.333,.667])
      b.box('column',u+pitch*f,x,(base+y)/2,.056,y-base,.033,iron)
  }
}

export function pickets(b:Batch,a:number,z:number,x:number){
  const span=z-a,n=Math.ceil(span/1.647)
  b.box('column',(a+z)/2,x,-.122,.202,.244,span,iron)
  for(const v of [.139,1.208])b.box('steel',(a+z)/2,x,v,.101,.077,span,iron)
  for(let i=0;i<=10*n;i++){
    const w=i%10===0?.078:.024
    b.box('column',a+span*i/(10*n),x,.632,w,1.16,w,0x263131)
  }
}

// Porcelain pendant fittings over the open stair.
export function pendant(b:Batch,d:number,x:number,y:number,drop:number){
  b.pole('steel',d,x,y-drop/2,.012,drop,iron)
  const h=y-drop
  b.pole('steel',d,x,h,.104,.218,0xb6b4a4)
  for(let j=0;j<6;j++)b.pole('steel',d,x,h-.123-j*.041,.139+j*.031,.054,0x748075)
  b.pole('lamp',d,x,h-.363,.245,.036,0xffe1a5)
  b.pole('lamp',d,x,h-.423,.133,.112,0xffedcc)
}

// The four green leaves and projecting two-line fascia face Fulton St
// on the unpaid side of the southwest turnstile array.
export function facade(b:Batch,d:number,x:number,width:number){
  const title=plate(b,'franklin-entrance',1152,178,(p,w,h)=>{
    p.fillStyle='#111314';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,13,w,2)
    label(p,'Franklin Avenue',17,58,76,614)
    label(p,'Subway Station',17,133,76,614)
    drawBullet(p,'C',724,94,65);drawBullet(p,'S',883,94,65)
    label(p,'Shuttle',968,97,49,169)
  })
  b.box('cement',d,x,3.495,width,.54,.381,0xdfd8c6)
  b.box('column',d+.531,x,2.701,width+.194,.195,1.593,iron)
  b.box('rubber',d+1.286,x,2.922,width+.159,.627,.152,0x1f2521)
  flushPanel(b,title,d+1.286,x,2.922,3.89,.603,.083)
  for(let j=-2;j<2;j++){
    const u=x+(j+.5)*1.076
    b.box('glass',d,u,1.48,.952,1.936,.041,0xb0c6bb)
    b.box('column',d,u,.262,1.036,.524,.067,sage)
    for(const h of [1.061,2.153,2.52])b.box('column',d,u,h,1.079,.117,.087,sage)
    for(const k of [-1,1]){
      b.box('column',d,u+.476*k,1.274,.127,2.54,.122,sage)
      b.box('steel',d+.092*k,u,1.048,.894,.087,.046,0xbfbba5)
    }
  }
  const edge=(width-4.304)/2
  for(const k of [-1,1]){
    const u=x+k*(2.152+edge/2)
    b.box('cement',d,u,1.527,edge,3.054,.397,0xc6bba8)
    for(let j=0;j<7;j++)b.box('cement',d+.196,u,j*.434+.234,edge-.04,.401,.068,0xebe5d6)
  }
  b.pole('column',d+.384,x-2.49,1.176,.056,2.353,sage)
  for(let j=-4;j<=4;j++)b.pole('lamp',d+.384,x-2.49,2.237+j*.034,
    Math.sqrt(.163**2-(j*.034)**2),.037,j<0?0xfffbdd:0x009663)
}
