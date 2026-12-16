// The two Penn Stations were built fifteen years apart. Only the IRT has
// the Roman P frieze, and only the IND has the Garden direction tablets.
// Draw once per surface and share across both sides of the station.
import {mosaic,porcelain,diamond,frame,serif} from './bmt-ceramic.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {label} from './nyc-sign-graphics.ts'

const pearl='#fff9dd',brown='#693e2e',jade='#759488',ink='#191b20',wine='#962e35'
const cell=.1524,pitch=30*cell
type Pen=CanvasRenderingContext2D

function irtTablet(b:Batch,words:string){
  const initial=words==='P',span=initial?256:words==='PENNSYLVANIA'?1408:1104
  return mosaic(b,words,span,248,(p,w,h)=>{
    frame(p,w,h,[[0,'#45665b'],[6,'#a7b5a2'],[17,jade],[25,'#b4b474'],[31,'#765947'],[38,brown]])
    const size=initial?166:words==='PENNSYLVANIA'?168:113
    serif(p,words,w/2,h*.534,size,w-103,pearl)
    for(const x of [17,w-17])for(const y of [17,h-17]){
      diamond(p,x,y,13,13,'#5b6554')
      diamond(p,x,y,7,7,'#ddc670')
    }
  },8,'penn-irt-')
}

function frieze(b:Batch){
  return mosaic(b,'frieze',1152,112,(p,w,h)=>{
    p.fillStyle='#af8554';p.fillRect(0,0,w,h)
    for(const y of [2,h-28]){
      p.fillStyle='#405854';p.fillRect(0,y,w,26)
      p.fillStyle=jade;p.fillRect(0,y+6,w,14)
      for(let x=18;x<w;x+=36){
        p.fillStyle='#ceb275';p.fillRect(x-4,y+3,8,20)
      }
    }
    for(let x=72;x<w;x+=144){
      diamond(p,x,56,28,34,'#f2cf80')
      diamond(p,x,56,20,25,'#3e4f5b')
      diamond(p,x,56,9,12,'#c6ac6b')
      for(const k of [-1,1])diamond(p,x+k*33,56,7,12,'#565b40')
    }
  },7,'penn-irt-')
}

function bird(p:Pen,x:number,y:number,tilt:number,n:number){
  p.save();p.translate(x,y);p.rotate(tilt)
  const sky='#18222a',feather='#32313c'
  p.fillStyle=sky
  p.beginPath();p.moveTo(-53,9);p.quadraticCurveTo(-26,-14,16,-9)
  p.quadraticCurveTo(35,-28,44,-10);p.lineTo(57,-5);p.lineTo(36,-3)
  p.quadraticCurveTo(16,19,-17,11);p.lineTo(-50,20);p.closePath();p.fill()
  for(const side of [-1,1]){
    p.save();p.scale(1,side);p.rotate(n*.09)
    p.beginPath();p.moveTo(17,0)
    p.bezierCurveTo(5,22,-23,44,-53,43+n*3)
    p.lineTo(-38,32);p.lineTo(-49,33);p.lineTo(-25,16);p.lineTo(-36,17)
    p.quadraticCurveTo(-24,2,-12,0);p.closePath();p.fillStyle=side===1?feather:sky;p.fill()
    p.lineWidth=2;p.strokeStyle='#b5d2bd';p.stroke()
    p.restore()
  }
  p.fillStyle=pearl;p.beginPath();p.arc(34,-11,2.4,0,2*Math.PI);p.fill()
  p.restore()
}

// Four small square inserts below the long name panel. Each is an
// original bird study with a different wingbeat and silhouette.
function birdSet(b:Batch){
  return mosaic(b,'flight',1080,162,p=>{
    for(let i=0;i<4;i++){
      p.save();p.translate(i*306,0)
      frame(p,162,162,[[0,'#84684c'],[5,'#c3a567'],[12,'#eff4cf'],[14,'#76a8ad']])
      for(const x of [6,156])for(const y of [6,156]){
        p.fillStyle=jade;p.fillRect(x-5,y-5,10,10)
      }
      p.translate(81,81)
      if(i===2)p.scale(-1,1)
      if(i%2){
        p.scale(.627,.627);bird(p,-32,-29,.54,i);bird(p,28,39,-.12,1)
      }else bird(p,4,0,-.78+i*.26,i)
      p.restore()
    }
  },6,'penn-irt-')
}

function gardenArrow(p:Pen,x:number,k:number){
  p.save();p.translate(x,220);p.scale(k,1)
  p.fillStyle=pearl;p.fillRect(-116,-8,214,16)
  p.beginPath();p.moveTo(90,-24);p.lineTo(129,0);p.lineTo(90,24);p.closePath();p.fill()
  p.restore()
}

export function indTablet(b:Batch,garden=false){
  return mosaic(b,garden?'garden':'street',1152,318,(p,w,h)=>{
    frame(p,w,h,[[0,ink],[22,'#ab5b48'],[26,wine]])
    if(garden){
      label(p,'MADISON SQUARE',w/2,108,112,w-133,pearl,'center')
      label(p,'GARDEN',w/2,222,113,487,pearl,'center')
      gardenArrow(p,190,-1);gardenArrow(p,962,1)
    }else{
      label(p,'34',172,102,146,180,pearl,'center')
      label(p,'TH',320,84,84,109,pearl,'center')
      p.fillStyle=pearl;p.fillRect(266,120,108,11)
      label(p,'STREET',743,101,134,646,pearl,'center')
      label(p,'PENN. STATION',w/2,222,131,w-116,pearl,'center')
    }
  },12,'penn-ind-')
}

export function small34(b:Batch){
  return mosaic(b,'marker',192,98,(p,w,h)=>{
    p.fillStyle=ink;p.fillRect(0,0,w,h)
    for(const [i,ch] of ['3','4'].entries())label(p,ch,48+96*i,52,99,87,'#fff','center',800)
  },96,'penn-ind-')
}

export function pennWall(w:Wall){
  const {ctx:{b,id,deck,north},face,bays,line,box}=w
  if(id==='128'){
    line(2.459,2.779,0x746340,.017)
    // Divide at the original 15-foot column bays, including the returns
    // next to doors. This prevents the trim being stretched over exits.
    bays(pitch,(d,i,free,width)=>{
      if(width>.04)face(frieze(b),d,2.619,width,.318,.024)
      if(!free)return
      const phase=(i%6+6)%6
      if(phase===0||phase===3){
        const h=2.378
        face(irtTablet(b,'PENNSYLVANIA'),d,h,4.176,.739,.037)
        face(birdSet(b),d,1.623,3.06,.459,.042)
      }else if(phase===2||phase===5){
        face(irtTablet(b,'P'),d,2.505,.599,.58,.034)
        if(phase===5)w.name(d,1.656,2.627)
      }else{
        const offset=(d-deck.d)*north
        const title=offset>28?'TO 34TH ST.':phase===1?'TO PENNA. R.R.':'TO EXPRESS TRAINS'
        face(irtTablet(b,title),d,2.291,3.229,.633,.037)
        if(phase===1&&offset<0)w.name(d,1.419,2.637)
      }
    })
  }else{
    const top=2.464
    line(top-2*cell-.063,top+.063,0x171819,.013,porcelain(b))
    line(top-2*cell,top,0x9e3030,.022,porcelain(b))
    bays(pitch,(d,i,free)=>{
      if(!free)return
      const phase=(i%6+6)%6
      if(!phase)face(indTablet(b),d,2.19,3.598,.993,.039)
      else{
        face(small34(b),d,1.884,.3048,.1524,.034)
        if(phase===3)face(indTablet(b,true),d,1.323,3.118,.85,.04)
        if(phase===2||phase===5)w.name(d,1.408,2.664)
        if(phase===1||phase===4){
          box('column',d,1.182,2.224,1.273,.053,0x25262a)
          box('steel',d,1.182,2.16,1.22,.028,0x9c9990,.048)
          face('ad'+(i&3),d,1.182,2.111,1.173,.068)
        }
      }
    })
  }
}

export function pennFloor(ctx:BayContext,a:number,z:number,l:number,r:number,light:(d:number)=>number){
  const {b,f,id,deck}=ctx,irt=id==='128',tile=porcelain(b)
  const bands=deck.island?[deck.left+1.575,deck.right-1.575]:
    [deck.inward>0?deck.left+1.575:deck.right-1.575]
  const ink=irt?0x797671:0x666261
  const slab=(start:number,end:number,lo:number,hi:number,color:number)=>{
    if(hi>lo+.001&&end>start+.001)
      b.sweep(tile,start,end,[[lo,f],[hi,f]],color,3.6576,1.524,undefined,light)
  }
  // Half-foot tactile modules and double-width paving use the same grid.
  // Draw each margin as part of the clipped deck. No floating decals over wells.
  const seams=[l,...bands.flatMap(x=>[x-cell,x+cell]).filter(x=>x>l&&x<r),r].sort((x,y)=>x-y)
  for(let i=1;i<seams.length;i++){
    const lo=seams[i-1],hi=seams[i],band=bands.some(x=>Math.abs(x-(lo+hi)/2)<=cell)
    if(band||!irt){slab(a,z,lo,hi,band?ink:0xa7a19a);continue}
    let start=a
    for(let d=deck.d+Math.floor((a-deck.d)/pitch)*pitch;d<z;d+=pitch){
      if(d+2*cell<a)continue
      slab(start,Math.min(d,z),lo,hi,0xc1b9a8)
      slab(Math.max(d,a),Math.min(d+2*cell,z),lo,hi,ink)
      start=d+2*cell
    }
    slab(start,z,lo,hi,0xc1b9a8)
  }
}
