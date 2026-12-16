// Full transfer walks may span several independent platform courses.
// Keep the main and satellite batches on the same construction path.
import type {Station} from './station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Build} from './hub-model.ts'
import {paidAccess,paidStation,type Crossing} from './paid-station.ts'
import {herald} from './herald-square.ts'
import {fiftyThird} from './fifty-third.ts'
import {circle} from './columbus-circle.ts'
import {george181,george191} from './fort-george.ts'
import {washington168} from './fort-washington.ts'
import {bryant} from './bryant-park.ts'
import {metropolitan} from './lorimer-link.ts'
import {fourteenth} from './fourteenth-street.ts'
import {eighth} from './eighth-avenue.ts'
import {courtSquare} from './court-square.ts'
import {fourthAvenue} from './fourth-avenue.ts'
import {kewGardens} from './kew-gardens.ts'
import {jamaica179} from './jamaica-179.ts'
import {hillsideHalls} from './hillside-halls.ts'
import {vanWyck} from './van-wyck.ts'
import {regoStops} from './rego-park.ts'
import {puritanAvenue} from './puritan-avenue.ts'
import {forestHills} from './forest-hills.ts'
import {riverAvenue} from './river-avenue.ts'
import {jerome170,river167} from './jerome-avenue.ts'
import {jeromeLocals} from './jerome-local.ts'
import {jeromeNorth} from './jerome-north.ts'
import {thirdAvenue} from './pelham-third.ts'
import {pelhamLocals} from './pelham-locals.ts'
import {huntsPoint} from './pelham-hunts.ts'
import {pelhamWood} from './pelham-el-local.ts'
import {pelhamLifts} from './pelham-access.ts'
import {dyreStations} from './dyre-house.ts'
import {wprMezzanines} from './wpr-access.ts'
import {wprLevel} from './wpr-level.ts'
import {gunHill} from './wpr-gun-hill.ts'
import {wakefieldTerminal} from './wpr-wakefield.ts'
import {melrose} from './wpr-149.ts'
import {jacksonHeights} from './jackson-heights.ts'
import {bleecker} from './bleecker-link.ts'
import {botanic} from './botanic.ts'
import {museum,plaza} from './eastern-parkway.ts'
import {bergen,president} from './nostrand-parkway.ts'
import {jayStreet} from './jay-street.ts'
import {wyckoff} from './wyckoff.ts'
import {utrecht} from './utrecht.ts'
import {boroughHall} from './borough-hall.ts'
import {hostos} from './hostos.ts'
import {franklin} from './franklin.ts'
import {pennSeventh,pennEighth} from './penn-station.ts'
import {prospectPark,parkPlace} from './prospect-park.ts'
import {flushingMain} from './main-street.ts'
import {huntersPoint} from './hunters.ts'
import {vernonJackson} from './vernon.ts'
import {east180} from './bronx-180.ts'
import {broadway96} from './broadway-96.ts'
import {broadwayLocal} from './broadway-local.ts'

import {verdi} from './verdi-square.ts'
import {lincolnCenter,fiftiethStreet} from './lincoln-center.ts'
import {hoyt} from './hoyt-schermerhorn.ts'
import {highStreet,yorkStreet} from './dumbo-stations.ts'
import {bergenStreet} from './bergen-street.ts'
import {carrollStreet} from './carroll-street.ts'
import {smithNinth} from './smith-ninth.ts'
import {coneyTerminal} from './stillwell.ts'
import {bayFifty,twentyFifth,bayParkway,westLocals} from './west-end.ts'
import {seventhBrighton} from './brighton-seventh.ts'
import {parkside} from './parkside.ts'
import {churchBrighton} from './brighton-church.ts'
import {beverley,cortelyou} from './brighton-gardens.ts'
import {newkirkPlaza} from './newkirk.ts'
import {avenueH} from './brighton-avenue-h.ts'
import {avenueJ} from './brighton-avenue-j.ts'
import {avenueM,kingsHighway,avenueU} from './brighton-kings.ts'
import {neckRoad,sheepshead} from './sheepshead.ts'
import {parkSeventh} from './park-seventh.ts'
import {parkFifteenth} from './park-fifteenth.ts'
import {fortHamilton} from './fort-hamilton.ts'
import {churchAvenue} from './church-avenue.ts'
import {mcdonaldLine} from './mcdonald-avenue.ts'
import {hudsonYards} from './hudson-yard.ts'
import {nevinsStreet} from './nevins-street.ts'
import {hoytIRT} from './hoyt-irt.ts'
import {clarkStreet} from './clark-street.ts'
import {wallStreet} from './wall-street.ts'
import {chambersIRT} from './chambers-irt.ts'
import {willetsPoint} from './willets-point.ts'
import {coronaStations} from './corona.ts'
import {woodside} from './woodside.ts'
import {lincolnAvenue} from './lincoln-avenue.ts'
import {sunnysideStations} from './sunnyside-stations.ts'
import {cortlandt} from './broadway-el-cortlandt.ts'
import {dyckman} from './broadway-el-dyckman.ts'
import {broadwayElevated} from './broadway-el.ts'
import {lafayetteAvenue} from './fulton-lafayette.ts'
import {clintonWashington,kingstonThroop} from './fulton-controls.ts'
import {uticaAvenue} from './fulton-utica.ts'
import {ralphAvenue,rockawayAvenue} from './fulton-ralph.ts'
import {pitkinLocals} from './fulton-pitkin.ts'
import {euclidAvenue} from './fulton-euclid.ts'
import {grantAvenue} from './liberty-grant.ts'
import {libertyAvenue} from './liberty-avenue.ts'
import {harlemExpress} from './ind-harlem-express.ts'
import {harlem} from './ind-harlem.ts'
import {ind175} from './ind-bus.ts'
import {ridge190,ridge181} from './ind-ridge.ts'
import {ind207,indDyckman} from './ind-inwood.ts'
const paid=new Map<string,Crossing>()
for(const plan of [
  herald,fiftyThird,circle,washington168,george181,george191,bryant,bleecker,courtSquare,fourthAvenue,
  ...regoStops,forestHills,puritanAvenue,kewGardens,vanWyck,...hillsideHalls,jamaica179,riverAvenue,jacksonHeights,eighth,fourteenth,metropolitan,botanic,jayStreet,wyckoff,
  bergen,museum,plaza,president,
  utrecht,boroughHall,hostos,franklin,pennSeventh,pennEighth,
  prospectPark,parkPlace,flushingMain,huntersPoint,vernonJackson,east180,broadway96,
  verdi,jerome170,river167,...jeromeLocals,...jeromeNorth,
  thirdAvenue,
  ...pelhamLocals,
  huntsPoint,
  ...pelhamWood,
  ...pelhamLifts,
  ...dyreStations,
  ...wprMezzanines,
  ...wprLevel,
  gunHill,wakefieldTerminal,melrose,
  hoyt,
  highStreet,yorkStreet,
  bergenStreet,carrollStreet,smithNinth,
  ...mcdonaldLine,
  ...broadwayLocal,hudsonYards,
  lincolnCenter,fiftiethStreet,
  nevinsStreet,willetsPoint,hoytIRT,...coronaStations,woodside,lincolnAvenue,...sunnysideStations,
  parkSeventh,parkFifteenth,fortHamilton,churchAvenue,clarkStreet,...westLocals,coneyTerminal,bayFifty,twentyFifth,bayParkway,seventhBrighton,parkside,churchBrighton,beverley,cortelyou,newkirkPlaza,avenueH,avenueJ,avenueM,kingsHighway,avenueU,neckRoad,sheepshead,
  wallStreet,cortlandt,dyckman,...broadwayElevated,ind207,indDyckman,ridge190,ridge181,ind175,...harlem,harlemExpress,
  lafayetteAvenue,clintonWashington,kingstonThroop,uticaAvenue,ralphAvenue,rockawayAvenue,
  ...pitkinLocals,euclidAvenue,grantAvenue,...libertyAvenue,chambersIRT
])for(const [key,track] of Object.entries(plan.tracks))paid.set(track.id??key,plan)
import {timesInterchange} from './times-interchange.ts'
import {timesAccess} from './times-access.ts'
import {downtownInterchange,downtownAccess} from './downtown.ts'
import {ferry} from './ferry.ts'
import {essex} from './essex.ts'
import {chambers} from './chambers.ts'
import {canal} from './canal.ts'
import {wtc} from './wtc.ts'
import {fultonInterchange} from './fulton-interchange.ts'
import {fultonAccess} from './fulton-access.ts'
import {grandInterchange} from './grand-interchange.ts'
import {grandAccess} from './grand-access.ts'
import {sixtiethInterchange} from './sixtieth-interchange.ts'
import {sixtiethAccess} from './sixtieth-access.ts'
import {squareAccess} from './square-access.ts'
import {squareInterchange} from './square-interchange.ts'
import {atlanticInterchange} from './atlantic-interchange.ts'
import {atlanticAccess} from './atlantic-access.ts'
import {junctionInterchange} from './broadway-junction.ts'
import {junctionAccess} from './broadway-junction-access.ts'

export function interchange(station:Station,jobs:(()=>void)[],build:Build){
  const plan=paid.get(station.st.nyc!.id)
  if(plan)return paidStation(plan,station,jobs,build)
  return atlanticInterchange(station,jobs,build)??
    sixtiethInterchange(station,jobs,build)??
    squareInterchange(station,jobs,build)??
    timesInterchange(station,jobs,build)??
    fultonInterchange(station,jobs,build)??
    junctionInterchange(station,jobs,build)??
    downtownInterchange(station,jobs,build,[wtc,canal,chambers,essex,ferry])??
    grandInterchange(station,jobs,build)
}
export type Interchange=NonNullable<ReturnType<typeof interchange>>

export function interchangeAccess(ctx:BayContext){
  if(paidAccess(ctx))return true
  return sixtiethAccess(ctx)||squareAccess(ctx)||atlanticAccess(ctx)||timesAccess(ctx)||fultonAccess(ctx)||downtownAccess(ctx)||grandAccess(ctx)||junctionAccess(ctx)
}
