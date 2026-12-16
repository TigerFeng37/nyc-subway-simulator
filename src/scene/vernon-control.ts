import {type Batch,HALF} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {box,run,strip} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {agent} from './broadway-local-control.ts'
import {autoGate,fence,ticketMachine} from './bergen-control.ts'
import {controlEntry,label,plate} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {mosaic,serif,porcelain} from './bmt-ceramic.ts'
import {pitch,stiles} from './steinway-stiles.ts'
import {tracks,wallX,vernon,westGate,westOpening,westCeiling,exitAxis,vernonExit,black,
  jackson,control,eastGate,base,tread,landing,eastCeiling,eastOpening,stepAxis,rise,ochre} from './vernon-plan.ts'

export function fullTime(state:Layout,b:Batch,k:number,above:Room[]){
  const d=vernon(k),x=westGate*k,w=westOpening
  const left=d-w/2,right=d+w/2,h=westCeiling
  const hall=box(tracks,k<0?-39.292:-55.654,k<0?-10.911:-29.587,wallX*k,k<0?-16.356:18.126)
  lobby(state,b,state.main,hall,h,{above,band:0,open:[{k:-k,d,w}],lights:[9.489*k,12.794*k],tone:.785})
  const count=k<0?4:3,t=count*pitch/2
  stiles(state,b,exitAxis(k),-westGate,0,count)
  if(k<0)agent(state,b,tracks,d-t-1.196,x,k)
  run(state,b,tracks,()=>{
    const edge=(a:number,z:number,door=false)=>{
      if(z<=a)return
      fence(b,a,z,x,k,door)
      state.blocks.push(box(tracks,a,z,x-.074,x+.074))
    }
    edge(left,d-t-(k<0?2.114:.115))
    const start=d+t+.118
    if(k<0){
      const gate=start+.644
      autoGate(b,gate,x,k,true)
      state.blocks.push(box(tracks,gate+.439,gate+.689,x,x+1.174*k))
    }else edge(start,start+1.282,true)
    edge(start+1.282,right)
    b.box('base',d,k*wallX,h+.491,.182,.982,w+.1,0xc4bcab)
    b.box('column',d,k*wallX,h-.072,.248,.181,w+.024,black)
    b.box('column',d,x,2.419,.151,.43,3.292,black)
    b.face(wayfinding(b,'Exit '+vernonExit),d,x-k*.083,2.422,3.231,.39,-k*HALF)
    b.face(controlEntry(b,'7',k<0?'Manhattan':'Flushing'),d,x+k*.083,2.422,3.231,.39,k*HALF)
    for(let n=0;n<(k<0?2:1);n++){
      const u=right-.484-n*.909
      ticketMachine(b,u,x+k*.354,-k)
      state.blocks.push(box(tracks,u-.424,u+.424,x,x+k*.698))
    }
    strip(b,d-w/2,d+w/2,k*7.44,h-.021)
  })
}

function shortFlight(state:Layout,b:Batch,k:number){
  const axis=stepAxis(k),h=rise(k),low=base,high=base+tread(k)
  const half=eastOpening/2
  const o={a:low,z:high,l:-half,r:half,rise:h,ascent:1,opening:'up' as const,ramp:true}
  state.main.flights.push({o,axis,ctx:state.main.ctx[0],from:0,to:h,divided:true})
  state.rooms.push(box(axis,wallX-.746,low+.339,-half,half))
  state.rooms.push(box({...axis,h},high-.322,high+.673,-half,half))
  const ceiling=eastCeiling+h
  run(state,b,axis,()=>{
    const n=k<0?9:3
    for(let j=0;j<n;j++){
      const u=low+(j+.5)*.284,y=(j+1)*.162
      b.box('base',u,0,y/2,eastOpening,y,.284,0x3d3932)
      b.box('steel',u-.128,0,y-.037,eastOpening,.074,.035,j===0||j===n-1?0xeab332:0x726c62)
      for(let l=0;l<3;l++)b.box('rubber',u-.082+.028*l,0,y+.002,eastOpening,.005,.011,0x1e1b19)
    }
    const between=(low+wallX)*.5,mid=(wallX+high)*.5
    b.box('cement',between,0,-.086,eastOpening,.172,low-wallX,0xa79d8b)
    b.box('base',mid,0,ceiling+.061,eastOpening,.122,high-wallX,0xcbc39d)
    const delta=3.743-ceiling
    b.box('base',wallX,0,(ceiling+3.743)*.5,eastOpening,Math.abs(delta)+.02,.111,0xbeb49d)
    for(const side of [-1,1]){
      const u=side*half
      b.sweep(porcelain(b),wallX,high,[[u,0],[u,ceiling]],0xf3eee2,1.8288)
      b.box('base',mid,u,.085,.045,.169,high-wallX,black)
      b.rod('steel',b.coord(low-.23,u-.102*side,.924),b.coord(high+.229,u-.102*side,h+.986),.036,0xb2ada2)
    }
    for(const i of [0,1]){
      const u=i?high:low
      b.pole('column',u,0,.524+h*i,.042,1.04,i?black:ochre)
      for(const s of [-1,1])b.pole('steel',u+s*.047,0,.721+h*i,.027,.586,0x858985)
    }
    for(const y of [.71,.97]){
      b.rod('steel',b.coord(low,0,y),b.coord(high,0,h+y),.038,0xaca293)
      for(const s of [0,1]){
        const u=s?high:low
        b.pipe('steel',u-.382*(1-s),u+.382*s,0,y+s*h,.038,0xaca293)
      }
    }
    const cross=(wallX+high)*.5
    b.box('steel',cross,0,ceiling-.077,eastOpening,.138,.273,0x46443b)
    for(const s of [-1,1])b.box('lamp',cross+s*.069,0,ceiling-.157,eastOpening-.102,.042,.068,0xfffcf5)
  })
}

// A period parcel map, drawn in canvas from blocks and plot lines to
// recall the temporary map wrap in the 2019 views of the east landing.
function districtMap(b:Batch){
  return plate(b,'vernon-district',1372,612,(p,w,h)=>{
    p.fillStyle='#f7e7cc';p.fillRect(0,0,w,h)
    p.fillStyle='#b3cbd4';p.fillRect(0,0,91,h)
    for(let i=0;i<13;i++)for(let j=0;j<10;j++){
      const x=114+i*97,y=16+j*61
      p.fillStyle=['#e08f96','#e5c892','#efb8a8','#cc906d'][(i+j)%4]
      p.fillRect(x,y,82,48)
      p.strokeStyle='#715447';p.lineWidth=1.4;p.strokeRect(x,y,82,48)
      for(let n=0;n<6;n++){
        p.strokeRect(x+n*13.6667,y,13.67,48)
        if((n+i+j)%3===1)p.strokeRect(x+n*13.6667,y+9,13.67,11)
      }
    }
    p.beginPath();p.moveTo(252,h);p.lineTo(w,-44)
    p.lineWidth=55;p.strokeStyle='#cdac98';p.stroke()
    p.lineWidth=43;p.strokeStyle='#f7ead4';p.stroke()
    label(p,'LONG ISLAND CITY',137,39,38,413,'#533e32')
  })
}
function destination(b:Batch,k:number){
  return plate(b,'vernon-jackson-'+k,1140,144,(p,w,h)=>{
    p.fillStyle='#191a1c';p.fillRect(0,0,w,h)
    p.fillStyle='#9b2117';p.fillRect(486,0,168,h)
    label(p,'Exit',570,73,73,131,'#fff','center')
    for(const s of [-1,1]){
      const x=570+317*s
      label(p,'Jackson Av',x,35,44,303,'#fafafa','center')
      label(p,'& 50 Av',x,77,41,305,'#fafafa','center')
      label(p,(k<0?'N':'S')+(k*s<0?'E':'W')+' corner',x,119,39,305,'#fafafa','center')
      label(p,s<0?'←':'→',570+s*506,73,89,105,'#fafafa','center')
    }
  })
}
// Three sets of horizontal blades and a stationary comb. The two blade
// banks facing the lane are shown folded back to leave it traversable.
function released(state:Layout,b:Batch,k:number){
  const axis=control(k)
  for(const s of [-1,1]){
    const x=-s*eastGate
    const edge=(a:number,z:number,door=false)=>{
      fence(b,a,z,x,-s,door)
      state.blocks.push(box(axis,a,z,x-.103,x+.103))
    }
    edge(k<0?-1.968:-2.272,-.707)
    edge(.707,2.059,true)
    edge(2.059,k<0?2.272:3.052)
    for(const side of [-1,1]){
      const d=side*.675
      b.box('steel',d,x,1.114,1.422,2.228,.091,0xadb0ac)
      state.blocks.push(box(axis,side*.419,side*.725,x-.727,x+.727))
    }
    b.box('steel',0,x,2.273,1.462,.178,1.421,0xa8a7a1)
    b.pole('steel',-.418,x,1.119,.064,2.232,0xc3c1b9)
    b.box('column',.587,x,1.127,.349,2.234,.149,black)
    for(let j=0;j<11;j++){
      const h=.138+j*.185
      for(const n of [-1,0,1]){
        b.rod('chrome',b.coord(-.418,x,h),b.coord(n?-.41:-.632,x+n*.577,h),.022,0xc1c2bc)
      }
      b.rod('chrome',b.coord(.471,x-.474,h+.079),b.coord(.471,x+.474,h+.079),.023,0xb7b6ac)
    }
    const key=plate(b,'vernon-heet',455,98,(p,w,h)=>{
      p.fillStyle='#181d1e';p.fillRect(0,0,w,h)
      label(p,'Entry and exit',w/2,51,47,w-39,'#f6f4e8','center')
    })
    b.face(key,0,x+s*.737,2.273,1.136,.165,s*HALF)
    b.face(controlEntry(b,'7',k<0?'Manhattan':'Flushing'),0,x-s*.737,2.273,1.169,.169,-s*HALF)
    const sign=plate(b,'vernon-omny',137,187,(p,w,h)=>{
      p.fillStyle='#172328';p.fillRect(0,0,w,h)
      label(p,'OMNY',w/2,27,29,w-16,'#fff','center')
      label(p,')))',w/2,99,81,88,'#8cddbc','center')
    })
    b.box('rubber',.582,x-s*.691,1.182,.182,.303,.161,black)
    b.face(sign,.582,x-s*.788,1.182,.145,.216,-s*HALF)
  }
}

function closedDoor(b:Batch,d:number,x:number){
  const key=mosaic(b,'vernon-women',411,173,(p,w,h)=>{
    p.fillStyle='#27223c';p.fillRect(0,0,w,h)
    serif(p,'WOMEN',w/2,94,99,w-23)
  },5.9)
  b.box('steel',d,x+.056,1.146,.164,2.316,1.073,0x42413e)
  b.box('base',d,x+.153,1.123,.063,2.245,.952,0x888981)
  b.pole('steel',d-.301,x+.2,1.08,.046,.091,0xbcbab1)
  for(let i=0;i<11;i++)b.box('steel',d,x+.186,1.642+i*.029,.016,.021,.416,0x32302d)
  b.face(key,d+1.051,x+.047,1.819,.696,.247,HALF)
}

export function jacksonHall(state:Layout,b:Batch,k:number,above:Room[]){
  const q=landing(k),d=jackson(k),h=eastCeiling
  const l=k*(base+tread(k)),r=l+(k<0?-4.24:5.324)
  const long=box(q,k<0?58.224:38.34,k<0?112.734:81.26,l,r)
  const neck=box(q,108.161,112.734,r,-28.091)
  const path={k:-k,d,w:eastOpening}
  shortFlight(state,b,k)
  if(k<0){
    const cut={k,d:(neck.a+neck.z)/2,w:neck.z-neck.a}
    lobby(state,b,state.main,long,h,{open:[path,cut],above:[above[0]],band:0,lights:[l-2.331],tone:.824})
    lobby(state,b,state.main,neck,h,{open:[{...cut,k:1}],above:[above[1]],band:0,lights:[r-2.324],tone:.824})
  }else{
    lobby(state,b,state.main,long,h,{open:[path],above,band:0,lights:[l+2.272],tone:.837})
  }
  run(state,b,control(k),()=>released(state,b,k))
  run(state,b,q,()=>{
    if(k>0){
      b.face(districtMap(b),d,r-.041,1.32,8.611,2.599,-HALF)
      b.box('steel',d,r-.102,2.076,.084,.474,3.483,black)
      b.face(destination(b,k),d,r-.154,2.076,3.437,.439,-HALF)
    }else{
      closedDoor(b,d+6.871,r)
      b.box('column',d,r+.185,2.152,.218,.466,3.585,black)
      b.face(destination(b,k),d,r+.298,2.152,3.529,.442,HALF)
    }
    for(const m of [-1,1]){
      const v=d+m*5.592
      strip(b,v-1.093,v+1.093,r-k*.714,h-.023,true)
    }
  })
}
