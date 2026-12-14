// Lexington Avenue at 86 Street. The paid areas remain completely
// separate. Four stair wells on each side follow their own running track.
import {frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {HALF} from './geometry.ts'
import {serviceSeparation} from '../nyc-stacks.ts'
import {rect} from './atlas-deep-layout.ts'
import {registerLevel} from './atlas-levels.ts'
import {link} from './atlas-stack-stairs.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import type {Batch} from './geometry.ts'

export function sideFare(ctx:BayContext,offset:number,street:string,width:number,lift?:string){
  const {deck,north}=ctx
  const s=deck.inward,wall=s>0?deck.right:deck.left
  const at=deck.d+offset*north
  ctx.fare(offset,street,width,lift)
  // The existing hall constructor registers with the single-level walk.
  // An inter-level walk also needs the bit between the wall and turnstiles.
  registerLevel(ctx,0,[rect(at-width/2+.32,at+width/2-.32,wall-s*.82,wall+s*.641)])
}

export function yorkvilleAccess(ctx:BayContext){
  const {deck,b,f}=ctx
  const s=deck.inward,edge=s>0?deck.left:deck.right,upper=!deck.level
  const routes=upper?'45':'6',topic=deck.uptown?'Uptown & The Bronx':'Downtown & Brooklyn'
  for(const at of [-59.436,-18.288,18.288,59.436]){
    // The wells are fitted to the narrower upper deck, not set back
    // separately from two slightly different rear walls.
    const outer=Math.abs(at)>30
    const o=link(ctx,at,Math.sign(at)*(outer?1:-1),1.798,edge+s*2.654,[topic,routes])
    const flank=edge+s*1.762
    for(const d of [o.a,o.z]){
      b.box('steel',d,flank,f+.532,.132,1.098,.135,0xb6b7ad)
      b.box('base',d,flank,f+.103,.17,.206,.17,0x6c6962)
    }
    const d=(o.a+o.z)/2
    if(!upper){
      const top=f+serviceSeparation('626')
      // The back edge of the upper slab has a 170mm return. The tile
      // and its inlay must sit on the stair side of that concrete.
      const u=edge+s*3.471
      b.sweep(porcelain(b),o.a,o.z,[[u,ctx.y],[u,top]],0xf4f1e5,1.829)
      if(!outer){
        const size=top-ctx.y-.12
        const color=(deck.uptown?2:0)+Number(at>0)
        b.face(inlay(b,color),d,u-s*.014,top-.5*size-.046,size*2.199,size,-s*HALF)
      }
      continue
    }
    const plate=direction(b,deck.uptown,s*o.ascent!)
    const mount=at< -50?d+ctx.north*1.401:d+o.ascent!*1.876
    const wall=s>0?deck.right:deck.left
    b.face(plate,mount,wall-s*.031,f+2.081,2.116,.414,-s*HALF)
    const n=Math.ceil((o.z-o.a)/.135)
    for(let i=1;i<n;i++){
      b.pole('steel',o.a+i*(o.z-o.a)/n,flank+s*.063,f+.591,.013,.946,0xb7b5aa)
    }
  }
  if(upper)sideFare(ctx,1.325,'E 86 St & Lexington Av',17.389,deck.uptown?'EL273':undefined)
}

const ivory='#fff6d8',umber='#764131',olive='#526050',buff='#cda360'
function direction(b:Batch,up:boolean,arrow:number){
  return mosaic(b,'626-direction-'+Number(up)+'-'+arrow,1080,212,(p,w,h)=>{
    frame(p,w,h,[[0,olive],[7,buff],[14,'#845139']])
    serif(p,up?'UPTOWN TRAINS':'DOWNTOWN TRAINS',540,83,101,994,ivory)
    p.translate(540,155);p.scale(arrow,1)
    p.fillStyle=ivory
    p.fillRect(-158,-6,261,12)
    p.beginPath();p.moveTo(96,-22);p.lineTo(163,0);p.lineTo(96,22);p.fill()
  },6,'atlas-')
}

// A set of four original glazed route diagrams at the intermediate
// landings. Each has its own palette and a different arrangement of
// tesserae around the circular transfer point.
function inlay(b:Batch,index:number){
  return mosaic(b,'626-inset-'+index,1056,480,(p,w,h)=>{
    const tones=['#293c80','#b58358','#426877','#802c3d','#bda674','#5d8594']
    p.fillStyle='#f9f5ec';p.fillRect(0,0,w,h)
    for(let i=0;i<5;i++){
      p.strokeStyle=tones[(i+index)%6];p.lineWidth=12
      p.beginPath();p.moveTo(0,147+27*i)
      for(const [x,y] of [[221,147],[347,21],[711,21],[854,164],[1056,164]]){
        p.lineTo(x,74+y+i*27)
      }
      p.stroke()
    }
    p.translate(w/2,h/2)
    for(let j=0;j<9;j++){
      for(let k=0;k<32;k++){
        p.beginPath()
        p.arc(0,0,40+j*21,(k+index*.5)*Math.PI/16,(k+.934+index*.5)*Math.PI/16)
        p.lineWidth=18
        p.strokeStyle=tones[(Math.floor(k/(index+2))+j+index)%6]
        p.stroke()
      }
    }
    p.fillStyle='#273451';p.beginPath();p.arc(0,0,55,0,Math.PI*2);p.fill()
    serif(p,'86',0,6,73,83,ivory)
  },7,'atlas-')
}
function tablet(b:Batch){
  return mosaic(b,'626-name',1360,319,(p,w,h)=>{
    frame(p,w,h,[[0,olive],[38,'#845139'],[47,buff],[59,umber],[64,'#d9b575'],[68,umber]])
    serif(p,'86',195,174,185,221,ivory)
    serif(p,'TH',384,131,104,147,ivory)
    serif(p,'STREET',873,176,190,788,ivory)
  },7,'atlas-')
}

function frieze(b:Batch,number:boolean){
  return mosaic(b,'626-frieze-'+Number(number),1144,168,(p,w,h)=>{
    for(const [v,c] of [[0,olive],[9,buff],[14,umber],[29,'#ffe7b3'],[36,'#afa277']] as const){
      p.fillStyle=c;p.fillRect(0,v,w,h-v*2)
    }
    for(const x of [47,238,429,620,811,1002]){
      p.fillStyle='#bfa66c';p.fillRect(x,8,107,25);p.fillRect(x,135,107,25)
    }
    for(const x of [286,858]){
      const circle=number&&x===286
      p.save();p.translate(x,h*.5);p.scale(circle?1:.523,1)
      for(let j=0;j<5;j++){
        const r=(circle?83:51)-j*3.61
        p.beginPath()
        for(let i=0;i<6;i++)p.lineTo(Math.cos(i*Math.PI/3)*r*1.17,Math.sin(i*Math.PI/3)*r)
        p.fillStyle=[olive,buff,umber,ivory,umber][j];p.fill()
      }
      if(circle){
        p.fillStyle=ivory;p.beginPath();p.arc(0,0,61,0,Math.PI*2);p.fill()
        p.fillStyle=umber;p.beginPath();p.arc(0,0,58,0,Math.PI*2);p.fill()
        serif(p,'86',0,7,87,101,ivory)
      }
      p.restore()
    }
  },7,'atlas-')
}

export function yorkvilleWall(w:Wall){
  const {ctx:{b,deck,north},line,face,bays}=w
  const southern=north*((w.a+w.z)*.5-deck.d)<-60.96
  if(southern){
    line(.153,2.874,0xcfb486,.014,'bmt-square-tile',3.658)
    line(2.064,2.381,0x6e5245,.022)
    const name=mosaic(b,'626-extension',556,116,(p,w,h)=>{
      p.fillStyle='#735749';p.fillRect(0,0,w,h)
      p.textAlign='center';p.font='72px Arial';p.fillStyle='#fff5df';p.fillText('86TH ST',w/2,84,534)
    },58,'atlas-')
    bays(4.572,(d,_i,free)=>{if(free)face(name,d,2.223,1.24,.259,.037)})
    return
  }
  line(2.362,2.829,0xb79d72)
  bays(3.048,(d,i,free,width)=>{
    if(width>3.047)face(frieze(b,i%2===0),d,2.601,3.049,.456,.021)
    if(!free)return
    if(i%4===-1||i%4===1)face(tablet(b),d,1.851,2.846,.665)
    else if(i%4===0){
      w.box('column',d,1.407,1.539,1.604,.082,0x2c2c2c)
      w.box('steel',d,1.407,1.494,1.563,.019,0x8c8b84,.083)
      face('ad'+Math.abs(i/4)%4,d,1.409,1.457,1.521,.1)
    }
  })
}
