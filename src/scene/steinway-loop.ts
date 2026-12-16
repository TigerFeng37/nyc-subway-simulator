// The Flushing extension cut across the old streetcar loop. The two
// views from the train follow one 50 ft curve, one into the dark, one
// only as far as the later vent. They have no rail or platform record.
import {loopHalf,loopRadius,type LoopMouth} from '../nyc-disused.ts'
import {PI,HALF,random,type Batch,type ProfilePoint} from './geometry.ts'

export function lampAtMouth(p:LoopMouth){
  return {d:p.d,x:.468,y:3.553,color:p.west?0xffd697:0xc2d9fa,intensity:p.west?7.8:6.5}
}

const r=1.941,spring=2.035
function arch(t:number,radius:number):ProfilePoint{
  return [-radius*Math.cos(PI*t),spring+radius*Math.sin(PI*t)]
}

function opening(b:Batch,roof:number){
  // Join the round crown to the rectangular roof of the later subway.
  b.ribbon('liner',0x90836f,24,(t,j)=>{
    const [x,y]=arch(t,r)
    const h=j?roof:y
    return [b.coord(-.025,x,h),x/1.81,h/1.81,j?.52:.81]
  })
  b.ribbon('cement',0xafa18d,24,(t,j)=>{
    const [x,y]=arch(t,j?loopHalf:r)
    return [b.coord(-.073,x,y),t*4,j*.127]
  })
  for(const side of [-1,1]){
    b.box('cement',.084,side*(loopHalf+r)/2,(spring-.43)/2,loopHalf-r+.043,spring+.46,.459,0x998a77)
    b.box('column',.067,side*loopHalf,(roof-.44)/2,.105,roof+.49,.45,0x524436)
    b.box('steel',-.168,side*loopHalf,(roof-.44)/2,.256,roof+.49,.034,0x776552)
    b.box('cement',.18,side*(loopHalf+.017),(roof+spring)/2,.518,roof-spring,.421,0x71675c)
    b.box('liner',.17,side*1.886,.209,.22,1.202,.447,0x7a6f63)
    for(let i=0;i<8;i++)b.box('steel',-.192,side*loopHalf,.016+i*.598,.044,.044,.032,0xa78867)
  }
  b.box('column',-.027,0,roof-.458,2*loopHalf,.321,.396,0x574d42)
  b.box('steel',-.074,0,roof-.664,2*loopHalf,.073,.466,0x8e785f)
}

function grille(b:Batch){
  // Two fixed panels and the old cage door, set well behind the sill.
  for(const x of [-1.89,-.62,.62,1.89]){
    b.pole('column',.829,x,1.091,.046,2.72,0x695748)
    b.box('steel',.829,x,.151,.176,.09,.194,0x403328)
  }
  for(const y of [.191,1.188,2.382])b.box('steel',.818,0,y,3.841,.051,.053,0x897667)
  for(let i=-15;i<=15;i++){
    const x=i*.123
    b.box('steel',.848,x,1.272,.018,2.19,.02,0x836e58)
  }
  b.box('steel',.779,.541,1.093,.191,.226,.095,0x776248)
  b.box('grime',.746,.611,1.074,.226,.052,.103,0xa88754)
}

export function steinwayMouth(b:Batch,p:LoopMouth,a:number,z:number,at:(d:number)=>number,wall:number,roof:number){
  if(p.d<a||p.d>=z)return
  const c=b.course,dir=c.dir,s=p.side,k=p.west?1:-1
  // Work in arc length from the running wall. Both portals follow the
  // turnout in the wall as the island narrows, even in the reverse view.
  const arc=(t:number)=>{
    const angle=t/loopRadius,v=Math.sin(angle),u=Math.cos(angle)
    const d=p.d+dir*k*loopRadius*(u-1),f=c.frame(d)
    const offset=at(d)+s*(wall+loopRadius*v)
    const dx=-dir*k*v*f.dx-s*u*f.dz,dz=-dir*k*v*f.dz+s*u*f.dx
    return {x:f.x-offset*f.dz,z:f.z+offset*f.dx,y:f.y,dx,dz,yaw:Math.atan2(-dx,-dz),pitch:0}
  }
  b.onRail(arc,()=>{
    opening(b,roof)
    // Carry the nearest running lamp under the crown of the arch. A
    // little light reaches the old concrete, very little rounds the bend.
    const lamp=lampAtMouth(p)
    b.box('steel',lamp.x,0,3.916,.159,.261,.16,0x554737)
    b.box('column',lamp.x,0,3.817,.305,.073,.334,0x665849)
    b.pole('lamp',lamp.x,0,lamp.y+.13,.069,.19,lamp.color)
    for(const x of [-.086,.086])b.pole('steel',lamp.x,x,3.681,.007,.247,0x806b53)
    const end=p.west?PI*loopRadius-5.606:5.606
    const vault:ProfilePoint[]=[]
    for(let i=0;i<=24;i++)vault.push(arch(i/24,r))
    const dim=(d:number)=>.16+.89*Math.exp(-d*.309)
    // High shoulders and a barrel vault above iron-stained sidewalls.
    b.sweep('liner',-.093,end,vault,0x95887c,2.28,.62,undefined,dim)
    b.sweep('bed',-.129,end,[[-r,-.368],[r,-.368]],0x47362c,1.86,.48,undefined,dim)
    for(const side of [-1,1]){
      const x=side*r
      b.sweep('cement',-.083,end,[[x,-.39,.4],[x,.277,.81],[x,spring]],0x755f51,1.72,.58,undefined,dim)
      b.sweep('grime',0,end,[[x,spring-.043],[x-side*.055,spring-.068],[x-side*.047,spring+.031]],
        0x664d35,1.38,.64,undefined,dim)
      b.sweep('liner',.031,end,[[x,.171],[side*1.315,.171],[side*1.315,-.37,.48]],0x91806a,1.75,.48,undefined,dim)
    }
    for(let i=0;i*2.67+1.74<end;i++){
      const d=i*2.67+1.74
      for(const side of [-1,1])b.pole('column',d,side*.203,3.753,.025,.429,0x6c594a)
      b.box('steel',d,0,3.527,.543,.102,.124,0x64503e)
      b.pole('cement',d,0,3.41,.093,.147,0x8a7859)
    }
    b.box('cement',end,0,1.85,4.03,4.498,.284,0x4e4034)
    if(p.west)grille(b)
    else{
      // The shaft divides the former loop. Only a faint warm cast reaches
      // its foot through the overhead gratings.
      for(let i=-5;i<=5;i++)b.box('steel',4.75,i*.252,3.331,.045,.127,1.187,0x41362d)
      b.face('reflection',end-.157,0,2.52,3.66,3.31,0,0xfea640)
      b.face('reflection',3.84,0,-.351,2.91,3.12,0,0xda7e3e,-HALF)
      b.box('lamp',5.23,0,3.589,1.982,.02,.091,0x915432)
    }
    const rng=random(p.west?1907:1916)
    for(let i=0;i<36;i++){
      const x=(rng()-.5)*2.45
      b.box(i%4?'stone':'cement',.6+rng()*4.23,x,-.353,.03+rng()*.198,.027+rng()*.056,.112,
        i%4?0x514335:0x938675,rng()*PI)
    }
  })
}
