// Andrew Lynch's track diagram, downtown Brooklyn and Culver. Positions
// are fitted to the in-game end of each island and its track fan. Keep
// the first Jay scissors on the Manhattan-bound F / A-C pair. The three
// banks share roads in sequence, so their leads cannot overlap.
import type {PointPlan} from './nyc-station-points.ts'
import {hoytLead} from './nyc-fulton-leads.ts'

export const churchWest={a:344.92,z:387.91}
export const churchEast={a:277.91,z:406.05}

export const brooklynPoints:PointPlan[]=[
  // Center the fan 222 m from the island midpoint. Spread the very
  // short digitized links over enough ties for the switch blades.
  {id:'A41',end:1,pair:2,near:60,far:101},
  {id:'A41',end:1,pair:1,near:108,far:149},
  {id:'A41',end:1,pair:0,near:156,far:197},
  // Lawrence Street, west of the crossing beneath the IND.
  {id:'R29',end:1,pair:0,near:18,far:115},
  // The two F roads south of York spread out before they flank the A/C.
  {id:'F18',end:-1,pair:0,near:8,far:121},
  // Each Court Street road connects to its adjacent Fulton road east
  // of Hoyt. The two G tracks in the middle are independent.
  {id:'A42',end:-1,pair:0,...hoytLead},
  {id:'A42',end:-1,pair:4,...hoytLead},
  // Lafayette. Both diagonals run toward A2 looking east. A5 is a
  // separate road with a lead at each end (see nyc-sidings).
  {id:'A43',end:-1,pair:0,midpoint:true,near:104.3,far:129.12,single:'east'},
  {id:'A43',end:-1,pair:2,midpoint:true,near:104.42,far:129.09,single:'east'},
  // Utica. West to east, A4–A3, A2–A4, station, A3–A1, then A5.
  {id:'A48',end:1,pair:1,midpoint:true,near:243.1,far:267.62,single:'east'},
  {id:'A48',end:1,pair:2,midpoint:true,near:145.02,far:183.15},
  {id:'A48',end:-1,pair:0,midpoint:true,near:103.25,far:139.94},
  // Broadway Junction. Move the heels of 33/35 clear of the ends of
  // the island. The second express scissors is around the bend.
  {id:'A51',end:1,pair:1,midpoint:true,near:243.75,far:269},
  {id:'A51',end:1,pair:2,midpoint:true,near:169.02,far:214.71},
  {id:'A51',end:-1,pair:0,midpoint:true,near:95.1,far:157.49},
  {id:'A51',end:-1,pair:1,midpoint:true,near:261.02,far:294.15},
  // North of Euclid, one A3–A4 scissors precedes the outer two.
  // The C's terminal model already draws the eastern A3–A4 pair.
  {id:'A55',end:1,pair:1,midpoint:true,near:347.09,far:373.08},
  {id:'A55',end:1,pair:0,midpoint:true,near:148.4,far:198.51},
  {id:'A55',end:1,pair:2,midpoint:true,near:146.71,far:198.24},
  {id:'A55',end:-1,pair:1,midpoint:true,near:94.93,far:115.79,running:'NYCC'},
  // Fourth Avenue. From the inner single beside the platforms, the
  // two local/express scissors are staggered by five metres. A second
  // single faces back toward the F on the Smith Street side.
  {id:'F23',end:1,pair:1,midpoint:true,near:34.7,far:87.2,single:'east'},
  {id:'F23',end:1,pair:0,midpoint:true,near:114.5,far:166.5},
  {id:'F23',end:1,pair:2,midpoint:true,near:109.5,far:162.1},
  {id:'F23',end:1,pair:1,midpoint:true,near:170.5,far:228.2,single:'west'},
  // Church Av. The first scissors connects B3/B4 above the two ramps.
  // B1 crosses into B3 before the southbound express rejoins B1.
  {id:'F27',end:-1,pair:1,midpoint:true,near:179.51,far:209.1},
  {id:'F27',end:-1,pair:0,midpoint:true,near:281.3,far:333.65,single:'east'},
  {id:'F27',end:-1,pair:0,midpoint:true,near:churchWest.a,far:churchWest.z,single:'west'},
  {id:'F27',end:-1,pair:2,midpoint:true,near:churchEast.a,far:churchEast.z},
  // Ditmas. B115 is the converging B3 road drawn by churchRails.
  // B121 reaches B4 from B2. South of the station B151 precedes
  // the B139/141 scissors on the other side of the centre road.
  {id:'F29',end:1,pair:1,midpoint:true,near:100.69,far:151.82,single:'west'},
  {id:'F29',end:-1,pair:1,midpoint:true,near:187.06,far:225.37,single:'west'},
  {id:'F29',end:-1,pair:0,midpoint:true,near:252.61,far:293.18},
  // Kings Hwy. Each side has one B2 single and a B1 scissors.
  {id:'F35',end:1,pair:1,midpoint:true,near:145.13,far:195.83,single:'east'},
  {id:'F35',end:1,pair:0,midpoint:true,near:242.54,far:287.96},
  {id:'F35',end:-1,pair:0,midpoint:true,near:171.76,far:216.2},
  {id:'F35',end:-1,pair:1,midpoint:true,near:237.64,far:282.59,single:'west'},
  // Avenue X. B23 and B9 lie on opposite sides of the middle road.
  // The second half of B51, from the middle to B1, is the merge.
  {id:'F38',end:1,pair:1,midpoint:true,near:152.26,far:194.09,single:'west'},
  {id:'F38',end:1,pair:0,midpoint:true,near:216.61,far:257,single:'east'},
  {id:'F38',end:-1,pair:1,midpoint:true,near:105.12,far:129.02,single:'west'}
]
