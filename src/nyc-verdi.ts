import type {District} from './nyc-mixed-stations.ts'

// Both entrance buildings stand in the same Broadway median. Keep the
// surveyed apartments across the street and remove only the two simplified
// building parcels with replacement geometry and the newsstand beside them.
export const verdiSite:District={
  site:'313',x:677.337,z:-4838.747,street:22.7404,
  // The two approach tangents differ by 0.91 degrees. Average them
  // and reserve the furthest staggered lift corner in either heading.
  tracks:{'123':{u:2.343,v:17.451,h:18.397,angle:.13041285}},
  bounds:[-67,73,-83,115],
  reserve:[[-8,11,-5,21],[-4,23,46,81]],
  trenches:[['123',-18.967,-.281,6.992],['123',32.015,59.622,7.607]]
}
