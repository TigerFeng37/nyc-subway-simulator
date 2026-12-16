import {smoothstep} from '../lines.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {concourse,stationBooth} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {plate,label,controlEntry,gateArrow} from './union-signs.ts'
import {exitStreets} from './nyc-sign-exits.ts'
import {member} from './outdoor-frame.ts'
import {vendor} from './jerome-steel.ts'
import {red,spruce,wprStreet} from './wpr-plan.ts'
import {light} from './wpr-windows.ts'

const start=81.75,returnWall=start+2.709,gate=94.432,back=99.511,wide=8.934
const h=avenue(0),name=exitStreets['201']
export const wakefieldTerminal:Crossing={
  tracks:{'201':{service:'2',grid:h}},access(){},
  parts:[{name,make(state){
    // Bumper faces are 2.02 m beyond the island. Continue under the
    // covered end, then widen out into the common paid waiting area.
    state.rooms.push(box(h,start-2.844,returnWall+.679,-1.947,1.947),
      box(h,returnWall+.193,gate-.822,-wide+.245,wide-.245))
    return [{axis:h,a:start-1.077,z:gate-1.751,lanes:[-1.204,1.204],spacing:7.084}]
  }}],
  daylight(p){return {outside:1-.397*smoothstep(start,returnWall+1.24,p.v),sky:1}}
}

function notices(ctx:BayContext){
  const {b}=ctx,{out}=concourse(ctx,0)
  const key=plate(b,'wakefield-no-door',942,195,(p,w,h)=>{
    p.fillStyle='#111714';p.fillRect(0,0,w,h)
    p.fillStyle='#f7d652';p.fillRect(0,0,w,16)
    label(p,'DO NOT OPEN THIS SIDE',w*.5,114,108,w-36,'#fef4d2','center')
  })
  for(const s of [-1,1]){
    for(const d of [-57.021,-11.479,33.958,74.158]){
      const a=out(d,s*6.142,s)
      a.box('column',0,0,2.179,2.843,.594,.114,0x20282a)
      a.sign(key,-.071,0,2.178,2.807,.569,-1)
      for(const k of [-1,1])a.box('column',0,k*1.036,2.794,.043,.669,.052,spruce)
    }
    for(const [i,d] of [-36.915,7.286,57.334].entries()){
      const side=out(d,8.688*s,s)
      for(let k=-1;k<=1;k++){
        const z=k*1.137
        side.box('steel',-.394,z,.651,.889,1.269,.683,i%2?0x858c87:0xa5a394)
        side.box('column',-.744,z,.695,.764,.994,.031,0x747975)
        for(let n=0;n<6;n++)side.box('steel',-.769,z,.271+n*.079,.643,.043,.038,0x535c54)
        side.box('column',-.752,z-.294,.981,.034,.258,.093,0xbfc3bd)
      }
    }
  }
}

export function wakefieldRoom(ctx:BayContext){
  const {deck,b}=ctx,{along,out}=concourse(ctx,0)
  const d0=(returnWall+back)/2,frame=along(d0,0),width=2*wide,len=back-returnWall
  const height=3.159,drop=wprStreet('201')
  notices(ctx)
  const apron=along((start+returnWall)/2,0)
  apron.box('cement',0,0,-.163,5.113,.326,returnWall-start+.021,0xa69d88)
  frame.box('cement',0,0,-.289,width,.551,len,0x73695f)
  frame.box('granite',0,0,-.012,width,.024,len,0xbcb4aa)
  for(const s of [-1,1]){
    const abut=along(returnWall,s*(wide+2.554)/2)
    const w=wide-2.554
    abut.box('cement',0,0,-.573,w,1.147,.376,0x989387)
    for(const y of [.122,.691,1.141])abut.box('column',0,0,y,w,.082,.079,spruce)
    for(let i=0;i<=32;i++)abut.box('column',0,w*(i/32-.5),.593,.036,1.183,.041,spruce)
    const end=out((start+returnWall)/2,2.456*s,s)
    for(const k of [-1,1])end.box('column',0,k*1.271,.63,.104,1.261,.108,spruce)
    for(const y of [.114,.542,1.21])end.box('steel',0,0,y,2.761,.071,.087,spruce)
    const a=out(d0,s*wide,s)
    a.box('paint',0,0,.464,len,.924,.132,spruce)
    a.box('glass',0,0,1.673,len,1.497,.122,0x88aeb2)
    a.box('column',0,0,2.789,len,.759,.129,spruce)
    for(let i=0;i<=10;i++)a.box('column',0,(i/10-.5)*len,1.522,.099,3.103,.183,spruce)
    light(out(d0-2.138,s*(wide-.197),s),'201',s>0?0:2,4,4.921,.916,2.46)
    const x=s*6.151
    for(const d of [returnWall+.244,gate+.531,back-.481]){
      const post=along(d,x)
      post.box('column',0,0,-drop/2,.465,drop-.088,.568,spruce)
      post.box('cement',0,0,-drop+.244,.822,.49,.848,0x998372)
      if(s>0)frame.box('column',d-d0,0,-.887,width,.554,.224,spruce)
    }
    member(b,'paint',frame.at(0,s*wide,height),frame.at(0,0,height+1.116),
      len+.082,.152,red)
  }
  frame.box('paint',0,0,height,width+.181,.164,len+.111,0xc0bba6)
  const rear=along(back,0)
  rear.box('column',0,0,1.556,width,3.117,.164,spruce)
  for(let i=-5;i<=5;i++)rear.box('glass',-.096,i*1.491,1.688,1.295,1.522,.056,0xa6babc)
  for(let i=-3;i<=3;i++){
    const x=i*2.361
    frame.box('column',0,x,height-.215,.126,.27,len,spruce)
    for(let k=-2;k<=2;k++)frame.box('lamp',k*2.769,x,height-.376,.148,.052,2.479,0xfff6dc)
  }
  const hood=along((start+returnWall)/2-1.526,0)
  hood.box('paint',0,0,3.162,5.298,.163,returnWall-start+3.079,0xc9bca9)
  for(const s of [-1,1]){
    hood.box('column',0,s*2.503,3.008,.136,.192,returnWall-start+3.139,spruce)
    hood.box('lamp',0,s*1.964,3.021,.131,.083,5.042,0xfff5db)
  }
  const plate=along(start+1.347,0)
  plate.box('rubber',0,0,2.648,3.452,.532,.161,0x13191a)
  plate.sign(gateArrow(b,name,0,false),-.092,0,2.648,3.387,.492,-1)
  for(const s of [-1,1])plate.box('column',0,s*1.221,2.989,.063,.31,.056,spruce)
  if(deck.panels.clock){
    const clock=along(returnWall+.833,-4.712)
    clock.box('rubber',0,0,2.228,2.547,.478,.173,0x16191b)
    for(const s of [-1,1]){
      clock.box('column',0,s*.911,2.762,.048,.711,.047,spruce)
      clock.sign(deck.panels.clock,s*.096,0,2.228,2.478,.434,s)
    }
  }
  gateLine(along(gate,0),0,0,width,5,controlEntry(b,'2'),gateArrow(b,name,0,false))
  stationBooth(along(gate+2.079,-5.274),0,0,spruce)
  vendor(along(gate+4.512,4.936),0,0)
}
