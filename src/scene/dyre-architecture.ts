// Recessed semicircular openings and tile caps on the former
// Westchester, with the later aluminum frames on Gun Hill Road.
import {type Batch,PI} from './geometry.ts'
import {type Layout,avenue,roomFrame,mapped} from './hub-plan.ts'
import {run,box} from './hub-room.ts'
import {bullets,label} from './nyc-sign-graphics.ts'
import {plate,gateArrow} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {houses,threshold,floorOutline} from './dyre-plan.ts'

const cream=0xe5d4ae,stone=0xcab991,clay=0x934c32,blue=0x2e5a75
const enamel=0x38554e,iron=0x323c3b,metal=0x9faaa7
const panel=(b:Batch,x:number,y:number,w:number,h:number,ink:number)=>
  b.box('cement',0,x,y,w,h,.217,ink)

function entrance(b:Batch,id:string,x=0,w=3.188,secondary=false){
  const {entry,exit,roof}=houses[id]
  const frame=id==='503'?metal:id==='505'?enamel:blue
  const count=id==='503'?4:2
  const width=w/count,sign=plate(b,'dyre-portal-'+id+secondary,1214,187,(p,width,height)=>{
    p.fillStyle='#111619';p.fillRect(0,0,width,height)
    p.fillStyle='#e4e1da';p.fillRect(0,9,width,6)
    label(p,entry+' Station',31,101,91,974)
    if(secondary)label(p,'Exit',1102,103,68,161,'#fff','center')
    else bullets(p,'5',1114,97,66)
  })
  for(let j=0;j<count;j++){
    const u=x+(j+.5-count/2)*width
    for(const s of [-1,1]){
      b.box('column',0,u+s*width*.456,1.157,.105,2.34,.139,frame)
      b.box('steel',s*.12,u,1.117,width*.796,.067,.103,metal)
    }
    b.box('column',0,u,.391,width-.06,.793,.108,frame)
    b.box('steel',0,u,.112,width-.106,.209,.121,metal)
    b.box('glass',0,u,1.496,width-.103,1.503,.063,0x96b3ba)
    b.box('column',0,u,2.277,width-.032,.214,.113,frame)
    if(id==='501'||id==='502')b.box('column',0,u,1.532,.057,1.419,.073,frame)
  }
  b.box('rubber',0,x,2.599,w+.147,.461,.28,iron)
  b.face(sign,.146,x,2.599,w+.094,.419,PI)
  b.face(gateArrow(b,exit,0,false),-.146,x,2.599,w+.094,.419,0)
  panel(b,x,(roof+2.811)*.5,w+.25,roof-2.811,stone)
}

function arch(b:Batch,x:number,w:number,roof:number,floor:number,door=false){
  const r=w*.433,spring=roof-r-.374
  const point=(t:number,y=0)=>b.coord(-.137,x+r*Math.cos(t),spring+(r+y)*Math.sin(t))
  const span=18
  // Stone voussoirs and the recessed fanlight. The lighting planes
  // sit beyond the muntins, so the curved return has physical depth.
  for(let j=0;j<span;j++){
    const a=PI*j/span,z=PI*(j+1)/span
    const from=x+r*Math.cos(z),to=x+r*Math.cos(a),top=spring+r*Math.sin((a+z)*.5)
    const u=(from+to)/2
    panel(b,u,(roof+top)*.5,to-from+.004,roof-top+.031,cream)
    const sill=door?2.82:spring
    if(top>sill)b.box('glass',-.012,u,(sill+top)*.5,to-from+.004,top-sill,.08,0x95afb2)
    b.rod('cement',point(a),point(z),.108,j%3?stone:cream,.288)
    if(!door&&j%3===0)b.rod('column',b.coord(-.128,x,spring),point(a),.022,enamel,.038)
  }
  if(door){
    entrance(b,'505',x,w*.86)
    return
  }
  panel(b,x,floor*.5,w,floor,cream)
  for(const s of [-1,1]){
    b.box('cement',-.084,x+s*r,(spring+floor)*.5,.224,spring-floor,.319,stone)
    b.box('cement',-.133,x+s*r,spring,.303,.214,.382,cream)
  }
  b.box('glass',-.011,x,(spring+floor)*.5,r*2,spring-floor,.072,0x97b4b4)
  b.box('light',.036,x,(spring+floor)*.5,r*2-.017,spring-floor-.079,.013,0xdfe5de)
  b.box('cement',-.104,x,floor,w*.956,.143,.371,stone)
  for(let i=-2;i<=2;i++)b.box('column',-.091,x+i*r/3,(spring+floor)*.5,.047,spring-floor,.053,enamel)
  for(const y of [floor+.457,floor+.914,spring])if(y<=spring+.01)
    b.box('column',-.087,x,y,r*2,.046,.094,enamel)
  // Ribbed wall radiators in the Morris Park waiting room.
  if(floor>.791){
    for(let i=-6;i<=6;i++)b.box('column',-.219,x+i*.091,.421,.071,.569,.169,0x7e7868)
    for(const h of [.187,.642])b.box('steel',-.201,x,h,1.377,.074,.136,0x887d6d)
  }
}

function wall(b:Batch,id:string,l:number,r:number,entry:boolean){
  const {roof}=houses[id]
  const cover=exteriorSkin(b,'concrete')
  const round=id==='504'||id==='505',modern=id==='503'
  const frontage=modern?5.58:3.434
  const bays=(start:number,end:number)=>{
    const n=Math.max(1,Math.round((end-start)/(modern?1.87:round?2.69:4.224)))
    const w=(end-start)/n
    for(let i=0;i<n;i++){
      const x=start+w*(i+.5)
      if(round){
        arch(b,x,w,roof,id==='505'?.953:.764)
        for(const s of [-1,1])panel(b,x+s*w*.476,roof*.5,w*.079,roof,cream)
      }else if(modern){
        b.box('paint',0,x,.412,w,.824,.153,0xaba69b)
        b.box('glass',0,x,roof*.5+.336,w-.03,roof-.679,.096,0x96aeb4)
        b.box('column',0,x-w/2,roof*.5,.087,roof,.17,metal)
        for(const h of [.841,2.433,roof-.123])b.box('column',0,x,h,w,.078,.143,metal)
      }else{
        b.box(cover,0,x,roof*.5,w+.011,roof,.231,id==='501'?0xafa58c:0xb7b599)
        b.box('cement',-.126,x,.543,w,.986,.071,0x8c897b)
        b.box('column',-.199,x,.108,w,.175,.088,iron)
        b.box('paint',-.198,x,1.042,w,.143,.095,blue)
        b.box('column',-.144,x-w/2,roof*.5,.199,roof,.211,enamel)
      }
    }
  }
  if(entry){
    const half=frontage/2
    bays(l,-half)
    entrance(b,id,0,frontage)
    bays(half,r)
    if(modern)for(const s of [-1,1])b.box('column',0,s*half,roof*.5,.167,roof,.212,iron)
  }else bays(l,r)
  for(const y of [roof-.087,roof+.231]){
    b.box('cement',0,(l+r)/2,y,r-l+.27,.181,.421,round?stone:0x878073)
  }
}

function rooftop(state:Layout,b:Batch){
  const {id}=state.main,q=houses[id],{a,z,l,r,h,roof}=q
  const angle=id==='505'?.24:.129
  run(state,b,avenue(h+roof),()=>{
    const w=(r-l)/2+.501,x=(l+r)/2
    const depth=z-a+1.02,y=w*angle+.156
    for(const s of [-1,1]){
      const edge=x+s*w
      const ink=id==='505'?clay:0x747062
      b.sweep('paint',a-.511,z+.511,[[x,y],[edge,.156],[edge,-.029],[x,y-.224]],ink,1.276,1.723)
      if(id==='505'){
        for(let i=0;i<=w/.243;i++){
          const u=x+s*i*.243
          b.pipe('paint',a-.504,z+.504,u,y-i*.243*angle,.079,[0xb66747,0xa35234,0x914532][i%3])
        }
        for(let i=0;i<depth/.69;i++){
          const d=a-.479+i*.69
          b.rod('paint',b.coord(d,x,y+.012),b.coord(d,edge,.167),.027,0x723f2c,.041)
        }
      }
      for(const d of [a,z]){
        for(let i=0;i<50;i++){
          const u=x+s*w*(i+.5)/50,v=y-w*(i+.5)*angle/50
          b.box('cement',d,u,v*.5,w/50+.008,v,.171,cream)
        }
      }
    }
  })
}

export function esplanade(state:Layout,b:Batch){
  const {id}=state.main,{a,z,l,r,h,roof,facing}=houses[id]
  const q=floorOutline(state)
  for(const side of ['north','south','east','west']){
    const angle=side==='north'?0:side==='south'?PI:side==='east'?PI*.5:-PI*.5
    const axis=side===facing?threshold(id,true):roomFrame(side==='east'?r:side==='west'?l:0,
      side==='north'?z:side==='south'?a:0,h,angle)
    const bounds=mapped(q.axis,q,axis)
    run(state,b,axis,()=>{
      if(id==='502'&&side==='east'){
        const v=-95.74
        wall(b,id,bounds.l,v-1.431,false)
        entrance(b,id,v,2.862,true)
        wall(b,id,v+1.431,bounds.r,false)
      }else wall(b,id,bounds.l,bounds.r,side===facing)
    })
  }
  if(id==='505'||id==='504')rooftop(state,b)
  const axis=avenue(h)
  run(state,b,axis,()=>{
    for(const s of [-1,1]){
      const x=(s<0?l:r)-s*.036
      b.box('column',(a+z)/2,x,roof-.127,.24,.247,z-a+.41,enamel)
    }
    const pitch=id==='503'?5.433:4.572
    for(let d=a+.386;d<z;d+=pitch)b.box('column',d,(l+r)/2,roof-.117,r-l,.202,.212,iron)
    if(id==='501'||id==='502'){
      const x=id==='501'?2.821:-10.884
      b.box('column',a+1.426,x,1.327,.634,2.646,1.413,iron)
      state.blocks.push(box(axis,a+.687,a+2.181,x-.341,x+.341))
    }
  })
}
