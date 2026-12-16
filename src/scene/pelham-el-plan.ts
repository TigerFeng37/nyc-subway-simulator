// Street stair feet projected onto the rail tangent. The platforms
// in this group have a single paid concourse on timber and iron.
type Entry=[d:number,x:number,k:1|-1]
type Control={
  center:number;exit:string;gates:number;machines:number;stairs:Entry[];reverse?:boolean
}
export const locals:Record<string,Control>={
  '612':{center:54.673,exit:'Whitlock Av & Westchester Av',gates:4,machines:1,
    stairs:[[85.48,-8.19,1],[86.94,6.42,1]]},
  '611':{center:-2.72,exit:'Elder Av & Westchester Av',gates:4,machines:1,
    stairs:[[13.06,-10.21,1],[-18.5,11.86,-1]]},
  '610':{center:-9.067,exit:'Morrison Av & Soundview Av',gates:4,machines:2,reverse:true,
    stairs:[[10.16,-10.4,1],[-27.29,-9.87,-1],[-28.6,8.3,-1]]},
  '609':{center:33.23,exit:'St Lawrence Av & Westchester Av',gates:4,machines:2,
    stairs:[[52.67,-10.43,1],[13.79,8.65,-1]]},
  '607':{center:-36.365,exit:'Castle Hill Av & Westchester Av',gates:5,machines:2,reverse:true,
    stairs:[[-17.2,-9.8,1],[-55.53,10.42,-1]]},
  '606':{center:45.411,exit:'Zerega Av & Westchester Av',gates:4,machines:1,
    stairs:[[60.01,-10.99,1],[30.8,8.75,-1]]},
  '603':{center:-13.715,exit:'Middletown Rd & Westchester Av',gates:4,machines:1,
    stairs:[[2,-9.44,1],[-29.43,10.13,-1]]},
  '602':{center:27.403,exit:'Buhre Av & Crosby Av',gates:4,machines:1,reverse:true,
    stairs:[[47.83,-10.41,1],[2.37,-10.49,-1],[10.46,9.36,-1]]}
}
export const pelhamDrop=4.431,stairX=7.857,sideWall=9.263
export const moss=0x21493f,timber=0xdccfb4,iron=0x283732,metal=0xbfc1be

type Gallery={x:number[];width:number;count:number}
export const galleries:Record<string,Gallery>={
  '612':{x:[2.26,24.761,55.78],width:1.979,count:1},
  '611':{x:[-37.142,-25.673,-.145,21.759,34.714],width:1.376,count:2},
  '610':{x:[-41.13,-16.121,11.257,36.24],width:1.297,count:2},
  '609':{x:[-23.041,7.487,34.887],width:1.046,count:6},
  '607':{x:[-39.851,-25.174,3.523,29.799],width:2.067,count:1},
  '606':{x:[-32.539,1.245,37.943],width:1.188,count:6},
  '604':{x:[-41.061,-22.713,23.91,45.468],width:2.311,count:1},
  '603':{x:[-43.115,-13.862,8.63,31.177],width:1.629,count:1},
  '602':{x:[-26.438,-1.173,25.349],width:1.606,count:4}
}
export function artwork(id:string,up:boolean){
  const q=galleries[id]
  if(!q)return []
  const positions=id==='610'&&!up?[-31.98,-.016,21.01]:id==='612'&&!up?q.x.slice(0,2):q.x
  return positions.map(d=>({
    d:!up&&id==='610'?d+1.321:d,w:q.width,n:q.count
  }))
}
export function reservePanel(id:string,u:number,up:boolean){
  return artwork(id,up).some(({d,w,n})=>Math.abs(d-u)<w*n/2+1.569)
}
export function localHall(id:string){
  const {center,reverse}=locals[id]
  const k=reverse?-1:1
  return {center,k,start:center-(reverse?22.084:17.867),end:center+(reverse?17.867:22.084),
    gate:center+k*16.836,publicDoor:center+k*19.495}
}
export function elBent(id:string,d:number){
  if(locals[id]){
    const {start,end}=localHall(id)
    return d>start-.86&&d<end+.86
  }
  if(id==='608')return d> -55&&d<45
  if(id==='604')return d> -21&&d<35
  if(id==='601')return d>23&&d<101
  return false
}
