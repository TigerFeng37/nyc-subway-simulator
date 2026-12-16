import type {District} from './nyc-mixed-stations.ts'

// The west (IRT) islands are centred a little north of the GTFS stop.
// Reserve the two separate viaducts, the yard and the Morris Park lawn.
export const east180Site:District={
  site:'426',x:9827.877,z:-11908.962,street:9.8,
  tracks:{'213':{u:2.55,v:4.113,h:17.297,angle:.760338}},
  bounds:[-93,123,-98,114],
  reserve:[[-93,-32,-51,46],[-51,62,-75,82],[24,108,-90,31],
    [8,95,20,109],[65,116,-5,81],
    // The shop and elevated yard berths extend beyond the two islands.
    [-102,-40,-51,64],[-74,16,25,113],[-44,65,69,160],[11,111,120,187],
    [88,161,144,224],[102,165,87,155],[139,209,112,224],[176,263,178,265],
    [208,284,220,318],[253,311,264,369],[264,341,309,441],[291,359,405,514]]
}

// At the two yard leads leave the guard walks and contact rails clear.
export const yardLimits=[80,292] as const
export function east180Junction(id:string,north:number){
  return id==='213'&&north>=yardLimits[0]&&north<=yardLimits[1]
}
