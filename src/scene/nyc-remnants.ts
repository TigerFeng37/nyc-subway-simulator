// Historic platforms visible from running trains, separate from the
// passenger decks. No boarding edge, arrival clock or walking surface.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {measurements} from '../nyc-dimensions.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {clamp} from '../lines.ts'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {ceramicName} from './atlas-tiles.ts'
import {porcelain} from './bmt-ceramic.ts'
import {vaultHeight} from './atlas-vault.ts'
import {fence} from './outdoor-walls.ts'
import {oldSide} from './nyc-remnant-el.ts'
import type {BayContext} from './nyc-bay.ts'

const bay=4.572,iron=0x363837,bronze=0x755939
export type Remnant={a:number;z:number;l:number;r:number}
export function closedSections({plan,id,north}:Pick<BayContext,'plan'|'id'|'north'>){
  const result:Remnant[]=[]
  if(!('remnants' in plan)||!plan.remnants.length)return result
  const {a,z}=plan
  const live=measurements[id][plan.index].filter(p=>!!p)
  const center=live.reduce((n,p)=>n+p.along,0)/live.length
  for(const {left:l,right:r,outline} of plan.remnants){
    const length=Math.min(z-a,outline?.length??(id==='120'?106.7:z-a))
    const d=clamp((a+z)/2-north*((outline?.along??center)-center),a+length/2,z-length/2)
    result.push({a:d-length/2,z:d+length/2,l,r})
  }
  return result
}

// Uneven ceramic tiles, missing glaze, and mineral drips on the shuttered
// Nassau Street platforms. U is vertical on all these swept surfaces.
function stained(b:Batch){
  const key='old-bmt-porcelain'
  if(b.kit.has(key))return key
  const map=canvasMap(1024,1024,(p,w,h)=>{
    const rng=random(3511),step=32
    p.fillStyle='#776858';p.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
      const v=Math.floor(202+rng()*49)
      p.fillStyle=rng()>.989?'#847b6e':'rgb('+v+','+(v-6)+','+(v-19)+')'
      p.fillRect(x+.56,y+.7,step-1,step-1.27)
      p.fillStyle='#fffcee87';p.fillRect(x+.77,y+1,1,step-2)
      if(rng()<.083){
        p.fillStyle='#675a4b90'
        p.beginPath();p.moveTo(x,y+step);p.lineTo(x+16*rng(),y+step)
        p.lineTo(x+7*rng(),y+step-5);p.lineTo(x,y+step-12*rng());p.fill()
      }
    }
    for(let n=0;n<73;n++){
      const x=rng()*w,y=rng()*h
      const wash=p.createLinearGradient(x,y,x+75,y+25)
      wash.addColorStop(0,'#63442100');wash.addColorStop(.77,'#583a1830');wash.addColorStop(1,'#54341800')
      p.fillStyle=wash;p.fillRect(x,y,184,53)
      for(let j=0;j<9;j++){
        p.fillStyle=j%5?'#4e341f18':'#693a1b4b'
        p.fillRect(x+92,y+rng()*55,-214*rng(),rng()*4+.3)
      }
    }
    for(let i=0;i<31000;i++){
      p.fillStyle=i&1?'#4124142c':'#fffef523'
      p.fillRect(rng()*w,rng()*h,.85+rng()*3,.87+rng()*2)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  map.anisotropy=4
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.62,bumpMap:map,bumpScale:.053}))
  return key
}

function pier(ctx:BayContext,d:number,x:number,w:number,color:number,tiled:boolean){
  const {b,f,id,y,plan}=ctx,r=w/2,top=y+vaultHeight(id,plan,d,x)-.23
  if(tiled){
    const mat=id==='M21'?stained(b):porcelain(b)
    for(const k of [-1,1])b.sweep(mat,d-r,d+r,[[x+k*r,f+.175,.62],[x+k*r,f+1.56],[x+k*r,top,.84]],color,4.8768)
    b.box('cement',d,x,(top+f)*.5,w-.009,top-f,w,color)
    b.box('cement',d,x,f+.104,w+.041,.208,w+.051,0x756250)
    b.box('cement',d,x,top-.125,w+.072,.25,w+.08,color)
  }else{
    b.box('column',d,x,(top+f)/2,w,top-f,.066,color)
    for(const s of [-1,1])b.box('column',d,x+r*s,(top+f)/2,.039,top-f,w,color)
    b.box('steel',d,x,f+.11,w+.119,.22,w+.139,iron)
    b.box('steel',d,x,top-.072,w+.11,.32,w+.16,tint(color,.94))
  }
  b.face('shadow',d,x,f+.012,w+1.15,w+1.15,0,0xffffff,-HALF)
}

function unlit(ctx:BayContext,q:Remnant,side:boolean){
  const {b,id,f,deck,y,north,plan}=ctx,{a,z,l,r}=q
  const outer=id==='A42',old=id==='M21',bowery=id==='M19'
  const sign=(l+r)>(plan.left+plan.right)?1:-1
  const tiled=old||outer&&sign*north<0
  const color=old?0xbdab8d:outer?tiled?0xe3e2d2:0x41675b:bowery?0x782d2c:id==='120'?0x837458:0x356356
  const middle=(l+r)*.5
  const rows=side?[middle-sign*.364]:r-l>3.61?[l+1.024,r-1.024]:[middle]
  const roof=y+vaultHeight(id,plan,(a+z)/2,middle)
  for(const x of rows){
    b.sweep('column',a,z,[[x-.194,roof-.19],[x-.194,roof-.438],[x+.194,roof-.438],[x+.194,roof-.184]],old?0x8a8272:iron)
    for(let d=a+.758;d<z-.43;d+=bay) pier(ctx,d,x,tiled?.483:.278,color,tiled)
  }
  const light=middle-sign*((r-l)/2-.573)
  for(let d=a+2.95,i=0;d<z-1.44;d+=bay,i++){
    const lit=outer?i%4!==1:old?i%6===0:i%7===2
    b.box('column',d,light,y-.437,.196,.105,2.56,iron)
    for(const k of [-1,1])b.box(lit?'light':'cement',d,light+k*.043,y-.51,.058,.032,2.457,lit?old?0xdcb689:0xe7e3ce:0x53504a)
    if(old)for(const k of [-1,1])b.box('steel',d+k*1.04,light,(roof+y-.517)*.5,.031,roof-y+.3,.041,iron)
    if(outer&&i%6===2){
      const x=light-sign*.106
      b.box('rubber',d,x,y-.904,.137,.656,3.02,0x17171a)
      for(const k of [-1,1]){
        b.box('steel',d+k*1.163,x,y-.343,.048,.687,.052,iron)
        b.face(deck.panels.name,d,x+k*.073,y-.904,2.987,.622,k*HALF)
      }
    }
  }
  if(id==='120'){
    // The old short side platforms were enclosed during the reconstruction.
    // Leave a narrow lip and interrupted views through the later partitions.
    const x=middle-sign*.668
    for(const [u,v] of [[a,a+19.4],[a+30.48,z-16.31],[z-9.19,z]]){
      b.sweep('cement',u,v,[[x,f,.39],[x,f+.812],[x,y,.64]],0x6e675b,2.31,1.52)
      for(let d=u+1.19;d<v;d+=3.048)b.box('column',d,x,(y+f)/2,.102,y-f,.083,iron)
    }
  }
  if(outer||id==='M19'||id==='M20'||old&&!side){
    // Closed stair mouths and equipment enclosures, with mesh gates
    // between the old support lines. Keep the edge itself unmarked.
    for(const u of [north*38.86,north*3.04,north*-46.418]){
      const d=(a+z)/2+u
      const w=Math.min(r-l-1.127,2.349),wall=middle-sign*w/2
      b.box('liner',d,middle,(y+f)/2,w,y-f,7.287,old?0x878173:outer?0x979d8c:0x5e544c)
      b.sweep(tiled?porcelain(b):'cement',d-3.63,d+3.63,[[wall-sign*.011,f,.42],[wall-sign*.011,y,.72]],
        old?0xd4c1a2:0xb9b4a3,1.8288)
      for(const k of [-1,1]){
        b.box('column',d+k*3.674,middle,f+1.283,w-.139,2.567,.028,iron)
        for(let j=-4;j<=4;j++)b.box('steel',d+k*3.711,middle+j*.206,f+1.183,.033,2.359,.054,0x67675b)
      }
    }
  }
}

function columbus(ctx:BayContext,q:Remnant){
  const {b,f,y,north}=ctx,{a,z,l,r}=q,x=(l+r)/2
  const center=(a+z)/2
  // The middle island carries a fenced north-end transfer walkway.
  // There is no yellow boarding edge on either side of the express pair.
  const end=center+north*33.5,lo=north>0?end:a,hi=north>0?z:end
  b.sweep(porcelain(b,true),lo,hi,[[l+.172,f+.007],[r-.172,f+.007]],0xe2dace,4.8768)
  for(const k of [-1,1]){
    const u=k>0?r-.272:l+.272
    fence(b,lo,hi,u,f,1.277,0x9d9991)
    for(let d=a+.901,i=0;d<z-.51;d+=bay,i++){
      pier(ctx,d,u-k*.775,.311,0x375779,false)
      if(i%2===0)b.box('lamp',d+1.16,u-k*.236,y-.477,.122,.065,2.373,0xeae0c5)
    }
  }
  const inner=north>0?a:end,outer=north>0?end:z
  for(const d of [inner+15.24,outer-16.62]){
    b.box('cement',d,x,(y+f)/2,r-l-1.96,y-f,16.24,0x657075)
    for(const k of [-1,1]){
      b.box('column',d+k*8.229,x,f+1.184,1.45,2.368,.105,0x30414a)
      b.box('steel',d+k*8.291,x+.48,f+1.103,.277,.084,.053,0x959e9f)
    }
  }
  for(const at of [end,center+north*69.4]){
    b.box('steel',at,x,f+1.177,r-l-.53,2.354,.095,0x535d59)
    b.box('column',at,x,y-.616,r-l-1.38,.513,.171,0x111116)
    for(const k of [-1,1])
      b.box('light',at+k*2.291,x,y-.412,2.396,.057,.107,0xf8edd8)
  }
}

function wallOffShuttle(ctx:BayContext,q:Remnant){
  const {b,y,plan,f,deck}=ctx
  const side=q.l>deck.right?1:-1
  const edge=side>0?q.l:q.r
  const x=edge+side*.675
  for(const [a,z] of [[plan.a,q.a],[q.a,q.z],[q.z,plan.z]]){
    if(z-a<.1)continue
    const bay=a===q.a
    b.sweep('liner',a,z,[[x,-.47,.28],[x,f,.69],[x,f+1.53],[x,y,.65]],bay?0x445463:0x3d3938,1.8288)
    for(let d=a+1.124;d<z;d+=4.572){
      b.pole('column',d,x-.158*side,y/2,.143,y,0x92877b)
      if(bay&&d+2.3<z)b.box('paint',d+1.19,x-.029*side,f+1.47,.038,1.616,2.102,0x3e4953)
    }
  }
}

export function closedPlatforms(ctx:BayContext){
  const {b,f,id,plan,station}=ctx
  // The former IND express island is now the paid crossover between
  // both halves of the IRT station, with its own railing and paving.
  if(id==='A24'&&b.course.line.nyc)return
  for(const q of closedSections(ctx)){
    const {a,z,l,r}=q
    // Continuous concrete fascia, top lip and patches in the old coping.
    const deck=station.st.outside,old=id==='M19'||id==='M21'
    const floor=deck?0x9e998e:old?0x6d594a:0x888178
    b.sweep('cement',a,z,[[l,-.382,.35],[l,f-.14,.61],[l,f],[r,f],[r,f-.14,.6],[r,-.382,.35]],floor,2.58,1.31)
    for(const k of [-1,1]){
      const x=k>0?r:l
      b.sweep('steel',a,z,[[x+.01*k,f-.164],[x+.01*k,f-.039]],0x4e473e,.95)
      for(let d=a+.176;d<z;d+=1.524)b.box('column',d,x+k*.021,f-.106,.032,.129,.034,0x493e37)
    }
    if(deck)oldSide(ctx,q)
    else if(id==='420')wallOffShuttle(ctx,q)
    else if(id==='A24')columbus(ctx,q)
    else unlit(ctx,q,Math.abs(l-plan.left)<.05||Math.abs(r-plan.right)<.05)
  }
}

// On the east side of Chambers Street, ceramic pilasters frame a run of
// maroon tablets over large blank cream panels. The side platform is
// enclosed below the mezzanines and opens into the taller center room.
export function chambersWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {id,b,f,y,plan}=ctx
  if(id!=='M21'||s*ctx.north>0)return false
  const mat=stained(b),w=ceramicName(b,atlasStops[id]),roof=y+vaultHeight(id,plan,(a+z)/2,x)
  const stripe=(h:number,height:number,tone:number,depth=.038)=>{
    b.sweep(mat,a,z,[[x+s*depth,f+h],[x+s*depth,f+h+height]],tone,4.8768,1.27)
  }
  b.sweep('liner',a,z,[[x,-.4,.31],[x,f],[x,roof,.33]],0x787269,1.5)
  stripe(.008,.367,0x9a7967);stripe(.374,2.617,0xe6dac4)
  stripe(2.986,roof-f-2.985,0x877d69)
  for(const [h,height,tone] of [[.39,.089,0xcb986c],[.51,.057,0x9f8b5c],[2.09,.098,0xbe9f61],
    [2.203,.538,0xb98a55],[2.278,.391,0x527483],[2.747,.111,0xc7925d]])
    stripe(h,height,tone,h===2.278?.082:.067)
  for(let d=a+.763,i=0;d<z-.31;d+=bay,i++){
    const column=x+s*.171
    b.box('cement',d,column,(f+roof)/2,.282,roof-f,.519,0x97836c)
    b.sweep(mat,d-.258,d+.258,[[x+s*.315,f+.309,.67],[x+s*.315,f+2.61],[x+s*.315,roof,.54]],0xdfccaf,4.8768)
    b.box('cement',d,column,f+.239,.436,.478,.62,0x846855)
    b.box('paint',d,column,f+2.85,.446,.138,.658,bronze)
    if(d+bay>z)continue
    const u=d+bay/2
    b.sweep(mat,d+.753,d+bay-.753,[[x+s*.085,f+.612,.71],[x+s*.085,f+1.278],[x+s*.085,f+2.017]],0xfff5e5,4.8768)
    for(const k of [-1,1]){
      b.box('paint',u+k*1.529,x+s*.091,f+1.31,.037,1.494,.07,0xbf9a66)
      b.box('paint',u+k*1.747,x+s*.09,f+2.477,.071,.231,.231,0xceab5b,0,Math.PI/4)
    }
    if(i%2===0){
      b.box('column',u,x+s*.094,f+2.471,.084,.611,2.973,0x765436)
      b.face(w,u,x+s*.151,f+2.471,2.921,.582,s*HALF,0xcab7a7)
    }
    if(i%5===3){
      // Sealed staircase and its rusting pair of handrails.
      for(let j=0;j<10;j++){
        const step=u-1.3+j*.26,h=(j+1)*.177
        b.box('cement',step,x+s*1.057,f+h*.5,1.26,h,.274,0x675946)
        if(j%3===0)b.pole('column',step,x+s*1.624,f+h+.483,.021,.975,0x51362c)
      }
      b.rod('column',b.coord(u-1.4,x+s*1.624,f+1.088),b.coord(u+1.189,x+s*1.624,f+2.835),.037,0x5b3927)
      b.box('cement',u+1.369,x+s*1.046,f+1.561,1.38,3.122,.269,0xb6a88e)
    }
  }
  return true
}
