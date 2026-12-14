// 59 Street is unusual for both the vertical spacing and the transfer
// pattern. Broadway meets the local by four stairs and one escalator.
// Between it and the express tracks is a separate IRT transfer level.
import {lexingtonExpress} from '../nyc-services.ts'
import {serviceSeparation} from '../nyc-stacks.ts'
import {atBottom,landing,shaft,type Routewell} from './atlas-service-stairs.ts'
import {hallBounds,serviceHall} from './atlas-service-hall.ts'
import {sideFare} from './atlas-yorkville.ts'
import {registerLevel,registerStackPortal} from './atlas-levels.ts'
import {center} from './atlas-sas-layout.ts'
import {rect} from './atlas-deep-layout.ts'
import {plate,towardTransfer,transferFace} from './union-signs.ts'
import {badge,midtownFrieze} from './bmt-midtown-tile.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'

const middle=3.94,broadway=8,passage=10.25
const plans=new WeakMap<Batch,Routewell[]>()
const cross={at:32.22,width:3.554}

// Short eastward extension at the Broadway crossing. The playable
// change of service is on this landing, before the final turn to R11.
function broadwayTurn(ctx:BayContext){
  const {b,north:k,plan,deck}=ctx
  const d=deck.d+k*cross.at
  const edge=center(plan.left,plan.right)+k*8.941
  const out=(s:number)=>edge+k*s
  const floor=ctx.f+broadway,ceiling=floor+3.19
  const depth=5.776,half=cross.width/2,turn=2.817
  const tile=porcelain(b),green=0x234b41
  b.sweep(tile,d-half,d+half,[[edge,floor],[out(depth),floor,.64]],0xc4b8a5,3.6576)
  b.sweep('cement',d-half,d+half,[[edge,ceiling],[out(depth),ceiling,.53]],0xb8afa2,2.43)
  for(const j of [-1,1]){
    const side=d+j*half,run=j===-k?turn:depth
    for(let i=0;i<3;i++){
      const t=run/3
      b.box(tile,side,out(t*(i+.5)),floor+1.591,t+.013,3.19,.127,0xe7e2d8)
    }
    b.box('paint',side,out(run/2),floor+2.303,run,.151,.143,green)
    b.box('base',side,out(run/2),floor+.102,run,.204,.147,0x393936)
    b.box('steel',side,out(.011),floor+1.587,.17,3.174,.211,0x7d8179)
    b.rod('steel',b.coord(side-j*.175,out(.146),floor+.994),
      b.coord(side-j*.175,out(run-.073),floor+.994),.033,0xa3a5a0)
    for(const u of [.221,1.822,3.41,5.58]){
      if(u<run)b.box('steel',side-j*.103,out(u),floor+.96,.053,.053,.191,0x898988)
    }
  }
  for(const t of [.31,1.829,3.354,4.878]){
    b.box('column',d,out(t),ceiling-.071,.175,.154,cross.width,0x766e60)
    for(const j of [-1,1])b.box('lamp',d,out(t+j*.043),ceiling-.178,.061,.049,2.693,0xfff9eb)
  }
  b.sweep(tile,d-half,d+half,[[out(depth),floor,.53],[out(depth),ceiling,.68]],0xe3e0cf,1.829)
  const key=towardTransfer(b,'Queens & Downtown','NRW')
  const back=towardTransfer(b,'Lexington Avenue','456')
  b.box('rubber',d,out(.014),floor+2.418,.147,.457,3.405,0x181918)
  for(const j of [-1,1])b.box('column',d+j*1.358,out(.014),floor+2.836,.049,.712,.046,0x48504b)
  b.face(key,d,out(-.075),floor+2.418,3.372,.424,-k*HALF)
  b.face(back,d,out(.103),floor+2.418,3.372,.424,k*HALF)
  // A different threshold and a continuation arrow identify the turn.
  b.box('base',d,out(.118),floor+.003,.153,.006,3.406,0x625e55)
  const side=plate(b,'nyc-to-R11-turn',1344,218,transferFace('Queens & Downtown','NRW',1))
  b.face(side,d,out(depth-.043),floor+2.325,2.67,.421,-k*HALF)
  registerLevel(ctx,broadway,[rect(d-half+.379,d+half-.379,out(-.467),out(depth-.529))])
  registerStackPortal(ctx,broadway,rect(d-half,d+half,out(-2.03),out(depth)),'R11')
  // The final leg turns toward the BMT alignment under 60th Street.
  // Frieze and lettering use the same hand-built tiles as the R11 wall.
  const corner=d-k*half,end=corner-k*4.884,x=out((turn+depth)/2)
  const area=rect(corner,end,out(turn),out(depth))
  const {a,z,l,r}=area
  b.sweep(tile,a,z,[[l,floor],[r,floor]],0xc4b8a5,3.6576)
  b.sweep('cement',a,z,[[l,ceiling],[r,ceiling]],0xb8afa2,2.43)
  const trim=midtownFrieze(b,'R11')
  for(const sign of [-1,1]){
    const u=sign<0?l:r
    b.sweep(tile,a,z,[[u,floor,.64],[u,floor+1.521,1.029],[u,ceiling,.75]],0xfffced,1.829)
    b.sweep('base',a,z,[[u-sign*.016,floor],[u-sign*.016,floor+.197]],0x50483f)
    for(let i=0;i<3;i++){
      const at=a+(i+.5)*(z-a)/3
      b.face(trim,at,u-sign*.023,floor+2.385,(z-a)/3,.381,-sign*HALF)
      b.box('lamp',at,x+sign*.072,ceiling-.178,.093,.046,1.436,0xfffae8)
    }
  }
  b.box(tile,end,x,floor+1.593,r-l,3.19,.079,0xfffced)
  b.face(badge(b,'R11','LEXINGTON AVE.'),end+k*.063,x,floor+1.993,2.375,.406,k<0?0:Math.PI)
  registerLevel(ctx,broadway,[rect(corner+k*.5,end+k*.41,l+.34,r-.34)])
  registerStackPortal(ctx,broadway,area,'R11')
}

function decoration(ctx:BayContext){
  const {b,deck,north,f,plan}=ctx
  // An original set of coloured tile fields along the transfer walls.
  // The two halves of the mezzanine have different colour sequences.
  for(const k of [-1,1]){
    const side=k*north
    const key=mosaic(b,'629-inlay-'+k,1152,512,(p,w,h)=>{
      const tones=['#234989','#5aa8ad','#d79d47','#774176','#e04f45','#26685b','#d7b946']
      p.fillStyle=tones[k+2];p.fillRect(0,0,w,h)
      for(let i=0;i<14;i++){
        p.beginPath()
        p.arc(i*94,250+243*Math.sin(i+k),130-(i%5)*13,0,Math.PI*2)
        p.fillStyle=tones[(i*4+k+8)%7];p.fill()
        p.lineWidth=13;p.strokeStyle='#202e47';p.stroke()
      }
      for(let i=0;i<4;i++){
        p.beginPath();p.moveTo(0,96+i*32)
        p.bezierCurveTo(625,750,595,-132,1152,195+i*32)
        p.strokeStyle=tones[(i+3)%7];p.lineWidth=22;p.stroke()
      }
    },8,'atlas-')
    const x=center(plan.left,plan.right)
    for(const [at,h] of [[3.6,middle],[15.4,middle],[41.8,middle],[24.2,broadway],[46.1,broadway]]){
      const u=x+side*(h===middle?8.231:8.877)
      b.face(key,deck.d+north*at,u,f+h+1.432,5.72,2.55,-side*HALF)
    }
  }
}

export function fiftyNinth(ctx:BayContext){
  const {b,deck,north,plan,id}=ctx
  const {uptown,inward:s}=deck
  const x=(s>0?deck.right:deck.left)-s*1.224
  const bottom=atBottom(ctx),local=serviceSeparation(id)
  const title=uptown?'Uptown & The Bronx':'Downtown & Brooklyn'
  const wells=plans.get(b)??[]
  plans.set(b,wells)
  const express=shaft(ctx,x,-39,1,1.753,0,local,[title,'6',true],
    ['No Entry',''],uptown?'ES211':'ES212')
  const transfer=shaft(ctx,x,-.411,-1,1.738,middle,local,[title,'6',true],
    ['No Entry',''],uptown?'ES213':'ES214')
  const south=shaft(ctx,x,17.24,1,2.103,0,middle,['Lexington Av Local','6'],[title,'45'])
  const northEnd=shaft(ctx,x,35,-1,2.103,0,middle,['Broadway Line','NRW'],[title,'45'])
  const stairs=shaft(ctx,x,22,-1,2.09,broadway,local,[title,'6',true],['Broadway Line','NRW'])
  const far=shaft(ctx,x,44,1,2.09,broadway,local,[title,'6',true],['Broadway Line','NRW'])
  wells.push(express,transfer,south,northEnd,stairs,far)
  if(!uptown)wells.push(shaft(ctx,x,61,1,1.741,broadway,local,['Downtown','6',true],['No Entry',''],'ES215'))
  // A fragment of the proposed separate 59 Street east-west crossing
  // survives as an underpass between the two local platforms.
  const opposite=uptown?'Downtown':'Uptown'
  wells.push(shaft(ctx,x,-66,1,2.083,passage,local,[title,'6'],[opposite,'6'],undefined,3.051,false))
  if(!bottom){
    sideFare(ctx,32.84,'60 St & Lexington Av',11.7)
    sideFare(ctx,-56.71,'59 St & Lexington Av',6.68)
    return
  }
  // The original passage selectors remain usable on the transfer floors.
  // Walking through those landings instead reaches the rails themselves.
  registerStackPortal(ctx,middle,landing(south,false),'629-6')
  registerStackPortal(ctx,middle,landing(northEnd,false),'R11')
  registerStackPortal(ctx,broadway,landing(stairs,true),'629-4')
  registerStackPortal(ctx,broadway,landing(far,true),'R11')
  if(lexingtonExpress(b.course.line.code.slice(3)))registerStackPortal(ctx,local,landing(express,false),'629-6')
  if(!deck.opposite)return
  const mid=center(plan.left,plan.right)
  for(const [offset,side,dir] of [[22.786,-1,1],[30.571,1,-1],[42.331,-1,1]]){
    wells.push(shaft(ctx,mid+side*north*1.646,offset,dir,1.989,middle,broadway,
      ['Broadway Line','NRW'],['Lexington Av Express','45']))
  }
  broadwayTurn(ctx)
  serviceHall(ctx,middle,3.19,hallBounds(ctx,-16.4,53,8.302),wells)
  serviceHall(ctx,broadway,3.19,hallBounds(ctx,13.58,59.8,8.941),wells,[],[{...cross,side:north}])
  serviceHall(ctx,passage,3.051,hallBounds(ctx,-74.8,-57.3,7.883),wells)
  decoration(ctx)
}
