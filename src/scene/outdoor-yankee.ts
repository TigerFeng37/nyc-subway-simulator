// 161 St–Yankee Stadium. A fare floor at the main intersection and a
// separate crossunder serving the old stadium's crowd exits. Local u
// increases toward Woodlawn, v toward the east side of River Avenue.
import type {BayContext,Rect} from './nyc-bay.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {registerLanding} from './union-gallery-layout.ts'
import {gateArrow,towardExit,plate} from './union-signs.ts'
import {concourse,concourseStair,routeHeader,hallWalk,enclosedHall,paidGate,stationBooth,type Hall} from './outdoor-concourse.ts'
import {type Axis,member} from './outdoor-frame.ts'
import {across,center,directions} from './outdoor-members.ts'
import {entryBoard,streetLift,streetStair} from './outdoor-vestibule.ts'
import {yankeeStadium} from './outdoor-stadium.ts'

const dark=0x1d2628,green=0x21564d,teal=0x295e5c,steel=0x455552,stone=0xafa797
const chrome=0xaaa99e,ivory=0xe1dac7,black=0x1a201e,glass=0x86a2a7,drop=4.662
const title='161 Street–|Yankee Stadium'
const main:Hall={start:-27.737,end:2.137,left:-10.288,right:9.826,
  door:[[-1,-22.226,5.724],[1,-21.542,5.843],[1,-6.741,4.117]],
  color:green,pane:glass,base:teal}
const event:Hall={...main,start:-83.209,end:-51.504,left:-11.429,
  door:[[-1,-59.556,5.974],[-1,-75.988,5.974]],base:steel}
const stepWidth=2.116
export const riverDrop=drop,jeromeRise=8.262,esFoot=11.146,esHead=-4.742,esCentre=11.533
const piers=[-82.797,-71.199,-64.067,-52.398,-27.534,-19.762,-10.69,1.462]

export function yankeeAccess(ctx:BayContext){
  const {b,deck,openings}=ctx
  const {x,rect,along}=concourse(ctx,drop)
  const east=deck.uptown,side=east?8.37:-8.837
  const low=routeHeader(ctx,'Woodlawn','Manhattan & Brooklyn','4')
  // The main stairs retain their transfer prompt. The B/D passage is
  // also accessible after walking to the northeast escalator pair.
  concourseStair(ctx,drop,-16.781,1,x(side),stepWidth,connector(b,'to-D11',0,true),low,green)
  registerLanding(b,openings.at(-1)!,-drop,'to-D11')
  const stadium=towardExit(b,'Yankee Stadium')
  for(const [u,s] of [[-77.317,-1],[-57.322,1]])
    concourseStair(ctx,drop,u,s,x(side),stepWidth,stadium,low,green)
  const u=east?-1.324:-6.664,v=east?8.182:-8.725
  const code=east?'EL132':'EL133'
  openings.push({...rect(u-1.273,u+1.273,v-1.271,v+1.271),opening:'both'})
  const a=along(u,v)
  streetLift(a,0,0,0,drop,code,low,east?'Mezzanine & B D':'To mezzanine',-1)
  // Green enclosure and louvred machine penthouse above the standing seam.
  for(const k of directions){
    a.box('column',0,k*1.255,drop+3.387,.123,1.201,2.552,green)
    a.box('column',k*1.251,0,drop+3.387,2.52,1.201,.126,green)
    for(let j=0;j<8;j++){
      a.box('paint',0,k*1.354,drop+2.932+j*.139,.128,.064,2.544,teal)
      a.box('paint',k*1.352,0,drop+2.932+j*.139,2.612,.064,.13,teal)
    }
  }
  a.box('paint',0,0,drop+4.021,2.912,.142,2.945,green)
}

// The two sloping rails and their steel grilles remain open to daylight
// alongside the traffic lanes under the IRT.
function streetEntry(a:Axis,length:number,height:number){
  const {box,b,sign,at}=a,low=height
  const w=2.18,run=length-1.627
  streetStair(a,1.627,length,0,w,0,low,green,2)
  for(const s of directions){
    const v=s*(w*.5+.01)
    box('column',1.627,v,-.229,.173,.421,.186,green)
    box('column',.822,v,.527,.081,1.132,1.793,green)
    for(const d of [1.671,1.627+run/2]){
      const t=d<2?0:low/2
      box('cement',d,v,low+.163,.499,.337,.512,stone)
      box('column',d,v,center(low,t),.162,t-low,.194,teal)
      box('steel',d,v,t-.217,.254,.156,.293,steel)
    }
    box('column',length-.176,v,low+1.473,.128,2.962,.154,green)
    box('paint',length-.177,v,low+.132,.209,.266,.211,teal)
    for(let j=0;j<=7;j++){
      const t=j/7,u=length-1.572*t
      const h=low+.795*t
      b.rod('column',at(u,v,h),at(u,v,low+2.845),.018,dark)
      if(j===7)box('column',u,v,low+1.821,.091,2.034,.105,green)
    }
    box('column',length-.966,v,low+2.903,.119,.128,1.712,green)
    {
      const d=length-.859
      box('rubber',d,v,low+2.315,.091,.818,1.403,dark)
      sign(entryBoard(b,title,'4',true),d,v+s*.051,low+2.325,1.363,.37,s,true)
    }
  }
  box('column',length-.174,0,low+2.903,w+.24,.193,.157,teal)
  box('lamp',length-.271,0,low+2.758,w-.505,.078,.127,0xffefd3)
  box('rubber',length-.169,0,low+2.541,w-.069,.477,.124,dark)
  sign(entryBoard(b,title,'4',true),
    length-.097,0,low+2.541,w-.125,.411,1)
  sign(towardExit(b,'161 St & River Av'),length-.249,0,low+2.541,w-.147,.406,-1)
  for(const s of directions)b.rod('column',at(length-.159,s*(w*.5-.038),low+2.074),
    at(length-.193,s*(w*.5-.492),low+2.844),.026,teal)
}

function egress(ctx:BayContext){
  const {out,along,h}=concourse(ctx,drop)
  const q=main,low=atlasGround('414')-h
  for(const [k,u,w] of q.door){
    if(u>-9)continue
    const v=k>0?q.right:q.left
    const a=out(u,v,k),{box,b,at}=a
    const edge=k<0?-11.467:12.982
    const length=Math.abs(edge-v)+1.459
    paidGate(k>0?out(u,v+.584,k):a,w,4,title,'4',gateArrow(b,'161 St & River Av',0,true))
    box('cement',length/2,0,-.153,w,.289,length+.225,stone)
    for(const s of directions){
      const d=length-.129,x=s*(w/2-.107)
      box('column',d,x,low/2,.178,-low,.211,steel)
      box('cement',d,x,low+.156,.486,.337,.486,stone)
      box('column',length/2,x,-.336,.226,.276,length,steel)
      b.rod('column',at(d,x,-1.906),at(d-1.427,x,-.244),.058,green,.113)
      const arm=Math.abs(edge-v)-1.19
      if(arm>.08){
        box('column',arm/2,x,.522,.056,1.047,arm,green)
        box('paint',arm/2,x,1.054,.091,.079,arm,green)
      }
    }
    const z=length-.011
    for(const y of [.049,1.083])box('paint',z,0,y,w,.096,.124,teal)
    for(let i=-w/2;i<w/2;i+=.129)box('column',z,i,.575,.028,1.087,.031,green)
    const ends=k>0?[-31.83,-11.29]:[-33.17,-11.1]
    for(const s of directions)streetEntry(along(u,edge,s),Math.abs(ends[s>0?1:0]-u),low)
  }
}

function eventStairs(ctx:BayContext){
  const {out,along,h}=concourse(ctx,drop)
  const {b}=ctx,low=atlasGround('414')-h,turn=low/2,edge=event.left
  const ledge=along(-67.421,edge)
  ledge.box('cement',0,1.123,-.162,2.291,.307,30.841,stone)
  for(const k of directions){
    const x=1.112+k*1.08
    ledge.box('column',0,x,-.399,.225,.403,31.153,teal)
  }
  for(const [,u,w] of event.door)paidGate(out(u,edge,-1),w,5,title,'4',
    gateArrow(b,'Yankee Stadium',0,false))
  // Four return flights. Their street feet are the four MTA entrance
  // points, with shared access to both event turnstile banks above.
  const feet=[[-55.1,-17.06],[-64.21,-16.69],[-72.51,-16.68],[-79.92,-16.33]]
  const head=1.335,run=4.396
  for(const [i,[u,v]] of feet.entries()){
    const a=along(u,v,-1),{box,at,sign}=a
    // 'along' toward the south means positive x is east.
    const w=1.956,inset=2.118
    box('cement',.197,inset,-.122,w+.016,.244,2.293,stone)
    box('cement',.197,center(edge-v,inset),-.122,edge-v-inset,.244,2.293,stone)
    streetStair(a,head,head+run,inset,w,0,turn,green,1)
    box('cement',head+run+.677,inset/2,turn-.126,w+inset+.111,.247,1.604,stone)
    streetStair(a,head+run,0,0,w,turn,low,steel,1)
    for(const s of directions){
      const x=s*(w/2+.035)
      box('column',.205,x,low+1.384,.122,2.807,.131,green)
      box('column',.226,x,low+.131,.233,.264,.229,teal)
      box('column',head+run+.62,inset/2+s*2.038,center(low,turn+1.18),.197,turn+1.18-low,.197,green)
      box('column',head+run+.62,inset/2+s*2.038,turn-.378,.266,.314,.272,teal)
      box('cement',head+run+.62,inset/2+s*2.038,low+.149,.542,.326,.56,stone)
      box('column',head+run+.62,inset/2+s*2.038,turn+.585,.112,1.211,.121,teal)
      b.rod('column',at(head+run+.633,inset/2+s*2,low+.266),at(head+run+.633,inset/2-s*2,turn-.272),.058,steel,.1)
    }
    box('column',head+run+.704,inset/2,turn-.418,4.343,.391,.238,steel)
    for(const j of [.097,1.149])box('paint',head+run+1.398,inset/2,turn+j,4.19,.093,.096,green)
    for(let j=0;j<=29;j++)box('paint',head+run+1.399,inset/2+(j-14.5)*.144,turn+.604,.033,1.122,.029,green)
    box('rubber',.224,0,low+2.383,w+.218,.477,.145,black)
    sign(wayfinding(b,'Exit only','','',true),.146,0,low+2.383,w+.116,.423,-1)
    box('column',.23,0,low+2.762,w+.236,.199,.205,teal)
    box('lamp',.124,0,low+2.617,w-.42,.061,.104,0xffffe6)
    // Infill the ledge rail only between groups, leaving the upper lips clear.
    const end=feet[i+1]?.[0]??-82.841,start=u-head
    if(start-end>.983){
      const mid=center(start,end+.96),length=start-end-.96
      for(const y of [.082,1.18])ledge.box('column',mid+67.421,2.228,y,.116,.119,length,steel)
      for(let j=0;j<length;j+=.146)
        ledge.box('column',start+67.421-j,2.23,.62,.042,1.11,.041,green)
    }
    const pole=inset-1.076
    box('column',0,pole,center(low,1.283),.178,1.283-low,.171,green)
    box('paint',0,pole,1.343,.671,.222,.441,steel)
    box('lamp',0,pole,1.261,.578,.095,.419,0xfff8ee)
  }
}

// The IND paid connection is east of the platform lifts, at the corner
// north of 161 St. Its entrance is at the head of the machines, clear of
// the ticket gates. The visible flights lead down to the Concourse level.
function transfer(ctx:BayContext){
  const {b,labels,north}=ctx
  const {h,along,out,origin,x}=concourse(ctx,drop)
  const low=atlasGround('414')-h,base=-jeromeRise
  const head=esHead,foot=esFoot,v=esCentre,mid=center(head,foot)
  const q=accessBay(b,origin,x(v),h+base,h,north,labels,green,false,false,true,true)
  const line=connector(b,'to-D11',0,true),back=routeHeader(ctx,'Woodlawn','Manhattan & Brooklyn','4')
  const c=along(head,v),{box,at,sign}=c
  for(const k of directions){
    const code=k>0?'ES114':'ES113'
    q.escalator(mid,-1,code,-base,k*.846,1.674,undefined,k>0,undefined,foot-head)
    box('rubber',-.105,-k*.846,2.294,1.641,.388,.152,dark)
    sign(k>0?line:wayfinding(b,'No Entry','',code,true),-.185,-k*.846,2.294,1.576,.353,-1)
    sign(k>0?back:wayfinding(b,'To 4','4',code),-.026,-k*.846,2.294,1.582,.338,1)
  }
  box('cement',-2.003,0,-.161,3.829,.318,4.255,stone)
  box('paint',-2.015,0,2.701,3.966,.273,4.351,teal)
  box('lamp',-1.981,0,2.525,2.279,.062,.181,0xfef8ed)
  box('paint',-4.045,0,1.328,3.923,2.707,.161,ivory)
  box('paint',-1.997,-1.865,1.328,.141,2.693,4.092,green)
  box('glass',-2.018,-1.755,1.548,.081,1.714,3.91,glass)
  const roof=(u:number)=>2.778+base*Math.max(0,(u-.922)/(foot-head-1.878))
  const reach=foot-head-.956
  for(const s of directions){
    const v=s*1.784
    box('paint',.396,v,1.164,.097,3.13,1.213,teal)
    member(b,'paint',at(.922,v,1.299),at(reach,v,base+1.299),.182,3.63,ivory)
    for(const y of [-.397,.143,2.72])member(b,'column',at(.922,v,y),at(reach,v,base+y),.239,.179,green)
    for(let i=1;i<9;i++){
      const d=.922+i*(reach-.922)/9
      box('paint',d,v,roof(d)-1.573,.245,3.387,.094,teal)
    }
  }
  box('paint',.444,0,2.753,3.927,.209,1.016,teal)
  member(b,'paint',at(.881,0,2.769),at(reach,0,base+2.769),3.917,.26,teal)
  member(b,'paint',at(.881,0,2.597),at(reach,0,base+2.597),3.569,.111,ivory)
  for(let i=1;i<8;i++){
    const d=.922+i*(reach-.922)/8
    box('lamp',d,0,roof(d)-.31,2.547,.048,.137,0xfff7d6)
  }
  const portal=out(-6.731,9.966)
  portal.box('rubber',0,0,2.286,3.389,.481,.136,black)
  portal.sign(connector(b,'to-D11'),-.077,0,2.286,2.791,.438,-1)
  portal.sign(wayfinding(b,'To platforms','4'),.077,0,2.286,2.317,.435,1)
  const street=along(6.82,14.25)
  streetLift(street,0,0,base,low,'EL131',entryBoard(b,title,'BD4',true),'To mezzanine',-1)
  street.box('rubber',1.398,0,low+2.568,2.498,.531,.132,black)
  street.sign(entryBoard(b,title,'BD4',true),1.47,0,low+2.57,2.371,.466,1)
  return q.openings
}

// The stock platform can be drawn lazily after its interchange. Build
// the same two machines once, whichever end the passenger enters first.
const banks=new WeakMap<BayContext['b'],ReturnType<typeof transfer>>()
export function yankeeEscalators(ctx:BayContext){
  const bank=banks.get(ctx.b)
  if(bank)return bank
  const built=transfer(ctx)
  banks.set(ctx.b,built)
  return built
}

// An original geometric study of the IRT tile recess. The skewed stone
// returns, overhead strip and reflecting surfaces are physical elements.
function recess(a:Axis){
  const {box,at,b,sign}=a
  const art=plate(b,'outdoor-414-gallery',1904,352,(p,w,h)=>{
    p.fillStyle='#ece9d9';p.fillRect(0,0,w,h)
    for(let i=0;i<99;i++)for(let j=0;j<18;j++){
      const x=i*(w/99),y=j*(h/18),u=x/w,f=y/h
      const t=.061*Math.sin(.617*i+4.321*j)+.045*Math.sin(17*i-71*j)
      const sea=f<.31+.071*Math.sin(5*u)
      const tile=sea?`hsl(${135+75*u} 29% ${30+t*142}%)`:
        `hsl(${38+9*u} 60% ${55+22*u+t*102}%)`
      p.fillStyle=f>.876?'#e8e3d4':tile
      p.fillRect(x,y,w/99-1,h/18-1)
    }
    p.strokeStyle='#e5ddc6';p.lineWidth=4
    for(let j=0;j<7;j++){
      p.beginPath();p.moveTo(0,h*(.34+j*.056));p.lineTo(w,h*(.34+j*.079));p.stroke()
    }
    for(let i=-8;i<=18;i++){
      p.beginPath();p.moveTo(w/2+(i-5)*94,h*.34);p.lineTo(w/2+(i-5)*204,h*.86);p.stroke()
    }
    p.fillStyle='#23282a';p.fillRect(0,h*.879,w,9)
  })
  box('paint',0,0,1.334,10.594,2.621,.167,ivory)
  sign(art,.104,0,1.326,10.336,1.918,1)
  for(const s of directions){
    const v=s*5.258
    box('paint',.191,v,1.356,.184,2.59,.367,dark)
    box('column',.307,v,1.362,.045,2.603,.058,green)
  }
  member(b,'paint',at(.211,-5.154,2.489),at(.211,5.154,1.75),.31,.39,ivory)
  member(b,'steel',at(.223,-5.144,2.278),at(.223,5.144,1.539),.359,.043,chrome)
  box('paint',.175,0,.238,10.547,.319,.289,stone)
  box('column',.218,0,.419,10.552,.058,.277,green)
  for(const s of directions)box('lamp',.389,s*2.403,2.502,3.187,.062,.128,0xf8f6e0)
}

function posts(ctx:BayContext){
  const {along,at,x,h}=concourse(ctx,drop),{b}=ctx
  const low=atlasGround('414')-h
  for(const u of piers){
    const a=along(u,0),{box}=a
    const lantern=u< -40
    const l=x(lantern?-11.27:-10.371),r=x(9.833)
    across(b,at(u),Math.min(l,r),Math.max(l,r),h-.568,.463,.432,green)
    for(const s of directions){
      const v=s*6.319
      box('cement',0,-v,low+.225,.858,.457,.89,stone)
      box('column',0,-v,center(low,-.408),.368,-low-.408,.448,green)
      box('column',0,-v,-.791,.581,.322,.701,teal)
      for(const k of directions){
        box('column',k*.207,-v,center(low,-.31),.524,-low-.31,.061,teal)
        b.rod('column',a.at(k*.186,-v,-2.273),a.at(k*.186,-v+s*1.879,-.661),.093,green,.165)
      }
      box('column',0,-v,1.301,.129,2.631,.226,green)
      for(const k of directions)box('column',0,-v+k*.121,1.319,.049,2.652,.293,green)
      box('steel',0,-v,.129,.361,.262,.359,teal)
    }
  }
}

export function yankeeRooms(ctx:BayContext){
  const {rect}=concourse(ctx,drop)
  const blocks:Rect[]=[rect(-27.396,-24.511,-9.986,-7.637),rect(-27.594,-26.649,-5.481,5.481)]
  for(const u of piers)for(const k of directions){
    const v=k*6.319
    blocks.push(rect(u-.168,u+.168,v-.171,v+.171))
  }
  const rooms=[
    rect(-27.206,1.654,-9.419,8.948),
    rect(-82.719,-51.976,-10.514,9.329),
    rect(-8.478,esHead+.304,8.51,13.234)
  ]
  return {rooms,blocks}
}

export function yankeeHouse(ctx:BayContext){
  const {rect,along,out}=concourse(ctx,drop)
  enclosedHall(ctx,drop,main)
  enclosedHall(ctx,drop,event)
  const flights=ctx.openings.filter(q=>q.rise===drop)
  const {rooms,blocks}=yankeeRooms(ctx)
  posts(ctx)
  hallWalk(ctx,drop,rooms,blocks,[{...rect(-8.342,-5.153,10.023,12.872),station:'to-D11'}],flights)
  stationBooth(out(-25.892,-8.986,-1),0,0,green)
  recess(along(-27.413,0))
  egress(ctx)
  eventStairs(ctx)
  yankeeEscalators(ctx)
  yankeeStadium(ctx)
}
