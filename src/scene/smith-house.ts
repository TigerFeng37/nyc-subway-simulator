// Glazing at the intermediate turn and the ground-level paid area.
// This is an original compass and soundings pattern inspired by the
// marine subject of Alyson Shotz's entry mosaic.
import {PI,HALF,random,type Batch} from './geometry.ts'
import {gateArrow,plate} from './union-signs.ts'
import {type Layout,type Axis,roomFrame} from './hub-plan.ts'
import {at,run,box,line,skin,strip,type XY} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {turnstiles,fence,autoGate,ticketMachine} from './bergen-control.ts'
import {helpPoint} from './nyc-furniture.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {hood,lowerRun,upperRun,smithPlan,lobby,door,threshold,approach} from './smith-plan.ts'

const frame=0x496467,steel=0xbabcb6,white=0xf3efe4

function sounding(b:Batch){
  return plate(b,'smith-maritime',1280,384,(p,w,h)=>{
    const rng=random(173329)
    const g=p.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#112248');g.addColorStop(.48,'#292866');g.addColorStop(1,'#163f64')
    p.fillStyle=g;p.fillRect(0,0,w,h)
    p.strokeStyle='#9cadb9';p.lineWidth=1.43
    for(const [x,y] of [[173,91],[944,362],[1218,56]]){
      for(const r of [72,133,161]){
        p.beginPath();p.arc(x,y,r,0,2*PI);p.stroke()
      }
      for(let i=0;i<48;i++){
        const a=i*PI/24
        p.beginPath();p.moveTo(x+Math.sin(a)*12,y+Math.cos(a)*12)
        const n=i%4===0?w:143
        p.lineTo(x+Math.sin(a)*n,y+Math.cos(a)*n);p.stroke()
      }
    }
    p.font='16px serif';p.fillStyle='#c3c9cd'
    for(let i=0;i<168;i++)p.fillText(String(1+Math.floor(rng()*33)),rng()*w,rng()*h)
    for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){
      p.fillStyle='#010b2866';p.fillRect(x,y,.82,8);p.fillRect(x,y,8,.9)
      p.fillStyle='rgba(207,246,232,'+rng()*.14+')';p.fillRect(x+.8,y+.8,7,7)
    }
  })
}

function windowWall(state:Layout,b:Batch,l:XY,r:XY,h:number){
  line(state,b,l,r,h,n=>{
    const count=Math.max(1,Math.ceil(n/1.128))
    b.box('column',n/2,0,.261,.146,.523,n,frame)
    b.box('glass',n/2,0,1.678,.047,2.42,n,0xc1d6d8)
    b.box('steel',n/2,0,2.838,.159,.251,n,steel)
    for(let j=0;j<=count;j++)
      b.box('steel',n*j/count,0,1.484,.162,2.976,.125,steel)
    for(let i=0;i<10;i++){
      const y=.583+i*.236
      b.box('steel',n/2,.088,y,.082,.083,n,steel)
      b.box('paint',n/2,.145,y+.029,.077,.022,n,0xd9ddd9)
    }
    for(const h of [.613,1.417,2.227])b.box('column',n/2,0,h,.174,.121,n,frame)
  })
}

export function smithTurn(state:Layout,b:Batch,q:Axis){
  const a=upperRun,z=a+2*hood
  state.rooms.push(box(q,a-.36,z,-hood,hood+.362))
  const x=at(q,a,-hood),y=at(q,z,-hood),v=at(q,z,hood)
  windowWall(state,b,x,y,q.h)
  windowWall(state,b,y,v,q.h)
  run(state,b,q,()=>{
    b.box('cement',a+hood,0,-.17,2*hood,.34,2*hood,0x95948b)
    b.box('steel',a+hood,0,2.972,2*hood+.277,.245,2*hood+.193,steel)
    for(const x of [-2.791,-.929,.929,2.791])strip(b,a+.246,z-.116,x,2.788)
    for(const d of [a+.557,a+hood,z-.328])b.box('column',d,0,2.814,hood*2,.143,.149,frame)
    b.box('paint',a+.708,-2.52,.012,1.669,.026,1.12,0xf0c235)
    b.box('paint',z-1.242,hood-.732,.012,1.681,.026,1.22,0xe2b633)
    for(const k of [-1,1]){
      const u=k*1.84
      b.box('rubber',z-.168,u,2.036,2.412,.378,.098,0x292c2c)
      flushPanel(b,gateArrow(b,'Smith St & 9 St',1,false),z-.168,u,2.036,2.375,.349,-.059)
    }
  })
}

// Continue through a splayed landing to a narrow level house aligned to
// Ninth Street. Its doors, awning and pavement steps remain part of the
// outdoor scene. The four-stile array is inside the headhouse.
export function smithFare(state:Layout,b:Batch){
  const {low,house,base,ctx}=smithPlan(state.main)
  const points=[at(low,lowerRun,-hood),at(low,lowerRun,hood),at(low,lowerRun+5.26,hood),
    at(house,0,4.731),at(house,0,-4.731)]
  // Keep the full comb plate clear at the oblique meeting with the
  // glass wall. The side setback belongs to the end of that wall only.
  state.rooms.push(box(low,lowerRun-.378,lowerRun+1.928,-hood,hood))
  convex(state,points,base,[0,3])
  skin(state,b,points,base);skin(state,b,points,base+2.988,[],true)
  windowWall(state,b,points[1],points[2],base)
  windowWall(state,b,points[4],points[0],base)
  const mural=sounding(b)
  line(state,b,points[2],points[3],base,n=>{
    b.box('column',n/2,0,1.481,.202,2.962,n,frame)
    b.face(mural,n/2,-.117,1.494,n-.014,2.859,-HALF)
    strip(b,.143,n-.158,-.642,2.837)
  })
  run(state,b,low,()=>{
    for(const x of [2.719,.281,-2.157])strip(b,lowerRun+.224,lowerRun+(x>0?5.029:3.547),x,2.88)
    b.box('paint',lowerRun+.74,-2.527,.013,1.762,.027,1.095,0xe9b72e)
  })
  const front=roomFrame(house.u,house.v,base,Math.atan2(house.s,house.c)+HALF)
  const gate=2.796,end=Math.hypot(lobby-door,threshold-approach)
  state.rooms.push(box(house,-.388,gate-.91,-4.651,4.651))
  run(state,b,front,()=>{
    const x=-gate
    fence(b,-4.731,-3.212,x,-1)
    fence(b,-3.212,-1.936,x,-1,true)
    turnstiles(b,-1.794,x,-1,4)
    autoGate(b,2.579,x,-1)
    fence(b,3.222,4.731,x,-1)
    helpPoint(b,3.871,x+.294,0,-1)
    ticketMachine(b,4.377,x-1.826,1)
    booth({...ctx,b},-2.969,x-2.451,1,0,'N536')
    b.box('rubber',0,x+.856,2.441,.081,.4,2.933,0x1e2628)
    b.face(wayfinding(b,'Exit Smith St & 9 St'),0,x+.902,2.441,2.92,.39,HALF)
    b.face(wayfinding(b,'Trains','FG'),0,x+.811,2.441,2.92,.39,-HALF)
    for(const k of [-1,1]){
      b.box('steel',k*1.122,x+.856,2.831,.041,.381,.038,steel)
      b.box('base',k*4.471,-end+.108,1.481,.171,2.958,.611,white)
    }
    b.face(mural,0,-end+.068,2.631,8.366,.733,HALF)
  })
}
