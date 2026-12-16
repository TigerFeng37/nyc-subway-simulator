// Two IND landings, street and the two Flushing Line levels. At the
// short landing EL421 and EL422 share a transverse, elevated passage.
import {jackson,mooreShaft} from '../nyc-mixed-stations.ts'
import {type Layout,type Line} from './hub-plan.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {box,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {panel,track} from './mixed-station.ts'
import {glassLift,liftWell,tower} from './flushing-lift.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,transferFace} from './union-signs.ts'

export const el=track(jackson,'710','7'),ind=track(jackson,'G14','E')
export const low=17.427,high=24.361,roof=2.732,ceil=2.946
export const q={...ind.grid,h:low},r={...el.grid,h:high}
export const link={...q,h:14.783},curb={...r,h:jackson.street}
const m=mooreShaft
export const mainCar=tower(r,m.d,m.x,m.half,m.width)
const westCar=tower(r,-10.851,-7.731,m.half,m.width)
const manhattan=tower(q,8.763,-6.127,1.185,1.17),queens=tower(q,8.25,6.562,1.185,1.17)
export function shaft(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(ctx.id==='710')liftWell(ctx,line,up?mainCar:westCar,high,up?'EL420':'EL423')
  else liftWell(ctx,line,up?queens:manhattan,up?link.h:low,up?'EL422':'EL421')
}

export function elevators(state:Layout,b:Batch){
  const local=state.lines.get('710')===state.main
  const {street}=jackson
  glassLift(state,b,mainCar,'EL420',[
    [low,'E F M R transfer','Street and','7'],
    [street,'74 St & Roosevelt Av','Elevator to','7EFMR',true],
    [high,'Manhattan 7 transfer','Street and','EFMR7',true],
    [el.grid.h,'Flushing 7','Exit and','EFMR']
  ],3.611,local?3:0)
  glassLift(state,b,westCar,'EL423',[
    [high,'Transfer','Manhattan','7'],
    [el.grid.h,'Manhattan 7','Exit and','EFMR',true]
  ],3.611,local?1:0)
  glassLift(state,b,manhattan,'EL421',[
    [ind.grid.h,'Manhattan E F M R','Exit and','7'],
    [link.h,'Queens E F M R transfer','Exit and','7',true],
    [low,'Exit & 7 transfer','Elevator to','EFMR']
  ],roof,local?2:0)
  glassLift(state,b,queens,'EL422',[
    [ind.grid.h,'Queens E F M R','Exit and','7'],
    [link.h,'Transfer','Queens','EFMR',true]
  ],low-link.h-.014)
}

export function lowerPassage(state:Layout,b:Batch){
  const y=low-link.h-.012
  const room=box(link,6.524,13.02,-8.094,8.467)
  lobby(state,b,state.lines.get('G14')!,room,y,{band:0x324860,
    holes:[manhattan,queens],above:[manhattan],lights:[]})
  run(state,b,link,()=>{
    const sign=plate(b,'jackson-lift-queens',1344,218,transferFace('Forest Hills & Jamaica','EFMR',-1))
    const back=plate(b,'jackson-lift-west',1344,218,transferFace('Manhattan & exit','EFMR',-1))
    for(const k of [-1,1]){
      const d=k<0?6.589:12.946
      for(const v of [1.336,1.403]){
        b.box('steel',d,0,v,8.773,.062,.028,0x83929a)
      }
      b.face(k<0?sign:back,d-.061*k,0,1.776,3.135,.513,k<0?Math.PI:0)
      b.box('rubber',d,0,1.776,3.172,.542,.091,0x17242a)
      for(const offset of [-3.731,0,3.731]){
        const u=k<0?8.196:11.675
        b.box('steel',u,offset,y-.06,3.692,.111,.211,0x69787c)
        for(const j of [-1,1])b.box('lamp',u+j*.059,offset,y-.133,3.504,.041,.072,0xfff1ca)
      }
    }
  })
}

// Public landing in a glazed vestibule on the southeast corner. The
// curb and the road beyond its exit doors form the edge of the scene.
export function streetLanding(state:Layout,b:Batch){
  const start=mainCar.z,end=19.863,x=m.x,w=2.036,y=high-jackson.street-.4
  const edge=0x35584f,span=end-start
  state.rooms.push(box(curb,start-.297,end,x-w,x+w))
  run(state,b,curb,()=>{
    const d=(start+end)/2
    b.box('cement',d,x,-.043,w*2,.084,span,0xb1ac9e)
    b.box('column',d,x,y-.081,w*2,.153,span,edge)
    b.box('lamp',d,x,y-.173,.211,.061,span-.194,0xffedbe)
    for(const k of [-1,1]){
      const side=x+k*w
      for(let j=0;j<=4;j++){
        const u=start+span*j/4
        b.box('column',u,side,y/2,.144,y,.141,edge)
      }
      b.box('glass',d,side,y/2,.063,y,span,0x70918a)
      b.box('steel',d,side,.99,.141,.125,span,edge)
      b.box('cement',d,side,.222,.203,.44,span,0x8c8980)
      b.box('glass',start,x+k*(w+m.width)/2,y/2,w-m.width,y,.076,0x628486)
      for(const j of [0,1]){
        const t=x+k*(j+.5)*w/2
        b.box('glass',end,t,1.241,w/2-.087,2.446,.064,0x73999a)
        b.box('steel',end,t,1.071,w/2,.133,.153,edge)
        b.box('steel',end-.103,t-k*.39,1.052,.06,.496,.061,0xd4d8ca)
        b.box('column',end,t-k*w/4,1.22,.09,2.451,.133,edge)
      }
    }
    b.box('column',end,x,(2.405+y)/2,w*2,y-2.405,.263,edge)
    panel(b,end-.247,x,2.909,3.316,wayfinding(b,'Exit 74 St & Roosevelt Av'),wayfinding(b,'Subway','7EFMR'))
  })
}
