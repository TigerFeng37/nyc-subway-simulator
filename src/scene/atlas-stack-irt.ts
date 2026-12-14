import {levelRise} from '../nyc-grades.ts'
import {PI,HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {center} from './atlas-sas-layout.ts'
import {bank,bankLength,hall} from './atlas-stack-bank.ts'
import {recess} from './atlas-stack-wings.ts'
import {harlemPanel} from './atlas-stack-ceramic.ts'
import {booth} from './atlas-stack-gates.ts'
import {link} from './atlas-stack-stairs.ts'
import {registerLevel,registerStackPortal} from './atlas-levels.ts'
import {porcelain} from './bmt-ceramic.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {towardTransfer} from './union-signs.ts'

const height=4.124,iron=0x393c3a

function lift(ctx:BayContext,x:number,offset:number,code:string,dir=1){
  const {f,y,labels,north,deck,b}=ctx
  const q=accessBay(b,deck.d,x,f,y,north,labels,ctx.plan.site.post)
  q.elevator(offset,dir,code,0,2.229,2.412)
  ctx.openings.push(q.openings[0])
}

// The elevators rise through a shared set of shaft corners. On the
// upper concourse the sign at the door faces out into the paid space.
function mezzLift(ctx:BayContext,x:number,offset:number,code:string,dir=1){
  const {b,f,deck,north}=ctx
  const at=deck.d+north*offset,low=f+height
  const front=at-dir*north*1.206
  const yaw=dir*north>0?0:PI
  const door=(u:number)=>front-dir*north*u
  b.box('steel',at,x,low+1.572,2.229,3.144,2.412,0x878987)
  b.box('base',door(.013),x,low+1.119,1.537,2.238,.066,iron)
  for(const s of [-1,1]){
    b.box('steel',door(.057),x+s*.362,low+1.101,.712,2.202,.042,0xb3b4b1)
    b.box('glass',door(.083),x+s*.361,low+1.671,.305,.637,.033,0x444c49)
    b.box('rubber',door(.081),x+s*.914,low+1.193,.118,.284,.036,iron)
    b.box('light',door(.111),x+s*.916,low+1.257,.053,.036,.024,0xe8d395)
  }
  const key=wayfinding(b,'To both platforms','',code)
  b.box('column',door(.066),x,low+2.521,2.101,.482,.129,iron)
  b.face(key,door(.136),x,low+2.521,2.07,.451,yaw)
  registerLevel(ctx,height,[],[rect(at-1.206,at+1.206,x-1.117,x+1.117)])
}

function down(ctx:BayContext,d:number,x:number,dir:number,routes:string,title:string){
  const {b,f}=ctx
  const p=d+dir*.537
  const y=f+height+2.539
  b.box('column',p,x,y,2.189,.499,.114,iron)
  b.face(wayfinding(b,title,routes,'',true),p+dir*.064,x,y,2.155,.473,dir>0?PI:0)
  for(const k of [-1,1])b.box('steel',p,x+k*.889,y+.329,.042,.658,.046,0x767774)
}

// NYC DCP East Harlem FEIS 14-49, Figure 14-25. PL1/2 through PL9/10
// connect the two islands. Only P2, P3 and P4 reach the fare controls.
// The upper landings are two distinct rooms separated by the public area.
function harlem(ctx:BayContext){
  const {deck,north}=ctx
  const lower=deck.level===1,x=center(deck.left,deck.right)
  for(const p of [-62.8,-41.925,1.633,39.836,60.6]){
    link(ctx,p,p<0?1:-1,2.016,x,[lower?'The Bronx':'Downtown & Brooklyn','456'])
  }
  lift(ctx,x,10.86,'EL126',-1)
  if(lower)return
  const street='125 Street & Lexington Av'
  const south=bank(ctx,x,0,-24.61,1,height,[2.172],street)
  const central=bank(ctx,x,0,-13.585,-1,height,[2.172],street)
  const last=bank(ctx,x,0,14.88,-1,height,[2.164],street)
  hall(ctx,height,-24.61,-13.585,x-4.406,x+4.406,[south],[central],
    {side:-north,street,lanes:8,highExit:true})
  hall(ctx,height,7.45,14.88,x-4.201,x+4.201,[],[last],
    {side:north,street,lanes:4,highExit:true,lift:'EL125'})
  harlemPanel(ctx,deck.d-north*19.115,x+north*4.406,north,height)
  booth(ctx,deck.d-north*19.115,x-north*8.632,north,ctx.f+height,'R258')
  mezzLift(ctx,x,10.86,'EL126',-1)
  down(ctx,south.to,x,north,'456','To trains')
  down(ctx,central.to,x,-north,'456','To trains')
  down(ctx,last.to,x,-north,'456','To trains')
}

function utica(ctx:BayContext){
  const {deck,north}=ctx
  const lower=deck.level===1,x=center(deck.left,deck.right)
  for(const p of [-64.411,-18.139]){
    link(ctx,p,p< -40?1:-1,1.891,x,[lower?'New Lots Av':'Manhattan',lower?'3':'34'])
  }
  lift(ctx,x,-40.577,'EL323')
  if(lower)return
  const street='Utica Av & Eastern Pkwy'
  const east=bank(ctx,x,0,-46.41,1,height,[1.964],street)
  const centerStair=bank(ctx,x,0,-35.011,-1,height,[1.964],street)
  hall(ctx,height,-46.41,-35.011,x-4.128,x+4.128,[east],[centerStair],
    {side:north,street,lift:'EL322'})
  mezzLift(ctx,x,-40.577,'EL323')
  down(ctx,east.to,x,north,'34','To trains')
  down(ctx,centerStair.to,x,-north,'34','To trains')
  // The wider stair on the upper platform at the Schenectady end is
  // separate from the two eastern wells and the accessible exit.
  const west=bank(ctx,x,0,75.48,1,height,[2.753],'Schenectady Av')
  hall(ctx,height,75.48,85.735,x-3.515,x+3.515,[west],[],{dir:1,street:'Schenectady Av'})
  down(ctx,west.to,x,north,'34','To trains')
}

// Behind the change-of-service prompt the approach continues into a
// dogleg. Its blind return hides the seam with the separate 4/5 or R
// scene. The eye sees the next bay even at the last walkable point.
function bend(ctx:BayContext,d:number,x:number,h:number,w:number,side:boolean){
  const {b,north,deck}=ctx
  const steel=0x3b4b4d,tile=porcelain(b)
  const point=(u:number,v:number)=>side?[d+north*v,x+deck.inward*u]:[d+north*u,x+deck.inward*v]
  const box=(key:string,u:number,v:number,y:number,length:number,width:number,t:number,col:number)=>{
    const [at,edge]=point(u,v)
    b.box(key,at,edge,h+y,side?length:width,t,side?width:length,col)
  }
  for(const k of [0,1]){
    const top=k?3.271:-.093
    box(k?'cement':'bed',3.695,0,top,7.419,w,.184,k?0xa8a393:0x94887b)
    box(k?'cement':'bed',5.643,w/2+3.236,top,3.504,6.483,.184,k?0x85857e:0x918a7f)
  }
  const wall=(u:number,v:number,l:number,r:number)=>{
    box(tile,u,v,1.62,l,r,3.248,0xe6dfcd)
    box('paint',u,v,.105,l+.036,r+.036,.211,steel)
    box('paint',u,v,2.24,l+.036,r+.036,.183,0x4e6b66)
  }
  wall(3.697,-w/2,7.386,.127)
  wall(1.944,w/2,3.889,.127)
  wall(3.899,w/2+3.236,.128,6.482)
  wall(7.392,3.238,.129,w+6.476)
  wall(5.64,w/2+6.424,3.512,.132)
  for(const u of [.412,2.436,4.456,6.478]){
    box('column',u,0,3.041,.247,w,.296,steel)
    box('lamp',u,0,2.861,.196,w-.819,.066,0xfff7e7)
  }
  for(const k of [-1,1]){
    box('column',.129,k*(w*.5-.122),1.536,.271,.244,3.079,steel)
    box('cement',.129,k*(w*.5-.122),.198,.346,.316,.397,0x9c8c79)
  }
  // A fine steel sill at the transfer threshold.
  box('steel',-.137,0,.008,.167,w,.016,0x9b998d)
}

function passage(ctx:BayContext,inside:number,mid:number,w:number){
  const {b,deck,north,f,y}=ctx
  const s=deck.inward
  const far=inside+s*9.238,d=deck.d+north*mid
  const room=rect(d-w/2,d+w/2,inside,far)
  const tile=porcelain(b)
  const centerX=center(inside,far)
  const span=room.r-room.l
  b.sweep('bed',room.a,room.z,[[room.l,f],[room.r,f]],0x958f85,1.827)
  b.sweep('cement',room.a,room.z,[[room.l,y],[room.r,y]],0xa19a8a)
  const blocks=[rect(room.a,room.z,far,far)]
  for(const v of [room.a,room.z]){
    b.box(tile,v,centerX,center(f,y),span+.022,y-f,.166,0xf6f4e5)
    b.box('base',v,centerX,f+.102,span,.204,.213,iron)
    b.box('paint',v,centerX,f+2.212,span,.159,.195,0x87623c)
    blocks.push(rect(v,v,inside,far))
  }
  for(let i=0;i<5;i++){
    const u=inside+s*(.667+i*1.833)
    b.box('column',d,u,y-.122,.167,.245,w,iron)
    b.box('lamp',d,u,y-.281,.174,.079,w-.73,0xfdf8e9)
  }
  bend(ctx,d,far,f,w,true)
  b.box('column',d,far,y-.268,.256,.537,w,iron)
  const sign=towardTransfer(b,'Manhattan','45')
  for(const u of [inside+s*.416,far-s*.261]){
    b.box('rubber',d,u,f+2.46,.144,.633,2.796,iron)
    b.face(sign,d,u-s*.081,f+2.46,2.751,.607,-s*HALF)
    for(const k of [-1,1])b.box('steel',d+k*1.026,u,center(f+2.46,y),.033,y-f-2.46,.044,0x5e5d55)
  }
  registerLevel(ctx,0,[rect(room.a,room.z,inside-s*.22,far)],blocks)
  registerStackPortal(ctx,0,rect(room.a+.156,room.z-.156,far-s*3.085,far),'to-423')
}

// Eastern stair to the Manhattan 4/5 passage, western stairs to Court
// Street. ES303 runs continuously from Brooklyn-bound 2/3 service to
// the mezzanine. Its enclosure passes right through the upper station.
function borough(ctx:BayContext){
  const {b,id,deck,north,f,y}=ctx
  const lower=deck.level===1,s=deck.inward,rear=s>0?deck.right:deck.left
  const side=(v:number)=>rear+s*v
  const at=(v:number)=>deck.d+north*v
  const wellX=side(1.571)
  const gap=levelRise(id,'upper')-levelRise(id,'lower')
  const east={at:-77.292,width:4.489}
  link(ctx,-67.326,-1,2.187,wellX,[lower?'Manhattan':'Brooklyn',lower?'2345':'23'])
  const {far}=recess(ctx,-82.63,-57.137,lower?3.648:4.698,lower?undefined:east)
  if(!lower)passage(ctx,far,east.at,east.width)
  link(ctx,26.374,-1,2.187,wellX,[lower?'Manhattan':'Brooklyn',lower?'2345':'23'])
  const head=55.85,street='Court St & Montague St'
  lift(ctx,wellX,63.811,'EL318',-1)
  if(lower){
    bank(ctx,wellX,0,head,1,height+gap,[303],street)
  }else{
    const run=bankLength(height+gap,[303])
    const start=head-run+4.175
    const shaft=rect(at(start),at(head),wellX-.918,wellX+.918)
    ctx.openings.push({...shaft,opening:'both',entry:false})
    for(const u of [shaft.l,shaft.r]){
      b.sweep('steel',shaft.a,shaft.z,[[u,f],[u,y]],0x999993,2.29)
      b.sweep('base',shaft.a,shaft.z,[[u,f],[u,f+.175]],iron)
      const k=u===shaft.l?-1:1
      b.face(deck.panels.name,center(shaft.a,shaft.z),u+k*.03,f+1.737,2.811,.586,k*HALF)
    }
    for(const v of [shaft.a,shaft.z])b.box('steel',v,wellX,center(f,y),1.836,y-f,.132,0x777675)
    const stair=bank(ctx,side(4.514),0,head,1,height,[2.271],street)
    const exit=rect(0,0,side(1.19),side(5.08))
    hall(ctx,height,head,76.95,side(-.779),side(7.331),[shaft,stair],[exit],
      {side:s,street,lanes:6,lift:'EL317'})
    bend(ctx,at(76.95),side(3.135),f+height,3.89,false)
    mezzLift(ctx,wellX,63.811,'EL318',-1)
    down(ctx,stair.to,side(4.514),north,'23','To trains')
    const h=f+height
    const sign=towardTransfer(b,'Court Street','R')
    const v=at(74.896)
    b.box('column',v,side(3.135),h+2.53,3.012,.683,.143,iron)
    b.face(sign,v-north*.081,side(3.135),h+2.53,2.966,.658,north>0?0:PI)
    for(const k of [-1,1])b.box('steel',v,side(3.135)+k*1.167,h+2.824,.038,.624,.044,0x555958)
    registerStackPortal(ctx,height,rect(at(72.967),at(76.85),side(.148),side(6.492)),'to-R28')
  }
  recess(ctx,15.7,70.19,lower?4.5:6.991)
}

export function stackedIRT(ctx:BayContext){
  if(ctx.id==='621')harlem(ctx)
  else if(ctx.id==='250')utica(ctx)
  else if(ctx.id==='232')borough(ctx)
}
