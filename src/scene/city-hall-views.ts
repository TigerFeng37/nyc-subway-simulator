import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {stairHall,vaultAxis} from './city-hall-shapes.ts'
import {smoothstep} from '../lines.ts'

// Fixed observer positions. A train can pass through the room while the
// player looks around, but the old platform never becomes a boarding area.
const {stairs,glass}=hall
const shots=[
  {name:'Platform curve',bay:glass[0]-.93,x:4.93,y:2.66,yaw:19,tilt:9,fov:66},
  {name:'Guastavino vaults',bay:stairs+2.14,x:4.4,y:2.55,yaw:160,tilt:27,fov:74},
  {name:'City Hall arch',bay:stairs,x:3.12,y:2.093,yaw:-90,tilt:23,fov:78},
  {name:'Mezzanine',bay:stairs,x:9.28,y:4.16,yaw:-90,tilt:24,fov:77},
  {name:'Glass dome',bay:stairs,x:stairHall.centre,y:4.24,yaw:0,tilt:90,fov:71},
  {name:'Platform skylights',bay:stairs+.62,x:3.91,y:2.22,yaw:158,tilt:59,fov:82},
  {name:'Bronze tablets',bay:stairs,x:4.86,y:2.57,yaw:90,tilt:5,fov:56},
  {name:'Faience',bay:glass[2],x:2.61,y:2.61,yaw:-90,tilt:13,fov:49},
  {name:'Tunnel mouth',bay:glass[0]+1.01,x:4.35,y:2.59,yaw:168,tilt:8,fov:65},
  {name:'Stairs to the platform',bay:stairs,x:7.85,y:3.32,yaw:90,tilt:-14,fov:66},
  {name:'Brass chandelier',bay:glass[0]+1,x:4.87,y:2.71,yaw:84,tilt:33,fov:51},
  {name:'Closed street entrance',bay:stairs,x:11.66,y:4.09,yaw:-18,tilt:7,fov:64},
  {name:'Leaded glass detail',bay:stairs,x:2.02,y:1.54,yaw:0,tilt:90,fov:90},
  {name:'Skylight over the stairs',bay:stairs,x:3.12,y:2.093,yaw:-90,tilt:41.45,fov:90},
  {name:'Skylight shadows',bay:glass[2]+.94,x:5.02,y:2.82,yaw:154,tilt:-18,fov:67}
]
export const cityHallViewNames=shots.map(shot=>shot.name)
export function cityHallView(loop:CityHallLoop,i:number){
  const shot=shots[((i%shots.length)+shots.length)%shots.length],d=loop.bay(shot.bay)
  return {...shot,d,yaw:shot.yaw*Math.PI/180,tilt:shot.tilt*Math.PI/180}
}

// Reuse the four running lights. Neutral sources above the sealed glass
// transmit through it without a shadow pass or an exterior sky. Fade
// each platform source to zero before reassigning it to another bay.
export function cityHallFixture(loop:CityHallLoop,eye:number,i:number,upstairs=false){
  const stair=loop.bay(hall.stairs),daylight=0xfff9ee,warm=0xffc887
  if(upstairs){
    if(i===0)return {d:stair,x:stairHall.centre,y:7.37,color:daylight,power:49}
    if(i<3)return {d:stair+(i===1?1:-1)*1.15,x:stairHall.centre,y:5.267,color:warm,power:14}
    return {d:stair,x:6.14,y:3.92,color:warm,power:17}
  }
  const t=(eye-loop.start)/loop.pitch-.5
  if(i===2){
    const bay=hall.glass.reduce((a,b)=>Math.abs(b-t)<Math.abs(a-t)?b:a)
    const d=loop.bay(bay)
    return {d,x:3.45,y:6.95,color:daylight,power:32*(1-smoothstep(1.23,1.96,Math.abs(t-bay)))}
  }
  if(i===3)return {d:stair,x:5.32,y:3.86,color:warm,power:14*(1-smoothstep(5,11,Math.abs(eye-stair)))}
  // Bracket the eye with real pendants. Across a skylight the interval
  // is two bays wide, so both neighbouring lights stay put as we pass.
  const side=i===0?-1:1
  let bay=Math.floor(t)+i
  if(hall.glass.includes(bay))bay+=side
  const gap=hall.glass.includes(bay-side)?2:1
  const power=bay>=0&&bay<hall.bays?28*(1-smoothstep(.54,1,Math.abs(t-bay)/gap)):0
  return {d:loop.bay(bay),x:vaultAxis,y:4.4,color:warm,power}
}
