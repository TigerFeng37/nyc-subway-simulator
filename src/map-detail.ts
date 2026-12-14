import polygons from './data/nyc-map-platforms.json' with {type:'json'}
import {project} from './city.ts'
import {atlasComplexes} from './nyc-atlas.ts'
import {measurements} from './nyc-dimensions.ts'
import type {Call} from './trip-planner.ts'

import {groupComplex} from './map-groups.ts'
export {lineMask} from './map-groups.ts'

export function mapEntrances(id:string){
  return atlasComplexes[id].entrances.filter(e=>e.entry&&!e.hold)
    .map(e=>({...project(e.lon,e.lat),gtfs:e.gtfs,type:e.type}))
    .sort((a,b)=>Number(b.type==='Elevator')-Number(a.type==='Elevator'))
}
export function mapComplex(id:string,calls:Call[]){
  return {...groupComplex(calls),entries:mapEntrances(id)}
}
export type Complex=ReturnType<typeof mapComplex>

const outlines:Record<number,number[]>=polygons
const platforms=new Map<string,Path2D>()
export function platformPlan(id:string){
  let path=platforms.get(id)
  if(!path){
    path=new Path2D()
    for(const platform of measurements[id].flat()){
      if(!platform)continue
      for(const way of platform.ways){
        const xy=outlines[way]
        if(!xy)continue
        path.moveTo(xy[0]/4,xy[1]/4)
        for(let i=2;i<xy.length;i+=2)path.lineTo(xy[i]/4,xy[i+1]/4)
        path.closePath()
      }
    }
    platforms.set(id,path)
  }
  return path
}

export function entrance(c:CanvasRenderingContext2D,x:number,y:number,type:string){
  c.save()
  c.translate(x,y)
  c.fillStyle=type==='Elevator'?'#1566a0':'#364449'
  c.strokeStyle='white';c.lineWidth=1.5
  c.beginPath();c.roundRect(-7,-7,14,14,3.5);c.fill();c.stroke()
  c.lineJoin='round';c.lineCap='round';c.beginPath()
  if(type==='Elevator'){
    c.moveTo(-2.5,-1.5);c.lineTo(0,-4);c.lineTo(2.5,-1.5)
    c.moveTo(-2.5,1.5);c.lineTo(0,4);c.lineTo(2.5,1.5)
  }else if(type.includes('Stair')){
    c.moveTo(-4,3.3);c.lineTo(-1.5,3.3);c.lineTo(-1.5,.2)
    c.lineTo(1.6,.2);c.lineTo(1.6,-3);c.lineTo(4,-3)
  }else{
    c.moveTo(0,4);c.lineTo(0,-4);c.moveTo(-3,0);c.lineTo(0,-4);c.lineTo(3,0)
  }
  c.stroke();c.restore()
}
