// Separate commissions at the same intersection. The 1905 brick and
// frieze belong below 149 Street. The 1917 tile is across the 4 tracks.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import type {Wall} from './atlas-wall.ts'
import {diamond,frame,mosaic,porcelain} from './bmt-ceramic.ts'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {accessibility,label,type Ctx} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {east} from './hostos-plan.ts'

const pearl='#f2e4bf',gold='#b3915b',navy='#242d3c'
const prefix='hostos-'

function cartouche(b:Batch){
  return mosaic(b,'jerome-149',252,252,(p,w,h)=>{
    frame(p,w,h,[[0,'#646f65'],[9,'#cdaa6d'],[18,'#5e4734'],[23,'#987449']])
    for(const [i,tone] of [[27,'#253043'],[35,pearl],[40,'#252c3a']] as const){
      p.fillStyle=tone
      p.fillRect(i,56,w-i*2,h-112)
      p.fillRect(56,i,w-112,h-i*2)
    }
    label(p,'149',w/2,h*.534,124,164,pearl,'center',400)
  },6,prefix)
}

// Gold and rust chevrons terminate in the central diamond of each panel.
export function jeromeTrim(b:Batch){
  return mosaic(b,'concourse-frieze',720,116,(p,w,h)=>{
    p.fillStyle='#756349';p.fillRect(0,0,w,h)
    for(const [i,c] of ['#413727',gold,'#bfa274','#74523c','#a58c5e'].entries()){
      const n=7*i
      p.fillStyle=c;p.fillRect(0,n,w,h-2*n)
    }
    for(const k of [-1,1]){
      p.save();p.translate(w/2,h/2);p.scale(k,1)
      for(const [n,c] of ['#43372b',gold,'#516254'].entries()){
        p.strokeStyle=c;p.lineWidth=7
        p.beginPath()
        p.moveTo(65,-49+7*n);p.lineTo(17+10*n,0);p.lineTo(65,49-7*n);p.stroke()
      }
      p.restore()
    }
    diamond(p,w/2,h/2,31,37,'#43504a')
    diamond(p,w/2,h/2,22,28,'#9b5634')
  },6,prefix)
}

function jerome(w:Wall){
  const {ctx:{b,f,y},x,s,a,z,line,face,bays,box}=w
  const tile=porcelain(b),trim=jeromeTrim(b),mark=cartouche(b)
  b.sweep('liner',a,z,[[x,-.446,.24],[x,f+.34,.63],[x,y,.46]],0x564e43,2.438)
  line(.28,2.726,0xebe8df,.007,tile)
  line(.258,.368,0x49605d,.015,tile)
  line(2.255,2.724,0x55655d,.018,tile)
  for(const h of [.448,.586,1.924,2.843,2.983]){
    const u=x+s*(h<1?.092:.119)
    b.sweep('rubber',a,z,[[u,f+h-.054],[u+s*.076,f+h-.036],[u+s*.076,f+h+.038],
      [u,f+h+.049]],h===1.924?0x242423:0x383634)
  }
  // Each cartouche projects by one tile course into the field. Brackets
  // continue the cast transverse beams down the joints on both sides.
  bays(1.524,(d,i,_free,width)=>{
    const joint=d-width/2
    face(trim,d,2.49,width+.003,.344,.029)
    if(i%3===0&&width>1.4){
      box('base',d,2.452,.712,.695,.052,0x4b554e,.046)
      face(mark,d,2.458,.632,.639,.083)
    }
    if(joint<a+.02)return
    box('column',joint,1.666,.079,2.624,.116,0x303333)
    box('column',joint,2.986,.105,.945,.176,0x272a2a)
    box('steel',joint,2.656,.157,.248,.057,0x393531,.161)
    b.rod('column',b.coord(joint,x+s*.149,f+2.617),
      b.coord(joint,x+s*.742,y-.157),.037,0x393937,.123)
    for(const k of [-1,1])b.rivet(joint+k*.044,x+s*.192,f+2.629,0x57534b,s*HALF,.018,.012)
  })
}

// Original drawing of the broad brown infill, two borders and small
// lozenge or rosette set into the ochre field. Carry the band around
// the returns inside both new elevator pockets.
function mottTrim(b:Batch,flower:boolean){
  return mosaic(b,'mott-'+(flower?'rosette':'lozenge'),1000,248,(p,w,h)=>{
    p.fillStyle='#3b483f';p.fillRect(0,0,w,h)
    for(const [i,c] of [[8,'#424b53'],[33,'#8a9fae'],[43,'#e2bf83']] as const){
      p.fillStyle=c;p.fillRect(0,i,w,h-2*i)
    }
    p.fillStyle='#eee0bc';p.fillRect(37,76,689,96)
    p.fillStyle='#756151';p.fillRect(44,83,675,82)
    for(const x of [754,990]){
      p.fillStyle='#72869a';p.fillRect(x,40,10,168)
    }
    if(flower){
      p.fillStyle='#67543f';p.fillRect(764,43,226,162)
      for(let i=0;i<8;i++){
        p.save();p.translate(876,h/2);p.rotate(i*PI/4)
        p.beginPath();p.ellipse(0,-43,19,28,0,0,2*PI)
        p.fillStyle=i%2?'#324746':'#3c3834';p.fill()
        p.restore()
      }
      p.strokeStyle=pearl;p.lineWidth=5
      for(const r of [15,73]){
        p.beginPath();p.arc(876,h/2,r,0,PI*2);p.stroke()
      }
      for(const k of [-1,1]){
        p.beginPath();p.ellipse(876,h/2,119,31,k*.614,0,2*PI);p.stroke()
      }
    }else{
      for(const i of [-1,1])for(const j of [-1,1]){
        p.fillStyle='#30413b';p.beginPath()
        p.moveTo(876+i*105,124+j*33);p.lineTo(876+i*53,124+j*74)
        p.lineTo(876+i*53,124+j*33);p.fill()
      }
      diamond(p,876,124,111,81,'#435647')
      diamond(p,876,124,96,69,'#f1e1b9')
      diamond(p,876,124,85,61,'#75533d')
    }
  },6,prefix)
}

// Long yellow brick, lighter than the generic red-brown field. The
// joint runs through each return on a half bond. The small pits and
// mineral residue are in the map to preserve a single wall draw.
function mottBrick(b:Batch){
  const key='hostos-mott-brick'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(768,768,(p,w,h)=>{
    const rng=random(149)
    p.fillStyle='#b8b2a2';p.fillRect(0,0,w,h)
    for(let col=0;col<28;col++){
      const x=w*col/28,dx=w/28
      for(let y=(col%2?-48:0);y<h;y+=96){
        const v=Math.floor(34*rng())
        p.fillStyle='rgb('+(188+v)+','+(162+v)+','+(109+v)+')'
        p.fillRect(x+.72,y+.8,dx-1.44,94.4)
        p.fillStyle='#4e39285c';p.fillRect(x+.79,y+.74,1.14,94.5)
        p.fillStyle='#fff9df73';p.fillRect(x+dx-1.49,y+.74,.85,94.5)
        for(let i=0;i<44;i++){
          p.fillStyle=rng()>.39?'#574f3828':'#fffae13e'
          p.fillRect(x+rng()*dx,y+rng()*96,.7+rng()*1.63,.4+rng()*3.31)
        }
      }
    }
    for(let i=0;i<36;i++){
      const x=w*rng(),y=h*rng()
      for(let j=0;j<65;j++){
        p.fillStyle=j%3?'#49453e19':'#eae6e029'
        p.fillRect(x+32*rng(),y+48*rng(),1+6*rng(),1+9*rng())
      }
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.47,metalness:.023,
    bumpMap:map,bumpScale:.0029,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.19}))
  return key
}

export function mottField(b:Batch,a:number,z:number,x:number,s:number,f:number,y:number){
  b.sweep(mottBrick(b),a,z,[[x,f,.53],[x,f+.347,.778],[x,f+1.33,1.1],[x,f+2.677,.88]],
    0xf0f4ff,1.8288)
  b.sweep('cement',a,z,[[x,f+2.67],[x,y]],0x7e796e,2.438)
  for(const [h,t,c] of [[.045,.09,0x242622],[2.667,.135,0x464440]]){
    b.sweep('base',a,z,[[x+s*.022,f+h-t/2],[x+s*.022,f+h+t/2]],c)
  }
  const n=Math.max(1,Math.round((z-a)/3.716)),pitch=(z-a)/n
  for(let i=0;i<n;i++){
    b.face(mottTrim(b,i%3===1),a+pitch*(i+.5),x+s*.016,f+2.143,pitch+.002,.914,s*HALF)
  }
}

function mott(w:Wall){
  const {ctx:{b,deck,north,f,y},x,s,a,z,face,box}=w
  const end=deck.d+north*63.78
  const lo=north>0?a:Math.max(a,end),hi=north>0?Math.min(end,z):z
  if(hi>lo)mottField(b,lo,hi,x,s,f,y)
  // The extension at the east end uses square white tile and a short
  // burgundy course. It does not carry the original Mott Avenue frieze.
  const q=north>0?Math.max(a,end):a,r=north>0?z:Math.min(z,end)
  if(r>q){
    b.sweep(porcelain(b),q,r,[[x,f,.61],[x,f+1.574,1.13],[x,y,.69]],0xedeae2,1.8288)
    for(const [h,t,c] of [[.117,.234,0x494139],[2.332,.221,0x682c31],[2.489,.052,0x392621]]){
      const u=x+s*.016
      b.sweep(porcelain(b),q,r,[[u,f+h-t*.5],[u,f+h+t*.5]],c,1.8288)
    }
  }
  const enamel=plate(b,'hostos-lower-name',992,132,(p,w,h)=>{
    p.fillStyle='#0e1115';p.fillRect(0,0,w,h)
    p.fillStyle='#eaecea';p.fillRect(0,8,w,2)
    label(p,'149 Street - Hostos',20,h*.56,109,w-156)
    accessibility(p,w-68,h*.548,44)
  })
  const tablet=mosaic(b,'mott-tablet',880,176,(p,w,h)=>{
    frame(p,w,h,[[0,'#5e7777'],[9,'#c29355'],[26,'#485548']])
    label(p,'MOTT AVENUE',w/2,h*.535,114,w-72,pearl,'center',500)
  },7,prefix)
  const anchor=(deck.uptown?21.379:12.999)-east
  for(let i=-4;i<=10;i++){
    const d=deck.d+north*(12.192*i+anchor)
    if(d<a+2.19||d>z-2.19||w.ctx.openings.some(o=>o.a<d+1.82&&o.z>d-1.82&&o.l<x+.7&&o.r>x-.7))continue
    // The metal plate leaves the margins of the former tablet visible.
    const old=(d-end)*north<0
    if(old)face(tablet,d,2.125,4.1,.818,.034)
    const at=old?d-north*.163:d,h=old?2.13:1.795
    box('column',at,h,3.435,.481,.051,0x393935,.065)
    face(enamel,at,h,3.416,.456,.095)
  }
  for(const h of [2.831,2.938]){
    b.pipe('column',a,z,x+s*.072,f+h,.034,0x554f47)
  }
}

export function hostosWall(w:Wall){
  if(w.ctx.id==='415')jerome(w)
  else if(w.ctx.id==='222')mott(w)
  else return false
  return true
}

// The lettering follows the old directional tablets, including the
// never-completed N.Y. Central link. The other boards use current names.
export function tablet(b:Batch,copy:string){
  const rows=copy.split('|')
  return mosaic(b,'directions-'+copy,808,rows.length>1?178:131,(p,w,h)=>{
    frame(p,w,h,[[0,'#6a5536'],[7,gold],[16,navy],[23,pearl],[27,navy]])
    const size=rows.length===1?67:55
    rows.forEach((row,i)=>label(p,row,w/2,h*.54+(i-(rows.length-1)*.5)*size,size,w-81,pearl,'center',500))
    if(copy.startsWith('N.Y.')){
      const rng=random(1905)
      for(let j=0;j<168;j++){
        const x=252+49*Math.sin(j)+83*rng()
        p.fillStyle=j%3?'#98805c5c':'#dad0aa73'
        p.fillRect(x,rng()*h,2+rng()*15,1+rng()*19)
      }
    }
  },5,prefix)
}

// An original field of interleaving curves for the new blue-and-gold
// glass mosaic by the northbound elevator. No reference image is sampled.
export function riverPanel(b:Batch){
  return mosaic(b,'river',740,425,(p,w,h)=>{
    const color=['#1f377c','#3669a7','#53a7bc','#213483','#a0d3ce','#35568d']
    p.fillStyle='#153c54';p.fillRect(0,0,w,h)
    const pool=(p:Ctx,x:number,y:number,r:number,angle:number,n:number)=>{
      p.save();p.translate(x,y);p.rotate(angle)
      for(let i=0;i<6;i++){
        p.beginPath();p.ellipse(0,0,r*(1-i*.154),r*(.614-i*.093),0,0,PI*2)
        p.fillStyle=color[(n+i)%color.length];p.fill();p.translate(-r*.087,r*.021)
      }
      p.restore()
    }
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const x=i*183-j*27,y=j*128-8+44*Math.sin(i*4+j)
      pool(p,x,y,153,.61*Math.sin(i+j),i+j)
    }
    for(const [x,y,r] of [[132,79,65],[481,254,52],[315,296,39],[663,76,36]]){
      p.fillStyle='#edc446';p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()
      diamond(p,x-r*.25,y,r*.356,r*.78,'#9b4737')
      diamond(p,x+r*.44,y-r*.18,r*.268,r*.482,'#1e456e')
    }
  },6,prefix)
}
