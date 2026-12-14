import {frame,diamond,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {monogram,blockTile,ceramicName,ornament} from './atlas-tiles.ts'
import {trackChevrons} from './irt-surfaces.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'

const foot=.3048,bay=foot*5
const dark=0x303333

// Original line drawings in the small scenic tablet at Borough Hall
// and the frieze over the paired-track islands in East Harlem.
function enamel(b:Batch,bridge:boolean){
  return mosaic(b,bridge?'621-bridge':'232-cupola',648,332,(p,w,h)=>{
    frame(p,w,h,[[0,'#382c30'],[12,'#cdad70'],[20,'#6d5140'],[34,'#929d96']])
    p.fillStyle=bridge?'#465151':'#696c68'
    for(let i=0;i<22;i++){
      const v=139+45*Math.sin(i*1.648)
      p.fillRect(34+i*26,v,26,h-v-34)
    }
    if(bridge){
      p.fillStyle='#65807d';p.fillRect(34,214,w-68,84)
      p.fillStyle='#594936'
      p.fillRect(35,178,w-70,12)
      p.fillRect(111,109,22,127);p.fillRect(w-133,109,22,127)
      p.strokeStyle='#373533';p.lineWidth=8
      p.beginPath();p.moveTo(35,171)
      for(let i=0;i<8;i++)p.lineTo(107+i*72,i%2?170:98)
      p.stroke();p.fillRect(107,94,434,9)
      p.fillStyle='#dec890'
      for(let i=0;i<20;i++)p.fillRect(38+i*28,233+(i%5)*12,17,4)
    }else{
      p.fillStyle='#c1b099';p.fillRect(113,181,422,101)
      p.fillStyle='#594938'
      p.fillRect(135,193,378,68)
      p.fillRect(89,274,470,12)
      p.fillStyle='#decdb1'
      for(let i=0;i<8;i++)p.fillRect(148+48*i,181,15,86)
      p.beginPath();p.moveTo(95,184);p.lineTo(324,124);p.lineTo(553,184);p.fill()
      p.fillRect(287,82,74,69)
      p.fillStyle='#5c6454'
      p.beginPath();p.arc(324,85,39,PI,2*PI);p.fill()
      for(let i=0;i<4;i++)p.fillRect(294+i*17,97,10,32)
    }
  },8,'atlas-')
}

function sky(b:Batch,sun:boolean){
  // Two complementary astronomical motifs for the square insets at
  // Utica Avenue, surrounded by an offset return of the field stripe.
  return mosaic(b,sun?'250-dawn':'250-night',448,448,(p,w,h)=>{
    frame(p,w,h,[[0,'#171f2b'],[48,'#213147'],[55,'#ddbe74'],[65,sun?'#ecd38f':'#182240']])
    p.translate(w*.5,h*.5)
    if(sun){
      for(let i=0;i<18;i++){
        p.rotate(PI/9)
        p.beginPath();p.moveTo(-16,-85);p.lineTo(3,-158);p.lineTo(26,-85)
        p.fillStyle=i%2?'#ab682c':'#5f4d34';p.fill()
      }
      p.fillStyle='#f09d28';p.beginPath();p.arc(0,0,87,0,2*PI);p.fill()
    }else{
      for(let i=0;i<19;i++)diamond(p,147*Math.cos(2.1*i),145*Math.sin(1.23*i),7,10,'#d5d6c6')
      p.beginPath();p.arc(0,0,111,0,2*PI);p.fillStyle='#dbe2d2';p.fill()
      p.beginPath();p.arc(44,-19,96,0,2*PI);p.fillStyle='#182240';p.fill()
    }
  },13,'atlas-')
}

function rib(w:Wall,d:number,color:number){
  const {ctx:{b,y,f},x,s}=w
  w.box('column',d,(y-f+.156)*.5,.105,y-f-.156,.117,color)
  w.box('column',d,y-f-.5,.161,.775,.159,color)
  b.rod('column',b.coord(d,x+s*.099,y-.721),b.coord(d,x+s*.645,y-.216),.038,color,.119)
  for(const h of [1.334,1.494,2.546,2.716])w.box('steel',d,h,.034,.037,.035,color,.118)
}

function express(w:Wall){
  const {ctx:{id,b,deck},bays,face,line,box}=w
  const harlem=id==='621',upper=deck.level===0
  const metal=harlem?0x554531:upper?0x273d5e:0xc59138
  const paint=harlem?0x8f825e:upper?0xd99a39:0x203656
  const glaze=porcelain(b)
  line(2.373,2.847,metal,.009,glaze)
  line(2.411,2.822,paint,.017,glaze)
  line(2.52,2.688,harlem?0x605641:0xe3d2a9,.031,glaze)
  if(harlem)line(.161,.743,0xe1daca,.009,glaze)
  bays(bay,(d,i,free,width)=>{
    const x=d-width*.5
    if(x>w.a+.025)rib(w,x,metal)
    if(!free)return
    if(harlem){
      if(i%4===0){
        const c=0x66503e
        box('paint',d,2.39,1.072,.414,.043,c)
        face(enamel(b,true),d,2.429,.848,.423,.059)
        for(const k of [-1,1])box('paint',d+k*.413,2.186,.157,.177,.036,c)
      }
      return
    }
    // White square tiles, interrupted along the sill by a three-sided
    // riser in every sixth bay and a vent grille in every twelfth.
    const emblem=i%6===0
    const sill=emblem?.623:.373
    box('paint',d,sill,emblem?.537:width,.122,.029,paint)
    if(emblem){
      for(const k of [-1,1]){
        box('paint',d+k*.506,.373,.511,.122,.029,paint)
        box('paint',d+k*.213,.494,.116,.231,.029,paint)
      }
      face(sky(b,(i%12===0)!==upper),d,1.421,.869,.869,.042)
    }else if(i%12===3||i%12===-9){
      box('column',d,1.29,.967,1.851,.036,dark)
      for(let j=0;j<19;j++)box('steel',d,.533+.083*j,.819,.036,.04,0x55585a,.047)
    }
  })
}

function parkway(w:Wall){
  const {ctx:{id,b,deck},stop,track,bays,face,line}=w
  const hall=id==='232'
  if(track){
    bays(bay,(d,_i,_free,width)=>{if(d-width/2>w.a+.019)rib(w,d-width/2,dark)})
    return
  }
  const trim=hall?0x6f4937:id==='248'?0x684e3c:0x727448
  line(2.44,2.862,trim)
  line(2.466,2.822,0x294960,.018,porcelain(b))
  line(2.511,2.783,hall?0x916950:0xc3a56a,.023,porcelain(b))
  line(.008,.178,dark)
  bays(bay,(d,i,free,width)=>{
    const extension=!hall&&Math.abs(d-deck.d)>54
    if(extension){
      w.box('paint',d,2.645,width+.004,.447,.044,id==='248'?0x846451:0x424241)
      return
    }
    if(!free)return
    if(i%3===0)face(hall?enamel(b,false):monogram(b,stop),d,2.635,hall?.872:.423,.433,.051)
    else if(hall)face(ornament(b,stop),d,2.638,width,.222,.051)
  })
  bays(3*bay,(d,i,free)=>{
    if(!free)return
    if(!hall&&Math.abs(d-deck.d)>54){
      if(i%2===0)face(blockTile(b,stop,id==='248'?'NOSTRAND AVE':'KINGSTON AVE'),d,1.966,1.827,.155)
    }else if(i%3===0){
      face(ceramicName(b,stop),d,1.943,hall?3.419:3.051,.56)
    }else if(i%3===1||i%3===-2){
      w.box('column',d,1.28,1.957,1.585,.069,dark)
      face('ad'+Math.abs(i%4),d,1.28,1.899,1.526,.084)
    }
  })
}

// The BMT Fulton Street Greek-key is above the F and FULTON ST run.
// Stick to the 1990s installation, leaving the original orange course
// off the modern Brooklyn-bound and Jamaica-bound station walls.
function fulton(w:Wall){
  const {ctx:{b},line,face,track,bays,stop}=w
  if(track)trackChevrons(w.ctx,w.a,w.z,w.x,w.s)
  const paint=0x244557
  line(2.311,2.877,0xbbac83)
  line(2.348,2.655,paint,.025,porcelain(b))
  const strip=mosaic(b,'M22-name',1200,216,(p,w,h)=>{
    frame(p,w,h,[[0,'#e9d89b'],[13,'#456275'],[24,'#203749']])
    serif(p,'FULTON ST',w/2,h*.55,154,w-95)
  },8,'atlas-')
  bays(1.524,(d,i,free,width)=>{
    face(ornament(b,stop),d,2.743,width+.005,.179,.047)
    if(track&&d-width/2>w.a+.018)rib(w,d-width/2,dark)
    if(free&&i%4===0)face(monogram(b,stop),d,2.491,.302,.291,.055)
  })
  bays(4.572,(d,i,free)=>{
    if(!free)return
    if(!track&&i%3===0)face(strip,d,2.489,2.28,.331,.062)
    if(track&&i%3===0)face(ceramicName(b,stop),d,1.956,1.117,.423,.052)
    if(!track&&i%3===2)w.name(d,1.542,2.451)
  })
}
export function stackedCeramic(w:Wall){
  switch(w.ctx.id){
    case '621':case '250':express(w);return true
    case '232':case '248':case '249':parkway(w);return true
    case 'M22':fulton(w);return true
    default:return false
  }
}

// A fresh jazz-themed mosaic for the 125 Street concourse. The artwork
// uses angular sections, brass and keywork with an abstract staff.
export function harlemPanel(ctx:BayContext,at:number,x:number,dir:number,rise:number){
  const {b,f}=ctx
  const m=mosaic(b,'621-stage',1344,519,(p,w,h)=>{
    const colors=['#57889a','#8fac9a','#b15541','#d7953a','#539d98','#c1ab69','#385978']
    p.fillStyle='#eee3c2';p.fillRect(0,0,w,h)
    for(let i=0;i<12;i++){
      const x=i*112
      p.fillStyle=colors[i%7]
      p.beginPath();p.moveTo(x,h*.278);p.lineTo(x+112,h*.326)
      p.lineTo(x+112,h*.657);p.lineTo(x,h*.71);p.fill()
      p.fillStyle=colors[(i+3)%7]
      p.beginPath();p.moveTo(x,h*.278);p.lineTo(x+112,h*.326)
      p.lineTo(x+112,h*.589);p.fill()
    }
    for(let i=0;i<5;i++){
      p.strokeStyle='#52392d';p.lineWidth=3
      p.beginPath();p.moveTo(0,221+i*25)
      p.bezierCurveTo(382,35+i*25,928,412+i*25,w,221+i*25);p.stroke()
    }
    for(let i=0;i<4;i++){
      p.save();p.translate(219+i*292,i%2?57:97);p.rotate(i%2?-.26:.271)
      p.strokeStyle='#3f3326';p.lineWidth=54;p.lineCap='round'
      const sax=()=>{p.beginPath();p.moveTo(-57,21);p.lineTo(-22,12);p.lineTo(48,278)
        p.bezierCurveTo(81,416,-114,383,-87,278);p.stroke()}
      sax();p.strokeStyle='#d6aa45';p.lineWidth=38;sax()
      p.fillStyle='#5c3d29';p.beginPath();p.ellipse(-81,258,60,36,-.12,0,2*PI);p.fill()
      p.strokeStyle='#dbad38';p.lineWidth=13;p.stroke()
      for(let j=0;j<7;j++)diamond(p,-17+9*j,51+31*j,13,11,'#fbebcb')
      p.restore()
    }
  },8,'atlas-')
  b.face(m,at,x-dir*.055,f+rise+1.416,4.172,1.612,-dir*HALF)
}
