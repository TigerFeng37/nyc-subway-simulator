import * as T from 'three'
import type {Course} from '../course.ts'
import {clamp,pointAt} from '../lines.ts'
import {streetHeight} from '../nyc-land.ts'
import {trackOffsets} from '../union.ts'

// The train path is integrated from smoothed bearings and can start at
// either end of the line. Survey space is east/south, in metres. Pin a
// whole structure to a single cross section so that it cannot stretch
// around a curve, or follow the player's eye along the platform.
export function surveyOrigin(c:Course,d:number){
  const q=pointAt(c.line.path,c.dir>0?d:c.length-d),p=c.frame(d)
  const rail=trackOffsets(c,d,c.nearestScenery(d))
  const axis=clamp((rail[0]+rail.at(-1)!)/2,-8.8,8.8)
  return new T.Vector3(p.x-p.dz*axis-q.x,p.y+streetHeight(c,d),p.z+p.dx*axis-q.y)
}

// The river mesh is pinned to the GTFS alignment at the channel midpoint.
// All piers, parks and towers must share that rigid frame, independent of
// the side of the bridge or direction the player selected.
export function riverOrigin(c:Course,mid:number,level:number){
  const q=pointAt(c.line.path,c.dir===1?mid:c.length-mid),p=c.frame(mid)
  return new T.Vector3(p.x-q.x,level,p.z-q.y)
}
