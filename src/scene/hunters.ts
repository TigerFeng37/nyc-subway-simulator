import type {Crossing} from './paid-station.ts'
import {smoothstep} from '../lines.ts'
import {huntersMouth} from '../nyc-hunters-point.ts'
import {wells,cuts} from './paid-wells.ts'
import {daylightRamp} from './hub-light.ts'
import {huntersTrack,huntersMezz,curb,stairWidth,stairX,hallHeight,platformSteps} from './hunters-plan.ts'
import {huntersHall} from './hunters-hall.ts'
import {street49} from './hunters-street.ts'

export const huntersPoint:Crossing={
  tracks:{'720':{service:'7',grid:huntersTrack}},
  access(ctx,line){
    const {b,deck,north,f,y,plan:{a,z}}=ctx
    const side=north*deck.inward,center=(deck.left+deck.right)/2
    const bank=wells(ctx,line,huntersMezz.h,hallHeight,side>0?'Flushing':'Manhattan','7',
      undefined,'Exit 49 Av & LIRR')
    for(const [u,k] of platformSteps)bank.stairs(u,k,stairWidth,side*stairX-north*(center-line.axis.x))
    if(side<0)return
    // Bracketed center row with the cast-concrete horizontals between
    // the two roads, visible from opposite ends of both platforms.
    const x=line.axis.x
    b.box('cement',(a+z)/2,x,f+.323,.352,.373,z-a,0x807767)
    for(let j=0;j<3;j++)b.pipe('rubber',a,z,x+.154,f+.827+j*.184,.029,0x272626)
    for(let d=a+.43;d<z;d+=1.524){
      b.box('steel',d,x,f+.438,.366,.375,.23,0x645c54)
      for(const k of [-1,1])
        b.rod('column',b.coord(d,x,y-1.377),b.coord(d,x+k*.756,y-.277),.071,0x4a423d,.167)
    }
  },
  parts:[{name:'Hunters Point • 49 Avenue',make(state,b){
    const {holes}=cuts(state,huntersMezz.h)
    const above=street49(state,b)
    huntersHall(state,b,holes,above)
  }}],
  // Both platform tips also see daylight through the eastern portal.
  daylight:p=>p.h<.08?{outside:smoothstep(-26,18,p.v-huntersMouth),
    sky:smoothstep(-210,-42,p.v-huntersMouth)}:daylightRamp(p.h,huntersMezz.h+1.239,curb-.27)
}
