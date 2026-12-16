import type {District} from '../nyc-mixed-stations.ts'

// Projected from the two long platform outlines, with the route centre
// as the origin of the local station grid. Positive d points to Manhattan.
export const plazaSite:District={
  site:'340',x:1598.784,z:6650.024,street:36.102,
  tracks:{'237':{u:-19.404,v:35.094,h:28.799,angle:-.522986}},
  reserve:[[-24,47,-48,35]],
  bounds:[-34,57,-58,45],
  trenches:[['237',-82,-24,26.6]]
}
export const museumSite:District={
  site:'341',x:2161.488,z:7011.257,street:46.9,
  tracks:{'238':{u:-30.703,v:5.767,h:39.597,angle:-1.29102}},
  reserve:[[-23,51,-43,38],[-32,149,-117,-23]],
  bounds:[-43,159,-122,48],
  trenches:[['238',-66,-16,29.1]]
}
