// Passenger entrances on the east and west sidewalks of St Nicholas
// Avenue, Frederick Douglass Boulevard and Central Park West, projected
// to the tangent at each platform midpoint.
import {indSite,outside,type Head} from './nyc-ind-west.ts'

export const harlemIds=['A10','A11','A14','A16','A17'] as const
export type Harlem=typeof harlemIds[number]
type Reach={a:number;z:number;l:number;r:number;heads:number[]}
type Control={d:number;k:number;w:number;low:number;high:number;reach:number;exit:string;
  counters:number;booth?:boolean;machines?:number;rotors?:number}

const cr=(a:number,z:number,l:number,r:number,...heads:number[]):Reach=>({a,z,l,r,heads})
const edges:Record<Harlem,Reach[]>={
  A10:[cr(-67,-28,-23.532,-8.61,0),cr(-132,-92,9.71,25.428,1),cr(-138,-93,-30.626,-9.71,2)],
  A11:[cr(3,74,-26.87,-9.53,0,1,4,5),cr(31,73,9.53,25.912,2,3)],
  A14:[cr(54,101,-25.636,-12.362,0),cr(52,97,12.362,25.48,1),cr(-106,-43,12.362,29.916,2,4,5),
    cr(-93,-38,-24.816,-12.362,3)],
  A16:[cr(-95,-36,-31.558,-10.433,0,2),cr(-93,-37,10.433,34.271,1,3)],
  A17:[cr(20,65,-37.711,-10.23,0),cr(-71,-32,-26.14,-10.23,1),cr(-63,-24,10.23,26.711,2)]
}
function district(id:Harlem,site:string,x:number,z:number,u:number,v:number,angle:number,h:number,street:number){
  const district=indSite(id,site,x,z,u,v,angle,h,street,edges[id].map(q=>[q.a,q.z,q.l,q.r]))
  district.cutPavement=true
  return district
}
export const harlemSites={
  A10:district('A10','149',4226.648,-11253.267,-10.115,36.231,-.10721,42.134,49.4),
  A11:district('A11','150',4089.831,-10640.66,1.883,8.454,.27052,33.834,41.1),
  A14:district('A14','152',3572.339,-9233.475,-6.996,-17.468,.33867,3.734,11),
  A16:district('A16','154',2962.23,-7805.941,-9.834,-18.142,.50544,3.734,11),
  A17:district('A17','155',2685.644,-7306.497,-14.295,-24.674,.50530,6.524,13.757)
}
const avenue='St Nicholas Av',one='161 St & Amsterdam Av',five='155 St & '+avenue
const park='137 St & '+avenue,south='135 St & '+avenue,blvd='116 St & Frederick Douglass Blvd'
const central='109 St & Central Park West',circle='110 St & Central Park West'
const heads:Record<Harlem,Head[]>={
  A10:[
    outside(-52.71,-12.49,-1,'162 St & Amsterdam Av',2.516,false,true),
    outside(-119.53,19.83,-1,one),outside(-125.82,-24.92,-1,'161 St & '+avenue)
  ],
  A11:[
    outside(61.31,-13.68,1,five),outside(55.34,-21.29,1,five),
    outside(55.99,14.15,1,five),outside(44.85,21.31,-1,five),
    outside(26.57,-21.47,-1,five),outside(17.67,-13.81,-1,five)
  ],
  A14:[
    outside(86.39,-16.74,1,park),outside(81.58,18.74,1,park),
    outside(-55.08,23.27,1,south),outside(-77.08,-17.3,-1,south),
    outside(-89.42,23.77,-1,south),outside(-95.4,18.113,-1,south)
  ],
  A16:[
    outside(-48.88,-27.08,1,blvd),outside(-48.77,22.71,1,blvd),
    outside(-83.87,-15.26,-1,blvd),outside(-77.42,29.84,-1,blvd)
  ],
  A17:[outside(44.31,-33.2,1,circle),outside(-58.45,-21.14,-1,central),
    outside(-39.94,14.68,1,central)]
}

const controls:Partial<Record<Harlem,Control[]>>={
  A14:[
    {d:65.126,k:-1,w:2.482,low:60.291,high:91.316,reach:0,exit:park,counters:0,rotors:1},
    {d:60.146,k:1,w:4.431,low:55.281,high:86.681,reach:1,exit:park,counters:0,rotors:2,machines:1},
    {d:-55.346,k:-1,w:10.58,low:-85.622,high:-46.336,reach:3,exit:south,counters:3,booth:true,machines:1},
    {d:-56.401,k:1,w:10.58,low:-101.591,high:-45.383,reach:2,exit:south,counters:3,booth:true,machines:1}
  ],
  A16:[
    {d:-56.876,k:-1,w:10.586,low:-88.28,high:-43.196,reach:0,exit:blvd,counters:3,booth:true,machines:1},
    {d:-61.141,k:1,w:10.586,low:-82.769,high:-43.29,reach:1,exit:blvd,counters:3,machines:1}
  ],
  A17:[{d:41.931,k:-1,w:10.523,low:25.617,high:51.716,reach:0,exit:circle,counters:3,machines:1}]
}
const names={A10:'163 Street–Amsterdam Av',A11:'155 Street',A14:'135 Street',A16:'116 Street',A17:'Cathedral Pkwy–110 Street'}
const trim={A10:0xbaa351,A11:0xae8739,A14:0x255542,A16:0x1c4778,A17:0x324962}
export function details(id:Harlem){
  const site=harlemSites[id],routes=id==='A10'||id==='A11'?'C':'BC',street=site.street
  return {id,site,routes,street,name:names[id],modern:id==='A10'||id==='A17',tint:trim[id],
    heads:heads[id],edges:edges[id],controls:controls[id]??[]}
}

export const apolloSite=indSite('A15','153',3176.397,-8477.267,-2.041,-5.513,.542737,1.234,8.864,
  [[89,134,-25.296,-7.737],[93,136,10.572,32.625],[-73,-4,-24.84,-10.323],[-73,-2,10.323,23.669]])
apolloSite.cutPavement=true
const north='127 St & '+avenue,main='125 St & '+avenue
export const apolloHeads=[outside(116.97,-9.43,1,north),outside(121.81,27,1,north),
  outside(-15.1,-15.3,1,main),outside(-14.63,12.41,1,main),
  outside(-61.29,-13.96,-1,main),outside(-60.93,14.65,-1,main)]
