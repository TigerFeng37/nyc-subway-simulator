import {clamp} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {at,box,corners,line,run,skin,strip} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {linkHall} from './hub-paid.ts'
import {lobby} from './paid-halls.ts'
import {panel} from './mixed-station.ts'
import {gateArrow,towardExit} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {porcelain} from './bmt-ceramic.ts'
import {helpPoint} from './nyc-furniture.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {base,bridge,entryStreet,flight,iron,lime,low,lower,northCab,northEdge,northLip,
  northMouth,over,red,returnLeg,sage,street,turn} from './franklin-plan.ts'
import {pickets,sash,tileLine,turnSign} from './franklin-finish.ts'
import {bridgeBoard,serviceDoor,shuttleMap} from './franklin-signs.ts'

const width=1.445,length=24.12,crown=3.014,corner=29.62
const left=-2.89,right=2.89,split=.067,back=18.65
const up=returnLeg(over),down=returnLeg(low),level=returnLeg(street)
const exit='Franklin Av & Fulton St, NE corner'

// The north entrance is on the Manhattan platform level. Keep the
// stair to the bridge inside the control line, beside the green tower.
export function manhattan(state:Layout,b:Batch){
  const lineC=state.lines.get('A45')!,y=3.077
  const [l,r]=northMouth
  const hall=box(lower,northEdge,corner,-10.91,3)
  lobby(state,b,lineC,hall,y,{holes:[northCab],above:[northCab],band:lime,
    open:[{k:-2,d:(l+r)/2,w:r-l},{k:2,d:-.875,w:3.15},{k:1,d:26.912,w:5.8}],
    lights:[-9.521,-5.964,-.889,2.341]})
  const annex=box(lower,northEdge,31.35,3,9.1)
  lobby(state,b,lineC,annex,y,{band:lime,open:[{k:-1,d:26.912,w:5.8},
    {k:1,d:27.699,w:6.94,exit,lanes:3}],lights:[3.84,7.698]})
  run(state,b,lower,()=>{
    panel(b,25.216,-.037,y,2.979,gateArrow(b,entryStreet,1,true,'S'),turnSign(b,'Manhattan','C',1))
    // The back of the platform blade faces the arriving transfer.
    // Put the second turn on the far wall, below the hanging sign.
    flushPanel(b,wayfinding(b,'Manhattan','C'),northEdge-.078,(l+r)/2,2.384,2.812,.428,.028)
    b.box('base',corner-.044,-6.294,1.67,2.703,.452,.077,iron)
    flushPanel(b,turnSign(b,'Shuttle','S',1),corner,-6.294,1.67,2.658,.418,-.087)
    b.box('column',northEdge+.063,-.82,1.512,.21,3.023,.167,0x77918a)
    panel(b,28.924,-.724,y,2.327,bridgeBoard(b),wayfinding(b,'Manhattan','C'))
    helpPoint(b,24.735,-10.713,0,-1)
    serviceDoor(b,northEdge,3.516)
    shuttleMap(b,northEdge,5.529)
    tileLine(b,northEdge,corner,-10.91,1)
    // Folded-back security grille at the entrance to the stair.
    b.box('column',corner,-.875,2.794,3.216,.057,.061,iron)
    for(let i=0;i<=23;i++)b.box('column',corner,-2.432+i*.135,2.949,.026,.255,.028,iron)
    for(let i=0;i<12;i++)b.box('column',corner-i*.119,-2.41,1.369,.028,2.671,.046,iron)
    for(const h of [.088,1.12,2.686])b.box('column',corner-.65,-2.41,h,.061,.063,1.342,iron)
    for(const x of [-9.595,-6.249,1.985,5.685]){
      b.box('cement',26.816,x,y-.082,.391,.167,5.558,0xbfbeb0)
      b.pipe('column',24.123,29.48,x+.328,y-.172,.034,iron)
    }
  })
  line(state,b,at(lower,26.728,2.071),at(lower,26.728,8.973),low,n=>{
    panel(b,2.6,0,y,2.961,towardExit(b,exit),wayfinding(b,'Manhattan & Shuttle','CS'))
    tileLine(b,0,n,26.728-northEdge,-1)
  })
  for(const [d,l,r,s] of [[corner,-10.91,-2.45,1],[corner,.7,3,1],
    [northEdge,-10.91,northMouth[0],-1],[northEdge,northMouth[1],3,-1],[31.35,3,9.1,1]])
    line(state,b,at(lower,d,l),at(lower,d,r),low,n=>tileLine(b,0,n,0,s))
  linkHall(state,b,[at(lower,corner,-2.45),at(lower,corner,.7),
    at(down,northLip,split),at(down,northLip,left)],low,y,undefined,undefined,lime,true)
  flight(state,b,lineC,down,street,northLip,-1.415,2.744,1)
  stairwell(state,b)
}

// Pitch the casing over the flights. A mid-flight landing changes the
// roof and window rhythm as well as the grade of the passenger path.
function profile(d:number,end:number,rise:number){
  const run=(end-northLip-1.16)/2
  return rise*.5*(clamp((d-northLip)/run,0,1)+clamp((d-northLip-run-1.16)/run,0,1))
}
function stairwell(state:Layout,b:Batch){
  const y=3.077,mid=(left+split)/2
  const grade=(d:number)=>profile(d,base,street-low)
  run(state,b,down,()=>{
    b.grade(grade,()=>{
      for(const x of [left,split]){
        b.sweep(porcelain(b),northLip,base,[[x,-.428,.55],[x,1.211,1.2],[x,y,.875]],0xefece2,1.829,.284)
        b.sweep('base',northLip,base,[[x-.024,-.135],[x-.024,.167],[x+.024,.167],[x+.024,-.135]],0x454542,1,.284)
      }
      b.sweep('cement',northLip,base,[[left,y],[split,y]],0xc8c2b8,1.829,.284)
      for(const x of [mid-.076,mid+.076]){
        b.sweep('steel',northLip,base,[[x-.073,y],[x-.073,y-.133],[x+.073,y-.133],[x+.073,y]],0x77766e,1,.284)
        b.sweep('lamp',northLip,base,[[x-.052,y-.147],[x+.052,y-.147]],0xfff9ec,1,.284)
      }
    })
    for(let i=0;i<6;i++){
      const d=northLip+i*2.742
      b.box('column',d,mid,grade(d)+y-.031,split-left,.06,.137,0xc6c5b4)
    }
  })
  // Only the end of the tiled run projects through the sidewalk.
  // The steel shed at the turn is shared by both flights.
  run(state,b,level,()=>{
    const h=y+low-street
    for(let i=0;i<24;i++){
      const d=northLip+(base-northLip)*(i+.5)/24
      const v=h+grade(d)
      if(v<.044)continue
      b.box('column',d,left-.067,v/2,.105,v+.187,(base-northLip)/24+.006,sage)
    }
  })
}

// Mint green steel, square welded wire, a low opaque skirt, a red
// standing-seam roof and the exposed cross girders over Fulton St.
export function overpass(state:Layout,b:Batch){
  const q=box(bridge,0,length,-width,width)
  skin(state,b,corners(q),over,[],false,1.063)
  state.rooms.push(q)
  run(state,b,bridge,()=>{
    b.box('column',length/2,0,-.144,2*width+.17,.254,length,0x495651)
    b.box('column',length/2,0,crown,2*width+.322,.177,length,red)
    b.sweep(exteriorSkin(b,'tin'),0,length,[[-width-.1,crown-.095],[width+.1,crown-.095]],0xc1bfb0,1.821)
    for(const k of [-1,1]){
      const x=k*width
      sash(b,0,length,x,crown-.078,'mesh')
      b.box('column',length/2,x,-.099,.133,.378,length,sage)
      b.box('column',length/2,x,crown,.097,.267,length,red)
      b.pipe('steel',0,length,x-k*.14,1.003,.032,0xabada1)
      b.pipe('column',0,length,x-k*.321,crown-.191,.043,0x555c50)
      strip(b,.022,length-.022,x-k*.489,crown-.142,true)
      for(let i=0;i<=14;i++){
        const d=length*i/14
        b.rod('steel',b.coord(d,x,1.026),b.coord(d,x-k*.132,.98),.025,0x72736e)
      }
    }
    for(let j=0;j<=7;j++){
      const d=j*length/7
      b.box('column',d,0,-.367,2*width+.24,.278,.112,sage)
      b.box('column',d,0,-.509,2*width+.24,.038,.342,sage)
      b.box('column',d,0,crown-.119,2*width+.14,.221,.132,sage)
      for(const k of [-1,1]){
        const x=k*(width-.057)
        b.box('column',d,x,crown/2,.119,crown,.179,sage)
        b.box('steel',d,x,.251,.143,.399,.263,iron)
      }
    }
    b.pipe('column',0,length,.569,-.658,.087,red)
    for(const d of [1.482,length-1.696])
      panel(b,d,0,crown-.146,2.196,wayfinding(b,'Manhattan','C'),bridgeBoard(b))
  })
  northReturn(state,b)
  return [{axis:bridge,a:1.66,z:length-1.27,lanes:[-.546,.546],spacing:10.097}]
}

function northReturn(state:Layout,b:Batch){
  const q=box(bridge,length,corner,-4.93,3.76)
  state.rooms.push(q,box(bridge,length-.732,length+.732,-width,width))
  skin(state,b,corners(q),over,[northCab])
  skin(state,b,corners(q),over+crown,[northCab],true)
  run(state,b,bridge,()=>{
    for(const x of [q.l,q.r])sash(b,q.a,q.z,x,crown,'mesh')
    for(const x of [-.624,2.752])strip(b,q.a,q.z,x,crown-.114,true)
    panel(b,27.428,1.637,crown,2.431,wayfinding(b,'Manhattan','C','',true),bridgeBoard(b))
    panel(b,25.573,-1.886,crown,2.162,turnSign(b,'Elevator','C',-1))
  })
  for(const [d,l,r] of [[length,q.l,-width],[length,width,q.r],[corner,q.l,0]])
    line(state,b,at(bridge,d,l),at(bridge,d,r),over,n=>sash(b,0,n,0,crown,'mesh'))
  const bend=[at(bridge,corner,0),at(bridge,corner,q.r),at(up,northLip,right),at(up,northLip,split)]
  corridor(state,b,bend,over,crown)
  for(const i of [0,1])line(state,b,bend[i],bend[3-i],over,n=>sash(b,0,n,0,crown,'mesh'))
  flight(state,b,state.lines.get('A45')!,level,over,turn,1.48,2.7,-1)
  const h=(d:number)=>over-street-profile(d,turn,over-street)
  run(state,b,level,()=>{
    b.grade(h,()=>{
      for(const x of [right,split]){
        b.sweep('column',northLip,turn,[[x,-.319],[x,.844]],sage,1,.251)
        b.sweep(exteriorSkin(b,'coastal-wire'),northLip,turn,[[x,.844],[x,crown]],0x84867d,.662,.25)
        for(const y of [.861,1.392,1.936,2.484])
          b.sweep('column',northLip,turn,[[x-.048,y],[x-.048,y+.057],[x+.048,y+.057],[x+.048,y]],iron,1,.25)
      }
      b.sweep('column',northLip,turn,[[split-.154,crown-.029],[right+.19,crown-.029],
        [right+.19,crown+.182],[split-.154,crown+.182]],red,1,.25)
      b.sweep('column',northLip,turn,[[split,-.368],[right,-.368]],iron,1,.25)
      for(const x of [.497,2.449])b.sweep('lamp',northLip,turn,[[x-.077,crown-.168],[x+.077,crown-.168]],
        0xfff9e9,1,.25)
    })
    for(let i=0;i<=16;i++){
      const d=northLip+(turn-northLip)*i/16
      for(const x of [right,split])b.box('column',d,x,h(d)+1.311,.138,3.436,i%4?.045:.142,sage)
      if(i%4===0)b.box('column',d,1.475,h(d)+crown-.085,2.921,.134,.166,sage)
    }
  })
  landing(state,b)
}

function landing(state:Layout,b:Batch){
  const end=(d:number,x:number)=>at(level,d,x)
  const floor=[end(turn,split),end(turn,right),end(back,right),end(back,left),end(base,left),end(base,split)]
  state.rooms.push(box(level,turn,back,split,right),box(level,base,back,left,right))
  skin(state,b,floor,street)
  line(state,b,end(back,left),end(back,right),street,n=>sash(b,0,n,0,crown,'mesh'))
  run(state,b,level,()=>{
    sash(b,turn,back,right,crown,'mesh')
    sash(b,base,back,left,crown,'mesh')
    pickets(b,turn,base,split)
    for(const [a,l,r,x] of [[turn,split,right,1.44],[base,left,split,-1.3]]){
      b.box('column',(a+back)/2,(l+r)/2,crown,r-l+.141,.111,back-a+.077,red)
      strip(b,a,back,x,crown-.096,true)
    }
    panel(b,base+.568,-1.396,crown,2.358,turnSign(b,'Shuttle & Euclid Av','SC',1),
      wayfinding(b,'Manhattan','C','',true))
    panel(b,turn+.417,1.441,crown,2.315,turnSign(b,'Manhattan','C',-1),bridgeBoard(b))
  })
}
