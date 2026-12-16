import type {Layout} from './hub-plan.ts'
import {roomFrame,street} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {type Batch,PI} from './geometry.ts'
import {installLift} from './hub-lift.ts'
import {stationLifts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {across} from './nyc-sign-placement.ts'
import {accessibility,exitSign,controlEntry,label,plate} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {slab,tubes} from './willets-point-steel.ts'
import {emergencyStair} from './corona-rescue.ts'
import {walk,cross,streetLevel,junctionIsland as island,sites,door,lobby,carWidth,carDepth,rescue,galleryWidth as clear,
  green,cream,matte,teal,edge,steel,white,coal,flushing,manhattan} from './corona-plan.ts'

// The fare line in the bridge is independent from that in the timber
// crossunder. EL425 is the only car with a street or mezzanine door.
const streetX=-17.865
const depth=2.484
const doorWidth=1.311
const width=2.397
const entrance=streetX+depth/2
const shaft=roomFrame(entrance-depth,lobby,streetLevel,PI/2)
const a=-lobby-clear/2,z=a+clear
const end=island+1.711
const turn=-10.681
export const outlet=[a-.131,z+.131]
const cap=3.081

function equipment(b:Batch,d:number,x:number,sign:string){
  b.box('paint',d,x,1.227,.138,.461,.096,coal)
  b.box('steel',d-.061,x,1.121,.079,.066,.032,steel)
  b.box('lamp',d-.061,x,1.311,.091,.044,.027,0x8ddaca)
  const face=plate(b,'junction-lift-'+sign,360,126,(p,w,h)=>{
    p.fillStyle='#1e2122';p.fillRect(0,0,w,h)
    label(p,sign,w/2,71,84,331,'white','center')
  })
  b.face(face,d-.058,x,1.662,.208,.083,0)
}

function streetCar(state:Layout,b:Batch){
  const levels=[streetLevel,cross.h,walk.h,walk.h+3.704]
  installLift(state,b,{axis:shaft,rise:walk.h-streetLevel,through:true,code:'EL425',
    intermediate:[{height:cross.h-streetLevel,through:true}],width:width-.279,depth,door:doorWidth,
    labels:['Roosevelt Av','Mezzanine','Overpass'],startLevel:2})
  const total=levels[3]-streetLevel
  run(state,b,shaft,()=>{
    const side=width/2-.071,mid=total/2
    for(const k of [-1,1]){
      for(const t of [.08,depth-.08])b.box('column',t,k*side,mid,.139,total,.196,teal)
      b.box('glass',depth/2,k*side,mid,.041,total,depth,0x93b9bb)
      for(const h of [0,2.667,4.014,5.797,8.427,10.92,13.757,15.221,17.398])
        b.box('column',depth/2,k*side,h,.113,.111,depth,green)
      b.sweep(exteriorSkin(b,'glass-block'),.128,depth-.128,
        [[k*(side+.06),2.661],[k*(side+.06),13.704]],0x96b3b7,.813,1.524)
    }
    for(let i=0;i<3;i++){
      const y=levels[i]-streetLevel,h=levels[i+1]-levels[i]
      const s=i===0?-1:1,d=i===0?0:depth,edge=d+s*.092
      const panel=width/2-doorWidth/2
      state.blocks.push(box({...shaft,h:levels[i]},0,depth,-width/2,width/2))
      b.box('glass',depth-d,0,y+h/2,width-.099,h,.039,0x8dacb0)
      for(let t=.102;t<h-.02;t+=1.296)b.box('column',depth-d,0,y+t,width,.085,.108,teal)
      b.box('column',d,0,y+2.348,width,.337,.123,teal)
      b.box('glass',d,0,y+(h+2.516)/2,width-.097,h-2.516,.05,0x82a6ae)
      for(let t=2.622;t<h+.077;t+=1.187)b.box('column',d,0,y+t,width,.105,.151,green)
      for(const k of [-1,1]){
        const x=k*(width-panel)/2
        b.box('steel',d,x,y+1.103,panel,2.207,.157,0x607a74)
        b.box('chrome',edge,k*(doorWidth/2+.044),y+1.103,.078,2.207,.073,steel)
        b.box('paint',edge,x,y+1.128,.183,.462,.054,coal)
        b.box('lamp',edge+s*.041,x,y+1.255,.114,.051,.041,0xabe3a9)
        b.box('steel',edge+s*.057,x,y+1.085,.091,.086,.032,white)
      }
      const to=i===0?controlEntry(b,'7','Junction Blvd Station',9):exitSign(b,i===1?'Street • Overpass':'Street • Mezzanine')
      b.face(to,edge+s*.019,0,y+2.363,2.207,.319,i===0?0:PI)
    }
    b.box('column',depth/2,0,total,width+.55,.213,depth+.51,green)
    b.box('steel',depth/2,0,total+.138,width+.203,.08,depth+.273,matte)
    equipment(b,-.118,-.942,'EL425')
    for(const k of [-1,1])for(const d of [-.657,1.317,depth+.391])
      b.pole('paint',d,k*1.607,.586,.083,1.17,0xebb434)
  })
  const pavement=street(streetLevel)
  const outside=entrance-depth
  state.rooms.push(box(pavement,outside-3.197,outside+.061,a-1.316,z+1.316))
  run(state,b,pavement,()=>{
    slab(b,outside-3.617,entrance+.637,a-1.541,z+1.54,.016,.289,0x9d9284)
    for(let d=outside-3.139;d<entrance;d+=1.031)
      b.box('paint',d,-lobby,.014,clear+2.947,.006,.013,0x645f5a)
  })
  const x=-sites['707'].outer
  state.rooms.push(box(cross,entrance-.084,x+.834,a,z))
  run(state,b,cross,()=>{
    slab(b,entrance,x,a,z,0,.346,0xa96a54)
    slab(b,entrance,x,a,z,cap+.062,.148,cream)
    for(const side of [a,z]){
      b.sweep(exteriorSkin(b,'siding'),entrance,x,[[side,0],[side,cap]],cream,1.524)
      for(const h of [.093,.782,cap-.093])b.box('paint',(entrance+x)/2,side,h,.151,.116,x-entrance,green)
      for(let i=0;i<=4;i++)b.box('paint',entrance+(x-entrance)*i/4,side,cap/2,.109,cap,.102,green)
    }
    tubes(b,entrance,x,-lobby,cap-.18)
    blade(b,x-.216,-lobby,2.945,2.681,wayfinding(b,'Station booth'),exitSign(b,'Street & Overpass'))
  })
}

function fareLine(state:Layout,b:Batch){
  const center=-lobby
  for(const k of [-1,1]){
    const x=center+k*1.114
    state.blocks.push(box(walk,turn-.569,turn+.569,x-.49,x+.49))
    b.box('steel',turn,center+k*.582,1.086,.076,2.178,1.01,steel)
    b.box('paint',turn-.61,center+k*.605,1.123,.183,.296,.167,coal)
    b.box('lamp',turn-.705,center+k*.605,1.212,.123,.044,.013,0x6cf3d1)
    if(k<0){
      // Keep one working HEET position and a separate accessible gate.
      // Earlier surveys describe two full-height rotors here.
      for(let j=0;j<=8;j++)b.pole('steel',turn,x-.521+j*.131,1.107,.026,2.214,steel)
      for(const h of [.111,1.038,2.165])b.box('steel',turn,x,h,1.108,.118,.101,steel)
      const face=plate(b,'junction-accessible-gate',547,174,(p,w,h)=>{
        p.fillStyle='#194287';p.fillRect(0,0,w,h)
        accessibility(p,66,83,55,'white')
        label(p,'Accessible',148,51,63,374,'white')
        label(p,'gate',148,127,67,324,'white')
      })
      b.box('paint',turn,x,1.475,.912,.302,.125,coal)
      for(const side of [-1,1])b.face(face,turn+side*.067,x,1.475,.901,.288,side<0?0:PI)
      b.box('paint',turn+.61,center-.605,1.123,.183,.296,.167,coal)
      b.box('lamp',turn+.705,center-.605,1.212,.123,.044,.013,0x6cf3d1)
      continue
    }
    for(let j=0;j<=14;j++){
      const angle=k*(j/14-.5)*PI
      b.pole('steel',turn+.512*Math.sin(angle),x+k*.489*Math.cos(angle),1.074,.019,2.126,steel)
    }
    b.pole('steel',turn,x,1.051,.069,2.121,steel)
    for(let j=0;j<10;j++)for(let r=0;r<3;r++){
      const u=PI*2*r/3+.32
      b.rod('chrome',b.coord(turn,x,.217+j*.172),b.coord(turn+.419*Math.cos(u),x+.431*Math.sin(u),.217+j*.172),.024,steel)
    }
    b.box('steel',turn,x,2.149,1.086,.189,1.087,matte)
  }
  across(b,{d:turn,x:center,roof:3.076,floor:0,width:3.119,height:.389,clearance:2.424},
    controlEntry(b,'7','Local & Express',9),exitSign(b,'Elevator to street'))
}

function gallery(state:Layout,b:Batch){
  const length=end-entrance
  const n=Math.ceil(length/1.422),step=length/n
  state.rooms.push(box(walk,entrance-.061,end,a,z))
  const glass=exteriorSkin(b,'glass-block')
  run(state,b,walk,()=>{
    slab(b,entrance,end,a,z,0,.324,0x837e73)
    slab(b,entrance,end,a-.29,z+.29,cap+.334,.206,teal)
    b.sweep(exteriorSkin(b,'roof'),entrance-.129,end+.129,[[a-.227,cap+.356],[-lobby,cap+.707],
      [z+.227,cap+.356]],0x838b85,1.524)
    for(const k of [-1,1]){
      const south=entrance+8.712
      b.rod('column',b.coord(entrance,-lobby+k*1.533,-.586),b.coord(south,-lobby-k*1.533,-.586),.067,green)
      b.rod('column',b.coord(entrance,-lobby+k*1.533,-.537),b.coord(south,-lobby+k*1.533,-.537),.093,teal)
      b.rod('column',b.coord(entrance,-lobby+k*1.421,-1.524),b.coord(entrance+2.261,-lobby+k*1.421,-.527),.072,green)
      b.box('steel',entrance,-lobby+k*1.421,-1.297,.171,1.593,.261,green)
    }
    for(const k of [-1,1]){
      const x=-lobby+k*clear/2
      b.box('column',(entrance+end)/2,x,-.33,.173,.528,length,teal)
      const centers=k>0?[-island,island]:[-island]
      const radius=k>0?carWidth/2:rescue.width/2
      const cuts=[entrance,...centers.flatMap(d=>[d-radius,d+radius]),end]
      b.box('column',(entrance+end)/2,x,cap+.058,.183,.224,length,teal)
      for(let j=0;j<cuts.length-1;j+=2){
        const left=cuts[j],right=cuts[j+1]
        const count=Math.ceil((right-left)/1.461),width=(right-left)/count
        for(let i=0;i<count;i++){
          const d=left+width*i,u=d+width/2
          b.sweep(glass,d,d+width,[[x,.132],[x,.883]],0xc6d2ca,.824,1.22)
          b.box('glass',u,x,1.938,.049,2.094,width,0xaad0d3)
          for(const h of [.071,.922,2.946])b.box('column',u,x,h,.137,.107,width,green)
          b.box('column',d,x,cap/2,.153,cap,.109,green)
          b.box('paint',u,x,1.943,.068,2.026,.048,edge)
        }
        b.box('column',right,x,cap/2,.153,cap,.109,green)
      }
      for(let i=0;i<6;i++){
        const p=entrance+i*length/6,t=p+length/6
        if(centers.some(q=>p<q+radius&&t>q-radius))continue
        b.rod('column',b.coord(p,x+k*.154,i%2===0?.126:2.977),
          b.coord(t,x+k*.154,i%2===0?2.977:.126),.082,teal,.129)
      }
    }
    for(let i=0;i<=n;i++){
      const d=entrance+step*i
      b.box('column',d,-lobby,cap-.015,clear,.201,.128,teal)
      b.box('paint',d,-lobby,0,clear,.009,.017,0x534d42)
    }
    b.box('base',end,-lobby,1.561,clear,3.122,.14,cream)
    b.box('paint',end-.09,-lobby,1.107,1.068,2.221,.061,teal)
    b.face(wayfinding(b,'Employees only'),end-.14,-lobby,1.716,.876,.179,0)
    tubes(b,entrance,end,-lobby,2.884)
    fareLine(state,b)
    blade(b,-island-1.863,-lobby,2.842,3.077,wayfinding(b,manhattan,'7'),exitSign(b,'Roosevelt Av'))
    blade(b,island-1.943,-lobby,2.842,3.077,wayfinding(b,flushing,'7'),wayfinding(b,manhattan,'7'))
  })
}

export function overpass(state:Layout,b:Batch){
  streetCar(state,b)
  stationLifts(state,b)
  gallery(state,b)
  emergencyStair(state,b)
  for(const x of [-island,island]){
    state.blocks.push(box(walk,x-carWidth/2,x+carWidth/2,-door,-door+carDepth))
    state.rooms.push(box(walk,x-carWidth/2,x+carWidth/2,-door-.67,-door+carDepth))
  }
}
