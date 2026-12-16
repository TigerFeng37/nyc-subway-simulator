// The SW entrance is outside the paid area, on the opposite side of
// Broadway from the main Fulton Center building. Dey Street runs past
// the foot of the car, one storey below the Lexington platforms.
import {HALF,type Batch} from './geometry.ts'
import {roomFrame,street,type Layout,type Room} from './hub-plan.ts'
import {blade,block,box,corners,room,run,side,skin,strip} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,stairRun} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {doorway} from './fulton-halls.ts'
import {gateArrow,controlEntry} from './union-signs.ts'
import {turnstiles,pickets,ticketMachine} from './verdi-gates.ts'
import {grade,lex,type Plan} from './fulton-plan.ts'
import {across} from './nyc-sign-placement.ts'
import type {BayContext} from './nyc-bay.ts'

const roof=3.413
const depth=2.448,width=2.391
const stairX=80.164
const shaft=roomFrame(-154.014,-76.812,0,HALF)
const stairFoot=-159.938,lowFoot=-170.821
const level=street(lex),top=street(grade)
const foyer=box(level,-163.108,-147.143,63.976,82.412)
const headhouse=box(top,-161.616,-144.446,74.321,82.412)
const finish=0x64737a
const dark=0x2a3235
export const deySide=[-174.326,-170.871] as const

export function deyOpening(h:number){return box({...shaft,h},0,depth,-width/2,width/2)}

function stair(state:Plan,b:Batch,line:BayContext,from:number,to:number,start:number,x:number,w:number){
  const axis=street(from),rise=to-from
  const bank=accessBay(b,0,x,0,roof,1,line.labels,finish,false,false,false,true)
  run(state,b,axis,()=>bank.stair(start+stairRun(rise)/2,1,w,'',rise,0,false,undefined,'openBelow'))
  const o=bank.openings[0]
  const ctx={...line,b,f:0,y:roof}
  run(state,b,axis,()=>{
    guard({...ctx,f:rise},o)
    if(!from)reveal(ctx,o,roof,rise)
    const key=gateArrow(b,'Dey St & Broadway',0,false)
    const way=wayfinding(b,from?'Downtown & Brooklyn':'Fulton Center',from?'45':'ACJZ23','',true)
    blade(b,o.a-.476,x,roof,2.506,key,way)
  })
  state.lines.get('418')!.flights.push({axis,o,ctx,from,to})
  const above=box(street(to),o.a,o.z,o.l,o.r)
  const below={...above,axis}
  for(const q of [above,below])block(state,q,.26)
  return {above,below}
}

function car(state:Plan,b:Batch,ctx:BayContext){
  const code='EL728X',labels=['Dey St passageway','Downtown 4/5','Dey St & Broadway']
  for(const h of [0,lex,grade]){
    const axis={...shaft,h}
    const ceiling=h===grade?4.884:h===lex?grade-lex:roof
    run(state,b,axis,()=>{
      const bank=accessBay(b,depth/2,0,0,ceiling,1,ctx.labels,finish,false,false,false,true)
      bank.elevator(0,h?-1:1,code,0,width,depth,h===grade?'Subway':h?'Dey St':'Downtown 4/5 & street',true)
      if(!h)reveal({...ctx,b},bank.openings[0],ceiling,lex)
      for(const x of [-1,1]){
        const edge=x*width/2
        for(let d=0;d<depth+.02;d+=depth/2)b.box('steel',d,edge,ceiling/2,.048,ceiling,.055,dark)
        for(let y=.112;y<ceiling;y+=1.276)b.box('steel',depth/2,edge,y,.046,.071,depth,dark)
      }
    })
    block(state,deyOpening(h))
  }
  installLift(state,b,{axis:shaft,code,depth,width:width-.282,door:1.213,
    labels,glazed:true,rise:grade,through:true,intermediate:[{height:lex,through:true}]})
}

// Dey Street is also visible from the Cortlandt St hub. At that end
// the interchange picker loads the Fulton station, including its lifts.
export function deyFacade(state:Layout,b:Batch,d:number,x:number){
  const ctx=state.lines.get('R25')!.ctx[0]
  const bank=accessBay(b,d,x,0,roof,1,ctx.labels,finish,false,false,false,true)
  bank.elevator(0,1,'EL728X',0,width,depth,'Downtown 4/5 & street')
}

function casing(b:Batch,q:Room){
  const h=4.884
  const d=(q.a+q.z)/2,x=(q.l+q.r)/2
  const len=q.z-q.a,w=q.r-q.l
  // Ladder of full-depth girders carrying the glazed roof. The north
  // wall and the street doors face daylight. The south lot wall is solid.
  for(const k of [q.l,q.r]){
    if(k===q.l){
      b.box('glass',d,k,h/2,.065,h,len,0x9bbecb)
      b.box('lamp',d,k-.234,h/2,.098,h,len,0x8fabb0)
      b.box('base',d,k,.576,.121,1.151,len,0x647882)
    }else b.box('steel',d,k,h/2,.077,h,len,0xa1a4ab)
    for(let i=0;i<=11;i++)b.box('column',q.a+len*i/11,k,h/2,.171,h,.075,0x898f90)
  }
  for(let i=0;i<10;i++){
    const u=q.a+(i+.5)*len/10
    b.box('glass',u,x,h,w,.076,len/10-.016,0x9bbdc8)
    b.box('column',u-len/20,x,h-.105,w,.218,.114,finish)
    if(i%2===0)b.box('column',u-len/20,x,h-.319,w,.117,.272,0x919a97)
  }
  for(let j=0;j<=5;j++)b.box('column',d,q.l+w*j/5,h-.021,.067,.117,len,dark)
  b.box('lamp',d,x,h+.2,w+.491,.08,len+.763,0xc9def0)
  b.box('steel',q.a,x,h/2,w,h,.082,finish)
  b.box('lamp',q.z+.106,x,h/2,w,h,.123,0xd1ccae)
  for(let i=0;i<6;i++){
    const u=q.l+(i+.5)*w/6
    b.box('glass',q.z,u,h/2,w/6-.048,h,.059,0x96b4be)
    b.box('steel',q.z,u-w/12,h/2,.068,h,.151,finish)
    b.box('steel',q.z-.027,u,1.13,w/6-.067,.061,.109,0x9a9e99)
    b.box('steel',q.z,u,.11,w/6,.219,.134,finish)
  }
  for(const y of [2.419,3.747])b.box('column',q.z,x,y,w,.113,.161,finish)
  across(b,{d:q.z-.259,x,floor:0,roof:h,width:4.674,height:.389,clearance:2.6},
    gateArrow(b,'Dey St & Broadway',0,false),controlEntry(b,'45RW','Fulton Street',15))
}

function mezzanine(state:Plan,b:Batch,ctx:BayContext){
  const first=stair(state,b,ctx,0,lex,lowFoot,66.865,2.753)
  const last=stair(state,b,ctx,lex,grade,stairFoot,stairX,3.647)
  const landing=box(street(0),-174.628,-157.216,63.976,69.4944)
  room(state,b,landing,roof,[],[first.below])
  side(state,b,landing,1,roof,[[...deySide]],0)
  for(const k of [-2,-1,2])side(state,b,landing,k,roof,[],0)
  state.rooms.push(box(landing.axis,...deySide,68.942,70.061))
  run(state,b,landing.axis,()=>{
    for(const x of [64.586,68.792])strip(b,landing.a,landing.z,x,roof)
  })
  // The landing widens into the control room. A single polygon keeps
  // the floor continuous where the first flight crosses the corner.
  const shape=corners(foyer)
  shape[0][0]=landing.a
  shape.push([foyer.a,-69.4944],[landing.a,-69.4944])
  const west=box(level,landing.a,foyer.a+.479,foyer.l,69.4944)
  state.rooms.push(foyer,west)
  skin(state,b,shape,lex,[deyOpening(lex),first.above])
  const voidTop=box(level,headhouse.a,foyer.z-.036,headhouse.l,headhouse.r-.041)
  skin(state,b,shape,lex+roof,[voidTop],true)
  run(state,b,level,()=>{
    const d=(voidTop.a+voidTop.z)/2,x=(voidTop.l+voidTop.r)/2
    const h=grade-lex-roof
    b.box('steel',d,voidTop.l,roof+h/2,.113,h,voidTop.z-voidTop.a,finish)
    for(const u of [voidTop.a,voidTop.z])b.box('steel',u,x,roof+h/2,voidTop.r-voidTop.l,h,.092,finish)
    for(let u=voidTop.a;u<voidTop.z;u+=1.524)b.box('column',u,voidTop.l+.078,roof+h/2,.104,h,.084,dark)
    for(let u=voidTop.a+.551;u<voidTop.z;u+=2.133)b.pole('lamp',u,voidTop.l+.172,roof+h-.174,.079,.298,0xfff7e8)
  })
  side(state,b,foyer,-2,roof,[[foyer.l,69.4944]],0)
  side(state,b,box(level,landing.a,foyer.z,foyer.l,foyer.r),-1,roof,[],0)
  for(const k of [1,-2])side(state,b,{...west,z:foyer.a},k,roof,[],0)
  side(state,b,foyer,1,grade-lex,[],0)
  side(state,b,foyer,2,roof,[[63.976,74.461]],0)
  const fence=box(level,-149.172,foyer.z,74.467,74.582)
  block(state,fence)
  run(state,b,level,()=>b.box('column',(fence.a+fence.z)/2,74.519,roof/2,.111,roof,fence.z-fence.a,finish))
  doorway(state,b,state.lines.get('418')!,false,2,foyer.z)
  run(state,b,level,()=>{
    const d=-149.163,mid=70.291
    for(const x of [65.25,71.379,73.214])strip(b,foyer.a,foyer.z,x,roof)
    turnstiles(b,d,-1,4,67.669)
    turnstiles(b,d,-1,4,72.848)
    pickets(b,d,foyer.l,66.004,0,roof)
    pickets(b,d,69.334,71.182,0,roof)
    pickets(b,d,74.51,74.775,0,roof)
    b.box('paint',d-.015,mid,.976,1.748,.065,.146,0xe3b240)
    block(state,box(level,d-.735,d+.735,foyer.l,74.775))
    across(b,{d:d-.305,x:mid,floor:0,roof,width:3.617,height:.377},
      controlEntry(b,'45','Downtown & Brooklyn',12),gateArrow(b,'Dey St • Oculus & PATH',0,true))
    ticketMachine(b,-162.744,73.165,-1)
    block(state,box(level,-163.086,-162.465,72.749,73.572))
    strip(b,foyer.a,foyer.z,74.146,roof)
    blade(b,-156.063,73.067,roof,2.532,wayfinding(b,'Downtown & Brooklyn','45'),wayfinding(b,'Oculus & PATH','RW','',true))
  })
  state.rooms.push(headhouse)
  skin(state,b,corners(headhouse),grade,[deyOpening(grade),last.above])
  run(state,b,top,()=>casing(b,headhouse))
}

export function deyEntrance(state:Plan,b:Batch){
  const ctx=state.lines.get('418')!.ctx[0]
  mezzanine(state,b,ctx)
  car(state,b,ctx)
}
