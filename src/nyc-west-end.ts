// Distances north of the common midpoint of the two staggered Bay 50
// platforms. The Manhattan platform finishes 19 m beyond the other.
import type {District} from './nyc-mixed-stations.ts'
import type {Course} from './course.ts'
import type {PointPlan} from './nyc-station-points.ts'

export const bay50={
  mark:1352,west:-158.01,fork:-138.93,east:-137.6,diamond:-121.79,
  d14:-111.02,middle:-103,d15:145.31
}
export const bayLimit=bay50.mark+bay50.middle
export const bayCuts=[bay50.west,bay50.fork,bay50.east,bay50.diamond,bay50.d14,bay50.middle,bay50.d15]
export const westEndPoints:PointPlan[]=[
  {id:'B23',end:1,midpoint:true,pair:1,near:158.39,far:198.37,single:'west'},
  {id:'B23',end:1,midpoint:true,pair:0,near:212.59,far:252.13,single:'west'},
  {id:'B21',end:-1,midpoint:true,pair:0,near:236.27,far:282.64},
  {id:'B21',end:-1,midpoint:true,pair:1,near:306.17,far:352.99}
]
// The siding canopy and the lower street stair decks cross the
// building-map setback. Reserve the station and its footpaths only.
export type WestID='B13'|'B14'|'B15'|'B17'|'B18'|'B19'|'B20'|'B21'|'B22'|'B23'
export type WestHouse={
  id:WestID;title:string;road:string;street:string;angle:number
  start:number;end:number;gate:number;out:number;platform:number;rise:number
  corner:number;span:number;foot:[number,number];x:number;half:number
  exit:string;tripods:number;mid:number;interchange?:boolean
  paired?:[number,number];single?:number;annex?:{foot:number;x:number;street:string}
  front?:number;ticket?:number
}
export const westHouses:Record<WestID,WestHouse>={
  B13:{id:'B13',title:'Fort Hamilton Pkwy',road:'New Utrecht Av',street:'45 St',angle:.85,
    start:-68.952,end:-24.16,gate:-59.695,out:-1,platform:4.932,rise:9.534,
    corner:-99.04,span:5.797,foot:[-79.92,-79.92],x:7.41,half:9.107,
    exit:'45 St & New Utrecht Av',tripods:5,mid:-64.523,front:7.409,paired:[-47.92,-32.824],
    annex:{foot:49.813,x:7.362,street:'44 St'}},
  B14:{id:'B14',title:'50 St',road:'New Utrecht Av',street:'50 St',angle:5.54,
    start:13.39,end:51.16,gate:19.636,out:-1,platform:4.846,rise:9.334,
    corner:-52.82,span:5.793,foot:[-2.781,18.642],x:7.531,half:9.143,
    exit:'49 St & 50 St',tripods:3,mid:15.81,front:4.785,paired:[28.754,44.857]},
  B15:{id:'B15',title:'55 St',road:'New Utrecht Av',street:'55 St',angle:10.99,
    start:-28.817,end:23.277,gate:8.784,out:1,platform:4.774,rise:9.234,
    corner:15.49,span:5.737,foot:[-1.067,31.89],x:8.66,half:9.126,
    exit:'55 St & 13 Av',tripods:3,mid:16.264,paired:[-20.773,-4.311]},
  B17:{id:'B17',title:'71 St',road:'New Utrecht Av',street:'71 St',angle:12.27,
    start:-76.441,end:-38.903,gate:-68.812,out:-1,platform:5.034,rise:9.834,
    corner:-72.84,span:5.577,foot:[-94.08,-87.45],x:7.296,half:9.283,
    exit:'71 St & New Utrecht Av',tripods:3,mid:-73.259,front:7.296,single:-51.331,
    annex:{foot:79.982,x:7.463,street:'Bay Ridge Av'}},
  B18:{id:'B18',title:'79 St',road:'New Utrecht Av',street:'79 St',angle:12.26,
    start:-64.626,end:-34.436,gate:-57.583,out:-1,platform:4.863,rise:9.334,
    corner:-100.22,span:5.739,foot:[-76.091,-76.091],x:7.546,half:9.114,
    exit:'79 St & New Utrecht Av',tripods:3,mid:-61.722,front:7.546,single:-44.424,
    annex:{foot:60.4,x:7.32,street:'77 St'}},
  B19:{id:'B19',title:'18 Av',road:'New Utrecht Av',street:'85 St',angle:-5.05,
    start:-29.061,end:26.289,gate:-14.591,out:-1,platform:4.791,rise:9.134,
    corner:-31.2,span:5.667,foot:[-40.22,-7.912],x:10.84,half:9.141,
    exit:'18 Av & 85 St',tripods:3,ticket:2,mid:-22.953,paired:[-2.429,14.235]},
  B20:{id:'B20',title:'20 Av',road:'86 St',street:'20 Av',angle:-51.5,
    start:-32.418,end:16.167,gate:2.318,out:1,platform:4.776,rise:9.134,
    corner:9.92,span:8.033,foot:[-8.49,28.113],x:10.946,half:9.17,
    exit:'20 Av & 86 St',tripods:3,ticket:2,mid:9.827,paired:[-25.631,-9.327]},
  B23:{id:'B23',title:'Bay 50 St',road:'Stillwell Av',street:'Bay 50 St',angle:-8.26,
    start:-84.887,end:-45.217,gate:-72.513,out:-1,platform:4.936,rise:9.634,
    corner:-24.91,span:5.59,foot:[-91.24,-66.45],x:10.775,half:9.291,
    exit:'Bay 50 St & Harway Av',tripods:3,mid:-78.845,interchange:false},
  B22:{id:'B22',title:'25 Av',road:'86 St',street:'25 Av',angle:-51.38,
    start:11.512,end:45.989,gate:32.736,out:1,platform:4.615,rise:9.034,
    corner:39.31,span:8.282,foot:[21.74,57.91],x:10.465,half:9.084,
    exit:'25 Av & 86 St',tripods:3,mid:39.825,interchange:false},
  B21:{id:'B21',title:'Bay Pkwy',road:'86 St',street:'Bay Pkwy',angle:-51.49,
    start:-27.6,end:23.867,gate:8.821,out:1,platform:4.748,rise:9.234,
    corner:10.52,span:11.054,foot:[-12.55,38.375],x:10.285,half:8.915,
    exit:'Bay Pkwy & 86 St',tripods:5,mid:16.351,interchange:true}
}
export const westHouse=(id:string):WestHouse|undefined=>westHouses[id as WestID]

function westSite(id:WestID,site:string,x:number,z:number,y:number):District{
  const p=westHouses[id],angle=p.angle*Math.PI/180
  const reserve:NonNullable<District['reserve']>=[]
  const reach=id==='B23'?[-128,143]:[-105,105]
  for(let v=reach[0];v<reach[1];v+=10){
    const u=v*Math.sin(angle),d=v*Math.cos(angle)
    const w=v>p.foot[0]-19&&v<p.foot[1]+19?20:15
    reserve.push([u-w,u+w,d-w,d+w])
  }
  // Both elevated yard leads occupy the east side, converging north
  // of Bay 50 St before they descend to the maintenance shops.
  if(id==='B23')reserve.push([4,56,-88,73],[6,33,71,103],[25,99,-56,-4])
  if(id==='B17'||id==='B15'||id==='B19')reserve.push([-32,31,p.corner-37,p.corner+33])
  if(p.annex)reserve.push([-21,27,p.annex.foot-22,p.annex.foot+29])
  return {site,x,z,street:y-p.rise,tracks:{[id]:{u:0,v:0,h:y,angle}},
    bounds:id==='B23'?[-42,84,-113,138]:id<'B20'?[-41,41,-104,104]:[-89,89,-84,87],reserve}
}
export const westSites=[
  westSite('B13','060',-363.046,10466.212,31.834),
  westSite('B14','061',-404.125,10983.544,28.134),
  westSite('B15','062',-461.905,11519.846,25.334),
  westSite('B17','064',-747.685,12836.372,22.334),
  westSite('B18','065',-894.962,13512.882,16.334),
  westSite('B19','066',-989.941,14129.221,18.034),
  westSite('B20','067',-688.977,14506.755,18.034),
  westSite('B23','070',525.927,16252.517,12.634),
  westSite('B22','069',267.476,15267.987,12.034),
  westSite('B21','068',-314.46,14804.613,13.334)
]

export function bay50Window(c:Course,d:number){
  if(c.line.code!=='NYCD')return false
  const v=(c.dir>0?c.length-d:d)-bay50.mark
  return v> -bay50.middle&&v<bay50.d15
}
export function bay50Power(c:Course,d:number,i:number){
  return i===(c.dir>0?2:0)&&bay50Window(c,d)
}
