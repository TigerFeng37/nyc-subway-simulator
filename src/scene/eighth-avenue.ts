// 14 Street / 8 Avenue. Axis v follows Eighth Avenue north and u runs
// east on 14th Street. The L's increasing geographic chainage runs west.
import {atlasStops} from '../nyc-atlas.ts'
import {atlasPalette} from '../nyc-palette.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {cuts,wells} from './paid-wells.ts'
import {lobby,girders,type Mouth} from './paid-halls.ts'
import {incline,spanFlight} from './hub-paid.ts'
import {blockTile} from './atlas-tiles.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'

// Relative centres of OSM 739454516/7 and 906965758. Heights are
// estimates. The L runs beneath the IND tracks, offset from the islands.
const avenueLevel=0,canarsie=-5.337,h=4.312,y=3.431
const cross=-110.871,stop=.821
const west=-.091,east=1.865,lower=3.009
const l='to-L01',ind='to-A31'
const enamel=atlasPalette(atlasStops.A31)
const saffron=0xd09d31
const rampStart=22.137,rampEnd=52.968,rampWidth=4.637
const centerHall=12.746

function access(ctx:BayContext,line:Line){
  if(line.id==='L01'){
    const title='Brooklyn',routes='L'
    wells(ctx,line,h,y,title,routes).lift(-16.962,1,'EL224')
    // At the buffers the stair turns through a second landing. At the
    // east end passengers join the sloped passage beside the elevator.
    wells(ctx,line,west,lower,title,routes,ind).stairs(39.566,-1,2.563)
    wells(ctx,line,east,lower,title,routes,ind).stairs(-64.741,1,2.486)
    return
  }
  const up=ctx.deck.uptown
  const q=wells(ctx,line,h,y,up?'Uptown & The Bronx':'Downtown & Brooklyn','ACE')
  q.lift(-65.946,-1,up?'EL223':'EL222')
  q.stairs(-56.423,-1,2.435,0,l)
  q.stairs(-38.265,-1,2.193,0,l)
  q.stairs(6.762,1,2.358)
  q.stairs(43.131,1,2.178)
  q.stairs(65.318,-1,2.122)
}

// Continue the gold trim with black-on-white IND captions below it.
// The old connection to Seventh Avenue stops behind a locked grille.
function finish(state:Layout,b:Batch,open:Mouth[]){
  run(state,b,avenue(h),()=>{
    const caption=blockTile(b,atlasStops.A31,'14TH',true)
    for(const k of [-1,1]){
      const x=k*centerHall
      for(let d=-85.157;d<73;d+=9.144){
        if(open.some(o=>o.k===k&&Math.abs(d-o.d)<o.w/2+.59))continue
        b.face(caption,d,x-k*.058,2.213,.605,.151,-k*HALF)
        b.box('paint',d,x-k*.043,2.637,.028,.042,.623,enamel.border)
      }
    }
    const x=centerHall-.084,d=-83.28
    b.box('base',d,x,1.29,.114,2.58,3.772,0x312d28)
    for(let i=-17;i<=17;i++)b.box('steel',d+.106*i,x-.071,1.233,.032,2.446,.032,0x71695c)
    for(const v of [.113,.989,1.926,2.43])
      b.box('steel',d,x-.099,v,.056,.073,3.805,0x766956)
    b.box('steel',d,x-.144,.97,.092,.24,.46,0x978c73)
    const a=connector(b,l),z=wayfinding(b,'Exit 16 St','ACE')
    for(const at of [-81.651,-33.538,9.641,51.722])blade(b,at,0,y,3.96,z,a)
    for(const d of [-52.193,-8.691,25.119,65.615]){
      const key=wayfinding(b,'Exit '+(d< -18?'14 St':d>18?'16 St':'15 St'))
      for(const k of [-1,1])blade(b,d,k*9.657,y,3.02,key,key)
    }
  })
}

function mezzanine(state:Layout,b:Batch){
  const a=state.lines.get('A31')!,can=state.lines.get('L01')!
  const hall=box(avenue(h),-119.373,77.149,-centerHall,centerHall)
  const port=-96.528,w=5.398
  const open:Mouth[]=[
    {k:-2,d:-1.847,w:15.632,exit:'14 St & 8 Av',lanes:8},
    {k:-1,d:-110.628,w:9.778,exit:'14 St & 8 Av',lanes:3,lift:'EL221'},
    {k:-1,d:port,w},
    {k:1,d:cross,w:14.771},
    {k:1,d:-96.113,w:5.737,exit:'14 St & 8 Av',lanes:2},
    {k:-1,d:-29.321,w:6.406,exit:'15 St & 8 Av',lanes:2},
    {k:1,d:-29.321,w:6.406,exit:'15 St & 8 Av',lanes:2},
    {k:-1,d:66.185,w:6.313,exit:'111 8 Av',lanes:2},
    {k:2,d:0,w:17.892,exit:'16 St & 8 Av',lanes:8}
  ]
  const within=cuts(state,h,(_,q)=>!q.lift||q.lift!=='EL224')
  lobby(state,b,a,hall,y,{...within,open,band:enamel.band,warm:true,
    lights:[-9.907,-3.249,3.249,9.907],breaks:[-81.651,-33.538,9.641,51.722,-52.193,-8.691,25.119,65.615]})
  girders(state,b,a,hall,y,saffron,[-6.079,6.079],-116.005,6.096)
  finish(state,b,open)
  // The west stair climbs at right angles to the BMT island. It opens
  // into a separate vestibule with a direct exit to the 14 St bank.
  const axis=avenue(west),left=-28.626
  const stair=spanFlight(state,b,can,axis,-106.252,left,2.497,h,lower,0x873d2c)
  lobby(state,b,can,box(axis,-115.862,-93.256,-46.925,-23.126),lower,{
    ...cuts(state,west),above:[stair.low],lights:[-43.314,-39.056,-29.324,-24.758],band:0x5a783e})
  lobby(state,b,can,box(avenue(h),-115.862,-91.255,-34.787,-centerHall),y,{
    holes:[stair.high],open:[{k:1,d:port,w},{k:-1,d:-108.24,w:8.29,exit:'14 St & 8 Av',lanes:4}],
    lights:[-32.085,-24.782,-19.698,-14.984],band:enamel.band})
  run(state,b,axis,()=>blade(b,-108.525,left,lower,2.758,connector(b,ind),connector(b,l)))
  const right=box(avenue(h),cross-7.3855,cross+7.3855,centerHall,rampStart)
  lobby(state,b,can,right,y,{...cuts(state,h,(_,q)=>q.lift==='EL224'),band:enamel.band,
    open:[{k:-1,d:cross,w:14.771},{k:1,d:cross,w:rampWidth}],lights:[14.454,20.422]})
  incline(state,b,can,street(h),rampStart,rampEnd,-cross,rampWidth,east,lower,true)
  const pocket=box(avenue(east),cross-4.428,cross+4.428,rampEnd,76.694)
  lobby(state,b,can,pocket,lower,{...cuts(state,east),band:0x4c5645,
    open:[{k:-1,d:cross,w:rampWidth}],lights:[54.892,62.324,70.83,74.852]})
  run(state,b,street(h),()=>{
    blade(b,11.724,-cross,y,3.742,connector(b,l),connector(b,ind))
    blade(b,21.352,-cross,y,3.211,wayfinding(b,'Brooklyn','L'),connector(b,ind))
  })
  return [
    {axis:avenue(h),a:-113.468,z:71.293,lanes:[-3.423,-1.699,0,1.699,3.423],spacing:19.18},
    {axis:street(h),a:-29,z:10.379,lanes:[95.472,97.438],spacing:13.19}
  ]
}

export const eighth:Crossing={
  tracks:{A31:{service:'C',grid:avenue(avenueLevel)},
    L01:{service:'L',grid:roomFrame(stop,cross,canarsie,-HALF)}},
  access,parts:[{name:'Eighth Avenue mezzanine',make:mezzanine}]
}
