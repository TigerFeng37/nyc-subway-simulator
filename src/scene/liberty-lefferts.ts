// Lefferts Boulevard, railroad south end. The extension stays between
// the two end stops, leaving a route around the main stair to EL463.
import {platformHelpPoint,wallHelpPoint} from './nyc-help-points.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {concourse,concourseStair} from './outdoor-concourse.ts'
import {spans} from './outdoor-members.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {wells,stationLifts} from './paid-wells.ts'
import {liberty} from './liberty-plan.ts'
import {green,ivory,drop,stairCentre} from './mcdonald-plan.ts'
import {woodBench,litterBin} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'

const east=-90.566,lift=-103.26,door=east+6.755
const platform=avenue(0),lower=avenue(-drop)
const rear=-104.94,radius=2.274,chrome=0xb2b4ac

export function leffertsAccess(ctx:BayContext,line:Line){
  const {b}=ctx,{mid}=concourse(ctx,0)
  const destination=wayfinding(b,'Manhattan','A')
  const bank=wells(ctx,line,-drop,2.713,'Manhattan','A')
  bank.ride(lift,-1,'EL463',0,2.346,2.684)
  for(const q of liberty.A65){
    const v=q.unattended?q.v-stairCentre:east
    const title=wayfinding(b,'Exit '+q.street,'','',true)
    concourseStair(ctx,drop,v,-q.front,mid,q.unattended?1.946:2.685,title,destination,green)
    const o=ctx.openings.at(-1)!
    line.flights.push({ctx,o,from:0,to:-drop})
  }
}

function headhouse(ctx:BayContext){
  const {b}=ctx,{along,rect}=concourse(ctx,0)
  const a=along(door,0)
  a.box('column',0,0,2.542,3.373,.734,.248,green)
  a.box('column',.142,0,2.529,3.106,.491,.135,0x1b1c1c)
  a.sign(wayfinding(b,'Exit Lefferts Blvd','','',true),.215,0,2.526,3.018,.464,1)
  for(const x of [-1.604,-.559,.559,1.604]){
    a.box('column',0,x,1.126,.084,2.252,.14,green)
    ctx.blocks.push(rect(door-.077,door+.077,x-.045,x+.045))
  }
  // Fold the three glazed leaves against the jambs so the clear
  // central passage also works in the reverse direction.
  for(const x of [-1.548,.503,1.548]){
    a.box('paint',-.48,x,.402,.068,.804,.954,green)
    a.box('steel',-.48,x,.178,.081,.226,.887,chrome)
    a.box('glass',-.48,x,1.434,.044,1.285,.895,0x91afb2)
    for(const y of [.798,1.332,2.081])a.box('paint',-.48,x,y,.083,.079,.943,green)
    for(const d of [-.91,-.455,-.058])a.box('paint',d,x,1.454,.084,1.334,.051,green)
    a.box('steel',-.814,x,1.024,.171,.208,.038,chrome)
    ctx.blocks.push(rect(door-.951,door-.021,x-.044,x+.044))
  }
  for(const s of [-1,1]){
    const x=s*1.473,from=east-4.913,len=door-from
    const wall=along((from+door)/2,x)
    wall.box('column',0,0,.54,.114,1.08,len,ivory)
    wall.box('glass',0,0,1.842,.079,1.586,len,0x819e9d)
    for(const y of [.173,1.039,1.792,2.621])wall.box('column',0,0,y,.142,.103,len,green)
    for(let i=0;i<9;i++)wall.box('column',len*(i/8-.5),0,1.367,.142,2.734,.087,green)
    ctx.blocks.push(rect(from,door,x-.071,x+.071))
    for(let i=0;i<4;i++){
      const v=-82.296-i*4.572
      along(v,x).box('column',0,0,1.527,.151,3.054,.186,green)
      ctx.blocks.push(rect(v-.093,v+.093,x-.076,x+.076))
    }
  }
  for(const s of [-1,1]){
    a.box('column',-6.021,s*1.179,2.668,.094,.111,11.62,green)
    a.box('lamp',-6.021,s*.904,2.631,.126,.081,10.852,0xfff9ed)
  }
}

function extension(ctx:BayContext){
  const {b,f,deck}=ctx,{along,at,x}=concourse(ctx,0)
  const end=-(deck.z-deck.a)/2
  const q=along((rear+end)/2,0),length=end-rear
  const L=at(rear),R=at(end),l=x(-radius),r=x(radius)
  spans(Math.min(L,R),Math.max(L,R),Math.min(l,r),Math.max(l,r),ctx.openings,(a,z,l,r)=>{
    b.box('cement',(a+z)/2,(l+r)/2,f-.132,r-l,.264,z-a,0xbab4a4)
  })
  q.box('column',0,0,3.216,2*radius+.486,.157,length+.02,green)
  q.box('paint',0,0,3.114,2*radius+.206,.072,length,ivory)
  for(const s of [-1,1]){
    for(const h of [.143,1.283,2.953])q.box('column',0,s*radius,h,.107,.096,length,green)
    q.box('glass',0,s*radius,1.501,.06,2.721,length,0x99b7b9)
    for(let i=-3;i<=3;i++)q.box('column',i*(length-.128)/6,s*radius,1.543,.127,3.086,.096,green)
    q.box('column',0,s*(radius-.11),-.395,.205,.32,length,green)
    q.box('lamp',0,s*1.609,2.914,.123,.089,length-.206,0xf9fae4)
  }
  q.box('column',-length/2,0,1.544,radius*2,3.088,.087,green)
  for(let i=-2;i<=2;i++)q.box('column',i*(length-.154)/4,0,3.025,radius*2,.152,.133,green)
}

function dispatch(ctx:BayContext){
  const {b}=ctx,{along}=concourse(ctx,0)
  const sign=plate(b,'lefferts-track-pair',1084,179,(p,w,h)=>{
    p.fillStyle='#141717';p.fillRect(0,0,w,h)
    label(p,'Track 1',28,107,77,243)
    label(p,'Track 2',w-28,107,77,243,'#fff','right')
    label(p,'Next train',w/2,107,81,368,'#ffbd58','center')
    for(const x of [297,784]){
      p.fillStyle='#595245';p.beginPath();p.arc(x,h/2,18,0,Math.PI*2);p.fill()
    }
  })
  for(const [v,k] of [[-80.378,-1],[66.631,1]]){
    const a=along(v,0,k)
    a.box('column',0,0,2.651,3.146,.572,.139,0x1a1d20)
    a.sign(sign,.074,0,2.651,3.042,.503,1)
    const back=k>0?wayfinding(b,'Exit 116 St'):wayfinding(b,'Elevator to mezzanine','','EL463')
    a.sign(back,-.074,0,2.651,3.042,.503,-1)
    for(const s of [-1,1])a.box('column',0,s*1.267,3.119,.061,.463,.066,green)
  }
}

export function leffertsDeck(ctx:BayContext){
  headhouse(ctx)
  extension(ctx)
  dispatch(ctx)
  const {b,f,blocks,north}=ctx,{mid,at,x}=concourse(ctx,0)
  // Face the two outside walks from the mullions of the Lefferts headhouse.
  for(const k of [-1,1])wallHelpPoint(ctx,at(door-(door-east+4.913)*(4+k*2)/8),x(k*1.544),-k*north)
  platformHelpPoint(ctx,at(57.896))
  for(const [kind,values] of [['seat',[-64.313,-43.374,-26.372,-4.795,16.209,42.115,59.713]],['bin',[-49.51,1.53,49.56]]] as const){
    const half=kind==='seat'?1.359:.315
    for(const v of values)for(const k of [0,1,-1,2,-2,3,-3]){
      const d=at(v+k*.947),a=d-half,z=d+half
      if(blocks.some(o=>o.a<z+.126&&o.z>a-.126))continue
      if(kind==='seat')for(const s of [-1,1]){
        woodBench(b,d,mid+s*.29,f,s)
        registerSeats(b,d,mid+s*.29,s)
      }
      else litterBin(b,d,mid,f)
      const w=kind==='seat'?.664:.321
      blocks.push({a,z,l:mid-w,r:mid+w})
      break
    }
  }
}

// Beige tile and a dark green double course below the 116 Street
// offices. Leave a clear landing in front of the short stair.
export function leffertsFloor(state:Layout,b:BayContext['b']){
  state.rooms.push(box(platform,rear+.126,-95.321,-radius+.066,radius-.066),
    box(platform,-96.207,-94.526,-2.548,2.548))
  state.blocks.push(box(platform,-96.21,-95.128,-1.576,1.576))
  stationLifts(state,b)
  const {out}=concourse(state.main.ctx[0],drop)
  for(const s of [-1,1]){
    const face=out(76.468,s*3.311,s)
    face.box('paint',0,0,1.356,14.196,2.712,.156,0xddd1b6)
    for(let i=-22;i<=22;i++)face.box('base',-.083,i*.305,1.343,.007,2.685,.009,0xb2a997)
    for(let i=1;i<=17;i++)face.box('base',-.083,0,i*.1524,14.196,.006,.011,0xb2a997)
    for(const h of [.178,2.248,2.411])face.box('paint',-.097,0,h,14.18,.149,.023,green)
    for(const x of [-3.342,2.95]){
      face.box('column',-.139,x,1.086,1.17,2.172,.083,green)
      face.box('steel',-.188,x,1.517,.543,.659,.034,chrome)
      face.box('glass',-.209,x,1.517,.492,.6,.031,0x385052)
      face.box('steel',-.22,x-.439,.964,.113,.086,.117,chrome)
    }
    face.box('column',1.404,7.051*s,1.354,.147,2.708,2.809,ivory)
    state.blocks.push(box(lower,69.302,83.66,s*3.133,s*6.266))
  }
}
