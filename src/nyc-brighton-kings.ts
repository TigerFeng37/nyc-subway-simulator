import {cutStops} from './nyc-brighton-cut.ts'
// The local station structures take over from the automatically
// generated shoulders at these chainages measured from the pair of
// platform ends, even where one island is offset from the other.
export const brightonSites:Record<string,{lo:number;hi:number;island?:boolean}>={
  ...cutStops,
  D32:{lo:-177,hi:183},
  D33:{lo:-275,hi:154},
  D34:{lo:-153,hi:158},
  D35:{lo:-335,hi:222,island:true},
  D37:{lo:-154,hi:146},
  D38:{lo:-128,hi:131},
  D39:{lo:-245,hi:145,island:true}
}
