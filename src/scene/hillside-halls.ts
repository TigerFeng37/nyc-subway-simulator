// The three stations between the Van Wyck and Jamaica–179 Street each
// have one long paid mezzanine. Stair counts at Parsons and the public
// exits at all three come from the MTA. Intermediate bays are fitted.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {girders,lobby,type Mouth} from './paid-halls.ts'
import {wells,cuts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {cage} from './bergen-control.ts'
import {banks169,landing169,steps169} from './queens-169.ts'
import {closedStair,partition} from './queens-screen.ts'
import {queensBank,queensExit,vending,restroom} from './queens-fares.ts'
import {hillside,jasmine,vermilion} from './hillside-tile.ts'

export const hillsideHeight=4.572,hillsideRoof=3.117
const rise=hillsideHeight,roof=hillsideRoof
const axis=avenue(rise),cross=street(rise)
const span=1.774,setback=.864,dead=76.195
type End={d:number;street:string}
type Shelter={
  half:number;a:number;z:number;west:End;east:End;booth:string
  steps:number[];exits:HillsideExit[]
}
// Side of Hillside Avenue, chainage at the foot, clear length,
// intersection and street stair identification.
export type HillsideExit=[number,number,number,string,string,number?]
const sites:Record<string,Shelter>={
  F04:{half:12.106,a:-125.934,z:111.854,booth:'N338B',
    west:{street:'144 St',d:-85.456},east:{street:'Sutphin Blvd',d:61.163},
    steps:[-71.428,-39.144,-2.26,36.114],
    exits:[
      [1,-118.977,6.596,'144 St','S5'],[-1,-104.76,9.644,'144 St','S4'],
      [1,65.681,7.422,'Sutphin Blvd','S1'],[1,92.267,8.29,'Sutphin Blvd','S2'],
      [-1,105.426,3.579,'148 St','S3']]},
  F03:{half:13.074,a:-119.37,z:71.085,booth:'N339A',
    west:{street:'153 St',d:-81.83},east:{street:'Parsons Blvd',d:33.658},
    steps:[-68.023,-45.712,-22.375,-2.917,19.532],
    exits:[
      [1,-112.71,4.594,'153 St','S5'],[-1,-91.649,3.289,'153 St','S4'],
      [1,-90.075,6.783,'153 St','S3'],[1,46.056,12.987,'Parsons Blvd','S1'],
      [-1,46.163,8.738,'Parsons Blvd','S6'],[1,65.47,6.729,'Parsons Blvd','S2']]},
  F02:{half:12.216,a:-115.051,z:101.972,booth:'N340',
    west:{street:'168 St',d:-81.945},east:{street:'169 St',d:38.228},
    steps:[],
    exits:[
      [1,-109.253,10.921,'168 St','S8'],[-1,-107.992,5.997,'168 St','S7'],
      [1,-96.142,10.823,'168 St','S6'],[-1,-93.046,3.581,'168 St','S5'],
      [1,51.418,6.068,'169 St','S2'],[-1,51.214,12.116,'169 St','S1']]}
}
const header=(name:string)=>name+' & Hillside Av'
export function hillsideMouths(exits:HillsideExit[]):Mouth[]{
  return exits.map(([k,d,,,,w])=>({k,d,w:w??4.332}))
}
export function hillsideExits(state:Layout,b:Batch,half:number,exits:HillsideExit[],color:number){
  for(const [k,d,len,name,code,w=4.332] of exits){
    const spur=roomFrame(k*half,d,rise,k*HALF)
    lobby(state,b,state.main,box(spur,0,len,-w/2,w/2),roof,
      {open:[{k:-2,d:0,w},{k:2,d:0,w:2.513}],lights:[-.913,.913],band:color})
    queensExit(state,b,roomFrame(k*(half+len),d,rise,k*HALF),2.513,header(name),code)
    run(state,b,spur,()=>{
      for(const side of [-1,1]){
        for(const h of [.718,.913])b.pipe('steel',0,len,side*(w/2-.117),h,.034,0x878a8c)
        for(let j=.468;j<len;j+=1.453)b.box('steel',j,side*(w/2-.076),.797,.151,.237,.056,0x767976)
      }
    })
  }
}

function access(ctx:BayContext,line:Line){
  const {id,deck}=ctx,site=sites[id],up=deck.uptown
  if(id==='F02')return steps169(ctx,line)
  const offset=deck.island?0:up?setback:-setback
  for(const d of site.steps){
    const west=d<(site.west.d+site.east.d)/2
    const title=up?'Jamaica–179 St':'Manhattan & Brooklyn'
    const w=wells(ctx,line,rise,roof,title,'F',undefined,'Exit '+header((west?site.west:site.east).street))
    w.stairs(d,west?-1:1,deck.island?2.108:span,offset)
  }
  if(id==='F04'){
    if(up)wells(ctx,line,rise,roof,'Exit only','',undefined,'Exit Sutphin Blvd').stairs(dead,1,span,offset)
    else closedStair(ctx,dead,rise,roof,span,offset)
  }
}

function rotors(state:Layout,b:Batch,d:number,half:number,which:string,n:number){
  // Full-height turnstiles at the unstaffed west end, with an open
  // emergency gate to the right. Two accept entries in both directions.
  const edge=.711*n
  run(state,b,cross,()=>{
    for(let i=0;i<n;i++)cage(b,(i+.5)*1.422-edge,-d,1,i>=2)
    partition(b,-half,-edge,-d,0,roof)
    partition(b,edge+1.784,half,-d,0,roof)
    partition(b,-edge,edge,-d,2.401,roof-2.401)
    for(const x of [edge+.053,edge+1.731])b.box('steel',x,-d,1.196,.291,2.392,.113,0x72817c)
  })
  run(state,b,axis,()=>{
    blade(b,d+.87,0,roof-.126,3.153,wayfinding(b,'Trains','F'),wayfinding(b,'Exit '+which))
  })
  state.blocks.push(box(axis,d-.784,d+.784,-half,edge+.105),box(axis,d-.181,d+.181,edge+1.683,half))
}

function sutphin(state:Layout,b:Batch){
  // The outer stairs on the unpaid side are a separate pair. The
  // Manhattan stair is fenced on both levels, the other is exit-only.
  const {half}=sites.F04,boundary=7.933,start=68.291,end=85.601
  for(const k of [-1,1]){
    const x=k*boundary
    run(state,b,axis,()=>partition(b,start,end,x,0,roof))
    run(state,b,cross,()=>{
      partition(b,Math.min(x,k*half),Math.max(x,k*half),-start,0,roof)
      if(k<0)partition(b,-half,x,-end,0,roof)
      else{
        cage(b,8.762,-end,-1,true)
        partition(b,11.217,half,-end,0,roof)
        b.box('column',11.129,-end,1.223,.186,2.446,.167,0x374e42)
      }
    })
    state.blocks.push(box(axis,start,end,x-.071,x+.071),box(axis,start-.076,start+.076,x,k*half))
    if(k<0)state.blocks.push(box(axis,start,end,-half,x))
    else state.blocks.push(box(axis,end-.787,end+.787,x,9.546),box(axis,end-.127,end+.127,11.046,half))
  }
}

function office(state:Layout,b:Batch,site:Shelter){
  // The mezzanine narrows above the Manhattan platform at 169 St.
  const a=-44.173,z=13.772,x=-3.621,w=site.half+x
  state.blocks.push(box(axis,a,z,-site.half,x+.118))
  run(state,b,axis,()=>{
    b.box('tile',(a+z)/2,x-w/2,roof/2,w,roof,z-a,0xddd8c8)
    b.box('base',(a+z)/2,x+.034,.112,.068,.224,z-a,0x5b5448)
    for(const d of [a+1.037,-30.145,-21.772,-9.627,.034,z-1.036]){
      b.box('column',d,x+.037,1.114,.089,2.228,1.191,0x404542)
      b.box('steel',d,x+.091,1.073,.045,2.146,1.087,0x69716d)
      b.box('chrome',d+.422,x+.144,1.067,.062,.329,.047,0xc0bdae)
    }
    for(const d of [-35.326,-17.921,-5.612,3.845]){
      b.box('rubber',d,x+.019,2.047,.041,.714,1.372,0x313c3f)
      for(let i=0;i<12;i++)b.box('steel',d,x+.047,1.73+.056*i,.056,.022,1.386,0x727673)
      b.box('paint',d,x+.171,2.431,.384,.057,1.438,0x928470)
    }
  })
}

function gallery(state:Layout,b:Batch){
  const {main}=state,id=main.id,site=sites[id],{half,a,z,west,east,exits,booth}=site
  const boxRoom=box(axis,a,z,-half,half)
  const band=id==='F04'?jasmine:vermilion
  const holes=cuts(state,rise)
  if(id==='F02')landing169(state,b,holes.holes)
  if(id==='F04'){
    const closed=main.ctx.find(c=>!c.deck.uptown)!
    const o=closed.openings.find(q=>q.l>closed.deck.left&&q.r<closed.deck.right&&
      Math.abs((q.a+q.z)/2-closed.deck.d-closed.north*dead)<.01)!
    holes.holes.push(box(main.axis,o.a,o.z,o.l,o.r))
  }
  lobby(state,b,main,boxRoom,roof,{...holes,open:hillsideMouths(exits),band:id==='F02'?0:band,
    lights:[-half+1.033,-7.368,-3.852,0,3.852,7.368,half-1.033]})
  hillsideExits(state,b,half,id==='F02'?exits.filter(e=>e[1]<0):exits,band)
  if(id==='F02'){
    office(state,b,site)
    banks169(state,b,half,west.d)
  }else rotors(state,b,west.d,half,header(west.street),id==='F03'?3:4)
  if(id==='F04')sutphin(state,b)
  if(id!=='F02')queensBank(state,b,axis,east.d,-half,half,1,header(east.street),'F',roof,
    id==='F04'?5:7,booth,id==='F04'?2:0,'',id==='F04'?1:0)
  vending(state,b,axis,east.d+5.259,id==='F04'?-half+.678:half-.678,id==='F04'?1:-1,2)
  if(id!=='F04')vending(state,b,axis,west.d-5.237,-half+.687,1,2)
  if(id==='F04')restroom(state,b,axis,21.44,-half,1,'Restroom')
  if(id==='F03'){
    restroom(state,b,axis,-57.524,-half,1,'Women')
    restroom(state,b,axis,-53.711,-half,1,'Men')
  }
  girders(state,b,main,boxRoom,roof,id==='F02'?0x628f7b:hillside[id].post,[-half+1.233,-4.924,4.924,half-1.233],a+2.087,4.572,5,
    (d,x)=>id==='F02'&&x===4.924&&Math.abs(d-74.913)<2.85)
  run(state,b,axis,()=>{
    for(let d=west.d+7.917;d<east.d-5.16;d+=22.86){
      blade(b,d,0,roof-.169,3.63,wayfinding(b,'Exit '+east.street),wayfinding(b,'Exit '+west.street))
    }
    for(let i=0;i<4;i++)b.pipe('steel',a+.2,z-.2,2.661+i*.139,roof-.256,.046,0x807c72)
  })
  return [{axis,a:west.d+3.724,z:east.d-3.724,lanes:[-1.596,1.596],spacing:18}]
}

export const hillsideHalls:Crossing[]=Object.entries(sites).map(([id,site])=>({
  tracks:{[id]:{service:'F',grid:avenue(0)}},
  access,parts:[{name:'Hillside Avenue at '+site.east.street,make:gallery}]
}))
