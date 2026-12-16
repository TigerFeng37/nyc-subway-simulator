// West 125th Street. Two end controls sit around the through concourse,
// with the platform elevators nearest the southern (N-26) fare line.
import {apolloHeads,apolloSite} from '../nyc-ind-harlem.ts'
import {type Batch,HALF,random} from './geometry.ts'
import {type Layout,position,local,roomFrame} from './hub-plan.ts'
import {run,blade,box} from './hub-room.ts'
import {cuts,wells,stationLifts} from './paid-wells.ts'
import type {Crossing} from './paid-station.ts'
import {track,mixed} from './mixed-station.ts'
import {paidHall} from './hub-paid.ts'
import {wayfinding} from './union-stairs.ts'
import {plate,label} from './union-signs.ts'
import {cross,flipped} from './broadway-local-plan.ts'
import {agent,bars,rotor} from './broadway-local-control.ts'
import {broadwayBlock} from './broadway-local-blocks.ts'
import {queensBank,vending,restroom} from './queens-fares.ts'
import {pilotGates,glassCabCut,glassStreetCar} from './fort-washington-fares.ts'
import {pavement,streetFlight,streetName,road} from './ind-west-street.ts'

const four=track(apolloSite,'A15','C'),deck=four.grid
// EL143 and EL144 differ by half an inch in the MTA register.
export const apolloMezz={...deck,h:deck.h+3.38455}
const m=apolloMezz,y=2.958,street=apolloSite.street,post=0x285444,strip=0x276050
const top=position(m,-48.41,-19.94),el142=roomFrame(top.u,top.v,m.h,apolloSite.tracks.A15.angle)
const well=glassCabCut(el142)
const routes='ABCD',title={name:'125 Street',routes,accessible:true}
const half=9.418,south=-49.941,north=95.287

// New sepia studies of the old elevated lines in the Harlem concourse.
// Thin deck girder, paired lattice columns and arch windows remain
// legible from the distant stair landings.
function el(b:Batch,night:boolean){
  return plate(b,'el125-'+night,936,464,(p,w,h)=>{
    const rng=random(night?198:125)
    const sky=night?'#9a8f7a':'#e8dcc0',iron='#382f27',steam='#f6e5c7'
    p.fillStyle=sky;p.fillRect(0,0,w,h)
    for(let i=-1;i<8;i++){
      const x=i*128,t=51+Math.floor(rng()*177)
      p.fillStyle=i%2?'#97866c':'#776b56';p.fillRect(x,t,129,405-t)
      p.fillStyle=iron;p.fillRect(x-4,t-3,135,13)
      for(let j=0;j<4;j++)for(let z=t+29;z<367;z+=49){
        p.fillStyle=night&&rng()>.54?steam:iron;p.fillRect(x+j*31+7,z,17,34)
        p.fillStyle='#9a8d77';p.fillRect(x+j*31+6,z+12,19,3)
      }
    }
    p.fillStyle=iron
    for(const x of [77,328,579,830]){
      p.fillRect(x,245,13,176);p.fillRect(x+38,245,13,176)
      for(let j=0;j<4;j++){
        const z=j*42+251
        p.strokeStyle=iron;p.lineWidth=7
        p.beginPath();p.moveTo(x,z);p.lineTo(x+44,z+42);p.moveTo(x+46,z);p.lineTo(x,z+42);p.stroke()
      }
      p.fillRect(x-38,241,126,14);p.fillRect(x-6,402,66,18)
    }
    p.fillRect(0,212,w,32);p.fillRect(0,190,w,7)
    for(let j=0;j<26;j++)p.fillRect(j*39,190,6,26)
    for(let j=0;j<4;j++){
      const d=j*189+Number(night)*48
      p.fillStyle=iron;p.fillRect(d,128,184,71);p.fillRect(d+16,119,151,12)
      p.fillStyle=steam
      for(let x=0;x<8;x++)p.fillRect(d+8+x*21.83,139,15,27)
    }
    p.fillStyle=iron;p.fillRect(0,427,w,37)
    label(p,night?'NINTH AVENUE EL':'125TH STREET  •  HARLEM',w*.5,446,23,w*.8,steam,'center')
    for(let i=0;i<13760;i++){
      p.fillStyle=i%2?'#f5dfc04f':'#22150430';p.fillRect(rng()*w,rng()*429,1+rng()*3,2)
    }
  })
}

function passage(state:Layout,b:Batch){
  const stairs=apolloHeads.map(s=>streetFlight(state,b,m,s,street,y,strip))
  const {holes}=cuts(state,m.h)
  const inRoom=(a:number,z:number)=>holes.filter(q=>{
    const d=local(m,position(q.axis,(q.a+q.z)/2,(q.l+q.r)/2)).d
    return d>=a&&d<z
  })
  const a=6.735,z=61.328
  paidHall(state,b,box(m,-70.715,a,-24.518,22.221),y,inRoom(-71,a),[...stairs.slice(2),well],
    [[2,-half,half]],[-22.431,-17.13,-12.628,-7.251,-2.416,2.416,7.251,12.628,17.13,20.536],strip)
  paidHall(state,b,box(m,a,z,-half,half),y,inRoom(a,z),[],
    [[-2,-half,half],[2,-half,half]],[-7.251,-2.416,2.416,7.251],strip)
  paidHall(state,b,box(m,z,129.369,-17.883,31.618),y,inRoom(z,130),stairs.slice(0,2),
    [[-2,-half,half]],[-15.127,-11.219,-7.251,-2.416,2.416,7.251,12.628,17.131,21.973,26.276,30.258],strip)
  for(const k of [-1,1]){
    bars(state,b,m,south,a,k*half,y,k)
    bars(state,b,m,z,north,k*half,y,k)
  }
  const line=cross(m,south,0,1)
  for(const k of [-1,1])bars(state,b,line,k<0?-half:6.34,k<0?-6.34:half,0,y,k)
  const s=position(m,south,0)
  pilotGates(state,b,flipped(roomFrame(s.u,s.v,m.h,apolloSite.tracks.A15.angle)),apolloHeads[2].street,
    routes,5,y,[-4,-1,0,3])
  agent(state,b,m,-52.662,-7.824,1)
  queensBank(state,b,m,north,-half+1.894,half,1,apolloHeads[0].street,routes,y,5)
  const wheel=position(m,north,-half+.947)
  rotor(state,b,roomFrame(wheel.u,wheel.v,m.h,apolloSite.tracks.A15.angle),apolloHeads[0].street,false,routes)
  agent(state,b,m,100.843,8.173,-1,true)
  vending(state,b,m,-38.186,-23.864,1,2)
  vending(state,b,m,-44.275,21.566,-1,2)
  vending(state,b,m,101.963,-17.221,1,1)
  restroom(state,b,m,-4.366,-24.497,1,'Women')
  restroom(state,b,m,-1.538,-24.497,1,'Men')
  run(state,b,m,()=>{
    for(const k of [-1,1]){
      for(let d=-43.231;d<91.75;d+=4.572){
        const x=k*3.283
        state.blocks.push(box(m,d-.179,d+.179,x-.176,x+.176))
        b.box('column',d,x,y/2,.152,y,.186,post)
        for(const t of [-1,1])b.box('column',d,x+t*.108,y/2,.064,y,.315,post)
        b.box('steel',d,x,.122,.351,.244,.362,0x736b58)
        b.box('column',d,x,y-.139,.453,.278,.415,post)
      }
      for(let i=0;i<4;i++){
        const d=12.62+i*13.579,x=k*(half-.113)
        b.box('steel',d,x,1.438,.139,1.561,3.267,0x555449)
        b.face(el(b,i%2===0),d,x-k*.079,1.438,3.087,1.435,-k*HALF)
      }
    }
    const southbound=wayfinding(b,'Exit 125 St|Elevator • 24-hour booth'),northbound=wayfinding(b,'Exit 127 St')
    for(let d=-44.277;d<95.17;d+=18.288)blade(b,d,.042,y,3.561,northbound,southbound)
  })
  stationLifts(state,b)
  glassStreetCar(state,b,el142,street,'EL142',streetName(b,title),'125 St')
}

function streetLevel(state:Layout,b:Batch){
  const top={...m,h:street},normal={...title,accessible:false}
  pavement(state,b,m,street,normal,[apolloHeads[0]],[89,134,-25.296,-7.737])
  pavement(state,b,m,street,normal,[apolloHeads[1]],[93,136,10.572,32.625])
  pavement(state,b,m,street,title,[apolloHeads[2],apolloHeads[4]],[-73,-4,-24.84,-10.323],[well])
  pavement(state,b,m,street,normal,[apolloHeads[3],apolloHeads[5]],[-73,-2,10.323,23.669])
  run(state,b,top,()=>{
    road(b,-96,83,10.323,[-37.282])
    road(b,83,156,7.734,[122.154])
    for(const k of [-1,1]){
      const x=k<0?-24.95:23.783
      broadwayBlock(state,b,top,-45.363,-76.315,x,x+13.57*k,k>0?17.25:21.28)
      broadwayBlock(state,b,top,-29.752,-3.868,x,x+16.49*k,k<0?17.52:24.935)
    }
  })
}
export const harlemExpress:Crossing={
  tracks:{A15:four},...mixed(apolloSite,[]),
  access(ctx,line){
    const up=ctx.deck.uptown,entry=up?'Uptown & The Bronx':'Downtown & Brooklyn'
    const bank=wells(ctx,line,m.h,y,entry,routes,undefined,'Exit 125 St')
    bank.ride(up?-38.45:-39.88,-1,up?'EL144':'EL143')
    for(const [d,k] of [[-26,-1],[-4,1],[21,-1],[47,1],[76,1]])
      wells(ctx,line,m.h,y,entry,routes,undefined,d<22?'Exit 125 St':'Exit 127 St').stairs(d,k,2.216)
  },
  parts:[
    {name:'125 St │ N-26 and N-25K',make:passage},
    {name:'125 St │ St Nicholas Avenue',make:streetLevel,show:p=>p.h>=m.h-.213}
  ]
}
