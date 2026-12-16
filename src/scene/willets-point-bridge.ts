import type {Layout} from './hub-plan.ts'
import {type Batch,tint} from './geometry.ts'
import {blade,box,run} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'
import {gates} from './willets-point-fares.ts'
import {column,flight,floor,guard,slab,tubes} from './willets-point-steel.ts'
import {bridge,mezz,hall,lowerWalk,walkCenter,walkL,walkR,walkStart,walkEnd,slotWidth,
  wood,face,black,bright,green,east,citi,park} from './willets-point-plan.ts'

const l=walkCenter-slotWidth/2,r=walkCenter+slotWidth/2,turn=33.24,join=62.993

function boards(b:Batch,a:number,z:number,u:number,v:number,y:number,h=0){
  const count=Math.ceil((z-a)/.188),pitch=(z-a)/count
  for(let i=0;i<count;i++){
    const p=a+pitch*i
    const top=y+h*i/count
    slab(b,p,p+pitch-.009,u,v,top,.076,tint(wood,.904+.15*Math.sin(i*18.33)).getHex(),
      h*(pitch-.009)/(z-a),'base')
  }
  slab(b,a,z,u,v,y-.052,.46,0x554c43,h)
}

function platformEnd(state:Layout,b:Batch){
  const x=(walkL+walkR)*.5,part=(walkR-walkL)/3
  state.rooms.push(box(bridge,face-.86,walkStart,walkL,walkR))
  run(state,b,bridge,()=>{
    boards(b,face,walkStart,walkL,walkR,0)
    // Three shallow gable bays over the special-event fare line. A wide
    // passage at the center is clear of the high steel exit gates.
    for(let i=0;i<3;i++){
      const mid=x+(i-1)*part,a=face-.123,z=26.359
      const side=part/2,angle=Math.atan2(1.328,side)
      for(const s of [-1,1]){
        const edge=mid+s*side,rafter=mid+s*side/2
        const width=Math.hypot(side,1.328)
        b.box('paint',(a+z)*.5,rafter,4.171,width,.147,z-a,0x9f9b96,0,0,-s*angle)
        if(s>0||i===0){
          b.box('column',(a+z)/2,edge,3.312,.229,.351,z-a,green)
          for(const d of [face+.273,z-.282]){
            column(b,d,edge,0,3.194,true)
            state.blocks.push(box(bridge,d-.152,d+.152,edge-.152,edge+.152))
          }
        }
        for(const d of [a,z,(a+z)*.5])
          b.box('column',d,rafter,4.031,width,.176,.193,0x6f7471,0,0,-s*angle)
        tubes(b,a,z,mid+s*1.519,3.498)
      }
      gates(state,b,bridge,20.013,mid,i===1?5:7,part-(i===1?2.14:.859),-1,
        'Special events • '+east,park)
    }
    guard(b,face,turn,walkL,0,0,true,black);guard(b,face,turn,walkR,0,0,true,black)
    for(const [u,v] of [[walkL,l],[r,walkR]]){
      state.rooms.push(box(bridge,walkStart-.677,turn+.207,u,v))
      boards(b,walkStart,turn,u,v,0)
      guard(b,walkStart,turn,u===r?r:l,0,0,true,black)
    }
    for(const h of [.158,.457,.82,1.131])
      b.rod('paint',b.coord(walkStart,l,h),b.coord(walkStart,r,h),.036,black)
    for(let i=0;i<=19;i++)b.pole('paint',walkStart,l+slotWidth*i/19,.565,.028,1.136,black)
  })
}

// The through passage comes up between two higher walks. All three
// meet at the first approach span, on the LIRR side of the slot.
function slot(state:Layout,b:Batch){
  floor(state,b,hall,face,walkStart,l,r)
  state.rooms.push(box(hall,face-.658,walkStart+.274,l,r))
  run(state,b,hall,()=>{
    for(const x of [l,r]){
      guard(b,face,walkStart,x,0,0,true,green)
      tubes(b,face,walkStart,x+(x===l?.31:-.31),3.807)
      b.box('column',(face+walkStart)*.5,x,4.156,.236,.487,walkStart-face,green)
    }
    blade(b,face+.876,walkCenter,3.912,3.648,
      wayfinding(b,'Exit '+park),wayfinding(b,'Exit '+citi))
    for(let i=0;i<4;i++){
      const d=face+1.428+i*3.902
      b.box('column',d,walkCenter,4.271,slotWidth,.284,.281,green)
      for(const x of [l,r])column(b,d,x,0,4.203)
    }
  })
  flight(state,b,hall,walkStart,walkEnd,walkCenter,slotWidth,0,lowerWalk.h-mezz.h,1,false,wood)
  for(const [u,v] of [[walkL,l],[r,walkR]]){
    flight(state,b,bridge,turn,walkEnd,(u+v)*.5,v-u,0,lowerWalk.h,1,false,wood)
  }
  state.rooms.push(box(lowerWalk,walkEnd-.241,join,walkL,walkR))
  run(state,b,lowerWalk,()=>{
    boards(b,walkEnd,join,walkL,walkR,0)
    for(const x of [walkL,walkR])guard(b,walkEnd,join,x,0,0,true,black)
  })

  // Lamps, back to the beginning of the surveyed long span.
  run(state,b,bridge,()=>{
    for(const d of [29.309,46.262,60.632]){
      const h=lowerWalk.h*Math.max(0,Math.min(1,(d-turn)/(walkEnd-turn)))
      for(const x of [walkL+.118,walkR-.118]){
        b.pole('paint',d,x,h+1.724,.081,3.441,black)
        b.pole('lamp',d,x,h+3.607,.178,.392,0xffe0b7)
        b.pole('paint',d,x,h+3.824,.249,.099,black)
        b.pole('steel',d,x,h+.519,.126,1.037,bright)
      }
    }
  })
}

export function passerelle(state:Layout,b:Batch){
  platformEnd(state,b)
  slot(state,b)
  return [
    {axis:hall,a:face+.209,z:walkStart-.752,lanes:[1.76,4.143],spacing:9.8},
    {axis:bridge,a:face+1.19,z:27.582,lanes:[-5.131,10.464],spacing:14}
  ]
}
