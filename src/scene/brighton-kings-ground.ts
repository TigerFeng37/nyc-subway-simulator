// South of Avenue M, each Brighton underpass has a different section.
// Kings Highway crosses the four rails diagonally. The platform islands
// sit on fill, with the Quentin Road station house outside the east wall.
import type {Batch} from './geometry.ts'
import {street,type Layout} from './hub-plan.ts'
import {run,box} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {railbed,bank,crossing,abutment,fullAbutment,planting} from './sheepshead-embankment.ts'
import {ground,type House} from './sheepshead-plan.ts'
import {road} from './sheepshead-street.ts'
import {highway,highwayNorth,avenueMhouse,avenueUhouse,mNorth,mPass,west} from './brighton-kings-plan.ts'
import {paving} from './curbs.ts'
import {streetBlade} from './street-signs.ts'
import {parkedCar} from './parked-car.ts'
import {directions} from './outdoor-members.ts'

function leaves(state:Layout,h:House,x:number,w=h.open){
  for(const k of directions){
    const v=x+k*(w-.231)
    state.blocks.push(box(ground,h.front,h.front+.957*h.out,v-.167,v+.167))
  }
}

export function publicWalk(state:Layout,h:House,curb:number,x=0){
  state.rooms.push(box(ground,h.front+.016*h.out,curb,-16.328,16.328))
  leaves(state,h,x)
  if(h!==mNorth)leaves(state,h,west-.2945,1.4075)
}

const avenueCenter=(x:number)=>31.51+.392*x
const half=5.35,eastCurb=29.969,farCurb=39.521
function highwayBridge(state:Layout,b:Batch){
  const d=avenueCenter
  const curb=paving(b.kit)
  const text=b.kit.has('avenueAsphalt')
  run(state,b,street(0),()=>{
    const offset=(x:number)=>-d(x)
    b.sweep(text?'avenueAsphalt':'bed',-57,57,[[-half,-.143],[half,-.143]],
      text?0xe0d7ce:0x474341,5.113,1.5,offset)
    for(const k of directions){
      const v=k*half
      const edge=k<0?highwayNorth:highway
      const line=(x:number)=>d(x)-v
      b.sweep('paint',-57,57,[[k*.049,-.131],[k*.148,-.131]],0xeac455,1,1.9,offset)
      // Where the avenue meets the square station walls, the sidewalks
      // widen to triangular aprons. Farther out, they follow the avenue.
      const walk=(x:number)=>{
        const t=Math.max(0,Math.min(1,(Math.abs(x)-12.925)/8.931))
        const w=Math.max(2.731,k*(line(x)-edge.front))
        return line(x)-k*(w+(4.131-w)*t)
      }
      for(const [a,z] of k>0?[[-57,eastCurb],[farCurb,57]]:[[-57,57]]){
        b.sweep('cement',a,z,[[v+k*.236,.009],[v,.009],[v-k*.03,-.022],[v-k*.03,-.204]],0xaea898,1,1.5,offset)
        b.ribbon(curb,0xc8c3b6,Math.ceil(z-a),(t,i)=>{
          const x=a+(z-a)*t
          const y=(i===0)===(k===1)?line(x):walk(x)
          return [b.coord(x,-y,0),x/2.029,y/2.029]
        })
      }
      const x=k*17.942,z=line(x)-k*.541
      b.pole('column',x,-z,1.937,.053,3.911,0x5b6261)
      b.pole('column',x,-z,.406,.098,.817,0x404748)
      streetBlade(b,x,-z,3.683,k>0?0:Math.PI,'Kings Hwy',.053)
      for(let j=-4;j<=4;j++){
        const u=x+j*.441
        b.box('paint',u,-d(u),-.131,2*half-.827,.013,.188,0xe1dec6)
      }
      const lo=-12.704,hi=12.704
      convex(state,[[lo,edge.front+k*.016],[hi,edge.front+k*.016],[hi,line(hi)],[lo,line(lo)]],0)
      leaves(state,edge,0)
    }
    leaves(state,highway,west-.2945,1.4075)
  })
}

function eastStreet(state:Layout,b:Batch){
  const a=-88.614,x=25.325
  const end=(u:number)=>avenueCenter(u)-half
  run(state,b,ground,()=>{
    const text=b.kit.has('avenueAsphalt')
    b.ribbon(text?'avenueAsphalt':'bed',text?0xe0d7ce:0x474341,26,(t,k)=>{
      const u=k===0?eastCurb:farCurb,d=a+(end(u)-a)*t
      return [b.coord(d,u,-.143),u/5.113,d/5.113]
    })
    b.ribbon(paving(b.kit),0xc7beb1,47,(t,k)=>{
      const u=k===0?x:eastCurb,d=a+(end(u)-4.131-a)*t
      return [b.coord(d,u,0),u/2.029,d/2.029]
    })
    b.sweep('cement',a,end(eastCurb),[[29.733,.009],[eastCurb,.009],[29.995,-.032],[29.995,-.184]],0xaea898)
    b.sweep('paint',a,end(34.72)-5.15,[[34.672,-.131],[34.821,-.131]],0xf4d24f)
    for(let i=0;i<=16;i++){
      const u=eastCurb+.619+i*.515
      b.box('paint',end(u)-2.41,u,-.13,.241,.014,2.945,0xe6e4d9)
    }
    for(const d of [-77.412,-70.118,-64.474,-33.728,-26.165,-18.477])
      parkedCar(b,d,31.181,-.143,b.frame(d).yaw,[0x66696f,0x4d2b20,0x878e95][Math.abs(Math.floor(d))%3],d< -69,.45,true)
    for(const d of [-58.325,-31.717]){
      b.pole('column',d,29.471,1.939,.052,3.907,0x464b51)
      streetBlade(b,d,29.471,3.653,-Math.PI/2,'E 16 St',.053)
    }
  })
  state.rooms.push(box(ground,-53.547,-35.491,x+.016,29.969))
  for(const k of directions){
    const v=-44.51+k*2.562
    state.blocks.push(box(ground,v-.167,v+.167,x,x+.957))
  }
}

export function kingsGround(state:Layout,b:Batch){
  const id=state.main.id,m=avenueMhouse.front,u=avenueUhouse.front
  const a=highway.front,z=highwayNorth.front,n=mNorth.front
  railbed(state,b,s=>{
    const {lo,hi}=s
    for(const k of directions){
      const spans=id==='D35'?[[lo,-324.67],[-305.26,-51.752],[-37.71,a],[z,188.66],[214,hi]]:
        id==='D34'?[[lo,m],[n,108.754],[129.266,hi]]:[[lo,-56.04],[u,hi]]
      for(const [from,to] of spans){
        bank(b,s,from,to,k)
        if(id!=='D35'){
          planting(b,s,from,to,k)
        }else if(to===-51.752){
          planting(b,s,from,-159.383,k)
          planting(b,s,-141.064,k<0?to:-82.63,k)
        }else if(from!==-37.71)planting(b,s,from,to,k)
      }
      if(id==='D35'&&k<0){
        bank(b,s,-51.752,-37.71,k)
        planting(b,s,-51.752,12.904,k)
      }
    }
    const overpass=(d:number,e:number)=>{
      crossing(b,s,d,e,false)
      fullAbutment(b,s,d,-1)
      fullAbutment(b,s,e,1)
    }
    if(id==='D35'){
      crossing(b,s,a,z,true)
      abutment(b,s,a,-1,highway.half)
      abutment(b,s,z,1,highwayNorth.half)
      overpass(-324.67,-305.26)
      overpass(188.66,214)
    }else if(id==='D34'){
      crossing(b,s,m,n,false)
      abutment(b,s,m,-1,avenueMhouse.half)
      abutment(b,s,n,1,mNorth.half)
      overpass(108.754,129.266)
    }else{
      crossing(b,s,-56.04,u,false)
      fullAbutment(b,s,-56.04,-1)
      abutment(b,s,u,1,avenueUhouse.half)
    }
  })
  if(id==='D35'){
    road(state,b,-324.67,-305.26,-319.565,-310.371,'Avenue R')
    road(state,b,188.66,214,195.81,207.47,'Avenue P')
    highwayBridge(state,b)
    eastStreet(state,b)
  }else if(id==='D34'){
    road(state,b,m,n,45.951,56.951,'Avenue M')
    road(state,b,108.754,129.266,113.661,124.261,'Chestnut Av')
    publicWalk(state,avenueMhouse,45.951)
    publicWalk(state,mNorth,56.951,mPass)
  }else{
    road(state,b,-56.04,u,-50.93,-39.53,'Avenue U')
    publicWalk(state,avenueUhouse,-39.53)
  }
}
