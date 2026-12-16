// Fare lines at Hunters Point and Vernon–Jackson. Positive d is the
// paid side. The released rotor arms leave a real path through each lane.
import type {Batch} from './geometry.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {reader} from './verdi-gates.ts'

export const pitch=.927
export function stiles(state:Layout,b:Batch,axis:Axis,d:number,x:number,count:number){
  run(state,b,axis,()=>{
    for(let i=0;i<=count;i++){
      const u=x+(i-count/2)*pitch
      state.blocks.push(box(axis,d-.711,d+.733,u-.136,u+.136))
      b.box('steel',d,u,.51,.245,1.02,1.396,0x969993)
      b.box('chrome',d,u,.99,.256,.093,1.426,0xbbbdb6)
      b.box('rubber',d,u,.073,.247,.143,1.402,0x262622)
      b.box('lamp',d+.71,u,.84,.116,.044,.019,0x7dea86)
      if(i===count)continue
      reader(b,d-.556,u,-1)
      b.box('column',d,u+.116,.702,.084,.24,.282,0x636a68)
      for(const k of [-1,0,1]){
        b.rod('chrome',b.coord(d,u+.134,.766),b.coord(d+k*.383,u+.236,k?.55:.311),.024,0xb3b1a8)
      }
    }
  })
}
