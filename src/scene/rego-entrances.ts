import {regoHalf as half,regoRise as rise,regoRoof as roof,regoStreet as street,regoHeads} from '../nyc-rego-site.ts'
import type {Batch} from './geometry.ts'
import {avenue,type Axis,type Layout,type Room} from './hub-plan.ts'
import {at,box,run} from './hub-room.ts'
import {lobby,type Mouth} from './paid-halls.ts'
import {linkHall} from './hub-paid.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {streetFlight,pavement} from './ind-west-street.ts'
import {wayfinding} from './union-stairs.ts'
import {posters} from './windsor-hall.ts'
import {regoCurbs} from './rego-curbs.ts'

const flat=avenue(rise),ramp=stairRun(street-rise)
const band=0x4f7894,w=4.264
const names:Record<string,string>={
  G09:'67 Av',G10:'63 Dr–Rego Park',G11:'Woodhaven Blvd',G12:'Grand Av–Newtown',G13:'Elmhurst Av'
}
export const branches:Record<string,number[]>={
  G09:[-81.225,-74.047,77.923,72.181],
  G10:[-86.126,-88.612,-3.201,2.817,73.328,73.627],
  G11:[-25.042,-84.68,86.048,-36.72],
  G12:[0,0,126.517,122.071,148.012],
  G13:[0,-78.167,0,85.632,95.535]
}
export function aprons(state:Layout,b:Batch){
  const {id}=state.main
  for(const [i,s] of regoHeads[id].entries()){
    const entry=id==='G10'&&i<2?(i?'Forest Hills only':'Manhattan only'):'Manhattan & Forest Hills'
    pavement(state,b,flat,street,{name:names[id],routes:'MR',entry},[s],s.area)
  }
  regoCurbs(state,b)
}

// The underground entrances either rise directly from the public part
// of the hall, or connect to a sidewalk on the service road. These
// sidewalk chambers stay on the street tangent as the tracks curve.
export function entrances(state:Layout,b:Batch,axis:Axis){
  const {main}=state,{id}=main
  const above:Room[]=[],open:Mouth[]=[]
  const line=wayfinding(b,'Subway','MR')
  function link(q:Axis,x:number,v:number,u:number,d:number,title:string){
    linkHall(state,b,[
      at(q,v-w/2,x),at(q,v+w/2,x),[u,d+w/2],[u,d-w/2]
    ],rise,roof,wayfinding(b,'Exit '+title),line,band,Math.abs(d-v)>8)
  }
  // The two Woodhaven Blvd stairs are on different traffic islands.
  // The passage between them is on the unpaid side of N329.
  if(id==='G11'){
    const q=box(flat,-88.013,-22.068,20.217,25.14)
    const at=-28.762
    lobby(state,b,main,q,roof,{band,lights:[21.891,23.573],
      open:[{k:-1,d:at,w},{k:1,d:branches.G11[1],w},{k:1,d:branches.G11[3],w}]})
    run(state,b,flat,()=>posters(b,q.l,1,[-79.482,-56.322,-46.481]))
    open.push({k:1,d:at,w})
    link(axis,half,at,q.l,at,'Woodhaven Blvd')
  }
  for(const [i,s] of regoHeads[id].entries()){
    const cut=streetFlight(state,b,flat,s,street,roof,band)
    const v=branches[id][i]
    if(!v){above.push(cut);continue}
    const side=Math.sign(s.x)
    const inside=s.d-s.k*(ramp+2.18),back=s.d+s.k*.359
    const chamber=box(flat,inside-s.k*2.321,back,s.x-2.417,s.x+2.417)
    lobby(state,b,main,chamber,roof,{above:[cut],band,lights:[s.x-1.901,s.x+1.901],
      open:[{k:-side,d:inside,w}]})
    const corner=s.x-side*2.417
    if(id==='G11'&&(i===1||i===3))link(flat,25.14,v,corner,inside,s.street)
    else{
      open.push({k:side,d:v,w})
      link(axis,side*half,v,corner,inside,s.street)
    }
  }
  return {above,open}
}
