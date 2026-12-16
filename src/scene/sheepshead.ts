// On the Brighton embankment, the subway entrances sit at street grade.
// In this grid d increases toward Manhattan and x toward the bay.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Lookout} from './nyc-lookouts.ts'
import type {Crossing} from './paid-station.ts'
import {avenue} from './hub-plan.ts'
import {stationLifts,wells} from './paid-wells.ts'
import {rise,neckRise,liftOffset,halls,oneWay} from './sheepshead-plan.ts'
import {interior} from './sheepshead-finish.ts'
import {portals} from './sheepshead-facade.ts'
import {sidewalks} from './sheepshead-street.ts'
import {embankment} from './sheepshead-embankment.ts'
import {neckRelics} from './sheepshead-neck.ts'
import {parkway} from './sheepshead-belt.ts'
import {footbridge,beltPath,sidewalkHeight} from './sheepshead-crosswalk.ts'

export const sheepshead:Crossing={
  tracks:{D39:{service:'Q',grid:avenue(rise)}},
  access(ctx,line){
    const isNorth=ctx.deck.uptown
    const stairs=(street:string)=>wells(ctx,line,0,2.864,isNorth?'Manhattan & The Bronx':'Brighton Beach & Coney Island',
      'BQ',undefined,'Exit '+street)
    const main=stairs('Sheepshead Bay Rd')
    main.stairs(10.47,-1,2.136)
    // The former second stair pair at B027 gave way to the two
    // elevators. Its replacement opens across the street at B027A.
    main.ride(liftOffset,1,isNorth?'EL793':'EL794',0,2.267,2.42)
    main.stairs(77.017,1,2.155)
    stairs('Voorhies Av').stairs(-81.878,1,2.154)
  },
  parts:[
    {name:'Sheepshead Bay station houses',make:halls},
    {name:'Brighton embankment and Avenue Z bridge',make:embankment},
    {name:'Belt Parkway and Shore Parkway',make:parkway},
    {name:'Belt Parkway pedestrian bridge',make:footbridge},
    {name:'Sheepshead Bay Road and Voorhies Avenue',make:sidewalks},
    {name:'Street entrances',make:portals},
    {name:'Marine tilework and waiting areas',make:interior},
    {name:'Sheepshead Bay elevators',make:stationLifts}
  ]
}

export const neckRoad:Crossing={
  tracks:{D38:{service:'Q',grid:avenue(neckRise)}},
  access(ctx,line){
    const k=ctx.deck.uptown?1:-1
    const bank=wells(ctx,line,0,2.861,k>0?'Manhattan':'Coney Island','Q',undefined,'Exit Neck Rd')
    bank.stairs(-9.115,1,2.606,k*.344)
    line.flights.at(-1)!.divided=true
  },
  walking:{step:oneWay},
  parts:[
    {name:'Gravesend Neck Road station house',make:halls},
    {name:'Embankment and Neck Road bridge',make:embankment},
    {name:'Neck Road locker and former Manhattan Beach Branch',make:neckRelics},
    {name:'Gravesend Neck Road',make:sidewalks},
    {name:'Street entrances',make:portals},
    {name:'West stair ceramic and fare hall',make:interior}
  ]
}

export function bayRoadLookouts(c:Course,st:Platform):Lookout[]{
  const {decks,rails}=section(st),deck=decks.find(d=>!d.opposite)
  if(!deck)return []
  const mid=(rails[0]+rails.at(-1)!)/2,k=-c.dir,neck=st.nyc?.id==='D38'
  const facing=neck?-8.17:3.29
  function scene(name:string,d:number,u:number,aim:number,x:number,tilt:number,fov:number,top=false){
    const bearing=(360+facing+Math.atan2(x-u,aim-d)*180/Math.PI)%360
    return {name,offset:k*d,x:mid+k*u,height:top?0:neck?-neckRise:-rise,bearing,tilt,fov}
  }
  const deckX=k*((deck.left+deck.right)/2-mid),s=Math.sign(deckX)
  if(neck)return [
    scene('Gravesend Neck Rd',-26.782,3.823,-22.238,.411,4.16,54.4),
    scene('Manhattan Beach Branch',-26.433,18.285,-21.19,15.29,5.78,56.2),
    scene('West stair',-16.972,-6.54,-11.196,-10.224,8.46,54.7),
    scene('Neck Road',-44.512,s*9.681,-5.29,s*10.694,1.62,52.8,true)
  ]
  const path=beltPath(c,st),p=path[19],q=path[7]
  return [
    scene('Sheepshead Bay Rd',46.291,-3.433,42.134,-.57,4.63,55.4),
    scene('Voorhies Av',-129.416,3.818,-123.259,0,6.77,51.8),
    scene('Postcards from Sheepshead Bay',56.655,2.719,60.518,6.221,.29,48.1),
    {...scene('Belt Parkway footbridge',p.v,p.u,q.v,q.u-5.917,-1.33,53.1),height:sidewalkHeight-rise},
    scene('Sheepshead Bay',-39.668,s*6.614,2.383,s*4.674,1.56,51.4,true)
  ]
}
