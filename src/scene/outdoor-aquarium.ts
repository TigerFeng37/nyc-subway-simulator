// West 8 St. The Brighton and Culver platforms face the same way, in
// pairs above one another. Both the side transfer stairs and the paid
// crossunder belong to the same continuous walking model.
import type {BayContext,Opening} from './nyc-bay.ts'
import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,MeshStandardMaterial} from 'three'
import {outdoorLevelRise} from '../nyc-atlas.ts'
import {PI,type Batch} from './geometry.ts'
import {accessBay} from './union-stairs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {controlEntry,stairPanel,towardTransfer,plate,label} from './union-signs.ts'
import {registerFlight,registerLevel} from './atlas-levels.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {concourse,concourseStair,enclosedHall,paidGate,stationBooth} from './outdoor-concourse.ts'
import {axis,member} from './outdoor-frame.ts'
import {upperLanding} from './outdoor-plaza-access.ts'
import {across,bay,center,clear,directions,girder,knee,spans,support} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {finish} from './outdoor-profile.ts'

const teal=0x24534f,pale=0x859d85,dark=0x1a3433,cream=0xbab9a4,silver=0xb8c6c3
const rise=outdoorLevelRise('D42')
const west=4.626,east=37*.3048-rise
const width=1.814,run=2*Math.round(rise/.33)*.284+1.16
const land=83.15,motor=22.4
const transfers=[[-47.5,1],[8,1],[53.2,-1]]

function sign(ctx:BayContext,q:Opening,key:string){
  const {b,f,y,deck}=ctx,x=center(q.l,q.r)
  const s=q.ascent!*(q.opening==='down'?-1:1)
  const d=(s>0?q.a:q.z)-s*.264,h=f+2.57,w=1.935
  b.box('base',d,x,h,w+.039,.368,.134,0x121518)
  flushPanel(b,key,d,x,h,w,.334,-s*.074)
  flushPanel(b,deck.panels.name,d,x,h,w,.334,s*.074)
  for(const k of directions)b.box('steel',d,x+k*.788,center(h,y),.043,y-h,.049,teal)
}

export function aquariumAccess(ctx:BayContext){
  const {b,f,y,deck,labels,north,openings}=ctx
  const {x,rect,at}=concourse(ctx,0)
  const h=deck.level===0
  const side=deck.inward*north
  const spine=x(side*6.327)
  const direction=deck.uptown?'Manhattan':'Coney Island'
  const transfer=towardTransfer(b,direction,h?'F':'Q')
  const q=accessBay(b,deck.d,spine,f,y,north,labels,teal,false,deck.uptown,true,true)
  for(const [u,k] of transfers){
    if(h){
      const o:Opening={a:at(u)-run/2,z:at(u)+run/2,l:spine-width/2,r:spine+width/2,
        ascent:north*k,opening:'down',rise}
      upperLanding(ctx,o)
      openings.push(o)
      sign(ctx,o,transfer)
    }else{
      q.stair(u,k,width,transfer,rise)
      const o=q.openings.at(-1)!
      registerFlight(ctx,o,0,rise)
      sign(ctx,o,transfer)
    }
  }
  if(!h){
    openings.push(...q.openings)
    const fromWest=stairPanel(b,deck.panels,-71,true,'Q')
    concourseStair(ctx,west,-69.71,1,spine,width,fromWest,towardTransfer(b,direction,'FQ'),teal)
    registerFlight(ctx,openings.at(-1)!,0,-west)
    if(deck.left===ctx.plan.decks[0].left){
      registerLevel(ctx,-west,[rect(-84.02,-64.539,-8.08,7.256)],[rect(-82.111,-79.791,4.216,6.525)])
    }
  }
  if(!deck.uptown)return
  // Three high-wheel gates at the small eastern entrance. A single
  // 37 ft escalator rises outside both decks to the Manhattan-bound Q.
  const edge=x(8.768)
  if(!h){
    const header=stairPanel(b,deck.panels,85,true,'Q')
    concourseStair(ctx,east,85.1,-1,spine,width,header,towardTransfer(b,'Manhattan','F'),teal)
    registerFlight(ctx,openings.at(-1)!,0,-east)
    const machine=accessBay(b,deck.d,edge,f-east,y-east,north,labels,teal,false,true,true,true)
    machine.escalator(land+motor/2,-1,'ES335',rise+east,0,1.74,undefined,false,'Manhattan Q',motor)
    const o=machine.openings[0]
    registerFlight(ctx,o,-east,rise)
    registerLevel(ctx,-east,[rect(89.818,110.724,3.703,9.914)],[],[o])
    registerLevel(ctx,rise,[],[],[o])
  }else{
    registerLevel(ctx,0,[rect(76.12,land+.062,5.94,9.883)])
    const end=rect(land,land+motor,7.898,9.638)
    const o:Opening={...end,ascent:-north,opening:'down',entry:false,rise:east+rise,motor:1}
    const high=f+2.499
    const noEntry=towardTransfer(b,'No Entry','')
    b.box('base',at(land-.222),center(o.l,o.r),high,1.847,.392,.142,dark)
    flushPanel(b,noEntry,at(land-.222),edge,high,1.822,.357,-north*.079)
  }
  // Reserve the landing beside the windbreak, including the turning
  // space needed to approach the open side of the stair.
  if(h)ctx.blocks.push(rect(75.742,76.014,7.335,10.112))
}

// Looking out from the sea side, the intermediate rails swing clear
// of the platform edge. The angled windscreen bays keep the horizon
// visible from the upper deck. Their outer crests meet the folded
// screen below instead of hiding it behind another frosted wall.
function seaWindows(ctx:BayContext,a:number,z:number,x:number,s:number,low:boolean){
  const {b,f,north,deck}=ctx
  const n=Math.ceil((z-a)/2.157),step=(z-a)/n
  const glass='aquarium-sea-window'
  if(!b.kit.has(glass))b.kit.set(glass,new MeshStandardMaterial({
    roughness:.213,metalness:.082,side:DoubleSide,transparent:true,opacity:.311,depthWrite:false,vertexColors:true
  }))
  b.ownSign(glass)
  b.sweep('column',a,z,[[x,f-.341],[x,f+.167]],teal,.927)
  const at=(i:number,k:number)=>{
    const d=a+i*step,u=(d-deck.d)*north
    const tide=.5+.5*Math.cos((u+47.63)*.1965)
    const strong=Math.max(0,1-Math.abs(u+55.62)/33)
    const height=low?1.344:3.027+.132*tide
    const out=[.018,.18+.343*tide+strong*.583,.042+.44*strong][k]
    const y=k===0?.139:k===1?low?.644:1.153+.246*tide:height
    return b.coord(d,x-s*out,f+y)
  }
  const pos:number[]=[],tint:number[]=[]
  for(let i=0;i<=n;i++){
    if(i>0&&i<n)for(const k of [0,1]){
      const p=at(i,k)
      b.rod('column',p,at(i,k+1),.057,teal,.098)
      b.rod('steel',p,b.coord(a+step*i,x,p.y-b.coord(a+step*i,x,0).y),.032,silver)
    }
    if(i===n)continue
    for(const k of [0,1]){
      const p=at(i,k),q=at(i+1,k),r=at(i+1,k+1),t=at(i,k+1)
      b.rod('column',p,q,.063,teal,.081)
      if(k===1)b.rod('column',t,r,.064,teal,.078)
      const forward=(i+k)%2
      const ink=new Color(k?0x95c1aa:0x599780)
      b.rod('column',forward?p:t,forward?r:q,k?.029:.042,teal,.067)
      for(const [j,v] of (forward?[p,q,r,p,r,t]:[p,q,t,q,r,t]).entries()){
        if(j===3)ink.multiplyScalar(.762)
        pos.push(v.x,v.y,v.z)
        tint.push(ink.r,ink.g,ink.b)
      }
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new Float32BufferAttribute(tint,3))
  geometry.computeVertexNormals()
  b.ownMesh(geometry,b.kit.material(glass))
  b.pipe('steel',a,z,x,f+1.097,.043,silver)
  for(let d=a;d<z;d+=step)b.box('column',d,x,f+.585,.102,1.071,.114,teal)
}

function screen(ctx:BayContext,a:number,z:number,x:number,s:number,low:boolean){
  const {b,f}=ctx
  if(ctx.deck.uptown)return seaWindows(ctx,a,z,x,s,low)
  const height=low?1.393:3.188
  // Frosted sea-green panels with a lower diagonal truss and continuous
  // sill. The upper windbreak falls away at the open end of the canopy.
  b.sweep('column',a,z,[[x,f-.528],[x,f+.093]],teal,1.19)
  b.sweep(exteriorSkin(b,'glass-block'),a,z,[[x,f+.077],[x,f+1.231]],0xa9b292,4.146)
  b.sweep('glass',a,z,[[x+s*.027,f+.079],[x+s*.027,f+height]],0xc5d8ad)
  for(const h of [.108,1.22,height])girder(b,a,z,x,f+h,.097,.086,teal)
  const n=Math.max(1,Math.ceil((z-a)/1.866)),step=(z-a)/n
  for(let j=0;j<=n;j++){
    const d=a+step*j
    b.box('column',d,x,f+height/2,.138,height,.094,teal)
    if(j===n)continue
    for(const side of directions)b.rod('column',b.coord(d,x+side*.073,f+(j%2?.124:1.233)),
      b.coord(d+step,x+side*.073,f+(j%2?1.233:.124)),.054,teal,.061)
  }
}
export function aquariumWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {north,deck}=ctx
  const at=(v:number)=>deck.d+v*north
  const x0=x-.059*s
  const split=[a,z,at(-66),at(76),at(83.266)].filter(d=>d>=a&&d<=z).sort((a,b)=>a-b)
  for(let i=1;i<split.length;i++){
    const start=split[i-1],end=split[i],u=(center(start,end)-deck.d)*north
    if(u>76&&u<83.266&&deck.uptown&&deck.level===0)continue
    screen(ctx,start,end,x0,s,deck.level===0&&(u< -66||u>83))
  }
}

export function aquariumCeiling(ctx:BayContext){
  const {b,f,y,deck}=ctx,style=finish(ctx)
  const {a,z,left:l,right:r,inward:s}=deck
  const top=rise-.683,track=(s>0?l:r),outer=s>0?r:l
  const holes=ctx.openings.filter(q=>q.opening==='up')
  spans(a,z,l,r,holes,(v,w,x,u)=>{
    b.sweep('cement',v,w,[[x,top],[u,top]],cream,2.311)
  })
  const lamp=track+s*.577,post=track+s*.915
  girder(b,a,z,post,top-.103,.333,.209,teal)
  girder(b,a,z,outer-s*.11,top-.134,.294,.245,teal)
  b.sweep('steel',a,z,[[lamp-.124,y-.351],[lamp+.124,y-.351],[lamp+.124,y-.183]],0xabaea4)
  for(const k of directions){
    const x=lamp+k*.053
    b.sweep('strip',a,z,[[x-.039,y-.37],[x+.039,y-.37]],0xf9f5e0)
  }
  for(let i=-20;i<=20;i++){
    const d=deck.d+i*bay*ctx.north
    if(!clear(ctx,d,post,.373,.33))continue
    support(ctx,d,post,i,top-.171,style)
    knee(b,d,post,post+s*.828,top-.206,.666,teal,true)
    if(clear(ctx,d,outer,.282,.38))b.box('column',d,outer-s*.074,center(f,top),.143,top-f,.207,teal)
    spans(d-.127,d+.127,l,r,holes,(a,z,l,r)=>{
      if(z-a>.174)across(b,d,l,r,top-.074,.161,.188,teal)
    })
  }
  if(deck.left===ctx.plan.decks[0].left){
    for(const rail of ctx.plan.rails)for(const k of directions)
      girder(b,a,z,rail+k*.783,rise-.705,.263,.708,teal)
    for(let d=a+1.127;d<z;d+=bay)across(b,d,ctx.plan.rails[1]-1.721,ctx.plan.rails[0]+1.721,rise-1.078,.184,.175,teal)
  }
}

function outsideStair(b:Batch,a:ReturnType<typeof axis>,width:number,rise:number){
  const stair=Math.round(rise/.17),run=.294*stair
  for(let i=0;i<stair;i++){
    const d=.294*(i+.5),y=-(i+1)*rise/stair
    a.box('cement',d,0,y-.115,width,.232,.315,0x93897a)
    if(i%5===0)a.box('paint',d,0,y+.004,width,.008,.056,0xdba635)
  }
  for(const k of [-1,0,1]){
    const u=k*(width/2-.092)
    for(const h of [.258,.886])b.rod('steel',a.at(0,u,h),a.at(run,u,h-rise),.04,silver)
    for(let j=0;j<=5;j++)a.box('steel',run*j/5,u,.415-rise*j/5,.063,.962,.059,silver)
  }
}

function junction(ctx:BayContext,westEnd:boolean){
  const {b}=ctx
  const {along,out}=concourse(ctx,westEnd?west:east)
  const board=(k:number)=>{
    const direction=k>0?'Manhattan':'Coney Island'
    return plate(b,'aquarium-landing-'+k,1130,239,(c,w,h)=>{
      c.fillStyle='#121819';c.fillRect(0,0,w,h)
      c.fillStyle='#fff';c.fillRect(0,4,w,4)
      drawBullet(c,'F',67,65,45);drawBullet(c,'Q',67,176,45)
      label(c,direction,136,66,68,430,'#fff','left',600)
      label(c,direction,136,177,68,430,'#fff','left',600)
      label(c,'Lower level',621,66,61,475,'#fff','left',500)
      label(c,'Upper level',621,177,61,475,'#fff','left',500)
    })
  }
  if(westEnd){
    for(const s of directions){
      const a=out(-77.065,3.113*s,s)
      a.box('paint',0,0,2.316,2.964,.576,.117,dark)
      a.sign(board(s),-.076,0,2.317,2.852,.533,-1)
      a.sign(board(-s),.076,0,2.317,2.852,.533,1)
      for(const v of [-1.058,1.058])a.box('steel',0,v,2.59,.055,.267,.042,teal)
    }
    // A striped tile return and a framed subway diagram opposite
    // the turnstiles break up the solid end of the stair enclosure.
    const q=along(-84.414,-.813,1)
    q.box('column',0,0,1.438,2.146,1.718,.104,teal)
    const map=plate(b,'west-eight-route-diagram',762,552,(c,w,h)=>{
      c.fillStyle='#e4e7de';c.fillRect(0,0,w,h)
      c.fillStyle='#101516';c.fillRect(0,0,w,74)
      label(c,'West 8 St–NY Aquarium',22,38,48,w-44,'#fff','left',640)
      c.fillStyle='#9acdd3';c.fillRect(0,417,w,h-417)
      for(let j=0;j<16;j++){
        c.fillStyle='#d1d5c9';c.fillRect(34+j*47,83,29,299)
      }
      for(const s of directions){
        c.lineWidth=14;c.strokeStyle=s>0?'#ffd135':'#f07121'
        c.beginPath();c.moveTo(93,240+13*s);c.lineTo(413,240+13*s)
        c.lineTo(s>0?701:488,s>0?253:105);c.stroke()
        drawBullet(c,s>0?'Q':'F',s>0?698:491,s>0?253:120,32)
      }
      for(const x of [93,392]){
        c.fillStyle='#17212a';c.fillRect(x-13,213,26,55)
        c.fillStyle='#fff';c.fillRect(x-9,217,18,47)
      }
      label(c,'Stillwell Av',21,300,31,248,'#102229','left',550)
      label(c,'W 8 St',330,300,31,211,'#102229','left',650)
      label(c,'Atlantic Ocean',w/2,477,36,w-50,'#336c8e','center',630)
    })
    q.sign(map,.067,0,1.441,2.028,1.615,1)
  }else{
    const a=along(109.44,7.678,1)
    a.box('paint',0,0,2.308,3.683,.573,.109,dark)
    a.sign(board(1),.063,0,2.307,3.527,.523,1)
    a.sign(controlEntry(b,'FQ','West 5 St & Brighton Av'),-.063,0,2.307,3.522,.531,-1)
    for(const x of [-1.453,1.453])a.box('steel',0,x,2.598,.057,.227,.054,silver)
  }
}

function westHall(ctx:BayContext){
  const {b}=ctx,{point,out,along,h}=concourse(ctx,west)
  enclosedHall(ctx,west,{start:-84.6,end:-63.327,left:-8.438,right:11.88,
    door:[[1,-74.161,7.819]],color:teal,pane:pale,base:cream})
  junction(ctx,true)
  stationBooth(along(-80.955,5.36),0,0,teal)
  paidGate(out(-74.196,7.919),7.702,5,'West 8 St','FQ',stairPanel(b,ctx.deck.panels,-74,true,''))
  const a=out(-74.328,11.86)
  a.box('cement',2.238,0,-.188,8.577,.373,4.539,cream)
  a.box('liner',2.273,0,2.823,8.638,.338,4.73,cream)
  a.sign(controlEntry(b,'FQ','West 8 Street'),4.679,0,2.475,4.732,.593,1)
  for(const d of [-77.277,-71.282])outsideStair(b,out(d,16.139),2.618,h+7)
  const length=37.792,drop=h+7
  for(const side of directions){
    const at=(t:number,y:number)=>point(-74.287+side*1.23,16.158+length*t,h+y-drop*t)
    for(const y of [.139,.986])b.rod('steel',at(0,y),at(1,y),.043,silver)
    for(let i=0;i<=18;i++)b.rod('steel',at(i/18,-.03),at(i/18,.986),.034,silver)
  }
  member(b,'cement',point(-74.287,16.158,h-.167),point(-74.287,16.158+length,h-drop-.167),2.442,.31,cream)
}

function eastHall(ctx:BayContext){
  const {b,north,deck,f}=ctx,{at,x,h,along,rect,point,out}=concourse(ctx,east)
  const room=rect(76,land,7.261,10.132)
  if(deck.level===0){
    b.sweep('cement',room.a,room.z,[[room.l,f-.297],[room.l,f],[room.r,f],[room.r,f-.297]],0xb1a693,1.728)
    for(const y of [.09,.84,1.12])b.pipe('steel',room.a,room.z,x(10.038),f+y,.043,silver)
    for(let i=0;i<5;i++)b.box('column',at(76.167+i*1.733),x(9.942),f+1.521,.103,3.188,.124,teal)
    b.box('column',center(room.a,room.z),x(8.739),f+3.11,3.152,.256,7.456,teal)
    return
  }
  junction(ctx,false)
  const hall={start:88.118,end:113.781,left:3.408,right:10.567,
    door:[[1,109.269,4.937]] as [number,number,number][],color:teal,pane:pale,base:cream}
  const escalator=rect(land,land+motor,7.898,9.638)
  const roof:Opening={...escalator,opening:'up',ascent:-north}
  enclosedHall({...ctx,openings:[...ctx.openings,roof]},east,hall)
  // The upper landing and ES335 are carried beside the viaduct. A
  // pitched enclosure follows its actual two flat tread transitions.
  const drop=rise+east,flat=1.05
  const section=(u:number,v:number,y:number)=>point(land+u,8.768+v,
    h+drop*Math.max(0,Math.min(1,(motor-flat-u)/(motor-2*flat)))+y)
  const n=13
  for(let i=0;i<=n+1;i++){
    const s=i===0?0:flat+(i-1)*(motor-2*flat)/n
    const t=i>n?motor:flat+i*(motor-2*flat)/n
    const beam=(v:number,y:number,w:number,depth:number,key:string,color:number)=>
      member(b,key,section(s,v,y),section(t,v,y),w,depth,color)
    beam(0,2.974,2.439,.198,'column',teal)
    beam(0,2.85,2.158,.064,'liner',cream)
    beam(0,-.603,2.192,.33,'column',teal)
    if(i%2)beam(0,2.765,.116,.084,'strip',0xfff5cd)
    for(const k of directions){
      const v=k*1.072
      beam(v,.382,.094,1.219,'column',teal)
      beam(v,1.929,.083,1.964,'glass',0x9ab5a6)
      for(const y of [1.038,2.683])beam(v,y,.124,.124,'column',teal)
      member(b,'column',section(s,v,-.436),section(s,v,2.927),.133,.139,teal)
    }
  }
  // Paneled external stair on the east end, opening under the upper
  // structure. The paid landing remains behind the high-wheel gates.
  const exit=out(109.322,10.529)
  exit.box('column',.437,0,2.68,5.112,.226,1.117,teal)
  exit.sign(controlEntry(b,'FQ','West 8 Street'),1.071,0,2.395,3.157,.482,1)
  outsideStair(b,exit,3.118,h+7)
  for(const k of directions)exit.box('column',0,k*1.973,1.435,.824,2.887,.19,teal)
  const gates=along(111.295,6.795)
  for(let i=-1;i<=1;i++){
    const v=i*1.617
    gates.box('steel',0,v,1.197,.139,2.346,.139,silver)
    for(let j=0;j<10;j++)for(let k=0;k<3;k++){
      const end=k*Math.PI*2/3
      b.rod('steel',gates.at(0,v,.181+j*.198),gates.at(.721*Math.cos(end),v+.721*Math.sin(end),.181+j*.198),.029,silver)
    }
    for(const k of directions)gates.box('steel',0,v+k*.742,1.232,.076,2.444,.876,silver)
  }
  gates.box('column',0,0,2.432,5.113,.357,.994,teal)
  gates.sign(controlEntry(b,'FQ','Manhattan'),.533,0,2.472,4.781,.331,1)
}

export function aquariumHouse(ctx:BayContext){
  if(ctx.deck.uptown)eastHall(ctx)
  if(ctx.deck.level!==1||!ctx.deck.uptown)return
  westHall(ctx)
  wave(ctx)
}

// Folded, triangular glazing on the Surf Avenue elevation. Follow a
// varying section along the station, with an exposed painted lattice.
function wave(ctx:BayContext){
  const {b,f}=ctx,{point}=concourse(ctx,0)
  const n=62
  const pos:number[]=[],colors:number[]=[]
  const pane='aquarium-prismatic-glass'
  if(!b.kit.has(pane))b.kit.set(pane,new MeshStandardMaterial({
    roughness:.232,metalness:.164,side:DoubleSide,transparent:true,opacity:.81,depthWrite:false,vertexColors:true
  }))
  b.ownSign(pane)
  const at=(i:number,k:number)=>{
    const t=i/n,w=Math.sin(2*PI*t),u=-84.626+t*59.476
    return point(u,10.327+.832*w+Math.sin(k*Math.PI/2)*1.661,
      f-2.912+2.379*w+1.828*k+.51*Math.sin(10.11*t+k*.421))
  }
  for(let i=0;i<n;i++){
    for(let k=0;k<3;k++){
      const a=at(i,k),z=at(i+1,k),p=at(i,k+1),q=at(i+1,k+1)
      b.rod('column',a,p,.064,silver)
      b.rod('column',a,z,.069,teal)
      if(k===2)b.rod('column',p,q,.068,teal)
      b.rod('column',i%2?a:z,i%2?q:p,.051,teal)
      const tri=i%2?[a,z,q,a,q,p]:[a,z,p,p,z,q]
      const color=new Color((i+2*k)%4?0x94ad83:0xb5c2a4)
      for(const [j,v] of tri.entries()){
        pos.push(v.x,v.y,v.z)
        if(j===3)color.multiplyScalar(.897)
        colors.push(color.r,color.g,color.b)
      }
    }
  }
  const geom=new BufferGeometry()
  geom.setAttribute('position',new Float32BufferAttribute(pos,3))
  geom.setAttribute('color',new Float32BufferAttribute(colors,3))
  geom.computeVertexNormals()
  b.ownMesh(geom,b.kit.material(pane))
}
