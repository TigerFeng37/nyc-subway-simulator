import type {District} from './nyc-mixed-stations.ts'

// Platform centres and bearings in the Botanic Garden GTFS grid. The
// Franklin shuttle crosses *over* the Eastern Parkway tracks in the cut.
export const botanicSite:District={
  site:'626',x:2594.208,z:7194.091,street:41.9,
  tracks:{
    S04:{u:9.561,v:36.553,h:36.134,angle:.263107},
    '239':{u:107.77,v:37.27,h:30.797,angle:-1.31294}
  },
  bounds:[-27,149,-59,96],
  reserve:[[-6,25,17,55]],
  voids:[[9.561,36.553,12.8,15.2]],
  // On the shuttle the terrain skirt climbs from rail height to street
  // grade right through the west IRT landing. Local retaining walls and
  // roof slabs enclose both sides of this cut.
  trenches:[['S04',-122,122,4.54],['239',45,90,12.45]]
}
