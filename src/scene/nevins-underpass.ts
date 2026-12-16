// The two short stairs on each island meet at a half-landing. The
// second flight turns 90 degrees and runs below the express tracks.
import {HALF,PI,type Batch} from './geometry.ts'
import {avenue,street,position,type Line,type Layout} from './hub-plan.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {box,run} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {label,plate} from './union-signs.ts'
import {arrow} from './nyc-sign-graphics.ts'

const depth=4.8,landing=2.131,top=7.445,foot=4.824,turn=1.209
const roof=2.407,lintel=3.25
const runout=3.348,span=1.527,paint=0x507563,steel=0xb8b9ad
const level=avenue(-landing),across=street(-depth)
export const tunnel=-24.721

const linear=(t:number)=>t
function notice(b:Batch,uptown:boolean,reverse:boolean){
  return plate(b,'nevins-underpass-'+uptown+'-'+reverse,716,247,(p,w,h)=>{
    p.fillStyle='#121317';p.fillRect(0,0,w,h)
    p.fillStyle='#f8f8f6';p.fillRect(0,28,w,4)
    const rows=uptown?['Flatbush Av &','New Lots Av','use underpass']:['Manhattan &','The Bronx','use underpass']
    for(const [i,row] of rows.entries())label(p,row,uptown?151:15,71+i*68,72,539)
    arrow(p,uptown?77:632,135,61,1.5,uptown||reverse)
  })
}

// Slotted uprights and the little rings and bosses in the corner
// castings survived the renovation, alongside a new stainless grip.
function railing(b:Batch,a:number,z:number,x:number){
  for(const h of [.064,1.133])b.box('column',(a+z)/2,x,h,.057,.062,z-a+.041,paint)
  const count=Math.ceil((z-a)/.131)
  for(let i=0;i<=count;i++){
    const d=a+(z-a)*i/count
    if(i%11&&i!==count)b.box('column',d,x,.603,.024,1.081,.021,paint)
    else{
      b.box('column',d,x,.621,.064,1.246,.074,paint)
      b.box('column',d,x,.028,.142,.057,.133,paint)
      b.box('column',d,x,1.238,.096,.062,.095,paint)
      for(let n=0;n<16;n++){
        const h=.122+n*.065
        for(const k of [-1,1]){
          b.rivet(d,x+k*.038,h,0x6b917a,k*HALF,.029,.011)
          b.rivet(d,x+k*.048,h,paint,k*HALF,.018,.006)
        }
      }
    }
  }
}

function stair(b:Batch,a:number,z:number,x:number,width:number,height:number,count:number,split=false){
  const r=width/2,step=(z-a)/count,rise=height/count
  for(let i=0;i<count;i++){
    const d=a+(i+.5)*step,h=rise*(i+1)
    b.box('base',d,x,h-rise/2-.017,width,rise+.034,Math.abs(step)+.012,0x77736a)
    b.box('steel',d-step*.431,x,h-.012,width,.029,.039,0x90918b)
    for(const off of [-.216,-.078])b.box('rubber',d+step*off,x,h+.004,width,.008,.016,0x4c4945)
    if(!i||i===count-1)b.box('paint',d-step*.514,x,h-rise/2,width,.143,.011,0xe2ad29)
  }
  for(const k of [-1,1]){
    const side=x+k*(r-.018)
    b.ribbon(porcelain(b,true),0xfefbee,count,(t,j)=>{
      const d=a+(z-a)*t,h=j?height:t*height
      return [b.coord(d,side,h),h/1.8288,d/1.8288,j?.846:1.117]
    })
    const rail=side-k*.081
    b.rod('chrome',b.coord(a,rail,.98),b.coord(z,rail,height+.98),.029,steel)
    for(let i=0;i<=4;i++){
      const d=a+(z-a)*i/4,h=.939+height*i/4
      b.rod('steel',b.coord(d,side,h),b.coord(d,rail,h),.019,steel)
    }
  }
  if(split){
    for(const h of [.544,.957])b.rod('chrome',b.coord(a,x,h),b.coord(z,x,h+height),.026,steel)
    for(let i=0;i<=4;i++)b.pole('chrome',a+(z-a)*i/4,x,.474+height*i/4,.024,.963,steel)
  }
}

export function underpassEntry(ctx:BayContext,line:Line){
  const {deck,north,openings,blocks}=ctx
  const k=deck.uptown?1:-1,center=deck.d+north*tunnel
  const x=(deck.left+deck.right)/2,mid=x-k*north*.062
  for(const j of [-1,1]){
    const u=center+north*j*turn,v=u+north*j*runout
    const o:Opening={a:Math.min(u,v),z:Math.max(u,v),l:mid-span/2,r:mid+span/2,
      opening:'down',ascent:north*j,rise:landing,entry:false}
    openings.push(o)
    line.flights.push({ctx,o,from:0,to:-landing,profile:linear})
  }
  const inside=x-k*north*1.775,outside=mid+k*north*span/2
  const cut={a:center-turn,z:center+turn,l:Math.min(inside,outside),r:Math.max(inside,outside)}
  openings.push({...cut,opening:'down',entry:false})
  blocks.push(cut)
  const o:Opening={a:k>0?foot:-top,z:k>0?top:-foot,l:-tunnel-turn,r:-tunnel+turn,
    opening:'down',ascent:k,rise:depth-landing}
  line.flights.push({ctx,axis:across,o,from:-landing,to:-depth,profile:linear,divided:true})
}

export function crossunder(state:Layout,b:Batch){
  const {main}=state
  const brick=porcelain(b,true),tile=ceramic(b,'paver')
  const left=tunnel-turn,right=tunnel+turn
  for(const {deck} of main.ctx){
    const k=deck.uptown?1:-1
    const center=position(main.axis,deck.d,(deck.left+deck.right)/2).u
    const x=center-k*.062,outer=x+k*span/2,inside=x-k*span/2,returnX=center-k*1.775
    state.rooms.push(box(level,left-.277,right+.277,outer,k*(top-.252)))
    run(state,b,level,()=>{
      b.sweep(tile,left,right,[[k*top,0],[outer,0]],0xa29a8f,1.829)
      const edge=outer-k*.018
      b.sweep(brick,left,right,[[edge,0],[edge,landing]],0xfdf8f1,1.8288)
      for(const j of [-1,1]){
        const u=tunnel+j*turn,z=u+j*runout
        stair(b,u,z,x,span,landing,12)
        b.box('column',z+j*.067,x,landing-.086,span,.169,.138,0x292e2d)
      }
    })
    run(state,b,avenue(0),()=>{
      railing(b,left-runout,right+runout,outer)
      railing(b,left-runout,left,inside)
      railing(b,right,right+runout,inside)
      railing(b,left,right,returnX)
      for(const j of [-1,1]){
        const d=tunnel+j*turn,u=(returnX+inside)/2
        b.box('column',d,u,1.144,Math.abs(returnX-inside),.061,.061,paint)
        for(let i=1;i<=7;i++)b.box('column',d,returnX+(inside-returnX)*i/8,.588,.022,1.133,.024,paint)
        b.box('rubber',d,x,.801,1.326,.482,.067,0x1c2121)
        b.face(notice(b,k>0,j<0),d+j*.039,x,.801,1.317,.456,j<0?0:PI)
      }
    })
    run(state,b,across,()=>{
      stair(b,k*foot,k*top,-tunnel,2*turn,depth-landing,13,true)
      for(const j of [-1,1]){
        const v=-tunnel+(turn-.018)*j
        b.sweep(brick,Math.min(k*foot,inside),Math.max(k*foot,inside),
          [[v,depth-landing],[v,depth]],0xfffbf4,1.8288)
      }
      b.ribbon(brick,0xfffcf4,13,(t,j)=>{
        const h=j?depth:lintel
        return [b.coord(returnX+.017*k,-right+t*2*turn,h),h/1.8288,t*1.322]
      })
      b.ribbon(brick,0xf7f6ee,6,(t,n)=>{
        const d=k*foot+t*(returnX+.017*k-k*foot),h=roof+t*(lintel-roof)
        return [b.coord(d,-tunnel+(n?turn:-turn),h),d/1.8288,n*1.317]
      })
    })
  }
  state.rooms.push(box(across,-foot-.299,foot+.299,-right,-left))
  run(state,b,across,()=>{
    b.sweep(tile,-foot,foot,[[-right,0],[-left,0]],0xa79e92,1.829)
    b.sweep('cement',-foot,foot,[[-right,roof],[-left,roof]],0xbbb39d)
    for(const j of [-1,1]){
      const x=-tunnel+j*turn
      b.sweep(brick,-foot,foot,[[x,0,.69],[x,1.363,1.141],[x,roof,.82]],0xfffdfa,1.8288)
      b.pipe('steel',-foot,foot,x-j*.077,roof-.117,.028,0xb2a68c)
      b.box('base',0,x-j*.015,.083,.032,.168,2*foot,0x51493d)
      // The unused platform is sealed off. Two facing doors sit at
      // the Brooklyn end, with a narrower staff door opposite.
      for(const d of j>0?[-3.454,2.365]:[-3.454]){
        b.box('column',d,x-j*.043,1.039,.071,2.078,1.031,0x284537)
        b.box('column',d,x-j*.086,.999,.027,1.998,.941,0x38614b)
        b.box('steel',d+.338,x-j*.137,1.025,.077,.093,.077,steel)
        b.box('steel',d,x-j*.106,1.448,.022,.311,.409,0xadac97)
        for(let n=-4;n<=4;n++)b.box('base',d+n*.04,x-j*.12,1.448,.009,.194,.009,0x625f56)
      }
      const cable=-j*1.478
      b.pole('paint',cable,x-j*.036,1.142,.026,2.283,0xada993)
      b.box('base',cable,x-j*.038,.503,.082,.178,.096,0x968f7c)
    }
    const side=-right
    b.box('steel',-4.334,side+.039,1.453,.073,.537,.592,0x554c44)
    b.box('steel',-4.334,side+.073,1.453,.021,.462,.497,0x8c7152)
    b.box('steel',-4.534,side+.099,1.456,.037,.048,.039,0x393737)
    const cabinet=plate(b,'nevins-cabinet',264,126,(p,w,h)=>{
      p.fillStyle='#98261e';p.fillRect(0,0,w,h)
      label(p,'FDNY',132,67,92,221,'#ffffff','center')
    })
    b.face(cabinet,-4.334,side+.033,1.89,.32,.152,HALF)
    for(let i=-2;i<=2;i++){
      const d=i*1.887
      b.box('cement',d,-tunnel,roof-.055,2*turn,.114,.178,0xa79c86)
      b.box('steel',d,-tunnel,roof-.144,1.534,.103,.299,0x8e8e81)
      for(const u of [-.069,.069])b.box('lamp',d+u,-tunnel,roof-.209,1.427,.043,.098,0xfff0d6)
    }
  })
  return [{axis:across,a:-foot+.363,z:foot-.363,lanes:[-tunnel-.443,-tunnel+.443],spacing:7.84}]
}
