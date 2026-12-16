import type {Course} from './course.ts'
import type {District} from './nyc-mixed-stations.ts'

// South from Franklin on the shuttle. The wider west shoulder survives
// between the replacement single-track spans at Dean, Bergen and St Marks.
// The two bridges either side of Park Place belong to the station model.
export const deanSpans=[243,307,329,397,419,496,520,601.75]
export function formerFranklin(c:Course,d:number){
  if(c.line.code!=='NYCSF')return
  const u=c.dir===1?d:c.length-d
  const i=deanSpans.findIndex(v=>v>u)
  if(i>0)return i%2?'bank':'bridge'
}

// OSM 426452974, 904344143/4 and 311673455/6, east/north of S01.
// The shuttle stop point is well north of the platform midpoint. Its
// buffer, the entrance well and the southwest corner are separate anchors.
export const franklinSite:District={
  site:'627',x:2882.519,z:6053.752,street:20.69,
  tracks:{
    S01:{u:4.61,v:-16.3,h:29.834,angle:.02754043},
    A45:{u:-86.122,v:87.204,h:13.134,angle:-1.30048097}
  },
  bounds:[-27,22,-54,105],
  // Clear the surveyed 71.3 m canopy mass now replaced by the actual
  // platform, and the coarse corner parcel covering the fare control.
  reserve:[[-9.5,7,8,41],[-15.7,8,38,53],[-1.8,9,75,100]],
  // The long slot serves the Euclid-bound stair. The smaller cuts
  // clear the two hydraulic shafts and the north stair return.
  voids:[[-2.29,42.51,7.64,3.57],[1.82,46.4,1.93,1.93],
    [.43,78.59,1.84,1.84],[1.92,92.31,2.53,4.12]]
}
