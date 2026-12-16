// The survey uses the Myrtle stop as origin. The Canarsie marker is
// near Gates Avenue, 54 m from the centre of the actual island.
import type {District} from './nyc-mixed-stations.ts'

export const wyckoffSite:District={
  site:'630',x:6546.885,z:3958.576,street:18.5,
  tracks:{
    M08:{u:-.23,v:.633,h:28.434,angle:-1.704349},
    L17:{u:111.128,v:11.145,h:10.534,angle:-.937065}
  },
  bounds:[-90,152,-42,76],
  // Omit the mass of the control house. Its triangular walls, wave
  // canopy and lantern are built on the same grid as the paid floors.
  reserve:[[27,78,12,44]],
  // Clip the ground beneath the three oblique openings. All corners
  // stay inside the facade and behind the walk on Gates Avenue.
  voids:[[51.67,30.74,5.32,6.78],[50.64,38.77,2.44,1.42],[50.78,32.42,6.49,2.31],
    [51.77,35.36,6.03,.65],[51.36,37.81,3.58,.32],[44.59,31.58,.89,1.256]]
}
