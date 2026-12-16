// The Brighton B and Q share one continuous walking grid per station.
// Ground-floor distances run north along the rails from the centre of
// both platform ends. At Kings Highway that datum is between the islands.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import {avenue} from './hub-plan.ts'
import type {Lookout} from './nyc-lookouts.ts'
import type {Crossing} from './paid-station.ts'
import {wells,stationLifts} from './paid-wells.ts'
import {kingsHall,westExit,heights} from './brighton-kings-plan.ts'
import {turnstiles} from './brighton-kings-gates.ts'
import {kingsEntry} from './brighton-kings-front.ts'
import {kingsTrackside} from './brighton-kings-trackside.ts'
import {kingsInterior} from './brighton-kings-finish.ts'
import {kingsGround} from './brighton-kings-ground.ts'

const common:Crossing['parts']=[
  {name:'Brighton station house',make:kingsHall},
  {name:'Fare control',make:turnstiles},
  {name:'Street entrances',make:kingsEntry},
  {name:'Trackside structures',make:kingsTrackside},
  {name:'Art, wayfinding and seating',make:kingsInterior},
  {name:'Embankment and road bridges',make:kingsGround}
]
export const kingsHighway:Crossing={
  tracks:{D35:{service:'Q',grid:avenue(heights.D35)}},
  access(ctx,line){
    const man=ctx.deck.uptown,name=man?'Manhattan & The Bronx':'Brighton Beach & Coney Island'
    const main=wells(ctx,line,0,2.864,name,'BQ',undefined,'Exit Kings Hwy')
    main.stairs(-16.011,-1,2.117)
    main.ride(-6.347,1,man?'EL760':'EL761',0,2.285,2.453)
    main.stairs(4.231,1,2.134)
    main.stairs(63.194,1,2.136)
    const side=wells(ctx,line,0,2.864,name,'BQ',undefined,'Exit Quentin Rd')
    side.stairs(-70.043,-1,2.137)
    side.stairs(-40.626,1,2.137)
  },
  parts:[...common,{name:'Kings Highway lifts',make:stationLifts}],
  walking:{step:westExit}
}

function local(id:'D34'|'D37'):Crossing{
  const m=id==='D34'
  return {
    tracks:{[id]:{service:'Q',grid:avenue(heights[id])}},
    access(ctx,line){
      const man=ctx.deck.uptown
      const q=wells(ctx,line,0,2.864,man?'Manhattan':'Coney Island','Q',undefined,m?'Exit Avenue M':'Exit Avenue U')
      if(!man){
        q.stairs(m?14.079:-16.345,m?-1:1,2.606,-.344)
        line.flights.at(-1)!.divided=true
        const {d,x,c}=line.axis
        const a=d+c*(m?68.732:-30.081),z=d+c*(m?79.734:-28.44)
        const l=x+c*(m?-10.937:-11.077),r=x+c*(m?-8.951:-10.69)
        ctx.blocks.push({a:Math.min(a,z),z:Math.max(a,z),l:Math.min(l,r),r:Math.max(l,r)})
      }else{
        q.stairs(m?14.11:-17.62,-1,1.973,.283)
        q.stairs(m?74.161:-3.63,1,1.973,.283)
      }
    },
    parts:common,walking:{step:westExit}
  }
}
export const avenueM=local('D34'),avenueU=local('D37')

export function kingsLookouts(c:Course,st:Platform):Lookout[]{
  const {a,z,decks,rails}=section(st),deck=decks.find(d=>!d.opposite)
  if(!deck)return []
  const id=st.nyc!.id,k=-c.dir,mid=(rails[0]+rails.at(-1)!)/2
  const yaw=id==='D35'?-8.41:-8.18
  function view(name:string,d:number,x:number,q:number,v:number,tilt:number,fov:number,top=false){
    const bearing=(360+yaw+Math.atan2(v-x,q-d)*180/Math.PI)%360
    return {name,offset:(a+z)/2-st.d+k*d,x:mid+k*x,height:top?0:-heights[id],bearing,tilt,fov}
  }
  const s=Math.sign(k*((deck.left+deck.right)/2-mid))
  if(id==='D35')return [
    view('Kings Hwy',24.314,-2.18,17.943,.24,5.177,53.21),
    view('Quentin Rd',-48.866,29.481,-43.616,25.358,14.81,61.181),
    view('Kings Highway',-24.527,s*4.369,-69.557,s*6.328,2.851,54.4,true)
  ]
  if(id==='D33')return [
    view('Avenue J',17.826,-4.058,10.412,.162,5.844,54.333),
    view('Bird Laid Bare',2.517,-8.216,-1.152,-10.831,19.225,59.547),
    view('Avenue J platform',-34.733,s*9.536,4.231,s*10.412,1.691,51.611,true)
  ]
  return id==='D34'?[
    view('Avenue M',42.979,-6.185,31.623,0,5.69,47.49),
    view('Hare Apparent',19.846,-8.21,16.11,-10.798,19.117,59.331),
    view('Avenue M platform',-34.454,s*9.61,13.121,s*10.488,1.826,51.719,true)
  ]:[
    view('Avenue U',-38.991,3.167,-33.452,-.46,4.747,55.458),
    view('Brooklyn Seeds',-22.124,-8.212,-18.427,-10.795,18.27,58.944),
    view('Avenue U platform',38.913,s*9.631,-16.89,s*10.452,1.765,52.73,true)
  ]
}
