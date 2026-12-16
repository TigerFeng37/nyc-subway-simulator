// Euclid, N-128. The unpaid vestibule wraps around the west ends of
// both stair lines. See BDC FEIS, figure 14-20 and table 14-15.
import {HALF,type Batch} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,street,type Layout,type Line} from './hub-plan.ts'
import {run,box,blade,side,skin,corners,strip} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells,stationLifts} from './paid-wells.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {controlRow,roof,hallPost,flight,shell,newsstand} from './fulton-ticket.ts'
import {booth} from './atlas-stack-gates.ts'
import {ticketMachine} from './verdi-gates.ts'
import {helpPoint} from './nyc-furniture.ts'
import {restroom} from './queens-fares.ts'
import {plate,label} from './union-signs.ts'

const level=4.218,axis=avenue(level),across=street(level)
const wide=8.347,gate=4.161,end=-47.588,office=19.211
const violet=0x554161,exit='Euclid Av & Pitkin Av'

// Use the part of the elevated quarters visible beneath the platform
// ceiling. The operator's windows on the Queens side face the relay.
function quarters({b,f,y,deck,north}:BayContext){
  const width=2.864,x=(deck.left+deck.right)/2
  const center=deck.d-north*85.691,bottom=f+2.664
  const span=11.907,h=y-bottom,mid=y-h/2
  b.box('column',center,x,bottom,width+.141,.186,span+.185,0x444947)
  b.box('steel',center,x,mid,width,h,span,0x899189)
  for(const k of [-1,1]){
    const edge=x+k*width/2
    for(const a of [bottom+.147,y-.157])b.box('steel',center,edge,a,.108,.065,span+.076,0x363f40)
    for(let i=-4;i<=4;i++){
      const d=center+i*1.226
      b.box('column',d,edge,mid,.094,.593,1.149,0x283939)
      b.box('glass',d,edge+k*.046,mid,.033,.483,1.012,i%4?0x849791:0x465f60)
      b.box('steel',d,edge+k*.071,mid,.041,.498,.043,0x2e4541)
    }
  }
  if(!deck.uptown)for(const j of [-1,0,1]){
    const d=center-north*span/2,u=x+j*.887
    b.box('column',d,u,mid,.852,.669,.102,0x273632)
    b.box('glass',d-north*.051,u,mid,.752,.557,.027,0xb3c6ac)
  }
}

function access(ctx:BayContext,line:Line){
  const {b,deck,f}=ctx,up=deck.uptown
  const bank=wells(ctx,line,level,roof,up?'Manhattan':'Queens','A'+(up?'C':''),undefined,'Exit '+exit)
  // The survey specifies stair widths in feet, exclusive of the side walls.
  const width=(ft:number)=>ft*.3048+.214
  bank.stairs(-41.152,1,width(5.5))
  bank.stairs(-25.002,1,width(up?4.7:4.5))
  bank.stairs(-2.387,-1,width(up?4.4:5.3))
  const q=bank.ride(-13.889,-1,up?'EL342':'EL343',0,2.348,2.719)
  const d=(q.a+q.z)/2
  const warning=plate(b,'pitkin-restricted',877,278,(p,w,h)=>{
    p.fillStyle='#fbf8ee';p.fillRect(0,0,w,h)
    p.fillStyle='#ad362f';p.fillRect(0,0,w,h*.454)
    label(p,'RESTRICTED CLEARANCE AREA',w/2,h*.224,67,w-34,'#fff','center')
    label(p,'NO STANDING',w/2,h*.725,98,w-39,'#272729','center')
  })
  for(const s of [-1,1]){
    const x=s<0?q.l:q.r
    for(const u of [q.a+.069,d,q.z-.069])b.box('paint',u,x,f+1.348,.032,2.696,.132,violet)
    b.box('steel',d,x+s*.045,f+1.608,.068,.324,.982,violet)
    b.face(warning,d,x+s*.088,f+1.608,.946,.301,s*HALF)
  }
  quarters(ctx)
}

function entry(state:Layout,b:Batch){
  const ctx=state.main.ctx[0],span=15.421,east=-10.871
  const q=box(axis,gate,office,-span,span)
  skin(state,b,corners(q),level)
  skin(state,b,corners(q),level+roof,[],true)
  for(const k of [-1,1,2])side(state,b,q,k,roof,[],0)
  for(const k of [-1,1]){
    const l=k<0?-span:wide,r=k<0?-wide:span
    // Leave the vestibule open to the four corner stair mouths.
    shell(state,b,axis,east,gate,l,r,2,l,r,0,[(l+r)/2])
  }
  run(state,b,across,()=>{
    controlRow(ctx,b,-gate,-1,{d:0,w:2*wide,label:exit,short:6,wide:1,help:true,routes:'AC'})
    booth({...ctx,b},2.344,-office+1.051,1,0,'N128')
    flight(b,-span+.094,3.612,-1,'Pitkin Av • SE')
    accessBay(b,0,-1.601,0,roof,1,ctx.labels,violet,false,false,false,true)
      .elevator(span-1.472,1,'EL341',0,2.365,2.681,'Exit Euclid Av & Pitkin Av')
  })
  run(state,b,axis,()=>{
    for(const x of [-11.806,-6.453,-2.238,2.238,6.453,11.806])strip(b,gate,office,x,roof-.125)
    for(let d=gate+.451;d<office-.065;d+=2.286)
      b.box('base',d,0,roof-.067,span*2,.134,.227,0xe7e4d8)
    for(const k of [-1,1])for(const d of [gate,10.417,16.205])hallPost(b,d,k*wide,violet)
    for(const x of [-4.084,-3.174,-2.264])ticketMachine(b,office-.516,x,1)
    flight(b,office-.102,-11.296,1,'Pitkin Av • SW')
    flight(b,office-.102,11.395,1,'Pitkin Av • NW')
    flight(b,east+.102,11.303,-1,'Pitkin Av • NE')
  })
  state.blocks.push(box(axis,gate-.891,gate+.982,-wide,wide))
}

function build(state:Layout,b:Batch){
  lobby(state,b,state.main,box(axis,end,gate,-wide,wide),roof,{...cuts(state,level),
    open:[{k:2,d:0,w:2*wide}],lights:[-7.45,-3.592,-.784,.784,3.592,7.45],band:0})
  run(state,b,axis,()=>{
    for(let d=end+.561;d<gate-.15;d+=2.286)b.box('base',d,0,roof-.064,wide*2,.128,.231,0xe2ddca)
    for(const k of [-1,1]){
      for(let i=0;i<3;i++)b.pipe('steel',end,gate,k*(wide-.266-i*.103),roof-.257,.033,0x756d60)
      for(let i=-4;i<1;i++){
        const d=i*9.144-2.286,u=k*3.348
        hallPost(b,d,u,violet)
        state.blocks.push(box(axis,d-.179,d+.179,u-.179,u+.179))
      }
    }
    newsstand(state,b,axis,-33.576,-wide)
    helpPoint(b,-12.452,-wide+.221,0,1)
    state.blocks.push(box(axis,-12.694,-12.21,-wide,-wide+.413))
    const face=wayfinding(b,'Exit '+exit),reverse=wayfinding(b,'Trains','AC')
    for(const v of [-9.653,-29.562])blade(b,v,0,roof-.261,2.979,face,reverse)
  })
  restroom(state,b,axis,-35.16,wide,-1,'Women')
  restroom(state,b,axis,-32.824,wide,-1,'Men')
  entry(state,b)
  stationLifts(state,b)
  return [{axis,a:end+1.387,z:gate-1.687,lanes:[-1.725,.133,1.787],spacing:12.229}]
}

export const euclidAvenue:Crossing={
  tracks:{A55:{service:'A',grid:avenue(0)}},
  access,parts:[{name:'Euclid Avenue and Pitkin Avenue',make:build}]
}
