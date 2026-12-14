import type {Viewport} from './city.ts'
import type {Line} from './lines.ts'
import type {Call} from './trip-planner.ts'

type XY={x:number;y:number}
const stop=({line,index}:Call)=>line.stops[index]

// A separate call for every train is useful to the trip planner. Map each
// physical stop just once and keep its links stable when changing trains.
export function groupComplex(calls:Call[]){
  const stops=[...new Map(calls.map(call=>[stop(call).code,stop(call)])).values()]
  const links:[XY,XY][]=[]
  const joined=stops.slice(0,1),rest=stops.slice(1)
  while(rest.length){
    let best=Infinity,from=joined[0],next=0
    for(const a of joined)for(const [i,b] of rest.entries()){
      const distance=(a.x-b.x)**2+(a.y-b.y)**2
      if(distance<best){best=distance;from=a;next=i}
    }
    const to=rest.splice(next,1)[0]
    joined.push(to)
    if(best>1)links.push([from,to])
  }
  return {calls,stops,links}
}

// Keep lettering off the coloured route strokes. Sample just the visible
// segments into a coarse screen grid instead of reading back canvas pixels.
export function lineMask(lines:Iterable<Line>,v:Viewport){
  const unit=10,cols=Math.ceil(v.w/unit)+4,rows=Math.ceil(v.h/unit)+4
  const grid=new Uint8Array(cols*rows)
  for(const {path} of lines){
    let ax=0,ay=0
    for(let i=0;i<path.length;i++){
      const x=(v.cx+(path[i][0]-v.x)*v.z)/unit+2,y=(v.cy+(path[i][1]-v.y)*v.z)/unit+2
      if(i&&Math.max(x,ax)>0&&Math.min(x,ax)<cols&&Math.max(y,ay)>0&&Math.min(y,ay)<rows){
        const n=Math.ceil(Math.hypot(x-ax,y-ay)*1.5)||1
        for(let j=0;j<=n;j++){
          const u=Math.floor(ax+(x-ax)*j/n),w=Math.floor(ay+(y-ay)*j/n)
          if(u<1||u>=cols-1||w<1||w>=rows-1)continue
          for(let k=w-1;k<=w+1;k++)grid.fill(1,k*cols+u-1,k*cols+u+2)
        }
      }
      ax=x;ay=y
    }
  }
  return (x:number,y:number)=>grid[(2+Math.floor(y/unit))*cols+2+Math.floor(x/unit)]===1
}
