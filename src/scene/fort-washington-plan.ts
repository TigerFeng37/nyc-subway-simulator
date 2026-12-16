// The 168 St transfer was drawn before the street district. Preserve
// its local survey axes and rotate the whole site to the Broadway bearing.
import type {District} from '../nyc-mixed-stations.ts'
import {position,roomFrame,type Axis} from './hub-plan.ts'

export const angle=.10611,ind=26,mid=30.635,upper=31.174,y=3.051
export const broadway=roomFrame(0,0,0,angle)
export const nicholas=roomFrame(40.05,55.76,ind,-.213)
export const west={...broadway,h:upper},east={...nicholas,h:mid}
export const surface=34.913
export const irtStreet={...west,h:surface},indStreet={...east,h:surface}
export const cab=roomFrame(...shaft(),mid,Math.PI-.213)
function shaft():[number,number]{
  const p=position(east,-12.347,9.613)
  return [p.u,p.v]
}

type Head={id:'112'|'A09';grid:Axis;d:number;x:number;rotation:number;width:number;title:string}
// Positive d runs up Broadway. The two west entrances at 169 St
// descend from opposite sides of the corner, at right angles.
const grid={...broadway,h:mid}
export const heads={
  north:{id:'112',grid:west,d:52.73,x:-17.92,rotation:0,width:2.534,title:'168 St & Broadway'},
  south:{id:'112',grid:west,d:32.04,x:-17.44,rotation:2,width:2.383,title:'168 St & Broadway'},
  se:{id:'A09',grid,d:60.28,x:60.05,rotation:1,width:2.794,title:'168 St & St Nicholas Av'},
  park:{id:'A09',grid:east,d:-18.235,x:-14.786,rotation:2,width:2.238,title:'Mitchel Square Park'},
  nw:{id:'A09',grid,d:166.79,x:-19.69,rotation:0,width:2.342,title:'169 St & Broadway'},
  sw:{id:'A09',grid,d:155.82,x:-24.47,rotation:-1,width:2.322,title:'169 St & Broadway'},
  ne:{id:'A09',grid,d:167.33,x:18.08,rotation:0,width:2.404,title:'169 St & Broadway'}
} satisfies Record<string,Head>
export type HeadName=keyof typeof heads
export function stairAxis(head:HeadName){
  const {d,x,rotation,grid}=heads[head],p=position(grid,d,x)
  return roomFrame(p.u,p.v,p.h,Math.atan2(grid.s,grid.c)+Math.PI/2*rotation)
}

const datum=19.097
const base=roomFrame(-6.774,-1.57,datum,.504763-angle)
const ac=position(base,nicholas.v,nicholas.u)
export const fortSite:District={
  site:'605',x:4206.32,z:-11759.778,street:surface+datum,
  tracks:{
    '112':{u:base.u,v:base.v,h:datum,angle:.504763},
    A09:{u:ac.u,v:ac.v,h:datum+ind,angle:.504763-angle-.213}
  },
  bounds:[-27,112,-8,167],
  reserve:[[-22,9,13,60],[23,74,4,53],[35,72,119,167],[76,109,111,149]],
  trenches:[
    ['112',44.998,53.043,1.412,-17.92],['112',31.748,39.712,1.327,-17.44],
    ['112',58.729,61.831,4.591,55.778],['A09',-18.521,-9.374,1.29,-14.786],
    ['112',157.958,167.086,1.31,-19.69],['112',154.508,157.132,4.597,-20.198],
    ['112',158.503,167.66,1.365,18.08],['A09',-14.864,-12.168,1.328,9.613]
  ]
}
