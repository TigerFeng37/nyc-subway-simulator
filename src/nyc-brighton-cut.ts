import type {District} from './nyc-mixed-stations.ts'

// At 7 Av both street stairs are several metres above the station
// shell. The southeast sidewalk follows the diagonal of Park Place.
export const seventhSite:District={
  site:'041',x:1487.357,z:6448.158,street:31.634,
  tracks:{D25:{u:0,v:0,h:23.234,angle:-.500386}},
  bounds:[-61,32,-9,82],reserve:[[-47,-9,6,51],[-13,21,10,44]],
  cutPavement:true,trenches:[['D25',-39,108,56]]
}

// The station decks are the pedestrian datum. The streets run about
// one platform height lower relative to it than the survey rail heights.
export type CutStop='D27'|'D28'|'D29'|'D30'|'D31'
export const cutRise:Record<CutStop,number>={
  D27:3.882,D28:193.1875*.0254,D29:3.982,D30:4.161,D31:3.834
}
export const cutStops:Record<string,{lo:number;hi:number;island?:boolean}>={
  D27:{lo:-169.243,hi:128.612},
  D28:{lo:-175.626,hi:175.373,island:true},
  D29:{lo:-133.37,hi:129.881},
  D30:{lo:-185.54,hi:132.237},
  D31:{lo:-138.12,hi:133.44,island:true}
}

export const cutSites:District[]=[{
  site:'043',x:2404.418,z:8867.745,street:14.634+cutRise.D27,
  // Keep the apartment foundations behind the east retaining wall where
  // the rail spline bends away from the straight station survey. The
  // northernmost site receives a partial shift in the district blend.
  setback(east,south){
    if(east===2439.75&&south===8694.75)return {x:33.421,z:0}
    if(east===2447.5&&south===8747)return {x:13.723,z:0}
    if(east===2436.5&&south===8777.75)return {x:7.328,z:0}
    if(east===2437.5&&(south===8783.5||south===8789.75))return {x:5.913,z:0}
    if(east===2439&&south===8795.75)return {x:2.487,z:0}
  },
  tracks:{D27:{u:0,v:0,h:14.634,angle:.18151}},
  bounds:[-36,27,-147,118],
  reserve:[[-23,19,-126,32],[-18,17,3,98]],
  trenches:[['D27',-129.422,-85.118,15.127],['D27',-85.118,108.517,11.731]]
},{
  site:'044',x:2278.989,z:9397.53,street:12.434+cutRise.D28,
  tracks:{D28:{u:0,v:0,h:12.434,angle:.22672}},
  bounds:[-43,37,-153,158],
  reserve:[[-19,19,-115,122],[-34,-9,-71,26],[-31,21,-139,-86]],
  trenches:[['D28',-148.405,143.523,13.113]]
},{
  site:'045',x:2151.619,z:10119.71,street:11.316,
  tracks:{D29:{u:0,v:0,h:7.334,angle:-.10978}},
  bounds:[-24,24,-122,121],
  reserve:[[-28,24,3,56],[-17,26,-111,109]],
  trenches:[['D29',-110.267,109.216,11.731]]
},{
  site:'046',x:2202.314,z:10464.766,street:10.695,
  tracks:{D30:{u:0,v:0,h:6.534,angle:-.143745}},
  bounds:[-36,33,-167,122],
  reserve:[[-24,23,12,81],[-17,29,-105,109]],
  trenches:[['D30',-109.513,111.812,11.731]]
},{
  site:'047',x:2294.931,z:11114.482,street:10.068,
  tracks:{D31:{u:0,v:0,h:6.234,angle:-.141896}},
  bounds:[-43,49,-124,126],
  reserve:[[-21,36,-114,98],[-42,14,-104,82]],
  trenches:[['D31',-135.24,132.239,12.991]]
}]
