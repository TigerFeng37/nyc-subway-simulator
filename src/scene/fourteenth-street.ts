// At Sixth Avenue the Hudson Tubes divide the IND platforms. PL5 and
// PL6 take passengers to different ends of that station's paid areas.
// The long west passage only opens into the L's P8 / P9 mezzanine.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {roomFrame,position,avenue,type Layout,type Line,type Flight} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {wells,cuts} from './paid-wells.ts'
import {lobby,girders,type Mouth} from './paid-halls.ts'
import {connector} from './union-gallery-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {passage,newsstand,glassField} from './fourteenth-passage.ts'

// Local grid with the origin at the center of Sixth Avenue and 14th.
// Control limits, stair positions, corridor widths and all rises are
// reconstructed. Equipment numbers follow the station inventory.
const sixth=104.469,seventh=-76.127,west=-274.046,bmt=3.761
const irt=2.376,high=6.548,mid=4.186,ind=8.847,upper=13.124
const low=2.764,roof=3.197,wide=12.247,corner=6.016
const l='to-L02',fm='to-D19',irtLink='to-132'
const azure=0x729bbe,green=0x446d56,mustard=0xc29443

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(line.id==='132'){
    const title=up?'Uptown & The Bronx':'Downtown & Brooklyn'
    const a=wells(ctx,line,high,roof,title,'123',undefined,'Exit 14 St & 7 Av')
    a.stairs(61.052,1,2.589,0,l)
    a.stairs(39.062,1,2.429,0,fm)
    a.lift(29.267,1,up?'EL616':'EL617')
    const center=wells(ctx,line,high,roof,title,'123',undefined,'Exit 13 St & 7 Av')
    center.stairs(7.852,-1,2.176)
    center.stairs(-8.673,1,2.177)
    wells(ctx,line,high,roof,title,'123',undefined,'Exit 12 St & 7 Av').stairs(-64.291,-1,2.322)
  }else if(line.id==='D19'){
    const title=up?'Uptown & Queens':'Downtown & Brooklyn'
    const inward=up?-1:1
    const a=wells(ctx,line,upper,roof,title,'FM',undefined,'Exit 14 St & 6 Av')
    // P1/P2 and relocated P3/P4 flank the new pair of platform lifts.
    a.stairs(-66.391,-1,2.085,.741*inward)
    a.lift(-51.379,-1,up?'EL614':'EL613',.782*inward,2.208,2.468)
    a.stairs(-36.284,1,2.098,.726*inward)
    const north=wells(ctx,line,upper,roof,title,'FM',undefined,'Exit 16 St & 6 Av')
    north.stairs(11.52,1,2.142,.729*inward)
    north.stairs(47.362,1,2.089,.738*inward)
    north.stairs(62.044,-1,2.189,.746*inward)
    // Pass directly from the foot of the IND platform into the low
    // passage over the L. The street mezzanine is a separate fare area.
    wells(ctx,line,mid,low,title,'FM',l).stairs(-87.276,1,1.798,.746*inward)
  }else{
    // P9, P8 and platform elevator 3 serve the Seventh Avenue corridor.
    const a=wells(ctx,line,mid,roof,'8 Avenue & Brooklyn','L',irtLink)
    a.stairs(bmt+62.337,1,2.276)
    a.stairs(bmt+41.323,1,2.293)
    a.lift(bmt+32.197,-1,'EL609')
    const inner=wells(ctx,line,mid,low,'8 Avenue & Brooklyn','L',fm)
    inner.stairs(bmt+8.768,1,2.025)
    inner.stairs(bmt-8.769,-1,2.025)
    // Platform elevator 2 serves the lower east control. Its paired
    // street lift stops twice, once at each fare control.
    const q=wells(ctx,line,mid,roof,'8 Avenue & Brooklyn','L',undefined,'Exit 14 St & 6 Av')
    q.lift(bmt-27.477,1,'EL610')
    q.stairs(bmt-40.393,-1,2.23)
    q.stairs(bmt-55.481,-1,2.267)
  }
}

function center(line:Line,q:Flight){
  return position(line.axis,(q.o.a+q.o.z)/2,(q.o.l+q.o.r)/2)
}

function sixthAvenue(state:Layout,b:Batch){
  const a=state.lines.get('D19')!,axis=avenue(upper)
  const routes=[]
  for(const k of [-1,1]){
    const ne=k>0
    const open:Mouth[]=[
      {k,d:14.977,w:12.448,lanes:4,exit:'14 St & 6 Av',lift:ne?'EL611':'EL612'},
      {k:2,d:k*13.536,w:11.183,lanes:5,exit:'16 St & 6 Av'}
    ]
    if(!ne)open.push({k:-2,d:-13.127,w:8.077,lanes:3,exit:'14 St • PATH'})
    const bank=box(axis,3.976,173.127,corner*k,20.265*k)
    lobby(state,b,a,bank,roof,{...cuts(state,upper,(line,q)=>center(line,q).u*k>0),
      open,band:green,lights:[7.074*k,12.296*k,18.225*k],breaks:[27.552,93.385,145.276]})
    girders(state,b,a,bank,roof,0x315b50,[11.141*k,17.687*k],8.785,6.096)
    run(state,b,axis,()=>{
      const go=wayfinding(b,'Exit 16 St'),back=wayfinding(b,ne?'Exit 14 St':'Exit 14 St • PATH')
      for(const d of [27.552,93.385,145.276])blade(b,d,k*14.372,roof,3.36,go,back)
      if(ne)for(const [i,d] of [33.179,65.221].entries())
        b.face(glassField(b,i+4),d,20.233,1.361,5.039,1.982,-Math.PI/2)
    })
    routes.push({axis,a:8.249,z:168.394,lanes:[12.499*k,14.104*k,15.736*k],spacing:20.531})
  }
  return routes
}

function turns(state:Layout,b:Batch){
  const a=state.lines.get('L02')!,axis=avenue(mid)
  for(const k of [-1,1]){
    const gallery=box(axis,-4.055,23.517,1.302*k,16.483*k)
    const group=cuts(state,mid,(line,q)=>{
      const u=k*center(line,q).u
      return u>0&&u<16.45
    })
    lobby(state,b,a,gallery,low,{...group,band:green,lights:[2.865*k,5.477*k,12.672*k,15.319*k],
      breaks:[6.795]})
    run(state,b,axis,()=>{
      const title=k>0?'Uptown & Queens':'Downtown & Brooklyn'
      blade(b,6.795,k*8.163,low,3.164,wayfinding(b,title,'FM'),connector(b,l))
    })
  }
}

function canarsie(state:Layout,b:Batch){
  const a=state.lines.get('L02')!,axis=avenue(mid)
  // Separate powder-blue controls above the east and west stair pairs.
  for(const k of [-1,1]){
    const east=k>0,edge=east?66.972:72.058
    const gallery=box(axis,-6.931,10.552,k*19.382,k*edge)
    const group=cuts(state,mid,(line,q)=>center(line,q).u*k>19.263)
    const exits:Mouth[]=[{k:2,d:k*31.284,w:11.729,exit:'14 St & 6 Av',lift:east?'EL611':'EL612',lanes:5}]
    if(!east)exits.push({k:-1,d:2.624,w:6.344})
    lobby(state,b,a,gallery,roof,{...group,open:exits,band:azure,
      lights:[23.242*k,29.755*k,35.36*k,42.142*k,50.177*k,58.14*k,64.127*k]})
    girders(state,b,a,gallery,roof,mustard,[25.114*k,37.306*k,49.498*k,61.69*k],-4.437,11.277,0)
    run(state,b,roomFrame(0,0,mid,Math.PI/2),()=>{
      const toward=wayfinding(b,'Exit 6 Av')
      for(const x of east?[32.556,50.569]:[-68.781,-54.899,-36.795])
        blade(b,x,-3.92,roof,3.435,east?connector(b,l):toward,east?toward:connector(b,irtLink))
    })
  }
  return passage(state,b,a,west+wide,-72.058,high,mid)
}

function seventhAvenue(state:Layout,b:Batch){
  const line=state.lines.get('132')!,axis=roomFrame(west,seventh,high)
  for(const {a,z,open} of [
    {a:20.218,z:84.937,open:[
      {k:-1,d:65.417,w:12.292,lanes:6,exit:'14 St & 7 Av',lift:'EL615'},
      {k:1,d:57.143,w:6.486,lanes:2,exit:'14 St & 7 Av'},
      {k:2,d:1.096,w:15.268,lanes:7,exit:'14 St & 7 Av'},
      {k:1,d:78.751,w:6.344}]},
    {a:-16.843,z:15.426,open:[-1,1].map(k=>({k,d:-.362,w:4.72,lanes:1,exit:'Exit only • 13 St'}))},
    {a:-79.712,z:-54.451,open:[{k:-2,d:0,w:10.448,lanes:4,exit:'12 St & 7 Av'}]}
  ]){
    const group=cuts(state,high,(line,q)=>{
      const d=center(line,q).v-seventh
      return d>a&&d<z
    })
    const room=box(axis,a,z,-wide,wide)
    lobby(state,b,line,room,roof,{...group,open,band:0x4f6347,lights:[-9.875,-3.366,3.366,9.875],
      breaks:[24.323,51.374,72.32]})
    // The cross passage crosses the final bay between the posts.
    girders(state,b,line,room,roof,0x364640,[-5.961,5.961],a+1.132)
  }
  newsstand(state,b,axis,roof)
  return [{axis,a:23.21,z:79.431,lanes:[-3.38,3.38],spacing:17.468}]
}

export const fourteenth:Crossing={
  tracks:{'132':{service:'1',grid:roomFrame(west,seventh,irt)},
    L02:{service:'L',grid:roomFrame(bmt,0,0,-Math.PI/2)},
    D19:{service:'F',grid:roomFrame(0,sixth,ind)}},
  access,
  parts:[
    {name:'Seventh Avenue controls',make:seventhAvenue,show:p=>p.u< -63},
    {name:'Fourteenth Street passage and lower controls',make:canarsie,show:p=>p.v<84},
    {name:'PL5 and PL6',make:turns,show:p=>p.v<78&&p.u> -96},
    {name:'Sixth Avenue controls',make:sixthAvenue,show:p=>p.v> -32&&p.u> -92}
  ]
}
