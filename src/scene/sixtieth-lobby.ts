// The N/R/W passes across the vertical IRT shaft, between the express
// transfer hall of 1962 and the local approaches. At the southern end a
// much older short crossunder serves only the two sides of the 6.
import {HALF,type Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {avenue,street} from './hub-plan.ts'
import {at,blade,box,endPad,run} from './hub-room.ts'
import {aperture,gate,landingCut,paidHall} from './hub-paid.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {badge,midtownFrieze} from './bmt-midtown-tile.ts'
import {lineAt,bridge,local,middle,turn,under,third,outerNorth,outerSouth,
  rollerHead,rollerNorth,rollerWidth,liftTop,sixty,west,height,type Plan} from './sixtieth-plan.ts'

const iron=0x254645,green=0x23504b,steel=0xaeb1ab
const seat=rollerWidth/2
const south=rollerNorth-seat,north=rollerNorth+seat

// Only the exposed portion of ES215 is open to the 6. Along the first
// half of the ascent keep a sloping ceiling BELOW the running track.
export function paintEscalator(ctx:BayContext,o:Opening){
  const {b,f}=ctx,{a,z,l,r,ascent}=o
  const k=ascent!,length=z-a
  const d=(u:number)=>k>0?a+u:z-u
  const w=r-l,x=(l+r)/2,top=f+local-bridge
  const end=length+liftTop+rollerHead
  const surface=(u:number)=>f+(local-bridge)*(u-1.05)/(length-2.1)
  const ceiling=(u:number)=>Math.max(f+3.862,surface(u)+2.675)
  const tile=porcelain(b)
  const upper={a:Math.min(d(end),d(length)),z:Math.max(d(end),d(length)),l,r,ascent:k,opening:'down' as const}
  guard({...ctx,f:top},upper)
  header({...ctx,f:top,y:top+3.61},upper,wayfinding(b,'No Entry'),true)
  // The cheek walls terminate below the local roadbed. The plate at
  // the other end meets the edge of the 60 St fare court.
  const span=(start:number,finish:number,y:number,v:number,edge:number,material:string,width:number)=>{
    const p=d((start+finish)/2),run=finish-start
    b.box(material,p,edge,(y+v)/2,width,.079,Math.hypot(run,y-v)+.019,0xc5c1b6,0,k*Math.atan2(v-y,run))
  }
  const n=13
  for(let j=0;j<n;j++){
    const a=j*end/n,z=(j+1)*end/n
    span(a,z,ceiling(a),ceiling(z),x,'cement',w)
    if(j%3===1)span(a,z,ceiling(a)-.127,ceiling(z)-.127,x,'lamp',w-.283)
  }
  for(const edge of [l+.027,r-.027]){
    for(let j=0;j<26;j++){
      const u=length*j/26,v=length*(j+1)/26,y=v>=end?top-.029:ceiling(v)
      b.box(tile,d((u+v)/2),edge,(f+y)/2,.057,y-f,v-u+.022,0xe0e0d4)
      if(j%2)b.box('steel',d(v),edge,(f+y)/2,.092,y-f,.032,steel)
    }
  }
  b.box('base',d(length),x,(f+top)/2,w,top-f,.085,0x474441)
}

function inlay(b:Batch,k:number){
  // Original glazed compositions at the transfer turn. No photographs,
  // lettering or portions of the station's installed artwork are used.
  return mosaic(b,'629-inlay-'+k,1152,512,(p,w,h)=>{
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
}

export function expressHall(state:Plan,b:Batch){
  const lower=lineAt(state,0),train=lineAt(state,bridge)
  const axis=avenue(middle),y=height(middle)
  const cuts=lower.flights.filter(q=>q.to===middle)
  const tile=cuts.map(q=>landingCut(state,lower,q))
  for(const q of cuts){
    const {ctx,o}=q
    const f=ctx.f+middle,low={...ctx,f}
    guard(low,o)
    header({...low,f:f-.265,y:f+y},o,wayfinding(ctx.b,q.ctx.deck.uptown?'Uptown':'Downtown','45','',true),true)
  }
  const belts=lower.flights.filter(q=>q.from===middle)
  for(const q of belts){
    state.blocks.push({...endPad(q.o,-q.o.ascent!),axis:q.axis!})
    const f=q.ctx.f+middle
    header({...q.ctx,f:f-.265,y:f+y},q.o,wayfinding(q.ctx.b,q.ctx.deck.uptown?'Uptown':'Downtown','6'))
  }
  const ml=train.flights.filter(q=>q.to===middle).map(q=>landingCut(state,train,q))
  const top=belts.map(q=>aperture(lower,q))
  const edge=9.734,outer=27.864
  paidHall(state,b,box(axis,-16.4,45.393,-edge,edge),y,tile,[...top,ml[1]],
    [[-1,19.31,30.512],[1,19.31,30.512]],[-4.185,-1.068,1.068,4.185,8.434,-8.434],green)
  for(const k of [-1,1])paidHall(state,b,box(axis,19.31,30.512,edge*k,outer*k),y,[],[ml[k<0?0:2]],
    [[-k,19.31,30.512]],[12.33*k,15.56*k,19.67*k,24.02*k],green)
  run(state,b,axis,()=>{
    const edge=(x:number,s:number,offsets:number[])=>{
      const key=inlay(b,s)
      for(const d of offsets)b.face(key,d,x+s*.04,1.192,4.576,1.994,s*HALF)
    }
    edge(-9.734,1,[-10.379,1.903,13.41,40.261])
    edge(9.734,-1,[-8.618,2.815,13.64,37.263])
    edge(27.864,-1,[24.853])
    edge(-27.864,1,[24.853])
    for(let d=-12.731;d<44;d+=4.572)for(const x of [-3.215,3.215]){
      state.blocks.push(box(axis,d-.162,d+.162,x-.167,x+.167))
      b.box('column',d,x,y/2,.227,y,.087,iron)
      for(const k of [-1,1])b.box('column',d,x+k*.124,y/2,.04,y,.27,green)
      b.box('column',d,x,y-.072,.316,.144,.344,green)
      b.box('base',d,x,.083,.321,.166,.322,0x423c35)
    }
    blade(b,17.833,0,y,2.053,connector(b,'R11',1),connector(b,'629-6'))
    blade(b,32.664,0,y,2.087,connector(b,'629-4',-1),connector(b,'R11',-1))
  })
  run(state,b,street(middle),()=>{
    for(const x of [-12.571,12.51])blade(b,x,-23.123,y,2.196,connector(b,'R11'),connector(b,'629-4'))
    for(const s of [-1,1]){
      const edge=s<0?-30.512:-19.31
      for(const x of [-22.68,-13.73,13.87,21.991])
        b.face(inlay(b,s),x,edge-s*.039,1.192,5.734,1.992,-s*HALF)
    }
  })
}

export function turnHalls(state:Plan,b:Batch){
  const top=lineAt(state,local),line=lineAt(state,bridge)
  const underpass=top.flights.filter(q=>q.to===under)
  paidHall(state,b,box(avenue(under),-74.8,-57.3,-8.33,8.33),height(under),[],
    underpass.map(q=>landingCut(state,top,q)),[],[-3.228,0,3.228],green)
  const axis=avenue(turn),y=height(turn)
  const stairs=top.flights.filter(q=>q.to===turn)
  const turns=line.flights.filter(q=>q.to===turn)
  const up=(positive:boolean)=>stairs.filter(q=>q.ctx.deck.uptown===positive)
    .map(q=>landingCut(state,top,q)).sort((a,b)=>at(a.axis,(a.a+a.z)/2,a.l)[1]-at(b.axis,(b.a+b.z)/2,b.l)[1])
  const [sw,nw]=up(false),e=up(true)
  const left=-29.594,right=-4.813,door=liftTop-.12
  const x=4.813,z=18.882
  paidHall(state,b,box(axis,outerSouth,south,left,right),y,[landingCut(state,line,turns[0])],[sw],
    [[2,left,door]],[-27.11,-22.06,-17.952,-11.015,-8.571],green)
  paidHall(state,b,box(axis,north,outerNorth,left,right),y,[],[nw],
    [[-2,left,door]],[-27.11,-22.06,-17.952,-11.015,-8.571],green)
  paidHall(state,b,box(axis,south,north,left,door),y,[],[],
    [[-2,left,door],[2,left,door]],[-23.016],green)
  paidHall(state,b,box(axis,outerSouth,outerNorth,x,z),y,[landingCut(state,line,turns[1])],e,
    [],[8.498,12.225,16.744],green)
  run(state,b,axis,()=>{
    const trim=midtownFrieze(b,'R11'),title=badge(b,'R11','LEXINGTON AVE.')
    for(const [u,s] of [[left,1],[right,-1],[x,1],[z,-1]]){
      for(let i=0;i<13;i++){
        const d=outerSouth+(i+.5)*(outerNorth-outerSouth)/13
        if(u===right&&Math.abs(d-rollerNorth)<1.891)continue
        b.face(trim,d,u+s*.061,y-.541,2.029,.373,s*HALF)
      }
      for(const d of [15.638,32.488])b.face(title,d,u+s*.043,1.518,2.42,.407,s*HALF)
    }
    const route=connector(b,'R11')
    blade(b,27.774,-20.68,y,2.151,wayfinding(b,'Downtown','6'),route)
    blade(b,28.054,7.121,y,2.23,wayfinding(b,'Uptown & The Bronx','6'),route)
  })
}

function thirdAvenue(state:Plan,b:Batch){
  const train=lineAt(state,bridge),axis=sixty(third),y=height(third)
  const holes=train.flights.filter(q=>q.to===third).map(q=>landingCut(state,train,q))
  paidHall(state,b,box(axis,61.12,97.27,-8.439,8.439),y,holes,[],
    [[-1,77.411,90.017],[1,77.411,90.017]],[-6.27,-3.53,3.53,6.27],green)
  for(const k of [-1,1])gate(state,b,train,axis,83.714,8.439*k,-k,12.606,'3 Av & 60 St',5,y)
  run(state,b,axis,()=>{
    for(const d of [69.473,89.819])blade(b,d,0,y,2.91,wayfinding(b,'Exit 3 Av & 60 St'),connector(b,'R11'))
  })
}

export function localHalls(state:Plan,b:Batch){
  thirdAvenue(state,b)
  const top=lineAt(state,local),axis=avenue(local),y=3.61
  const westRoom=box(axis,13.06,36.54,-28.224,-west)
  const es=box(axis,south,north,liftTop,-rollerHead)
  paidHall(state,b,westRoom,y,[es],[],[[1,13.06,36.54],[-1,17.475,30.531]],
    [-25.147,-20.852,-13.553,-10.477],green)
  state.blocks.push(box(axis,south,north,liftTop+.274,-rollerHead))
  gate(state,b,top,axis,24.003,westRoom.l,1,13.056,'60 St & Lexington Av',6,y)
  run(state,b,street(local),()=>{
    blade(b,-18.344,-25.997,y,2.67,wayfinding(b,'Downtown','6'),wayfinding(b,'Exit 60 St & Lexington Av'))
  })
}
