// East Houston Street crosses below the original IRT. The rebuilt
// northbound platform and the older southbound passage meet separate
// upper halls, with a lower public crossover between the two IND islands.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,type Line,type Layout,type Flight} from './hub-plan.ts'
import {at,box,blade,run,strip,wall,type XY} from './hub-room.ts'
import {cuts,wells} from './paid-wells.ts'
import {sideEntry,sideSeams} from './paid-side.ts'
import {lobby,girders} from './paid-halls.ts'
import {aperture,linkHall,spanFlight} from './hub-paid.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {coloredCanopy,glassScreen,animateCanopy} from './lafayette-finish.ts'

// EL328 is at the street. EL329/330 reach the original downtown
// connection. ES300 rises 23 ft 7 3/4 in directly to the uptown 6.
const irt=(23*12+7.75)*.0254,mid=irt-3.367
const top=3.61,soffit=2.949
const angle=(90-7.825)*Math.PI/180
// The island ends sit east of the IRT. Match the two banks at Lafayette
// across the inset rather than projecting from the route stop marker.
const center=-54.055
const east=(h:number)=>roomFrame(center,-79.836,h,angle)
const six='to-637',houston='to-D21'
const eastEdge=12.482
const westStart=-76.684,westEnd=-54.318,eastStart=-77.421,eastEnd=-51.814

function access(ctx:BayContext,line:Line){
  const {deck}=ctx,up=deck.uptown
  if(line.id==='637'){
    ctx.fare(up?44.483:40.381,'Bleecker St & Lafayette St',up?13.764:12.836)
    const [a,z]=up?[eastStart,eastEnd]:[westStart,westEnd]
    sideEntry(ctx,line,(a+z)*.5,z-a,'Houston St & Lafayette St',houston)
    return
  }
  const title=up?'Uptown, The Bronx & Queens':'Downtown & Brooklyn'
  const lower=wells(ctx,line,mid,soffit,title,'BDFM',six)
  const direct=wells(ctx,line,irt,top,title,'BDFM',six,'Exit Houston St & Lafayette St')
  lower.stairs(35.62,1,2.198)
  lower.stairs(6.411,-1,2.222)
  lower.stairs(-13.377,-1,2.17)
  direct.lift(-30.321,1,up?'EL329':'EL330')
  // The two transfer escalator/stair headers face the original six-car
  // station. Passengers reach the new bank across the extended platform.
  direct.lift(-90.193,1,up?'EL331':'EL332',0,2.245,2.329)
  if(up){
    // Keep a circulation strip between the landing and the IRT
    // platform. Each side has a different signed transfer destination.
    direct.belt(-79.732,1,'ES300',-1.131,1,1.765)
    direct.stairs(-79.433,1,2.028,1.046)
  }else direct.stairs(-79.433,1,2.619)
}

function western(_line:Line,q:Flight){
  const v=q.ctx
  return ((q.o.a+q.o.z)/2-v.deck.d)*v.north> -53
}

function original(state:Layout,b:Batch){
  const line=state.lines.get('D21')!,lex=state.lines.get('637')!
  sideSeams(state,lex)
  const low=east(mid),upper=east(irt)
  const down=cuts(state,mid),up=cuts(state,irt,western)
  for(const q of line.flights)if(q.lift&&western(line,q)){
    const hole=aperture(line,q)
    down.holes.push(hole);down.above.push(hole)
    state.blocks.push({...hole,axis:{...hole.axis,h:mid}})
    run(state,b,{...hole.axis,h:mid},()=>{
      const {a,z,l,r}=hole
      b.box('steel',(a+z)/2,(l+r)/2,(irt-mid)/2,r-l,irt-mid,z-a,0x898e8a)
    })
  }
  // Steps up from the crossover to the older Broadway control.
  for(const k of [-1,1]){
    const stair=spanFlight(state,b,line,low,k===1?17.692:-26.591,0,3.731,irt,soffit)
    down.above.push(stair.low);up.holes.push(stair.high)
  }
  const lobby1=box(low,-47.278,36.711,-12.687,12.687)
  lobby(state,b,line,lobby1,soffit,{...down,band:0x436884,lights:[-10.317,-3.729,3.729,10.317]})
  // The upper level extends well beyond the crossover, almost to Broadway.
  const lobby2=box(upper,-97.762,37.684,-12.816,12.816)
  lobby(state,b,line,lobby2,top,{...up,band:0x325875,lights:[-9.838,-3.112,3.112,9.838],
    open:[{k:-2,d:0,w:14.872,exit:'Broadway & Houston St',lanes:7},
      {k:-1,d:3.416,w:9.131,exit:'Houston St & Crosby St',lanes:4},
      {k:1,d:4.906,w:10.816,exit:'Houston St & Crosby St',lanes:5},
      {k:-1,d:30.452,w:11.237,exit:'Houston St & Lafayette St',lanes:4,lift:'EL328'},
      {k:2,d:-.763,w:19.816}]})
  girders(state,b,line,lobby2,top,0x475a61,[-6.425,6.425],-93.842,6.096)
  const left:XY=[-eastEdge,westEnd],right:XY=[-eastEdge,westStart]
  linkHall(state,b,[at(upper,lobby2.z,-10.671),at(upper,lobby2.z,9.145),
    right,left],irt,top,wayfinding(b,'Downtown & Brooklyn','6'),connector(b,houston),0x4e7169)
  glassScreen(state,b,upper,-81.682,-4.433,4.467,top)
  run(state,b,low,()=>{
    for(const d of [-39.477,2.537,29.163])
      blade(b,d,0,soffit,3.628,wayfinding(b,'Downtown','6'),wayfinding(b,'Exit Broadway'))
  })
  run(state,b,upper,()=>{
    const to=wayfinding(b,'Downtown','6')
    const back=wayfinding(b,'Exit Broadway','BDFM')
    for(const d of [-67.482,-33.391,1.427,27.971])
      blade(b,d,0,top,3.565,to,back)
  })
  return [
    {axis:upper,a:-93.23,z:34.62,lanes:[-3.274,-1.636,0,1.636,3.274],spacing:17.52},
    {axis:low,a:-44.631,z:33.211,lanes:[-3.593,-2.213,2.213,3.593],spacing:12.73}
  ]
}

function extension(state:Layout,b:Batch){
  const line=state.lines.get('D21')!,axis=avenue(irt)
  const hall=box(axis,-86.031,-46.031,eastEdge,40.375)
  lobby(state,b,line,hall,top,{...cuts(state,irt,(l,q)=>!western(l,q)),band:0,
    open:[{k:-1,d:(eastStart+eastEnd)/2,w:eastEnd-eastStart},
      {k:2,d:23.932,w:11.156,exit:'Houston St & Lafayette St',lanes:5}]})
  run(state,b,axis,()=>{
    for(const u of [13.786,38.963])strip(b,hall.a+.574,hall.z-.574,u,top-.107)
    for(const v of [-82.193,-50.311]){
      const key=wayfinding(b,'Uptown & The Bronx','6')
      blade(b,v,25.71,top,3.197,wayfinding(b,'Exit Houston St'),key)
    }
  })
  coloredCanopy(state,b,axis)
  // Short tiled returns close the ends of the open 1904 platform wall.
  for(const v of [eastStart,eastEnd])
    wall(state,b,[12.176,v],[eastEdge+.026,v],irt,top,0)
  return [{axis,a:-79.636,z:-49.32,lanes:[13.338,37.646],spacing:15.17}]
}

export const bleecker:Crossing={
  tracks:{'637':{service:'6',grid:avenue(irt),curved:true},
    D21:{service:'F',grid:roomFrame(center,-79.836,0,angle-Math.PI)}},
  access,
  parts:[
    {name:'Broadway and Crosby controls',make:original,show:p=>p.u<16},
    {name:'Lafayette Street connection',make:extension,update:animateCanopy,show:p=>p.u> -24}
  ]
}
