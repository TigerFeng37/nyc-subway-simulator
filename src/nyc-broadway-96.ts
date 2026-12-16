import type {District} from './nyc-mixed-stations.ts'

// Broadway, from the 94 St stair pairs to the north end of the median.
// The midpoint of ways 449067975/6 is 11.55 m north of the GTFS point.
// Keep both street openings on that same track grid.
export const broadway96Site:District={
  site:'310',x:1491.069,z:-6561.74,street:23.8,
  tracks:{'120':{u:4.593,v:10.654,h:16.497,angle:.5018991}},
  bounds:[-81,57,-118,98],
  reserve:[[-.3,23,13,27],[5,29,25,42],[13,31,41,48]],
  trenches:[['120',12.61,32.11,7.244],['120',-128.92,-110.41,17.756]]
}
