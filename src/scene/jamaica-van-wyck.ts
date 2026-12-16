// Jamaica–Van Wyck shares the Archer Avenue stair, lift and street grid.
// The public gallery overlooks a single island, with no lower service.
import type {BayContext} from './nyc-bay.ts'
import {registerTracks} from './atlas-levels.ts'
import {Gallery} from './archer-gallery.ts'
import {vanWyckCavern,vanWyckIsland} from './van-wyck-cavern.ts'
import {vanWyckMezzanine,vanWyckEntrances} from './van-wyck-hall.ts'

export function vanWyckJobs(context:()=>BayContext){
  return [
    ()=>vanWyckCavern(new Gallery(context())),
    ()=>vanWyckIsland(new Gallery(context())),
    ()=>vanWyckMezzanine(new Gallery(context())),
    ()=>vanWyckEntrances(new Gallery(context())),
    ()=>registerTracks(context())
  ]
}
