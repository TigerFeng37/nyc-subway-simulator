// From the island at Bowling Green the short, closed platform is
// visible ACROSS the downtown road. Its own pocket track is behind it.
import type {BayContext,Rect} from './nyc-bay.ts'
import {type Batch,HALF,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {stopBeam} from './nyc-junction.ts'

// A new sepia drawing for the temporary history panels. The screen is
// only chest high, with the old columns and dark track visible above it.
function print(b:Batch,harbor:boolean){
  const key=harbor?'shuttle-battery':'shuttle-square'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(864,288,(p,w,h)=>{
    const rand=random(harbor?1909:1918)
    p.fillStyle='#ced0bf';p.fillRect(0,0,w,h)
    for(let j=0;j<2;j++)for(let x=-3;x<w;){
      const size=harbor?23+rand()*43:76+rand()*57
      const top=harbor?72+rand()*65+j*57:14+rand()*68+j*24
      p.fillStyle=j?(rand()>.5?'#877460':'#9c8b73'):'#ab9b83'
      p.fillRect(x,top,size,250)
      p.fillStyle=j?'#55483e':'#8f7f6b'
      p.fillRect(x-3,top-3,size+6,5)
      p.fillRect(x+size*.8,top,size*.2,250)
      if(rand()>.62)p.fillRect(x+8,top-14,6,14)
      for(let y=top+7;y<230;y+=16)for(let u=x+4;u<x+size-5;u+=11){
        p.fillStyle=rand()<.23?'#d2c4ab':j?'#534638':'#756857'
        p.fillRect(u,y,5,10)
      }
      x+=size+1
    }
    p.fillStyle=harbor?'#aaa38c':'#c0ab89';p.fillRect(0,219,w,70)
    for(let n=0;n<380;n++){
      p.fillStyle=n%2?'#36231563':'#fbecd3aa'
      p.fillRect(rand()*w,220+rand()*68,rand()*34,1.4)
    }
    if(harbor){
      p.fillStyle='#403532'
      p.fillRect(130,154,14,82);p.fillRect(214,154,14,82)
      p.beginPath();p.moveTo(37,227);p.lineTo(326,227)
      p.lineTo(297,248);p.lineTo(65,248);p.fill()
      for(let y=189;y<227;y+=19){
        p.fillStyle='#e4ddcc';p.fillRect(74,y,226,18)
        p.fillStyle='#554f42';p.fillRect(62,y-3,251,4)
        for(let x=79;x<292;x+=9)p.fillRect(x,y+4,5,8)
      }
    }else for(let i=0;i<24;i++){
      const x=rand()*w,y=215+rand()*42
      p.fillStyle='#483d34';p.fillRect(x,y,8,19);p.fillRect(x+2,y-6,4,6)
      for(const s of [0,6])p.fillRect(x+s,y+15,3,14)
    }
    for(let i=0;i<18500;i++){
      p.fillStyle=i%2?'#ffdbb930':'#4c3b253b'
      p.fillRect(rand()*w,rand()*h,2,2)
    }
    const x=harbor?562:166
    p.fillStyle='#945031';p.fillRect(x,0,208,h)
    p.fillStyle='#fff3dc';p.font='bold 23px Arial'
    p.fillText(harbor?'South Ferry':'Bowling Green',x+19,62)
    p.fillRect(x+19,78,172,1)
    p.font='20px Georgia'
    p.fillText(harbor?'The Battery':'Shuttle platform',x+19,110)
    p.font='34px Georgia';p.fillText(harbor?'1918':'1909',x+19,236)
  }),.304)
}

export function bowlingShuttle(ctx:BayContext,q:Rect){
  const {b,y,f,plan,north}=ctx,{a,z,l,r}=q
  const s=-north,edge=s>0?l:r,x=edge+s*.78
  const bumper=s>0?a:z,axle=s>0?plan.rails[0]:plan.rails.at(-1)!
  const rear=s>0?plan.right:plan.left
  b.sweep('cement',a,z,[[rear,-.488,.27],[rear,f,.41],[rear,y-.9,.74],[rear,y,.34]],0x75614e,2.44)
  for(const h of [1.53,1.65,2.842,2.947,3.165])
    b.pipe('rubber',a,z,rear-s*.156,h,.048,0x322722)
  stopBeam(b,bumper+s*.182,north,axle)
  b.box('cement',bumper-s*.127,(edge+axle+s*2.45)/2,(y-.43)/2,
    Math.abs(axle-edge)+2.45,y+.43,.246,0x615447)
  // Where the original tunnel is still intact the tiled wall runs up
  // to the pocket, from the Wall Street end of the station.
  const start=s>0?plan.a:z,end=s>0?a:plan.z
  b.sweep('liner',start,end,[[x,-.45,.24],[x,f,.56],[x,y,.82]],0x953d27,1.524)
  for(const h of [f+.11,f+2.401,y-.351])
    b.sweep('steel',start,end,[[x-s*.044,h],[x-s*.044,h+.047]],0x382f29)
  for(let d=start+2.286;d<end-.3;d+=4.572)
    b.pole('column',d,x-s*.097,y/2,.174,y,0x725b4b)
  const span=(z-a)/10,ceil=y-.694
  b.sweep('column',a,z,[[x-s*.188,y],[x-s*.188,ceil],[x+s*.201,ceil],[x+s*.201,y]],0x493e34)
  b.sweep('paint',a,z,[[x-s*.217,ceil+.032],[x-s*.217,ceil+.111]],0x62554a)
  b.sweep('cement',a,z,[[l,f+.007],[r,f+.007]],0x998879,2.32)
  for(let i=0;i<=10;i++){
    const d=bumper+s*i*span
    b.pole('column',d,x,(ceil+f)/2,.171,ceil-f,0x514c45)
    for(const v of [f+.113,ceil-.152,ceil-.052])
      b.pole('column',d,x,v,.202,.103,0x655a4d)
    if(i===10)break
    const at=d+s*span/2
    b.box('column',d,rear-s*.097,y*.5,.185,y,.198,0x413a34)
    if(i===0||i===9){
      for(const level of [f+.151,f+1.244])
        b.box('steel',at,x+s*.178,level,.074,.087,span,0x493e39)
      for(let j=1;j<32;j++)b.box('column',d+s*j*span/32,x+s*.164,f+.681,.043,1.362,.046,0x392f27)
    }else{
      b.box('column',at,x+s*.199,f+.803,.073,1.605,span,0x3c3632)
      b.face(print(b,i%2===1),at,x+s*.143,f+.798,span-.221,1.544,-s*HALF)
      b.box('steel',at,x+s*.195,f+1.604,.151,.046,span,0x726452)
    }
    b.box('column',d,x+s,ceil+.16,2.349,.27,.21,0x39352f)
    if(i%2===0){
      b.box('column',at,x-s*.049,ceil-.076,.273,.123,1.384,0x645846)
      b.box('lamp',at,x-s*.094,ceil-.158,.172,.053,1.232,0xffefcc)
      b.face('reflection',at,x-s*.206,ceil-.197,3.07,.84,-s*HALF,0xffdc9a)
    }
  }
  const rng=random(1977)
  for(let i=0;i<120;i++){
    const d=a+rng()*(z-a)
    b.box('cement',d,edge+s*.003,f-.198-rng()*.472,.021,
      .051+.113*rng(),.09+.347*rng(),rng()<.31?0xb8afa0:0x62534b)
  }
}
