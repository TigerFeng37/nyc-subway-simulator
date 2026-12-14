// The paid crossing at Park Place runs east–west at the tips of both IND
// islands. A separate northern fare area serves the length of Chambers St.
import type {Batch} from './geometry.ts'
import {PI} from './geometry.ts'
import {avenue,street,type Layout} from './hub-plan.ts'
import {box,blade,run,side,strip} from './hub-room.ts'
import {crossing,landing,roof} from './downtown-access.ts'
import {wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {label,plate} from './union-signs.ts'
import {eighth,local,mezz,parkV} from './wtc-plan.ts'

function west(state:Layout,b:Batch){
  const line=state.lines.get('228')!
  crossing(state,b,line,avenue(0),86.778,-18.821,1,mezz,{
    title:'Chambers St & World Trade Center',routes:'ACE',returnName:'Park Place',returnRoutes:'23',exit:true})
  const q=box(street(0),-51.045,-8.145,-98.633,-77.404)
  // Only the platform stairwells extend near the IND running tunnel.
  // The east wall stops to the west of the through tracks.
  q.z=-15.172
  landing(state,b,q)
  for(const k of [1,-1,2,-2])side(state,b,q,k,roof,[],0x697c7c)
  run(state,b,q.axis,()=>{
    for(const x of [-78.245,-85.155,-91.232,-97.72])strip(b,q.a,q.z,x,roof)
    blade(b,-33.848,-88.912,roof,2.96,wayfinding(b,'Chambers St & WTC','ACE'),wayfinding(b,'Park Place','23', '',true))
  })
}

function broadway(state:Layout,b:Batch){
  const line=state.lines.get('228')!
  for(const k of [-1,1])crossing(state,b,line,street(0),105.924,-parkV+k*2.24,1,mezz,{
    street:'Broadway & Park Place',returnName:'Park Place',returnRoutes:'23',width:2.286})
  const q=box(street(0),88.188,117.531,-parkV-4.511,-parkV+4.511)
  const upper=box(street(mezz),16.852,122.947,-parkV-4.957,-parkV+4.957)
  landing(state,b,q)
  landing(state,b,upper)
  for(const k of [1,-1,2,-2])side(state,b,q,k,roof,[],0x444d71)
  for(const k of [1,-1,-2])side(state,b,upper,k,roof,[],0x444d71)
  run(state,b,upper.axis,()=>{
    for(const side of [-1,1])strip(b,upper.a,upper.z,-parkV+side*3.805,roof)
    for(const d of [42.461,81.033])blade(b,d,-parkV,roof,3.587,
      wayfinding(b,'Exit Park Pl & Broadway'),wayfinding(b,'Downtown & Brooklyn','23','',true))
  })
  run(state,b,avenue(mezz),()=>{
    fareControl({...line.ctx[0],b,f:0,y:roof},{a:parkV-4.957,z:parkV+4.957,
      x:upper.z,s:-1,upper:true,lanes:4,highExit:true,street:'Broadway & Park Pl'})
  })
  run(state,b,q.axis,()=>{for(const k of [-1,1])strip(b,q.a,q.z,-parkV+k*4.021,roof)})
}

function floorMedallion(b:Batch){
  // Restrained original blue, ochre and charcoal stone pattern at
  // the passage junction. Individual historical eye portraits omitted.
  return plate(b,'church-stone-compass',640,640,(p,w,h)=>{
    p.fillStyle='#aaa79d';p.fillRect(0,0,w,h)
    for(const [i,c] of ['#344744','#cbad74','#1b434e','#c9c3af','#8b906c','#254444'].entries()){
      p.fillStyle=c
      p.beginPath();p.arc(w/2,h/2,310-i*39,0,2*PI);p.fill()
      p.strokeStyle='#ddd7be66';p.lineWidth=3
      for(let j=0;j<64;j++){
        const a=PI*(j+i*.37)/32
        p.beginPath();p.moveTo(320,320);p.lineTo(320+Math.cos(a)*(310-i*39),320+Math.sin(a)*(310-i*39));p.stroke()
      }
    }
    label(p,'PARK',320,275,61,146,'#d9e8dc','center')
    label(p,'PLACE',320,355,58,179,'#d9e8dc','center')
  })
}

function passage(state:Layout,b:Batch){
  const main=box(avenue(mezz),-3.449,112.016,-23.946,15.881)
  const upper=box(avenue(mezz),113.057,310.791,-15.031,9.707)
  const ctx=state.lines.get('A36')!.ctx[0]
  landing(state,b,main)
  landing(state,b,upper)
  side(state,b,main,-1,roof,[[81.113,89.334]],0x634267)
  side(state,b,main,1,roof,[[71.119,81.624],[99.529,108.572]],0x634267)
  for(const k of [-2,2])side(state,b,main,k,roof,[],0x634267)
  side(state,b,upper,-1,roof,[[139.122,148.941],[163.881,173.232],[210.591,220.328],[284.75,300.882]],0x634267)
  side(state,b,upper,1,roof,[],0x634267)
  for(const k of [-2,2])side(state,b,upper,k,roof,[],0x634267)
  run(state,b,main.axis,()=>{
    const north=wayfinding(b,'Exit Chambers St & Church St'),south=wayfinding(b,'Park Place','23')
    for(const x of [-19.314,-12.114,-3.944,2.084,11.785])strip(b,main.a,main.z,x,roof)
    // The unpaid Church St walk skirts the outside of the two paid joins.
    for(const u of [main.a+2.033,13.449,29.284,51.512,70.815,87.21,105.778])
      for(const x of [-13.926,12.241]){
        b.box('column',u,x,roof/2,.483,roof,.541,0x756778)
        b.box('steel',u,x,.317,.528,.634,.573,0x51484c)
        state.blocks.push(box(main.axis,u-.276,u+.276,x-.248,x+.248))
      }
    for(const [a,z,s,street] of [[81.113,89.334,1,'Church St & Park Pl'],
      [71.119,81.624,-1,'Park Pl & Church St'],[99.529,108.572,-1,'Church St & Barclay St']] as const){
      fareControl({...ctx,b,f:0,y:roof},{a,z,x:s===1?main.l:main.r,s,upper:true,lanes:5,street})
    }
    blade(b,94.581,eighth,roof,3.077,wayfinding(b,'Chambers St','AC','',true),south)
    blade(b,84.422,local,roof,2.857,wayfinding(b,'Chambers St','AC'),wayfinding(b,'World Trade Center','E'))
    blade(b,107.944,local+2.281,roof,2.857,north,wayfinding(b,'Park Place','23'))
    b.face(floorMedallion(b),92.335,-10.842,.004,4.288,4.288,0,0xffffff,-PI/2)
  })
  run(state,b,street(mezz),()=>{
    for(const x of [-1.818,-11.35])blade(b,x,-91.726,roof,3.081,
      wayfinding(b,'World Trade Center','ERW'),wayfinding(b,'Park Place','23','',true))
  })
  run(state,b,upper.axis,()=>{
    for(const x of [-12.664,-2.414,5.107])strip(b,upper.a,upper.z,x,roof)
    for(const [a,z,street] of [[139.122,148.941,'Murray St'],[163.881,173.232,'Murray St'],
      [210.591,220.328,'Warren St'],[284.75,300.882,'Chambers St']] as const)
      fareControl({...ctx,b,f:0,y:roof},{a,z,x:upper.l,s:1,upper:true,lanes:6,street:street+' & Church St'})
    for(let d=121;d<306;d+=13.716){
      b.box('column',d,1.851,roof/2,.519,roof,.527,0x573f54)
      b.box('base',d,1.851,.258,.557,.516,.576,0x493e3c)
      state.blocks.push(box(upper.axis,d-.283,d+.283,1.557,2.142))
    }
    const ac=wayfinding(b,'Chambers Street','AC','',true)
    for(const d of [127.455,189.382,225.55,275.04])blade(b,d,-.865,roof,3.327,
      wayfinding(b,'Exit '+(d>220?'Chambers St':'Warren St')),ac)
  })
}

export function northTransfer(state:Layout,b:Batch){
  west(state,b)
  broadway(state,b)
  passage(state,b)
}
