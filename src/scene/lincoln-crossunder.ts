// The lit passage beneath all four tracks is entered from two quarter-
// turn stairs. A rider from uptown can also leave through the downtown
// control at 65 St. There is no elevator or street stair on the east leg.
import {HALF,PI,type Batch} from './geometry.ts'
import {type Layout,type Room,avenue,roomFrame} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {ceramic} from './irt-surfaces.ts'
import {field} from './lincoln-glaze.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate,transferFace} from './union-signs.ts'
import {accessibility,arrow,bullets,label,red} from './nyc-sign-graphics.ts'
import {cross,hall} from './lincoln-plan.ts'

const {rise,step,inner,width,part,top,turn}=cross
const half=width/2,level=part-rise,span=inner-cross.run
const north=turn+half
const tube=roomFrame(0,north,-rise,HALF)
const steel=0xc7c8c1,ink=0x151717,gold=0xfbc13d
const straight=(t:number)=>t

function threshold(state:Layout,q:Room,d:number){
  // A continuous handrail separates left and right even while a walker
  // is standing on the flat stone tread outside the stair opening.
  state.blocks.push(box(q.axis,d-.073,d+.073,-.038,.038))
}

function flight(state:Layout,b:Batch,s:number,lower:boolean){
  const {main}=state
  const ctx=main.ctx.find(q=>q.deck.uptown===(s===1))!
  const length=lower?cross.run:turn-top
  const axis=lower?roomFrame(s*inner,north,0,-s*HALF):roomFrame(s*(inner+half),top,0)
  const from=lower?level:0,to=lower?-rise:level,count=Math.round((from-to)/step)
  const o={l:-half,r:half,a:0,z:length,rise:from-to,ascent:-1,opening:'down' as const}
  main.flights.push({ctx,axis,o,from,to,profile:straight,divided:true})
  const h=(d:number)=>from+(to-from)*d/length
  run(state,b,axis,()=>{
    const tread=length/count
    for(let i=0;i<count;i++){
      const d=tread*(i+.5),y=from-(i+1)*step
      const end=i===0||i===count-1
      b.box('base',d,0,y-.128,width,.252,tread+.006,0x5b5a56)
      b.box('base',d,0,y-.011,width-.012,.024,tread+.003,0x817f76)
      b.box('steel',d+tread/2,0,y-.014,width-.034,.027,.034,end?gold:steel)
      b.box('rubber',d+tread/2-.046,0,y+.002,width-.049,.005,.047,0x383936)
      if(end)b.box('paint',i*tread+.009,0,y+step*.5,width-.026,step-.019,.016,gold)
    }
    b.box('paint',-.029,0,from+.004,width,.008,.067,gold)
    for(const k of [-1,0,1]){
      const x=k*(half-.092)
      const at=(d:number,y:number)=>b.coord(d,x,h(d)+y)
      for(const y of [.678,.948])b.rod('chrome',at(0,y),at(length,y),.027,steel)
      if(k)for(let i=0;i<=3;i++){
        const d=i*length/3
        b.rod('steel',at(d,.886),b.coord(d,k*half,h(d)+.886),.023,steel)
        b.rod('chrome',at(d,.622),at(d,.943),.014,steel)
      }
      else for(let i=0;i<=(lower?2:4);i++){
        const d=i*length/(lower?2:4)
        b.rod('chrome',at(d,-.207),at(d,.928),.03,steel)
        b.pole('steel',d,0,h(d)-.011,.062,.026,0x8f918d)
      }
    }
    // The soffit follows the pitch. Behind it the upper flight gets a
    // continuous amber brick lining, including the triangular spandrel.
    const y=lower?2.458:2.787
    for(const k of [-1,1]){
      const x=k*half
      b.sweep(field(b,'norman'),0,length,[[x,to-.229,.43],[x,from+.212,1.05],[x,from+y,.79]],0xfff0da,1.526)
      const a=(d:number)=>b.coord(d,k*(half-.133),h(d)+y-.044)
      b.rod('column',a(0),a(length),.031,0x43413b)
    }
    b.ribbon(field(b,'cement'),0xb9ae96,1,(t,k)=>[
      b.coord(t*length,(2*k-1)*half,h(t*length)+y),k*1.28,t*length*.58,.812
    ])
    const n=lower?2:3
    for(let i=0;i<n;i++){
      const d=(i+.5)*length/n
      const tilt=Math.atan((to-from)/length)
      b.box('steel',d,0,h(d)+y-.116,1.757,.078,.486,0x504c46,0,tilt)
      b.box('strip',d,0,h(d)+y-.168,1.525,.044,.313,0xfff4dc,0,tilt)
    }
    if(!lower){
      const sign=plate(b,'lincoln-down-'+s,1260,175,
        transferFace(s>0?'Downtown':'Uptown & The Bronx','1',0,true))
      b.box('column',-.111,0,2.553,width,.397,.068,ink)
      b.face(sign,-.151,0,2.553,2.673,.371,0)
      // Close up to the higher ceiling at the landing.
      b.box('cement',-.021,0,(3.61+y)/2,width,3.61-y,.082,0x857968)
    }
  })
}

function elbow(state:Layout,b:Batch,s:number){
  const axis=roomFrame(s*(inner+half),turn,level)
  const q=box(axis,0,width,-half,half)
  state.rooms.push(q,box(axis,-.28,.53,-half,half),box(axis,.005,width-.005,-s*(half+.28),0))
  threshold(state,q,0)
  state.blocks.push(box(axis,half-.036,half+.036,-s*(half+.07),-s*(half-.069)))
  run(state,b,axis,()=>{
    b.sweep(ceramic(b,'paver'),0,width,[[-half,0],[half,0]],0xaaa39a,1.219)
    b.sweep(field(b,'cement'),0,width,[[-half,2.788],[half,2.788]],0xa39f94)
    b.sweep(field(b,'norman'),0,width,[[s*half,0,.75],[s*half,2.79]],0xfff0da,1.526)
    b.box('cement',half,-s*half,2.615,.062,.347,width,0x897e68)
    b.box('column',half,0,2.681,1.64,.181,.436,0x5f5b50)
    b.box('lamp',half,0,2.578,1.52,.044,.312,0xffefd6)
    b.pipe('chrome',0,width-.082,s*(half-.092),.948,.027,steel)
    b.rod('chrome',b.coord(width-.082,-half+.092,.948),b.coord(width-.082,half-.092,.948),.027,steel)
  })
  run(state,b,roomFrame(axis.u,turn+width,level,HALF),()=>{
    b.sweep(field(b,'norman'),-half,half,[[0,0,.67],[0,2.789]],0xfff0da,1.526)
    const k=-s
    const key=plate(b,'lincoln-under-turn-'+s,830,132,transferFace(s<0?'Uptown & The Bronx':'Downtown','1',k))
    b.box('column',0,.041,1.81,.074,.314,1.917,ink)
    b.face(key,0,.081,1.81,1.885,.293,HALF)
  })
}

function east(state:Layout,b:Batch){
  const {main}=state,ctx=main.ctx.find(q=>q.deck.uptown)!
  const {u}=hall(main,ctx).axis
  const axis=avenue(0),back=inner+width
  const q=box(axis,cross.end,top,u-.813,back)
  state.rooms.push(q,box(axis,cross.end,top+.28,inner,back))
  state.blocks.push(box(axis,top-.077,top+.077,inner+half-.038,inner+half+.038))
  run(state,b,axis,()=>{
    for(const y of [0,3.61])b.sweep(y?'cement':ceramic(b,'paver'),cross.end,top,
      [[u,y],[back,y]],y?0xa49983:0xb3ada0,1.219)
    b.sweep(field(b,'norman'),cross.end,top,[[back,0,.65],[back,3.61]],0xfff0da,1.526)
    const d=(cross.end+top)/2
    b.box('column',d,u,3.163,.319,.88,top-cross.end,0x9e937f)
    b.box('column',d,(u+back)/2,2.98,1.831,.192,.436,0x5f5b50)
    b.box('lamp',d,(u+back)/2,2.872,1.627,.044,.312,0xffefd6)
  })
  for(const [v,to] of [[cross.end,back],[top,inner]]){
    run(state,b,roomFrame(0,v,0,HALF),()=>{
      b.sweep(field(b,'norman'),u,to,[[0,0,.63],[0,3.61]],0xfff0da,1.526)
    })
  }
  // White-lit 65 St underpass sign, including the distinction between
  // the accessible exit ahead and the stair-only direction change.
  run(state,b,axis,()=>{
    const key=plate(b,'lincoln-underpass-east',1456,270,(p,w,h)=>{
      p.fillStyle='#fffaed';p.fillRect(0,0,w,h)
      p.fillStyle=red;p.fillRect(0,0,223,h)
      label(p,'Exit',111,68,117,194,'#fff','center')
      arrow(p,110,193,49)
      accessibility(p,276,56,36)
      const dark='#111519'
      label(p,'66 St &',332,57,74,395,dark)
      label(p,'Broadway',251,141,79,458,dark)
      label(p,'Elevator',251,223,77,435,dark)
      p.fillStyle=dark;p.fillRect(739,18,6,232)
      label(p,'Underpass to',788,88,77,501,dark)
      label(p,'Downtown',789,176,81,412,dark)
      bullets(p,'1',1248,179,37)
      arrow(p,1367,142,72,1.5,false,dark)
    })
    const d=cross.end+.088,x=u-1.636
    b.box('rubber',d,x,2.487,2.949,.57,.143,ink)
    b.face(key,d-.078,x,2.487,2.893,.532,0)
    b.face(ctx.deck.panels.name,d+.078,x,2.487,2.781,.541,PI)
    for(const k of [-1,1])b.box('column',d,x+k*1.13,3.131,.051,.943,.039,ink)
  })
}

function passage(state:Layout,b:Batch){
  const q=box(tube,-span-.298,span+.298,-half,half)
  state.rooms.push(q)
  for(const d of [-span,span])threshold(state,q,d)
  run(state,b,tube,()=>{
    b.sweep(ceramic(b,'paver'),-span,span,[[-half,0,.693],[0,0,.927],[half,0,.693]],0xaca497,1.2192)
    b.box('rubber',0,0,.002,.014,.004,2*span,0x58524d)
    b.sweep(field(b,'cement'),-span,span,[[-half,2.458],[half,2.458]],0xa59a83,2.43)
    for(const k of [-1,1]){
      const x=k*half
      b.sweep(field(b,'norman'),-span,span,[[x,0,.6],[x,.655]],0xfff0da,1.524)
      b.sweep(porcelain(b,true),-span,span,[[x,.655],[x,2.24,1.124]],0xfaf2e5,1.829)
      for(const y of [.682,2.163])b.box('base',0,x,y,.032,.098,2*span,0xb2996a)
      b.box('base',0,x,.049,.048,.097,2*span,0x343432)
      // The continuous chamfered cove lights repeat on both side walls.
      const n=17,len=2*span/n
      for(let j=0;j<n;j++){
        const d=(j+.5)*len-span,roll=-k*PI/4
        b.box('column',d,x-k*.123,2.333,.421,.128,len,0x46433d,0,0,roll)
        b.box('strip',d,x-k*.187,2.271,.303,.039,len-.223,
          (j+k)%7===0?0xffedd0:0xfff8e6,0,0,roll)
      }
    }
    for(const k of [-1,1]){
      const key=plate(b,'lincoln-next-'+k,1112,134,(p,w,h)=>{
        p.fillStyle='#111416';p.fillRect(0,0,w,h)
        arrow(p,61,67,49)
        p.fillStyle=red;p.fillRect(119,0,214,h)
        label(p,'Exit',136,63,108,185)
        label(p,k>0?'66 St & Broadway':'65 St & Columbus Av',362,35,57,585)
        label(p,k>0?'Uptown & The Bronx':'Downtown • Lincoln Center',362,97,58,602)
        bullets(p,'1',1035,66,49)
      })
      b.box('column',k*8.278,0,2.298,2.26,.311,.062,ink)
      b.face(key,k*8.278-k*.034,0,2.298,2.208,.269,k>0?0:PI)
    }
  })
}

export function underpass(state:Layout,b:Batch){
  east(state,b)
  for(const s of [-1,1]){
    flight(state,b,s,false)
    flight(state,b,s,true)
    elbow(state,b,s)
  }
  passage(state,b)
  return [{axis:tube,a:-span+.419,z:span-.419,lanes:[-.612,.612]}]
}
