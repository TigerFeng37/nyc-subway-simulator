// Paid 42 Street lobby. The old Lexington alignment intersects the
// station house obliquely. Fit one continuous floor to the diagonal
// stair openings, the shuttle hall and both banks of 7 escalators.
import type {Batch} from './geometry.ts'
import {street,type Room} from './hub-plan.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {exitSign} from './union-signs.ts'
import {fareControl} from './fare-control.ts'
import {at,blade,block,box,line,near,run,skin,strip,wall,type XY} from './hub-room.ts'
import {diagonal,lift,sevenNorth,shuttleNorth,threshold,type Plan} from './grand-plan.ts'
import {landingHole} from './grand-machines.ts'
import {upperRoof} from './grand-access.ts'

const xl=-15.641,xr=15.641,ds=-83,dn=83
const vs=-20.63,vn=16.58,xmin=-56.72,xmax=43.39
const nh=shuttleNorth+5.044,sh=shuttleNorth-5.044
const bronze=0x76644b
const gateNames:Record<number,[string,number,number][]> = {
  2:[['Park Av & E 42 St',7,10.937],['Lexington Av • Chanin Building',4,7.81]],
  8:[['Lexington Av & E 42 St',11,13.193],['Chrysler Building',4,7.81]],
  10:[['Grand Central Terminal',16,18.241],['Metro-North & LIRR',8,10.977]]
}

function perimeter(state:Plan,b:Batch,points:XY[]){
  const ref=state.lines.get('631')!.ctx[0]
  for(const [i,p] of points.entries()){
    const z=points[(i+1)%points.length]
    if(i===13)continue
    const doors=gateNames[i]
    if(!doors){
      wall(state,b,p,z,0,upperRoof,i===12||i===14?bronze:0x485e5b)
      continue
    }
    line(state,b,p,z,0,(len,axis)=>{
      const spare=(len-doors.reduce((n,g)=>n+g[2],0))/(doors.length+1)
      let d=0
      for(const [street,lanes,width] of doors){
        wall(state,b,at(axis,d,0),at(axis,d+spare,0),0,upperRoof,0x485e5b)
        d+=spare
        fareControl({...ref,b,f:0,y:upperRoof},{a:d,z:d+width,x:0,s:-1,street,lanes,upper:true})
        d+=width
      }
      wall(state,b,at(axis,d,0),z,0,upperRoof,0x485e5b)
    })
  }
}

function westPassage(state:Plan,b:Batch){
  const axis=street(0)
  run(state,b,axis,()=>{
    const s=wayfinding(b,'42 St Shuttle • Times Square','S')
    const east=wayfinding(b,'Lexington Avenue & Flushing Lines','4567')
    for(const k of [-1,1]){
      const x=-shuttleNorth+k*4.962
      b.box('base',(threshold+xmin)/2,x,.264,.107,.519,xmin-threshold,0x514945)
      b.box('steel',(threshold+xmin)/2,x,.526,.126,.056,xmin-threshold,0xa49268)
      for(let u=threshold+1.043;u<xmin;u+=4.572){
        b.box('column',u,x,upperRoof/2,.243,upperRoof,.386,0x786c58)
        b.box('base',u,x,.198,.314,.396,.454,0x504841)
        b.box('steel',u,x,upperRoof-.273,.332,.541,.488,0x908069)
      }
    }
    for(let u=threshold+1.043;u<xmin;u+=4.572){
      b.box('base',u,-shuttleNorth,upperRoof-.139,10.058,.278,.385,0x817965)
      b.box('steel',u,-shuttleNorth,upperRoof-.284,10.06,.043,.403,0x989281)
    }
    for(const x of [-2.561,0,2.561])strip(b,threshold,xmin,x-shuttleNorth,upperRoof-.305,true)
    for(const u of [-104.16,-85.67,-65.95])blade(b,u,-shuttleNorth,upperRoof-.311,3.565,east,s)
  })
}

function piers(state:Plan,b:Batch,holes:Room[]){
  const axis=diagonal(0)
  run(state,b,axis,()=>{
    for(let i=-13;i<=13;i++){
      const d=i*6.096
      b.box('base',d,0,upperRoof-.129,xr-xl,.258,.312,0x999287)
      for(const x of [-12.807,-3.931,3.931,12.807]){
        const [u,v]=at(axis,d,x)
        if(holes.some(q=>near(q,{u,v,h:0},.895))||Math.abs(v-shuttleNorth)<2.822)continue
        b.box('column',d,x,upperRoof/2,.493,upperRoof,.528,0x38564e)
        b.box('base',d,x,.225,.625,.45,.631,0x534f49)
        b.box('steel',d,x,.479,.578,.088,.591,0xbaaa89)
        b.box('column',d,x,upperRoof-.314,.718,.264,.771,0x374a45)
        b.box('steel',d,x,upperRoof-.477,.674,.045,.687,0xb2a17e)
        for(const k of [-1,1])b.box('base',d,x+k*.25,1.667,.038,2.291,.399,0x374942)
        block(state,box(axis,d-.296,d+.296,x-.296,x+.296))
      }
    }
    for(const x of [-11.065,-3.918,0,3.918,11.065])strip(b,ds,dn,x,upperRoof-.29)
    for(const d of [-61.365,-35.947,21.567,55.414]){
      blade(b,d,0,upperRoof-.481,3.524,
        d>0?exitSign(b,'Lexington Av & E 42 St'):wayfinding(b,'Grand Central Terminal','S7'),
        d<0?exitSign(b,'Park Av & E 42 St'):wayfinding(b,'Grand Central Terminal','S7'))
    }
  })
}

export function grandLobby(state:Plan,b:Batch){
  const axis=diagonal(0),cross=street(0)
  const edge=(v:number,x:number):XY=>[axis.u+((v-axis.v)*axis.s+x)/axis.c,v]
  const points:XY[]=[
    [xmin,vs],edge(vs,xl),at(axis,ds,xl),at(axis,ds,xr),edge(vs,xr),
    [xmax,vs],[xmax,vn],edge(vn,xr),at(axis,dn,xr),at(axis,dn,xl),
    edge(vn,xl),[xmin,vn],[xmin,nh],[threshold,nh],[threshold,sh],[xmin,sh]
  ]
  state.rooms.push(box(axis,ds,dn,xl,xr),box(cross,xmin,xmax,-vn,-vs),
    box(cross,threshold-.41,xmin+.516,-nh,-sh))
  const holes:Room[]=[]
  for(const line of state.lines.values()){
    for(const q of line.flights)if(q.to===0){
      const opening=landingHole(q,line.axis,0)
      holes.push(opening)
      block(state,opening,q.lift?0:.251)
    }
  }
  skin(state,b,points,0,holes)
  skin(state,b,points,upperRoof,[],true)
  perimeter(state,b,points)
  westPassage(state,b)
  piers(state,b,holes)
  run(state,b,cross,()=>{
    const ref=state.lines.get('723')!.ctx[0]
    const local=accessBay(b,0,0,0,upperRoof,1,ref.labels,ref.plan.site.post,false,false,false,true)
    local.elevator(lift,-1,'EL244',-sevenNorth,2.26,2.41,'Flushing Line',true)
    for(const x of [-13.632,-6.772,-.29,6.73,15.841]){
      strip(b,xmin-.085,edge(-x,xl)[0],x,upperRoof-.299)
      strip(b,edge(-x,xr)[0],xmax-.073,x,upperRoof-.299)
    }
    const s=wayfinding(b,'Times Square','S'),lex=wayfinding(b,'Lexington Avenue','456')
    blade(b,-51.596,-shuttleNorth,upperRoof-.411,3.253,lex,s)
    blade(b,-26.254,-shuttleNorth,upperRoof-.411,3.253,lex,s)
    blade(b,-21.862,9.072,upperRoof-.309,2.967,lex,wayfinding(b,'Flushing Line','7','',true))
    blade(b,14.572,11.942,upperRoof-.318,3.025,wayfinding(b,'Flushing Line','7','',true),lex)
  })
}
