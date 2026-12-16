// OSM 424596868/9 and 424830170/1 platform centrelines, with 60858742
// giving the bend and length of the independent DOT pedestrian tunnel.
import type {District} from '../nyc-mixed-stations.ts'
import {heights} from './atlas-deep-layout.ts'
import {roomFrame,position} from './hub-plan.ts'

const slope=.505061
export const georgeSites={
  '110':{
    site:'300',x:5110.644,z:-13395.503,street:66.8,
    tracks:{'110':{u:16.261,v:30.723,h:12.997,angle:slope}},
    bounds:[-43,33,-24,53],reserve:[[-37,4,3,41]],
    trenches:[['110',-36.6,-17.645,6.191,-21.66]]
  },
  '111':{
    site:'301',x:4757.721,z:-12757.628,street:55.5,
    tracks:{'111':{u:5.919,v:11.976,h:19.997,angle:.505093}},
    bounds:[-44,54,-65,32],reserve:[[-26,-2,-58,-23],[5,38,-12,23]],
    trenches:[['111',-59.369,-50.533,1.661,10.674],['111',-6.291,5.927,1.582,19.431]]
  }
} satisfies Record<string,District>

const hill=georgeSites['110'].tracks['110'],bridge=georgeSites['111'].tracks['111']
export const mine={
  110:{
    grid:roomFrame(hill.u,hill.v,hill.h,hill.angle),
    center:-26.115,pitch:3.98,face:-24.744,
    rise:49.4792,st:georgeSites['110'].street
  },
  111:{
    grid:roomFrame(bridge.u,bridge.v,bridge.h,bridge.angle),
    center:5.795,pitch:3.611,face:13.984,
    rise:31.5214,st:georgeSites['111'].street
  }
}
export type Mine='110'|'111'
export function levels(id:Mine){
  const {grid,rise,st}=mine[id]
  const mezz={...grid,h:grid.h+heights[id]}
  const bottom=id==='110'?mezz:grid
  return {grid,mezz,bottom,lobby:{...grid,h:bottom.h+rise},street:{...grid,h:st}}
}

const {mezz}=levels('110')
const start=position(mezz,-35.91,-25.51)
const along=-48.08-(-35.91),across=-299.09-(-25.51)
export const tunnel=roomFrame(start.u,start.v,start.h,slope+Math.atan2(across,along))
export const span=Math.hypot(across,along),halfTube=1.779
export const sidewalk={...tunnel,h:tunnel.h+3.17}

// Tunnel Street crosses under two complete blocks and emerges on a
// different terrace. Keep the far curb at its own elevation and anchor
// it to the same rail survey as the entrance at the top of the hill.
export const georgeFoot:District={
  ...georgeSites[110],street:sidewalk.h,
  bounds:[-318,-226,86,177],reserve:[[-309,-229,100,176]],
  trenches:[['110',-52.19,-44.23,7.304,-294.424]]
}
