import type {Batch} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {box,run,skin} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {base,euclidStair,high,iron,low,northCab,over,returnLeg,sage,southCab,street,transverse} from './franklin-plan.ts'

// One physical car at each end of Fulton St. The east-facing door of
// EL339 opens off the upper window gallery. Its three lower doors face
// the paid side of the station, west of this same shaft.
function tower(state:Layout,b:Batch,q:Room,south:boolean){
  const code=south?'EL339':'EL340',height=south?high:over
  const d=(q.a+q.z)/2,width=q.z-q.a,depth=q.r-q.l
  const axis=transverse(d,south?q.l:q.r,low,south?1:-1)
  const levels=south?[low,street,over,high]:[low,over]
  const facings=south?['Street, bridge & Shuttle','Euclid Av, bridge & Shuttle',
    'Euclid Av, street & Shuttle','Bridge, street & Euclid Av']:['Bridge to Shuttle & Euclid Av','Manhattan']
  const labels=south?['C to Euclid Av','Fulton St exit','Bridge to Manhattan C','Shuttle to Prospect Park']:
    ['C to Manhattan','Bridge to Shuttle']
  installLift(state,b,{axis,code,rise:height-low,through:south,width:width-.27,depth,door:1.246,
    labels,startUp:state.main.id==='S01',
    intermediate:south?[{height:street-low,through:false},{height:over-low,through:false}]:undefined})
  for(const h of levels)state.blocks.push({...q,axis:{...q.axis,h}})
  run(state,b,axis,()=>{
    const cap=height-low+3.538,r=width/2
    const tag=plate(b,'franklin-'+code,320,86,(p,w,h)=>{
      p.fillStyle='#1b2222';p.fillRect(0,0,w,h)
      label(p,code.replace('EL','EL '),w/2,h/2,59,w*.85,'#f6f4e9','center')
    })
    // Green window grids are visible from both the street and the
    // stairwell. Keep guides and posts outside the moving car envelope.
    for(const k of [-1,1]){
      const x=k*(r-.038)
      b.box('glass',depth/2,x,cap/2,.032,cap,depth-.114,0x769292)
      for(let i=0;i<=5;i++){
        const span=i===0||i===5?.142:.038
        b.box('column',depth*i/5,x,cap/2,.116,cap,span,sage)
      }
      for(let i=0;i<Math.ceil(cap/2.34);i++){
        const pitch=cap/Math.ceil(cap/2.34)
        b.box('column',depth/2,x,i*pitch+.114,.176,.232,depth+.114,sage)
        for(const t of [.362,.677])
          b.box('column',depth/2,x,(i+t)*pitch,.069,.043,depth,sage)
      }
      b.box('steel',depth/2,x-k*.071,cap/2,.04,cap,.068,iron)
    }
    for(const k of [-1,1]){
      const edge=k>0?depth:0
      let y=0
      // Windowed shaft above grade. Never put a fixed door in front
      // of a moving leaf, including at intermediate landings.
      const spandrel=(top:number)=>{
        const span=top-y
        if(span<.01)return
        const n=Math.ceil(span/2.14)
        b.box('glass',edge,0,(top+y)/2,width-.12,span,.046,0x658587)
        for(let i=0;i<=4;i++)
          b.box('column',edge,(i-2)*width/4,(top+y)/2,i===0||i===4?.168:.047,span,.113,sage)
        for(let i=0;i<n;i++){
          const h=y+i*span/n
          b.box('column',edge,0,h+.076,width,.149,.127,sage)
          for(const t of [.376,.69])b.box('column',edge,0,h+t*span/n,width,.038,.057,sage)
        }
      }
      for(const [j,h] of levels.entries()){
        if((k===1)!==(south&&h===high))continue
        const base=h-low
        spandrel(base)
        for(const s of [-1,1]){
          const x=s*(r+.634)/2
          b.box('column',edge+k*.02,x,base+1.121,r-.627,2.246,.167,sage)
          b.box('steel',edge+k*.101,s*.658,base+1.117,.07,2.234,.046,0xb8b7ae)
          b.box('steel',edge+k*.119,s*.872,base+1.261,.172,.644,.027,0x9a9b8d)
          b.rod('chrome',b.coord(edge+k*.143,s*.872,base+1.16),
            b.coord(edge+k*.166,s*.872,base+1.16),.047,0xced7cf)
          b.box('rubber',edge+k*.137,s*.872,base+1.451,.136,.105,.02,0x191d1c)
        }
        b.box('column',edge,0,base+2.491,width,.511,.2,sage)
        b.box('steel',edge+k*.087,0,base+.003,1.301,.011,.216,0x9f9d91)
        b.box('base',edge+k*.099,0,base+2.504,width-.177,.399,.059,iron)
        flushPanel(b,wayfinding(b,facings[j],'',code),edge,0,base+2.504,width-.199,.379,k*.135)
        flushPanel(b,tag,edge,.909,base+2.184,.297,.079,k*.123)
        y=base+2.746
      }
      spandrel(cap)
    }
    b.box('column',depth/2,0,cap,width+.205,.241,depth+.207,sage)
    b.box('steel',depth/2,0,cap+.167,width+.334,.123,depth+.327,iron)
  })
}

export function lifts(state:Layout,b:Batch){
  tower(state,b,southCab,true)
  tower(state,b,northCab,false)
  // The district shader removes rectangular patches. Return the corners
  // outside each rotated stair/shaft opening just beneath pavement level.
  const curb=(l:number,r:number,a:number,z:number,holes:Room[])=>
    skin(state,b,[[l,a],[r,a],[r,z],[l,z]],street-.188,holes,false,.671)
  curb(-10.05,5.46,38.79,48.47,[euclidStair,southCab])
  curb(-1.61,2.51,76.62,80.6,[northCab])
  curb(-.73,4.58,88.06,96.6,[box(returnLeg(street),9.16,base,-2.89,.067)])
}
