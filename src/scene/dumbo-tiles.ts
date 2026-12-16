// The two IND tubes have similar outlines but different bonds, sign
// spacing, warning boards and even the position of the four-letter tiles.
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {PI,type ProfilePoint} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {blockTile} from './atlas-tiles.ts'

const inch=.0254,course=6*inch,bay=30*course
const yorkBand=0x8881b5,yorkEdge=0x565185

export function dumboWall(w:Wall){
  const {ctx:{b,id,f,y},x,s,a,z,stop,illumination}=w
  if(id!=='A40'&&id!=='F18')return false
  const york=id==='F18',at=(offset:number)=>x+s*offset
  const trim=york?1.706:1.986
  const bottom=trim-course/2,top=trim+course*(york?1:2.5)
  // Keep the tiled face plumb. The dark spring of the tube rolls in
  // above it to meet the existing curved soffit over each running rail.
  const shell:ProfilePoint[]=[[x,-.47,.38],[x,f+top,.72]]
  for(let i=0;i<=12;i++){
    const t=i/12
    shell.push([at(.014+.633*t*t),f+top+(y+.51-f-top)*t,.91-.27*t])
  }
  b.sweep('liner',a,z,shell,0x584e48,2.4384,1.54)
  // The field at York has brick proportions, with almost two High St
  // squares to each long side. Turn the same bond onto the round piers.
  const surface=porcelain(b,york),pitch=york?2.7432:1.8288
  b.sweep(surface,a,z,[[at(.024),f-.301,.53],[at(.024),f+.641,.99],
    [at(.024),f+bottom,1.173]],york?0xfffcf4:0xfff8e9,pitch,.762,undefined,illumination)
  w.line(bottom,top,york?yorkEdge:0x2d233b,.031,porcelain(b))
  w.line(trim,top-course/2,york?yorkBand:0x6b5685,.038,porcelain(b))
  const label=blockTile(b,stop,york?'YORK':'HIGH')
  w.bays(bay/2,(d,_i,free)=>{
    if(free)w.face(label,d,york?trim+course/2:bottom-1.5*course,4*course,course,.047)
  })
  if(york){
    // Boards sit part way up the tiled field instead of down on the
    // track bed. The bolts and vertical joints repeat at panel edges.
    const h=bottom-6*pitch/24-.1524
    w.line(h-.16,h+.16,0x464341,.052)
    b.sweep(ceramic(b,'warning'),a,z,[[at(.06),f+h+s*.1524],[at(.06),f+h-s*.1524]],
      0xfffcf6,.414,1.11)
    for(let d=a;d<z;d+=1.8288){
      w.box('paint',d,h,.009,.317,.016,0x5c5650,.065)
      for(const off of [-.124,.124])w.box('steel',d+.039,h+off,.022,.021,.017,0x433934,.073)
    }
  }
  const pipe=york?.381:.289
  b.pipe('paint',a,z,at(.113),f+pipe,.031,0xdba82a)
  for(const h of [-.539,-.418,top+.061]){
    const u=at(h<0?.092:.069)
    b.pipe('rubber',a,z,u,f+h,h<0?.056:.029,0x2b2723)
  }
  for(let d=a+.83;d<z;d+=bay/2){
    w.box('steel',d,pipe-.045,.073,.117,.083,0x6f6352,.062)
    w.box('paint',d,pipe,.039,.075,.077,0xae851f,.111)
  }
  return true
}

// The six underpinning cylinders interrupt the middle aisle under the
// Manhattan Bridge. Keep both side aisles open and place them on full
// structural bays so the half-bay benches and signs miss the cladding.
export function bridgePiers(ctx:BayContext){
  const {deck,b,f,y,blocks,north}=ctx
  const x=(deck.left+deck.right)/2
  const radius=.868,brick=porcelain(b,true),bottom=f+.191,head=y-.109
  for(const n of [-5,-3,-1,1,3,5]){
    const d=deck.d+n*north*bay
    b.pole('cement',d,x,f+.106,radius+.019,.212,0x676056)
    b.pole('steel',d,x,head+.119,radius+.09,.279,0x454139)
    b.pole('paint',d,x,head-.019,radius+.016,.063,0xc1bdb1)
    // Keep pointing continuous around the circumference. The running
    // bond map has 12 stretchers per repeat and 24 half-height courses.
    b.ribbon(brick,0xfbf8e9,48,(t,k)=>{
      const a=t*2*PI,h=k?head:bottom
      const p=b.coord(d+radius*Math.sin(a),x+radius*Math.cos(a),h)
      return [p,(h-bottom)/2.7432,t*2,k?1.141:.755]
    })
    b.box('cement',d,x,y+.024,2.071,.21,2.071,0x9a9186)
    // A stepped collision hull gives the player the rounded shoulder of
    // the pier without blocking the path between it and the edge steel.
    for(const q of [.382,.71,.928]){
      const u=radius*q,v=radius*Math.sqrt(1-q*q)
      blocks.push({a:d-u,z:d+u,l:x-v,r:x+v})
    }
  }
}
