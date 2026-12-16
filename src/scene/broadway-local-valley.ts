import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {type Layout,type Axis,roomFrame} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {manhattanvilleAccess,valleyMotors} from './outdoor-manhattanville.ts'
import {river,valleySigns} from './broadway-local-valley-art.ts'
import {belts,bridge,control,doorway,drop,east,landing,stair,underpass,west} from './broadway-local-valley-plan.ts'

export const valleyRail=roomFrame(0,0,25.497)
export const valleyHall={...valleyRail,h:valleyRail.h-drop}
export const valleyStreet={...valleyRail,h:9.1}
export const valleyTurn={...valleyRail,h:valleyHall.h-stair.down}

// The rendered sidewalks and viaduct already use the actual course.
// Build the walking areas and stair slopes in its local tangent plane.
function diagonal(q:Axis,a:number,l:number,z:number,r:number){
  return {axis:roomFrame(l,a,q.h,Math.atan2(r-l,z-a)),length:Math.hypot(z-a,r-l)}
}

function hall(state:Layout,b:Batch){
  const {rooms,blocks}=state
  const q=valleyHall
  rooms.push(box(q,-39.396,-7.448,-9.608,9.608))
  for(const k of [-1,1]){
    blocks.push(box(q,control-.115,control+.115,k*2.365,k*7.182))
    for(const x of [.4755,1.4265])blocks.push(box(q,control-.656,control+.656,k*x-.129,k*x+.129))
  }
  blocks.push(box(q,control-.95,control+1.391,-5.411,-3.061))
  // The two southern stair enclosures sit on the floor. The two
  // northern ones clear the east-west corridor above their landings.
  for(const {ctx:{north},o} of state.main.flights){
    const {axis}=state.main
    const at=(d:number)=>north*(d-axis.d)
    const south=Math.min(at(o.a),at(o.z))
    const stop=Math.max(at(o.a),at(o.z))-(o.ascent===north?underpass:0)
    blocks.push(box(q,south+(o.ascent===north?.26:0),stop-(o.ascent===north?0:.26),
      north*(o.l-axis.x),north*(o.r-axis.x)))
  }
  for(const [k,v,u] of landing){
    const {start,end,half}=bridge(k,v,u)
    const join=diagonal(q,doorway,start,u,end)
    rooms.push({...box(join.axis,-1.294,join.length+1.294,.122-half,half-.122),
      boundary:[[k,0,k*start-.51],[-k,0,-k*end-.531]]})
    const a=k>0?belts[2].head:belts[1].head,z=k>0?u+1.725:belts[0].head
    // Account for the 195 mm walking margin at a comb plate. Running
    // the flat room past the exit would permit boarding in reverse.
    rooms.push(box(q,a-.195,z+.195,v-1.234,v+1.234))
  }
  run(state,b,q,()=>{
    valleySigns(b)
    for(const k of [-1,1]){
      const x=k>0?6.9265:-6.9965
      river(b,-29.674,x,k)
      for(const d of [-31.423,-36.929]){
        const u=x-k*.042
        b.pole('steel',d,u,1.37,.042,2.741,0xb1b4ab)
        for(const h of [.218,1.143,2.347])b.pole('steel',d,u,h,.073,.073,0x827865)
      }
    }
  })
}

function eastStair(state:Layout){
  const {door,start,arm,turn,down,upperWidth,lowerWidth,lower,end}=stair
  const {axis,length}=diagonal(valleyTurn,turn,arm,door,start)
  const {main:{ctx:[ctx],flights}}=state
  flights.push({ctx,axis,from:valleyTurn.h,to:valleyHall.h,
    o:{a:0,z:length,l:-upperWidth/2,r:upperWidth/2,ascent:1,opening:'up',rise:down},
    profile:t=>t})
  state.rooms.push(box(valleyHall,door-1.062,door+1.046,8.763,start+.302))
  state.rooms.push(box(valleyTurn,turn-1.414,turn+1.092,east-1.137,east+1.145))
  // Three flights of S1 with two real intermediate 1.354 m landings.
  const flat=1.354,run=end-lower,ramp=(run-2*flat)/3
  flights.push({ctx,axis:valleyStreet,from:valleyStreet.h,to:valleyTurn.h,
    o:{a:turn-end,z:turn-lower,l:east-lowerWidth/2,r:east+lowerWidth/2,ascent:1,
      opening:'up',rise:valleyTurn.h-valleyStreet.h},
    profile:t=>{
      let height=0
      for(let i=0;i<3;i++)height+=Math.max(0,Math.min(1,(t*run-i*(ramp+flat))/ramp))
      return height/3
    }})
}

function street(state:Layout,b:Batch){
  const {main,rooms}=state
  const q=valleyStreet
  const axis={...main.axis,h:q.h}
  for(const o of valleyMotors.get(main.batch)??[]){
    main.flights.push({ctx:main.ctx[0],axis,o,from:q.h,to:valleyHall.h})
  }
  // ES101 is down only. Leave enough pavement outside the west
  // housings to get back to ES102 without crossing the traffic lanes.
  rooms.push(box(q,-47.37,14.12,-23.029,west-1.475),
    box(q,-47.37,belts[1].foot+.195,-23.029,west+1.033),
    box(q,belts[0].foot-.296,14.12,-23.029,west+1.015))
  rooms.push(box(q,-48.013,-29.761,east+1.564,22.966),
    box(q,-48.013,belts[2].foot+.294,east-1.012,22.966),
    box(q,-37.916,stair.turn-stair.end+.295,east-1.068,22.966))
  // Short curb extension beneath the east stair and street portal.
  run(state,b,q,()=>{
    b.box('stone',-38.87,16.531,.004,2.493,.215,18.831,0xc3baa9)
    b.box('cement',-38.87,15.352,.076,.222,.141,18.827,0x999588)
    for(let i=0;i<12;i++)b.box('base',-47.68+i*1.564,16.595,.114,2.156,.009,.016,0x7d7872)
  })
}

export const valley:Crossing={
  tracks:{'116':{service:'1',grid:valleyRail}},
  access(ctx,line){
    const n=ctx.openings.length
    manhattanvilleAccess(ctx)
    for(const o of ctx.openings.slice(n))line.flights.push({ctx,o,from:valleyRail.h,to:valleyHall.h})
  },
  parts:[{name:'125 Street │ Manhattan Valley Viaduct',make(state,b){
    hall(state,b)
    eastStair(state)
    street(state,b)
  }}]
}
