// N337, in its configuration before the platform lift project. One
// public walk joins Main Street, the expressway island and Maple Grove.
// Only the southern half of the original mezzanine is open for fares.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF} from './geometry.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {blade,box,run,strip,wall,type XY} from './hub-room.ts'
import {corridor} from './hub-corridor.ts'
import {girders,lobby} from './paid-halls.ts'
import {wells,cuts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {streetLift} from './lexington-fares.ts'
import {hillside,jasmine} from './hillside-tile.ts'
import {partition} from './queens-screen.ts'
import {queensBank,queensExit,vending} from './queens-fares.ts'
import {label,plate} from './union-signs.ts'

const rise=4.572,roof=3.131,half=12.772
const axis=avenue(rise),transverse=street(rise),paint=hillside.F05.post
const north=18.134,streetCenter=13.495,width=6.288
const east='Main St & Queens Blvd',west='Van Wyck Blvd',cemetery='Maple Grove Cemetery'

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown,offset=up?.872:-.872
  const w=wells(ctx,line,rise,roof,up?'Jamaica':'Manhattan & Brooklyn','EF',undefined,'Exit Queens Blvd & Main St')
  for(const d of [-78.611,-56.874,-31.81,-5.417])w.stairs(d,d< -50?1:-1,1.773,offset)
}

// The approach turns to follow Queens Boulevard diagonally across the
// Van Wyck. Fit the tilted walls and the walking polygon to the same
// pair of cuts. Both the stair and EL424 are at the far end.
const bend=-25.861,end=-87.43,exit=-96.456,finalV=-32.892
const angle=Math.atan2(end-bend,finalV-streetCenter)
const diagonal=roomFrame(bend,streetCenter,rise,angle)
const length=Math.hypot(end-bend,finalV-streetCenter)
function underpass(state:Layout,b:Batch){
  const y=width/2
  const near=box(axis,streetCenter-y,25.492,bend,-half)
  lobby(state,b,state.main,near,roof,{band:jasmine,lights:[-23.117,-15.392],open:[
    {k:1,d:streetCenter,w:width},{k:-1,d:streetCenter,w:width},{k:2,d:-19.981,w:2.491}]})
  queensExit(state,b,roomFrame(-19.981,near.z,rise),2.491,west,'S4')
  const points:XY[]=[[bend,streetCenter-y],[bend,streetCenter+y],[end,finalV+y],[end,finalV-y]]
  corridor(state,b,points,rise,roof)
  wall(state,b,points[1],points[2],rise,roof,0x426b85)
  wall(state,b,points[3],points[0],rise,roof,0x426b85)
  const wallX=-diagonal.s*y
  run(state,b,diagonal,()=>{
    for(const k of [-1,1]){
      const shift=k*diagonal.c*y
      strip(b,shift*.437+.012,length+shift*.437-.012,k*wallX*.437,roof-.033)
      for(const h of [.748,.938])b.pipe('steel',shift,length+shift,k*(wallX-.116),h,.032,0x8a8c8e)
      const edge=k*(wallX-.066)
      for(let d=shift+.881;d<length+shift;d+=2.437){
        for(const h of [.748,.938])b.box('steel',d,edge,h-.05,.131,.107,.044,0x63686a)
      }
    }
    for(let i=0,d=2.667;d<length-1.84;i++,d+=4.572){
      b.box('base',d,0,roof-.063,wallX*2,.126,.357,0xd7d5cb)
      for(const k of [-1,1]){
        b.box('stone',d,k*(wallX-.086),roof/2,.177,roof,.238,0xc2c4be)
        b.box('base',d,k*(wallX-.092),.142,.202,.284,.296,0x605f5a)
      }
      if(i%5===0)blade(b,d,0,roof-.207,3.192,wayfinding(b,'Exit '+east,'','EL424'),wayfinding(b,'Trains','EF'))
    }
  })
  const entry=box(axis,-44.597,-20.361,exit,end)
  lobby(state,b,state.main,entry,roof,{band:0x426b85,lights:[-94.133,-90.22],
    open:[{k:1,d:finalV,w:width},{k:-1,d:-40.228,w:2.336},{k:-1,d:-25.739,w:3.041}]})
  queensExit(state,b,roomFrame(exit,-25.739,rise,-HALF),3.041,east,'S5')
  const lift=roomFrame(exit,-40.228,rise,-HALF)
  run(state,b,lift,()=>{
    streetLift({...state.main.ctx[0],b},0,0,'EL424')
    blade(b,-1.792,0,roof-.228,2.519,wayfinding(b,'To street','','EL424'),wayfinding(b,'Trains','EF'))
  })
  state.blocks.push(box(lift,-.382,.76,-1.252,1.252))
}

const spur=10.066
function maple(state:Layout,b:Batch){
  const q=box(axis,north,114.488,spur-2.706,spur+2.706)
  lobby(state,b,state.main,q,roof,{band:jasmine,lights:[spur-1.372,spur+1.372],
    open:[{k:-2,d:spur,w:5.412},{k:2,d:spur+.798,w:2.493}]})
  queensExit(state,b,roomFrame(spur+.798,q.z,rise),2.493,cemetery,'S1')
  run(state,b,axis,()=>{
    for(let d=q.a+2.286;d<q.z;d+=4.572){
      b.box('base',d,spur,roof-.079,5.412,.138,.269,0xd3d1bf)
      b.box('steel',d,q.l+.073,roof/2,.144,roof,.192,paint)
    }
    for(const d of [26.251,65.473,99.994]){
      blade(b,d,spur,roof-.199,2.948,wayfinding(b,'Exit '+cemetery),wayfinding(b,'Trains','EF'))
    }
    const desk=plate(b,'briarwood-district',770,153,(p,w,h)=>{
      p.fillStyle='#162c46';p.fillRect(0,0,w,h)
      p.fillStyle='#ddba65';p.fillRect(0,h-7,w,7)
      label(p,'Transit District 20',w/2,h*.516,75,w-33,'#f4f5ea','center')
    })
    const door=32.377
    b.box('column',door,q.l+.054,1.164,.115,2.328,2.243,0x343e4a)
    for(const k of [-1,1]){
      b.box('steel',door+k*.528,q.l+.098,1.119,.071,2.238,1.01,0x677888)
      b.box('rubber',door+k*.528,q.l+.147,1.521,.052,.789,.642,0x202b34)
      b.box('steel',door+k*.164,q.l+.186,1.018,.054,.381,.062,0xc9c8bc)
    }
    b.face(desk,door,q.l+.078,2.564,2.191,.436,HALF)
    state.blocks.push(box(axis,door-1.15,door+1.15,q.l,q.l+.221))
  })
}

const screen=4.269,last=8.965,first=-89.546
function gallery(state:Layout,b:Batch){
  const {main}=state,q=box(axis,first,north,-half,half)
  lobby(state,b,main,q,roof,{...cuts(state,rise),band:jasmine,
    open:[{k:-1,d:streetCenter,w:width},{k:2,d:spur,w:5.412}],
    lights:[-11.523,-6.918,-2.618,2.618,6.918,11.523]})
  for(const k of [-1,1]){
    const v=-37.14,x=k*screen,margin=8.639
    run(state,b,axis,()=>{
      partition(b,first,v-margin,x,0,roof)
      partition(b,v+margin,last,x,0,roof)
    })
    for(const [a,z] of [[first,v-margin],[v+margin,last]])state.blocks.push(box(axis,a,z,x-.072,x+.072))
    run(state,b,transverse,()=>partition(b,Math.min(x,k*half),Math.max(x,k*half),-last,0,roof))
    state.blocks.push(box(axis,last-.064,last+.064,x,k*half))
    queensBank(state,b,transverse,x,-v-margin,-v+margin,-k,'Queens Blvd','EF',roof,5,'',0,k>0?'Jamaica':'Manhattan & Brooklyn')
  }
  run(state,b,axis,()=>{
    booth({...main.ctx[0],b},-37.14,0,1,0,'N337')
    state.blocks.push(box(axis,-38.219,-36.061,-.906,.906))
    for(const d of [-68.72,-22.7,.923])
      blade(b,d,0,roof-.22,3.453,wayfinding(b,'Exit Queens Blvd'),wayfinding(b,'Trains','EF'))
    for(let j=0;j<3;j++)b.pipe('steel',first+.01,north-.01,.136*j-.136,roof-.257,.046,0x7a7a73)
  })
  vending(state,b,axis,-24.143,-3.612,1,1)
  girders(state,b,main,q,roof,paint,[-11.875,-6.201,6.201,11.875],-85.165,4.572,6)
  underpass(state,b)
  maple(state,b)
  return [{axis,a:-80.21,z:7.622,lanes:[-1.916,1.916],spacing:15},
    {axis:diagonal,a:3.086,z:length-3.086,lanes:[-.953,.953],spacing:28}]
}

export const vanWyck:Crossing={
  tracks:{F05:{service:'F',grid:avenue(0)}},access,
  parts:[{name:'Briarwood fare lines and Queens Boulevard underpass',make:gallery}]
}
