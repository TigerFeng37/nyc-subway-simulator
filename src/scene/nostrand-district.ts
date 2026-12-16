import type {District} from '../nyc-mixed-stations.ts'

// Fit the street cuts to the geographic bearing of each station box.
// Bergen's surveyed platforms centre 8.7 m north of the stop datum.
export const bergenSite:District={
  site:'339',x:1256.995,z:6027.835,street:18,
  tracks:{'236':{u:-4.471,v:7.434,h:10.894925,angle:-.503232}},
  reserve:[[-55,53,-57,43]],
  bounds:[-65,63,-67,53],
  trenches:[['236',-47,34,38]]
}
export const presidentSite:District={
  site:'353',x:3316.419,z:7467.666,street:36.3,
  tracks:{'241':{u:-.62,v:.042,h:26.8625,angle:.068326}},
  reserve:[[-32,36,4,62]],
  bounds:[-42,46,-6,72],
  trenches:[['241',9,56,28]]
}
