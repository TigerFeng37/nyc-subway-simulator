import type {District} from '../nyc-mixed-stations.ts'

// Keep the city terrain cut, street stair heads and platform fit on one
// survey. Coordinates refer to the midpoints of the two OSM platforms.
// At 103 St the station axis is the tangent at the centre of the bend.
export const localSites={
  '113':{
    site:'303',x:3805.063,z:-11033.414,street:31.7,
    tracks:{'113':{u:-3.216,v:1.148,h:24.397,angle:.504763}},
    bounds:[-60,51,-43,45],reserve:[[-40,-5,2,34],[1,40,-31,-1],[23,26,-39,-36]],
    trenches:[['113',-19,19,36.322]]
  },
  '114':{
    site:'304',x:3343.664,z:-10198.434,street:32.9,
    tracks:{'114':{u:-10.436,v:-8.921,h:25.597,angle:.50478}},
    bounds:[-48,33,-48,35],reserve:[[-35,-9,-16,25],[-10,25,-43,5]],
    trenches:[['114',-23,20,22.841]]
  },
  '115':{
    // EL519 and EL520 rise 202 and 201 inches to opposite sidewalks.
    // Use their mean for the single level at the Broadway intersection.
    site:'305',x:3063.957,z:-9692.029,street:25.5151,
    tracks:{'115':{u:-39.678,v:-62.638,h:20.397,angle:.504871}},
    bounds:[-84,6,-107,-18],reserve:[[-80,-45,-73,-22],[-37,-3,-98,-53],[-87,-84,-71,-68]],
    trenches:[['115',-21,19,27.351]]
  },
  '117':{
    site:'307',x:2183.841,z:-8099.806,street:37.2,
    tracks:{'117':{u:4.77,v:10.697,h:29.897,angle:.5045045}},
    bounds:[-46,88,-48,109],
    reserve:[[4,29,55,85],[34,59,36,74],[-4,24,-26,1]],
    trenches:[['117',46.791,66.103,18.767],['117',-24.16,-9.85,18.393]]
  },
  '118':{
    site:'308',x:1952.973,z:-7681.355,street:32.3,
    tracks:{'118':{u:15.331,v:29.686,h:24.997,angle:.5029004}},
    bounds:[-39,68,-34,84],
    reserve:[[-8,21,18,53],[22,49,8,43],[8,33,-14,19]],
    trenches:[['118',-25.387,14.25,18.871]]
  },
  '119':{
    site:'309',x:1823.748,z:-7177.574,street:30.8,
    tracks:{'119':{u:13.064,v:36.643,h:23.497,angle:.3000963}},
    bounds:[-57,52,-59,63],reserve:[[-29,-14,-23,2],[1,19,-40,-13],[17,31,11,32]],
    trenches:[['119',-75,-44,22.519],['119',-22,3,19.893]]
  },
  '121':{
    site:'311',x:1162.522,z:-5974.032,street:23.2,
    tracks:{'121':{u:-.091,v:3.642,h:15.897,angle:.5660429}},
    bounds:[-83,53,-86,68],
    reserve:[[-65,-35,-44,-9],[-14,20,-71,-26],[-19,5,37,58]],
    trenches:[['121',-60.03,-28.672,33.21],['121',27.17,30.91,31.45]]
  },
  '122':{
    site:'312',x:850.509,z:-5449.313,street:21.9,
    tracks:{'122':{u:-3.043,v:-3.058,h:14.597,angle:.5107373}},
    bounds:[-58,52,-54,53],reserve:[[-36,-8,-23,22],[-6,24,-38,11]],
    trenches:[['122',-28.29,21.61,18.13]]
  }
} satisfies Record<string,District>

export type LocalStop='119'|'121'|'122'
export type BroadwayStop=keyof typeof localSites
