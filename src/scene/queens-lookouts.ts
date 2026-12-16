// Public viewpoints for the two Penn Station complexes and the IND
// through Jamaica. The survey grid is fixed to the station, so the
// cameras must move with it when the player changes service or direction.
import type {Course,Platform} from '../course.ts'
import {regoRise as localRise,regoStreet as street} from '../nyc-rego-site.ts'
import {archerStop} from '../nyc-archer-site.ts'
import {levelRise} from '../nyc-grades.ts'
import {physicalNorth} from '../nyc-decks.ts'
import {section} from '../union.ts'
import type {Lookout} from './nyc-lookouts.ts'

type View=[name:string,u:number,v:number,h:number,yaw:number,tilt:number,fov?:number]
const mezz=4.572
function aim(name:string,h:number,v:number,u:number,toV:number,toU:number,tilt:number):View{
  return [name,u,v,h,-Math.atan2(toU-u,toV-v),tilt]
}
const common:Record<string,View[]>={
  G05:[
    aim('Upper terminal',0,-29.539,2.236,-52.279,1.811,-.055),
    aim('Lower terminal',-5.182,-36.84,-2.11,-21.341,-2.377,-.054),
    aim('York College',4.039,88.81,.27,94.319,.14,-.015),
    aim('Riders Blue',7.849,149.192,-29.058,149.17,-34.05,.159),
    aim('Parsons Boulevard',11.659,138.916,-28.151,149.183,-34.478,-.12),
    aim('Bus terminal',11.9638,113.482,8.824,99.7,6.172,-.085),
    aim('153 Street',9.4284,-40.547,16.943,-52.72,14.554,-.073)
  ],
  G07:[
    aim('North end',0,-32.708,.267,-78.419,-.83,.164),
    aim('Hanging mezzanine',0,51.919,-2.17,43.433,2.371,.24),
    aim('Metropolitan Avenue stairs',0,37.758,-2.147,30.064,.811,.209),
    aim('Over the island',3.9624,10.579,2.932,-12.445,-1.551,-.206),
    aim('Station booth',3.9624,90.316,3.652,88.119,5.673,.025),
    aim('Jamaica Hospital',12.4968,172.141,11.841,165.394,17.833,.093),
    aim('Metropolitan Avenue',11.8872,-17.414,27.851,-11.126,23.709,.125)
  ],
  G06:[
    aim('E platform',0,13.47,-2.092,-13.438,-1.991,-.023),
    aim('J and Z platform',-5.274,21.39,-2.23,2.947,-2.358,.029),
    aim('Wide fare gates',3.964,3.014,17.638,3.561,10.561,.006),
    aim('Jamaica Station elevators',3.964,2.463,22.491,-4.223,30.462,-.076),
    aim('East overpass',22.388,.133,35.883,-.745,58.909,.087),
    aim('Track 7',16.758,-20.058,95.863,-29.121,92.341,-.084),
    aim('AirTrain JFK',22.388,-1.923,123.562,-4.21,132.21,-.042),
    aim('Sutphin Boulevard',10.236,26.064,-36.34,28.7,-29.793,-.503)
  ],
  '128':[
    ['Seventh Avenue local',-11.232,37,0,-.172,-.07],
    ['Pennsylvania Railroad',-9.955,45.218,0,1.571,.106],
    ['Glass arches',-16.42,24.738,-4.68,1.57,-.038],
    ['33 Street passage',6.7,13.468,-4.68,-.521,-.061],
    ['Express platform',1.946,-16.268,0,.194,-.1]
  ],
  A28:[
    ['Eighth Avenue mosaic',12.461,17.122,0,-.668,.083],
    ['Express island',-2.285,26.72,0,-.13,-.091],
    ['Uptown local',13.228,12,0,-.144,-.077],
    ['Penn Station passage',8.21,-52,-4.86,.04,-.04]
  ],
  G09:[
    aim('67 Avenue',0,-26.924,9.638,-44.653,8.531,-.064),
    aim('67 Drive tile',0,29.086,-9.49,29.715,-11.781,.049),
    aim('67 Avenue mezzanine',localRise,-30.646,-1.782,3.68,-1.669,-.046),
    aim('67 Drive gates',localRise,57.097,.326,65.745,-1.767,-.075),
    aim('Queens Boulevard',street,-62.442,36.599,-71.33,34.75,-.125)
  ],
  G10:[
    aim('Rego Park',0,4.186,-9.578,23.54,-9.778,-.055),
    aim('63 Drive',0,-10.687,9.166,-11.43,11.624,.088),
    aim('63 Road',localRise,-76.607,-6.996,-80.942,-9.339,-.073),
    aim('Public passage',localRise,14.911,2.912,61.653,.687,-.074),
    aim('Rego Center',street,-10.47,31.811,-4.487,30.365,.074)
  ],
  G11:[
    aim('Queens Center',0,-32.789,9.531,3.51,9.073,-.064),
    aim('Slattery Plaza',0,-26.674,-9.125,-25.142,-11.7,.043),
    aim('Lost Battalion',localRise,6.473,-1.588,8.521,.143,-.044),
    aim('Woodhaven Boulevard',localRise,-29.418,1.113,-18.946,-1.097,-.065),
    aim('Traffic island',street,-100.273,32.572,-95.438,31.228,-.154),
    aim('Queens Center across the boulevard',street,-96.014,41.847,-119.016,-36.787,.082),
    aim('59 Avenue',street,4.887,-36.717,-3.218,-37.396,.086)
  ],
  G12:[
    aim('Grand Avenue',0,-8.446,9.71,20.134,9.852,-.058),
    aim('Newtown',0,3.93,-8.691,2.286,-11.745,.04),
    aim('Ticket booth',localRise,24.084,1.598,35.049,-.079,-.04),
    aim('54 Avenue crossover',localRise,78.972,-6.876,80.679,6.483,-.083),
    aim('Broadway & Justice Avenue',street,-25.258,1.233,-19.904,.195,-.133)
  ],
  G13:[
    aim('Elmhurst Avenue',0,-26.474,-9.384,-50.034,-9.822,-.047),
    aim('City Hospital',0,-2.18,8.438,-2.38,11.399,.084),
    aim('Britton Avenue',localRise,-18.707,2.573,-49.274,.14,-.053),
    aim('Broadway arcade',localRise,76.51,-9.882,86.114,-10.932,-.045),
    aim('Elmhurst storefront',street,94.914,-10.524,89.463,-11.661,.052)
  ],
  G08:[
    ['Continental Avenue',4.424,-46.403,0,-.043,.025],
    ['71 Avenue tile',9.418,67.023,0,-.609,.071],
    ['108 Street crossing',-1.776,1.579,mezz,-1.627,-.012],
    ['East mezzanine',1.295,45.137,mezz,-3.017,.033],
    ['Forest Hills tower',-6.554,-77.64,0,3.036,.139]
  ],
  F07:[
    ['Puritan Avenue',-8.991,54.192,0,1.409,.041],
    ['Platform barriers',-10.137,26.137,0,-.387,-.077],
    ['Public passage',1.216,-52.048,mezz,-.041,0],
    ['75 Avenue entrance',1.667,-1.801,mezz,-.911,.096]
  ],
  F06:[
    ['Union Turnpike',-4.296,-23.384,0,2.548,.048],
    ['East mezzanine',10.998,54.071,mezz,1.611,.008],
    ['Queens Boulevard',10.847,33.634,mezz,-1.751,.152],
    ['Glass brick arch',23.982,13.933,3.967,1.597,.049],
    ['West mezzanine',-4.393,-45.186,mezz,-3.075,-.071]
  ],
  F05:[
    ['Van Wyck Boulevard',8.36,43.826,0,-1.687,.039],
    ['Fare controls',2.017,-32.811,mezz,-2.735,-.095],
    ['Main Street passage',-30.521,10.817,mezz,2.202,-.031],
    ['Street elevator',-89.225,-37.033,mezz,2.039,-.05]
  ],
  F04:[
    ['Sutphin Boulevard',-9.164,-15.453,0,2.996,-.026],
    ['Sutphin mosaic',-8.63,16.073,0,1.586,.035],
    ['144 Street',3.193,-76.78,mezz,2.736,-.057],
    ['Exit only',8.212,91.727,mezz,-3.049,-.064]
  ],
  F03:[
    ['Parsons Boulevard',7.215,74.984,0,3.116,.041],
    ['Express tracks',6.966,39.37,0,1.33,.083],
    ['153 Street',1.883,-90.062,mezz,.381,-.061],
    ['Parsons entrance',-2.745,43.723,mezz,-.096,-.067]
  ],
  F02:[
    ['169 Street landing',1.338,74.335,mezz,-1.64,.109],
    ['Queens Borough Public Library',8.092,57.124,0,-1.563,.101],
    ['Hillside Avenue',9.989,61.181,0,-.036,.037],
    ['East entrance',3.495,67.225,mezz,2.745,-.045]
  ],
  F01:[
    ['Hillside relay',5.643,89.724,0,.073,-.08],
    ['Terminal arches',-4.143,64.505,0,.144,.063],
    ['Mezzanine figures',1.125,11.732,mezz,-.358,-.043],
    ['179 Place',-2.617,58.788,mezz,-2.818,-.058],
    ['Monastery mosaic',-11.447,102.156,mezz,1.381,.041],
    ['Terminal tower',-5.158,-64.495,0,3.087,-.041]
  ]
}
const local75:View[]=[
  ['75 Avenue',8.483,-53.4,0,-1.582,.056],
  ['Puritan Avenue',8.422,39.071,0,-2.435,.076]
]
const vanWyck:View=['Van Wyck Boulevard',-8.647,45.038,0,2.085,.038]

export function queensLookouts(c:Course,st:Platform):Lookout[]|undefined{
  const id=st.nyc!.id,poses=common[id]
  if(!poses)return
  const {a,z,rails}=section(st)
  const rise=archerStop(id)?levelRise(id,st.nyc!.level):0
  const origin=archerStop(id)?st.d:(a+z)/2,center=(rails[0]+rails.at(-1)!)/2,k=physicalNorth(c,id)
  return poses.map((pose,i)=>{
    // The two directions have no free crossover here. Keep every
    // platform view on the correct side of the barrier.
    if(id==='F07'&&st.nyc!.uptown&&i<2)pose=local75[i]
    if(id==='F05'&&!st.nyc!.uptown&&i===0)pose=vanWyck
    const [name,u,v,height,turn,tilt,fov=63]=pose
    const d=origin+k*v
    const yaw=turn+(k>0?0:Math.PI)
    const bearing=(720-(yaw+c.frame(d).yaw)*180/Math.PI)%360
    return {name,offset:d-st.d,x:center+k*u,height:height-rise,bearing,tilt:tilt*180/Math.PI,fov}
  })
}
