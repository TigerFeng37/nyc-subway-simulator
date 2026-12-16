// 169 Street has a second paid enclosure EAST of the staffed entrance.
// Two flights facing each other on the Jamaica-bound platform meet at
// a low landing, then turn together for four more steps into this hall.
import type {BayContext,Opening} from './nyc-bay.ts'
import {avenue,roomFrame,mapped,type Layout,type Line,type Room} from './hub-plan.ts'
import {box,run,corners,skin,strip,blade} from './hub-room.ts'
import {HALF,type Batch} from './geometry.ts'
import {wells} from './paid-wells.ts'
import {lobby} from './paid-halls.ts'
import {guard,header,stairRun} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {label,plate} from './union-signs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {partition} from './queens-screen.ts'
import {queensBank,queensExit} from './queens-fares.ts'

const h=4.572,roof=3.117,axis=avenue(h),low=3.912,under=avenue(low)
const width=1.774,setback=.864,foot=74.913,pairWidth=3.718,runIn=1.178
const aqua=0x60978a,mint=0x759d85,iron=0x374341,steel=0x909081
const main169=38.228,short169=60.318
const sign169='169 St & Hillside Av',sign168='168 St & Hillside Av'

// The cream steel fences run forward from the stair toes, leaving a
// narrow continuous path along the platform edge.
function corral(ctx:BayContext,o:Opening){
  const {b,f,y,north:k,blocks}=ctx,dir=o.ascent!
  const a=dir>0?o.a:o.z,z=a-dir*3.741,edge=(k>0?o.l:o.r)+k*.043,x=(o.l+o.r)/2
  const l=Math.min(a,z),r=Math.max(a,z)
  const color=0xd0c5a5
  for(const h of [.492,1.096,y-f-.162])b.box('paint',(a+z)/2,edge,f+h,.052,.058,r-l,color)
  for(const d of [a,(a+z)/2,z]){
    b.box('paint',d,edge,(y+f)/2,.068,y-f,.067,color)
    b.box('steel',d,edge,f+.034,.163,.069,.163,iron)
    for(const i of [-1,1])b.box('paint',d+i*.065,edge,y-.041,.127,.082,.153,color)
  }
  const side=x+k*(width/2-.124)
  b.pipe('steel',l,r,side,f+.839,.027,steel)
  blocks.push({a:l,z:r,l:edge-.044,r:edge+.044})
}

export function steps169(ctx:BayContext,line:Line){
  const {deck,b,north,labels,f,y}=ctx,up=deck.uptown
  // The enclosed rooms remove the middle stairs on the Manhattan side.
  const west=up?[-68.454,-43.71,-10.516,19.637]:[-68.454,-51.327,25.516,75.618]
  for(const d of west){
    const w=wells(ctx,line,h,roof,up?'Queens · 179 St':'Manhattan & Brooklyn','F',undefined,
      'Exit '+(d< -25?sign168:sign169))
    const o=w.stairs(d,d< -25?-1:1,width,up?setback:-setback)
    if(up)corral(ctx,o)
  }
  if(!up)return
  const bank=accessBay(b,line.axis.d,(deck.left+deck.right)/2,f,y,north,labels,mint,false,true,false,true)
  for(const k of [1,-1]){
    const d=foot-k*(pairWidth+stairRun(low))/2
    bank.stair(d,k,width,'',low,setback)
    const o=bank.openings.at(-1)!
    ctx.openings.push(o)
    line.flights.push({ctx,o,from:0,to:low})
    reveal(ctx,o,y,f+low)
    header(ctx,o,wayfinding(b,'Exit '+sign169))
    guard({...ctx,f:f+low,y:f+h+roof},o)
    corral(ctx,o)
  }
}

// A single stairwell is cut through the mezzanine, including the
// short transverse run. Fill in the two shoulders either side of it.
export function landing169(state:Layout,b:Batch,holes:Room[]){
  const {main}=state
  const pair=main.flights.filter(q=>q.to===low).map(q=>mapped(main.axis,q.o,axis)).sort((a,b)=>a.a-b.a)
  const [{a,l,r,z:start},{a:end,z}]=pair,lip=l-runIn
  const cut=box(axis,a,z,lip,r)
  holes.push(cut)
  for(const [s,t] of [[a,start],[end,z]]){
    skin(state,b,corners(box(axis,s,t,lip,l)),h)
    state.blocks.push(box(axis,s,t,l,r))
  }
  state.blocks.push(box(axis,start,end,lip+.28,r))
  const landing=box(under,start-.273,end+.273,l-.316,r)
  state.rooms.push(landing)
  const turn=roomFrame(l,foot,low,-HALF)
  const o:Opening={a:0,z:runIn,l:-pairWidth/2,r:pairWidth/2,ascent:1,rise:h-low,opening:'up',ramp:true}
  main.flights.push({ctx:main.ctx.find(c=>c.deck.uptown)!,axis:turn,o,from:low,to:h,divided:true})
  run(state,b,under,()=>{
    b.box('cement',foot,(l+r)/2,-.112,r-l,.224,pairWidth,0xa19a8b)
    b.box('tile',foot,r+.06,(roof+h-low)/2,.173,roof+h-low,pairWidth,0xdcdcca)
    for(const [s,t] of [[a,start],[end,z]]){
      b.box('tile',(s+t)/2,l-.066,(h-low)/2,.123,h-low,t-s,0xc2bbaa)
      b.box('base',(s+t)/2,l,h-low,.151,.13,t-s,0x555849)
      partition(b,s,t,l,h-low,.965)
    }
    // The old double grille at the back is locked.
    for(const k of [-1,1]){
      const d=foot+k*.459
      b.box('column',d,r-.092,1.337,.123,2.674,.893,0x272826)
      for(let j=-4;j<=4;j++)b.box('steel',d+j*.095,r-.162,1.291,.052,2.565,.022,iron)
      b.box('steel',foot+k*.066,r-.206,1.094,.057,.262,.048,steel)
    }
    b.box('paint',foot,r-.202,1.37,.049,.072,1.82,iron)
  })
  run(state,b,turn,()=>{
    const count=4,t=runIn/count,rise=(h-low)/count
    for(let i=0;i<count;i++){
      const pos=(i+.5)*t,top=(i+1)*rise
      b.box('base',pos,0,top-.132,pairWidth,.264,t+.006,0x605d53)
      b.box('steel',pos,0,top-.022,pairWidth,.049,t+.018,steel)
      b.box('paint',i*t+.033,0,top+.005,pairWidth,.011,.068,
        i===0||i===count-1?0xf1c338:0x292620)
    }
    for(const k of [-1,0,1]){
      const x=k*(pairWidth/2-.096)
      for(const at of [0,runIn])b.pole('steel',at,x,.471+at/runIn*(h-low),.028,.942,iron)
      const point=(d:number)=>b.coord(d,x,.946+d/runIn*(h-low))
      b.rod('paint',point(0),point(runIn),.036,0xe4ab3c)
      b.pipe('steel',runIn,runIn+.384,x,.946+h-low,.034,iron)
      b.pole('steel',runIn+.385,x,h-low+.477,.034,.953,iron)
    }
  })
  lowBeam(state,b,lip,start,end)
}

function lowBeam(state:Layout,b:Batch,x:number,start:number,end:number){
  const key=plate(b,'169-overhead',1536,320,(p,w,h)=>{
    p.fillStyle='#efecdd';p.fillRect(0,0,w,h)
    p.fillStyle='#272723';p.textBaseline='middle';p.textAlign='center'
    p.font='900 95px Arial, sans-serif'
    p.fillText('DO NOT JUMP',w*.654,174,635)
    for(const [j,code] of ['P1A','P1B'].entries())label(p,code,274+j*1108,287,22,59,'#3a352e','center')
    for(let i=0;i<=w;i+=48){
      p.fillStyle='#aea997';p.fillRect(i,0,2,h)
      p.fillStyle='#ffffff70';p.fillRect(i+2,0,2,h)
    }
    for(let j=0;j<=h;j+=48){
      p.fillStyle='#afa896';p.fillRect(0,j,w,2)
      p.fillStyle='#ffffff75';p.fillRect(0,j+2,w,2)
    }
  })
  const destination=plate(b,'169-queens',516,202,(p,w,h)=>{
    p.fillStyle='#181818';p.fillRect(0,0,w,h)
    label(p,'↓',78,91,166,133,'#fff','center')
    label(p,'Queens',162,59,79,337)
    label(p,'179 St',162,146,79,333)
  })
  run(state,b,axis,()=>{
    const center=foot-.298,span=4.873,bottom=2.033
    b.box('tile',center,x+.128,(roof+bottom)/2,.384,roof-bottom,span,0xf2ecd9)
    b.face(key,center,x-.075,bottom+.504,span,1.008,-HALF)
    b.box('rubber',foot+1.614,x-.111,2.733,.047,.447,1.149,iron)
    b.face(destination,foot+1.614,x-.142,2.733,1.136,.439,-HALF)
    strip(b,center-span/2,center+span/2,x-.51,roof-.016)
    for(const d of [start-.983,end+.347]){
      b.box('column',d,x,roof/2,.286,roof,.327,aqua)
      b.box('steel',d,x,.087,.351,.174,.39,iron)
      state.blocks.push(box(axis,d-.174,d+.174,x-.182,x+.182))
    }
  })
}

// Access to the two street stairs beyond the short paid gallery runs
// outside the east bank. Carry the unpaid paths around both sides.
export function returns169(state:Layout,b:Batch,half:number){
  const far=16.142
  for(const k of [-1,1]){
    const near=k>0?51.418:51.214,d=k>0?68.312:95.766
    const ends=k>0?18.665:18.313,w=4.332
    const corridor=box(axis,near-w/2,d+w/2,k*half,k*far)
    lobby(state,b,state.main,corridor,roof,{band:0,
      open:[{k:-k,d:near,w},{k,d:near,w},{k,d,w}],lights:[k*13.38,k*14.967]})
    for(const v of [near,d]){
      const at=roomFrame(k*far,v,h,k*HALF),length=v===d?ends-far:k>0?18.284-far:24.332-far
      lobby(state,b,state.main,box(at,0,length,-w/2,w/2),roof,
        {open:[{k:-2,d:0,w},{k:2,d:0,w:2.513}],lights:[-.91,.91],band:0})
      const name=v===d?(k>0?'169 St':'Homelawn St'):'169 St'
      queensExit(state,b,roomFrame(k*(far+length),v,h,k*HALF),2.513,name+' & Hillside Av',
        v===d?(k>0?'S4':'S3'):(k>0?'S2':'S1'))
    }
  }
}

export function banks169(state:Layout,b:Batch,half:number,west:number){
  queensBank(state,b,axis,west,-half,half,-1,sign168,'F',roof,6,'',4,'',2)
  queensBank(state,b,axis,main169,-half,half,1,sign169,'F',roof,4,'N340')
  queensBank(state,b,axis,short169,-half,half,-1,sign169,'F',roof,3)
  run(state,b,axis,()=>{
    blade(b,foot-5.41,3.942,roof-.382,2.822,wayfinding(b,'Queens · 179 St','F'),wayfinding(b,'Queens · 179 St','F'))
    blade(b,-6.738,2.863,roof-.344,2.672,wayfinding(b,'Exit 169 St'),wayfinding(b,'Exit 168 St'))
    b.pipe('paint',-110,100,5.093,roof-.359,.064,0x804338)
    b.pipe('steel',-110,100,5.299,roof-.361,.024,0x826c4d)
  })
  returns169(state,b,half)
}
