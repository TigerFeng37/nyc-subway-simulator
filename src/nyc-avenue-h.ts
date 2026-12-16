import type {District} from './nyc-mixed-stations.ts'

// Measured from the centre of the two staggered local platforms. The
// Bay Ridge Branch falls 49 mm per metre relative to the Brighton grid.
export const hRise=3.989
export const hFreight=-29.41
export const hAngle=.04919
export const hSite:District={
  site:'048',x:2392.272,z:11760.474,street:10.621,
  tracks:{
    D32:{u:-2.112,v:11.347,h:14.834,angle:-.18239},
    ManhattanJunction:{u:3.223,v:-17.575,h:4.765,angle:1.437596}
  },
  bounds:[-53,43,-58,137],
  reserve:[[-44,24,61,136],[-4,28,28,81],[-97,108,-39,1]],
  trenches:[['ManhattanJunction',-91,93,5.636]]
}
export const hDoor=(man:boolean):[number,number]=>man?[51.368,55.227]:[88.39,92.24]
export const hDoorCenter=(man:boolean)=>man?53.2975:90.315
