// The A gates and the separate airport fare line face the stainless booth.
// A passenger can walk between subway platforms on the paid side.
import type {BayContext} from './nyc-bay.ts'
import {drawBullet} from '../nyc-brand.ts'
import {plate,label,enamel,arrow} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {howardSite,bulk,stud,inside,gray,chrome,sky} from './outdoor-howard-layout.ts'
import {directions} from './outdoor-members.ts'

function booth(ctx:BayContext){
  const {b,north}=ctx,{at,cross,h}=howardSite(ctx)
  const d=at(.21),x=cross(.731)
  b.box('steel',d,x,h+.536,3.499,1.081,2.723,chrome)
  b.box('paint',d,x,h+2.95,3.544,.527,2.742,inside)
  b.box('steel',d,x,h+1.098,3.704,.127,2.908,chrome)
  for(const k of directions){
    const v=d+k*1.339
    b.box('glass',v,x,h+1.913,3.475,1.533,.071,sky)
    b.box('glass',d,x+k*1.692,h+1.913,.071,1.533,2.554,sky)
    for(const i of [-1,0,1]){
      b.box('steel',v,x+i*1.694,h+1.838,.083,1.781,.079,gray)
      b.box('chrome',d+i*1.329,x+k*1.689,h+1.899,.051,1.59,.045,gray)
    }
    b.box('rubber',v,x,h+1.332,.601,.28,.142,bulk)
    b.box('steel',v,x,h+1.21,.689,.072,.531,chrome)
    b.box('lamp',v,x,h+2.648,1.341,.068,.13,0xf2faef)
  }
  const key=plate(b,'outdoor-jfk-booth',512,112,(p,w,h)=>{
    p.fillStyle='#143d5a';p.fillRect(0,0,w,h)
    label(p,'Station Agent',256,60,66,467,'#fff','center')
  })
  flushPanel(b,key,d,x,h+2.943,1.827,.398,-north*1.376)
  b.box('rubber',d,x,h+1.48,.748,.5,.141,bulk)
  b.box('steel',d,x,h+1.219,.224,.433,.235,gray)
}

function gates(ctx:BayContext,k:number){
  const {b,north}=ctx,{at,cross,point,h}=howardSite(ctx)
  const d=at(-2.418),x=cross(k*4.891),front=-north,n=k>0?4:3
  const pitch=1.045,length=n*pitch
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*pitch
    b.box('steel',d,u,h+.061,.31,.126,1.34,gray)
    b.box('steel',d,u,h+.543,.221,.874,1.283,chrome)
    b.box('paint',d,u,h+1.047,.274,.187,1.355,0x39434a)
    b.box('steel',d+front*.388,u,h+1.346,.131,.603,.173,chrome)
    b.box('rubber',d+front*.481,u,h+1.424,.115,.313,.041,bulk)
    for(const y of [1.349,1.423,1.497])b.pole('strip',d+front*.506,u,h+y,.023,.049,
      k>0?0x59cc84:0xe0653a)
    b.box('rubber',d-front*.474,u,h+1.23,.169,.25,.097,0x1d282b)
    b.box('light',d-front*.523,u,h+1.248,.103,.117,.024,0x6bc3d4)
    if(!i)continue
    const m=u-pitch*.5
    for(const side of directions){
      const edge=m+side*.423
      b.pole('steel',d,edge,h+1.657,.039,1.346,chrome)
      b.box('glass',d,m+side*.195,h+.684,.391,.935,.055,sky)
      b.box('steel',d,m+side*.195,h+1.164,.391,.041,.059,gray)
      for(let j=0;j<5;j++){
        const a=(j:number)=>point(-2.418,(edge-side*.216*(1-Math.cos(j*Math.PI/10))-cross(0))*north,
          h+2.295+.216*Math.sin(j*Math.PI/10))
        b.rod('steel',a(j),a(j+1),.041,chrome)
      }
    }
    b.box('steel',d,m,h+2.513,.443,.081,.082,chrome)
  }
  const width=length+.33
  b.box('rubber',d,x,h+2.774,width,.454,.217,0x1d252b)
  for(const side of directions){
    const key=plate(b,'outdoor-jfk-gate-'+side,1280,166,(p,w,h)=>{
      enamel(p,w,h)
      if(side===1){
        label(p,'Entry',33,95,118,291)
        drawBullet(p,'A',432,93,66)
        label(p,'New York City Subway',546,96,68,w-572)
      }else{
        p.fillStyle='#bd241d';p.fillRect(10,22,269,144)
        label(p,'Exit',144,94,112,230,'#fff','center')
        arrow(p,376,94,46,0)
        label(p,'AirTrain JFK',496,92,108,w-538)
      }
    })
    flushPanel(b,key,d,x,h+2.771,width-.091,.408,side*north*.117)
  }
}

export function howardFares(ctx:BayContext){
  const {b,north}=ctx,{point,at,cross,h,room}=howardSite(ctx)
  booth(ctx)
  for(const k of directions)gates(ctx,k)
  const d=at(-2.418)
  for(const [u,v] of [[-8.39,-6.57],[-3.21,-1.48],[-1.48,-.118],[-.118,2.626],[7.129,8.393]]){
    const x=cross((u+v)/2)
    b.box('glass',d,x,h+1.104,v-u,2.169,.052,sky)
    for(const k of [u,v])b.pole('steel',d,cross(k),h+1.146,.061,2.279,chrome)
    b.box('steel',d,x,h+2.194,v-u,.084,.093,chrome)
  }
  const key=plate(b,'outdoor-jfk-airtrain-guide',1152,164,(p,w,h)=>{
    p.fillStyle='#237048';p.fillRect(0,0,w,h)
    arrow(p,74,81,52,1)
    label(p,'AirTrain JFK',161,82,122,w-199,'#fff')
  })
  const wall=at(5.857),x=cross(1.579)
  b.box('paint',wall,x,h+1.893,11.477,3.788,3.321,0xbfbdb4)
  b.box('steel',wall-1.695*north,x,h+3.857,11.527,.811,.175,chrome)
  for(let i=-8;i<=8;i++){
    const e=1.579+i*.641
    b.rod('rubber',point(4.152,e,h+3.818),point(3.978,e,h+3.818),.132,bulk)
  }
  const signs=[key,plate(b,'outdoor-jfk-machines',1152,164,(p,w,h)=>{
    p.fillStyle='#173549';p.fillRect(0,0,w,h)
    label(p,'Tickets',w/2,h/2,121,w*.86,'#f7f6ed','center')
  })]
  for(const [i,key] of signs.entries()){
    const u=x+(i?1:-1)*2.833
    flushPanel(b,key,wall,u,h+2.585,4.826,.691,-north*1.672)
  }
  for(let i=-4;i<=4;i++){
    const u=x+i*1.046
    b.box('steel',wall-north*1.881,u,h+1.051,.838,2.106,.591,gray)
    b.box('rubber',wall-north*2.174,u,h+1.513,.642,.618,.058,bulk)
    b.box('light',wall-north*2.21,u,h+1.513,.545,.441,.013,0x88bfc6)
    b.box('paint',wall-north*2.197,u,h+.879,.619,.32,.092,0x21373f)
    b.box('steel',wall-north*2.211,u,h+.67,.544,.079,.153,chrome)
  }
  // Tall glazed end bays and a continuous return at the escalator side.
  for(const s of directions){
    const x=cross(s*8.427)
    b.box('glass',at(2.918),x,h+1.306,.07,2.604,10.764,sky)
    for(let i=0;i<9;i++)b.box('steel',at(-2.419+i*1.338),x,h+1.323,.078,2.646,.089,gray)
    b.box('steel',at(2.918),x,h+2.645,.105,.103,10.719,chrome)
    b.box('paint',at(-8.44),x,h+2.29,.134,4.588,.171,stud)
  }
  return [room(-3.193,8.439,-8.541,8.541),
    ...directions.map(k=>room(-8.528,-8.35,k*8.341,k*8.537))]
}
