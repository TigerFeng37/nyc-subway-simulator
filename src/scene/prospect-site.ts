import type {District} from '../nyc-mixed-stations.ts'

// Keep the rendered neighborhood outside the station house and the
// two west-side pedestrian approaches while retaining the neighboring
// buildings along the ramp to Prospect Place.
export const parkPlaceSite:District={
  site:'141',x:2730.94,z:6701.519,street:33.3,radius:36,
  tracks:{S03:{u:0,v:0,h:38.134,angle:.26885}},
  bounds:[-35,10,-37,53],
  reserve:[
    [-31.5,-5,-19,13],[-30,-14,-31,-15],
    [-14,-4,9,27],[-8,1,26,41],[-4,5,40,53]
  ]
}
