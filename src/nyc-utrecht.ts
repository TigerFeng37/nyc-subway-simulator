import type {District} from './nyc-mixed-stations.ts'

// Metres east and north of B16. The OSM islands, station houses and
// two mezzanines are in mixed-hubs.py site 615. These bearings follow
// the fitted track through each platform, with the broad West End
// island pair centred on the middle rail, not the local stopping mark.
export const utrechtSite:District={
  site:'615',x:-581.599,z:12071.446,street:13.0,
  tracks:{
    B16:{u:-.372,v:.159,h:22.534,angle:.213753335},
    N04:{u:46.42,v:-180.79,h:9.134,angle:-.470916784},
    // Terrain cut only. The freight road is not a subway stop.
    BayRidge:{u:2.467,v:9.566,h:7.094,angle:2.219606}
  },
  bounds:[-64,105,-270,103],
  reserve:[[-29,31,-123,-64],[69,108,-273,-237],[6,32,69,96],
    [-68,-23,17,69],[-31,11,-5,46],[-5,45,-31,25],[34,78,-57,-2]],
  trenches:[['N04',-93.56,93.56,11.32],['N04',-149,161,8.27],['BayRidge',-76.11,84.21,5.438]]
}
