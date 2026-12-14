import {hall,type CityHallLoop} from '../nyc-city-hall.ts'

// Fixed observer positions. A train can pass through the room while the
// player looks around, but the old platform never becomes a boarding area.
const shots=[
  {name:'Platform curve',bay:1.25,x:4.93,y:2.66,yaw:19,tilt:9,fov:66},
  {name:'Guastavino vaults',bay:8.08,x:4.4,y:2.55,yaw:160,tilt:27,fov:74},
  {name:'City Hall arch',bay:6,x:2.27,y:2.55,yaw:-90,tilt:17,fov:72},
  {name:'Mezzanine',bay:6,x:9.28,y:4.16,yaw:-90,tilt:24,fov:77},
  {name:'Oculus',bay:6,x:12.95,y:4.33,yaw:0,tilt:86,fov:71},
  {name:'Leaded glass',bay:5.28,x:3.91,y:2.4,yaw:30,tilt:49,fov:76},
  {name:'Bronze tablets',bay:6,x:4.86,y:2.57,yaw:90,tilt:5,fov:56},
  {name:'Faience',bay:10,x:2.61,y:2.61,yaw:-90,tilt:13,fov:49},
  {name:'Tunnel mouth',bay:10.95,x:4.83,y:2.72,yaw:158,tilt:7,fov:63}
]
export function cityHallView(loop:CityHallLoop,i:number){
  const shot=shots[i%shots.length],d=loop.bay(shot.bay)
  return {...shot,d,yaw:shot.yaw*Math.PI/180,tilt:shot.tilt*Math.PI/180}
}

// A small pool of stable, fixed chandelier lights is enough for the
// closest bays. Recycle the farthest one only after it has faded to zero.
export function cityHallFixture(loop:CityHallLoop,eye:number,i:number){
  const bay=Math.floor((eye-loop.start)/loop.pitch)+i-2
  const d=loop.bay(bay)
  return {d,x:2.28,y:4.34,lit:bay>=0&&bay<hall.bays}
}
