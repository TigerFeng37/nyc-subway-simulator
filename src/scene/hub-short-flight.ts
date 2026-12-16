import type {Axis,Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'
import type {Batch} from './geometry.ts'

// The short changes in grade have continuous handrails. The same
// endpoints define the step mouldings and the actual incline of a walker.
export function climb(state:Layout,b:Batch,axis:Axis,start:number,top:number,
  x:number,width:number,rise:number,treads:number,divider=false){
  const length=Math.abs(top-start),k=Math.sign(top-start)
  const a=Math.min(start,top),z=Math.max(start,top),l=x-width/2,r=x+width/2
  const o={a,z,l,r,ascent:k,opening:'up' as const,rise,ramp:true}
  state.main.flights.push({o,axis,from:axis.h,to:axis.h+rise,ctx:state.main.ctx[0],divided:divider})
  for(const [d,dy] of [[start,0],[top,rise]])
    state.rooms.push(box({...axis,h:axis.h+dy},d-.484,d+.484,l,r))
  const going=length/(treads||1)
  if(treads){
    for(let i=0;i<treads;i++){
      const d=start+k*going*i,y=rise*(i+1)/treads
      b.box('cement',d+k*going/2,x,y/2-.09,width,y+.18,going+.003,0xaea99d)
      b.box('steel',d+k*.034,x,y+.004,width,.011,.071,0x847f70)
      if(treads>6&&(i===0||i===treads-1))
        b.box('paint',d+k*.089,x,y+.011,width,.009,.157,0xe8b72e)
    }
  }else{
    const slope=Math.atan2(rise,length)
    b.box('cement',(a+z)/2,x,rise/2-.093,width,.185,Math.hypot(length,rise),0xb7b1a0,0,k*slope)
  }
  for(const side of divider?[-1,0,1]:[-1,1]){
    const u=x+side*(width/2-.09),n=Math.ceil(length/1.34)
    for(let j=0;j<=n;j++)b.pole('steel',start+k*length*j/n,u,rise*j/n+.45,.028,.99,0xbfc1ba)
    for(const y of [.558,.95]){
      b.rod('steel',b.coord(start,u,y),b.coord(top,u,rise+y),.031,0xc6c9bf)
      for(const [d,h,s] of [[start,y,-k],[top,rise+y,k]])
        b.pipe('steel',Math.min(d,d+s*.177),Math.max(d,d+s*.177),u,h,.031,0xc6c9bf)
    }
  }
}
