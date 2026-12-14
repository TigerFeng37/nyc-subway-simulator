import type {Batch} from './geometry.ts'
import type {Rect} from './nyc-bay.ts'
import {center,slab} from './atlas-sas-layout.ts'
import {pier} from './atlas-service-hall.ts'
import {exposedWell} from './atlas-service-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {fareControl} from './fare-control.ts'
import {topWell} from './times-links.ts'
import {crewDoor} from './union-signs.ts'
import {includes,lower,mapped,upper,type Layout,type Room,type Stop} from './times-plan.ts'

type Door=[wall:number,start:number,end:number,label?:string,elevator?:string]
export type Lobby=Room&{id:Stop;doors?:Door[];rows?:number[];endWalls?:boolean}
export const lobbyHeight=(id:Stop,h:number)=>h===lower?3.006:id==='A27'?3.142:4.815
const steel=0x5c5f5c,ink=0x2a2e2e

function masks(state:Layout,room:Lobby){
  const {axis,id}=room
  const below:Rect[]=[],above:Rect[]=[],reserve:Rect[]=[]
  for(const line of state.lines.values()){
    if(line.id==='R16'&&id!=='R16'||id==='R16'&&line.id!=='R16')continue
    for(const {o,from,to,lift,axis:independent} of line.flights){
      const source=independent??line.axis
      const start=independent&&from===axis.h
      const end=to===axis.h,passes=from<axis.h&&axis.h<to
      if(!end&&!passes&&!start)continue
      const door=independent&&end?topWell(o):o.motor&&end?exposedWell({...o,opening:'down'}):o
      const q=mapped(source,door,axis)
      if(q.a>room.z||q.z<room.a||q.l>room.r||q.r<room.l)continue
      reserve.push(q)
      if(!lift){
        if(from<axis.h)below.push(q)
        if(start||from>axis.h||passes)above.push(q)
      }
      // Moving through a well is governed by its treads. From the side
      // the railings, closed shafts and escalator casings are barriers.
      const keep={...door}
      if((end||start)&&!lift){
        const direction=o.ascent!*Math.sign(to-from)*(start?-1:1)
        if(direction>0)keep.z-=.253
        else keep.a+=.253
      }
      state.blocks.push({...mapped(source,keep,axis),axis})
    }
  }
  if(id==='R16'&&room.z>65){
    const oval={a:74.51-6.662,z:74.51+6.662,l:-7.89,r:7.89}
    below.push(oval);reserve.push(oval)
  }
  return {below,above,reserve}
}

// Repeated service doors along the passage are not a row of crew rooms.
function grate(b:Batch,d:number,x:number,k:number){
  b.box('column',d,x-k*.028,1.144,.062,2.294,1.258,ink)
  b.box('steel',d,x-k*.067,1.124,.033,2.221,1.133,0x616765)
  for(let j=0;j<8;j++)
    b.box('column',d,x-k*.088,.27+j*.047,.052,.032,.714,0x454845)
  b.box('steel',d+.417,x-k*.114,1.04,.1,.078,.166,0xb6b5a9)
}

function shell(state:Layout,b:Batch,room:Lobby,y:number){
  const {a,z,l,r,id,doors=[],axis}=room
  const tile=porcelain(b)
  const line=state.lines.get(id)!
  const ind=id==='A27',green=id==='R16'
  const band=ind?0x463d5a:green?0x456454:0x5d776a
  for(const k of [-1,1]){
    const x=k>0?r:l
    const gaps:Rect[]=[]
    for(const [wall,lo,hi,label,lift] of doors){
      if(wall!==k)continue
      gaps.push({a:lo,z:hi,l:x-.02,r:x+.02})
      if(label){
        const ctx={...line.ctx[0],f:0,y,b}
        // The 40 St arrays at A021 and R143 have eight turnstiles.
        // Split the array between the two street stair returns. Only the
        // Broadway fare area includes the high exit at the end.
        const south=id!=='A27'&&label.includes('40 St')
        const lanes=south?4:id==='R16'||id==='A27'?7:8
        fareControl(ctx,{a:lo,z:hi,x,s:-k,street:label,upper:true,lift,lanes,
          highExit:south&&id==='R16'&&k===1,levelExit:label.includes('Port Authority')})
        const edge=x+k*.988
        state.rooms.push({axis,a:lo,z:hi,l:Math.min(x-k*.57,edge),r:Math.max(x-k*.57,edge)})
      }
    }
    slab({a,z,l:x-.008,r:x+.008},gaps,(lo,hi)=>{
      b.sweep(tile,lo,hi,[[x,0,.54],[x,1.63,1.12],[x,y,.77]],0xf1eee3,1.8288)
      b.sweep('base',lo,hi,[[x-k*.044,.012],[x-k*.044,.162],[x,.18]],0x514d47)
      if(!ind||axis.h!==upper){
        b.sweep('paint',lo,hi,[[x-k*.018,2.261],[x-k*.018,2.491]],band)
        for(const p of [2.222,2.494])b.sweep('paint',lo,hi,[[x-k*.022,p],[x-k*.022,p+.029]],0xa0946d)
      }
      for(let d=lo+3.965;d<hi-.86;d+=ind?26.324:31.815)grate(b,d,x,k)
    })
    if(room.endWalls===false)continue
    const d=k>0?z:a
    const ends=doors.filter(([wall])=>wall===k*2).map(([,l,r])=>({a:d-.03,z:d+.03,l,r}))
    slab({a:d-.01,z:d+.01,l,r},ends,(_a,_z,left,right)=>{
      const w=right-left,x=center(left,right)
      b.box('tile',d,x,y/2,w,y,.122,0xe3dfd2)
      b.box('paint',d-k*.067,x,2.375,w,.286,.029,band)
      b.box('base',d-k*.078,x,.084,w,.172,.053,ink)
      if(w>3){
        b.box('column',d-k*.11,x,1.148,1.347,2.301,.087,ink)
        b.box('steel',d-k*.17,x,1.112,1.216,2.211,.054,steel)
        b.box('steel',d-k*.218,x+.461,1.062,.187,.071,.098,0xb5b8b0)
        // NYCT §3.6. A facility ID is 12 by 4¼ inches.
        if(k===1)b.face(crewDoor(b),d-.201,x,1.56,.305,.108,0)
      }
    })
  }
}

// A room is a part of one straight alignment. Adjacent rooms on another
// alignment meet an open edge. Shaft cuts are projected into this room
// before cutting both the paving and the underside of the ceiling.
export function lobby(state:Layout,b:Batch,room:Lobby){
  const {axis,id,a,z,l,r,rows=[]}=room
  const y=lobbyHeight(id,axis.h)
  const ind=id==='A27',mid=center(l,r)
  const {above,below,reserve}=masks(state,room)
  const floor=ind?0xb7aa98:axis.h===lower?0x978e81:0xc9beaa
  const blockColor=ind?0x273449:id==='127'?0xd5cdbb:id==='R16'?0xaca58f:0x365749
  const tile=porcelain(b),line=state.lines.get(id)!
  state.rooms.push({...room,a:a-.218,z:z+.218,l:l-.218,r:r+.218})
  b.onRail(d=>state.frame(axis,d),()=>{
    const bright=(d:number)=>.937+.187*Math.sin((d-a)*Math.PI/4.572)**2
    slab(room,below,(a,z,l,r)=>{
      b.sweep(tile,a,z,[[l,0],[r,0]],floor,3.6576,1.524,undefined,bright,(d,x)=>[x/3.6576,d/3.6576])
      b.sweep('cement',a,z,[[l,-.157],[r,-.157]],0xb0a99a)
      if(ind)for(let d=Math.ceil((a-.18)/9.144)*9.144;d<z;d+=9.144){
        const first=Math.max(a,d),last=Math.min(z,d+.18)
        b.sweep('paint',first,last,[[l,.002],[r,.002]],0x817366)
      }
    })
    slab(room,above,(a,z,l,r)=>{
      b.sweep('cement',a,z,[[l,y],[r,y]],ind?0xb9b4a0:0xbcb6a6,2.4384)
    })
    const channels=Math.max(1,Math.round((r-l)/4.88))
    const long=ind&&r-l>20
    // Through the low hall, fit the light channels between the two
    // 7 Avenue stair heads. In the IND, alternate luminous panels and
    // open concrete bays, with continuous side beams over the ramps.
    const lightSlots=long?[-276.27,-266.769]:
      axis.h===lower?axis.s?[-5.765,-1.812,1.812,5.765]:[-10.351,-4.975,-1.841,1.841,4.975,10.351]:
      Array.from({length:channels},(_,j)=>l+(r-l)*(j+.5)/channels)
    const shadows=axis.h===lower||ind?
      reserve.map(q=>({...q,a:q.a-.836,z:q.z+.836,l:q.l-.269,r:q.r+.269})):above
    for(const x of lightSlots){
      slab({a,z,l:x-.215,r:x+.215},shadows,(a,z,l,r)=>{
        if(r-l<.387)return
        b.sweep('column',a,z,[[x-.152,y-.263],[x-.152,y-.412],[x+.152,y-.412],[x+.152,y-.263]],0x57554d)
        for(let d=a;d<z-.15;d+=1.524){
          const len=Math.min(z-d,1.524)
          b.box('lamp',d+len/2,x,y-.419,.226,.049,len-.059,Math.cos(d)> .79?0xfff3c7:0xfffbe9)
          b.box('steel',d+.029,x,y-.354,.345,.177,.044,0x625f5b)
        }
      })
    }
    for(const k of [-1,1]){
      const side=k>0?r:l
      for(const t of [.284,.424,.579]){
        const x=side-k*t
        b.pipe('column',a,z,x,y-.377,.058,t===.284?0x414441:0x716d61)
      }
    }
    const grid=ind?4.572:4.8768
    for(let d=a+.987,i=0;d<z-.152;d+=grid,i++){
      slab({l,r,a:d-.127,z:d+.127},above,(lo,hi,x,u)=>{
        if(hi-lo<.184)return
        b.box('column',d,center(x,u),y-.123,u-x,.247,.075,0xb9b09b)
        b.box('column',d,center(x,u),y-.234,u-x,.043,.265,0xbeb7a9)
      })
      for(const x of [l+.429,r-.429])b.box('steel',d,x,y-.45,.641,.045,.088,steel)
      if(long){
        const u=d+1.445
        b.box('column',d,mid,y-.132,r-l,.21,.412,0xcec8b8)
        for(const side of [-1,1]){
          const x=mid+side*1.868
          b.box('column',u,x,y-.084,3.736,.168,.855,0x6a695d)
          b.box('lamp',u,x,y-.183,3.57,.037,.741,i%3===1?0xfff1c9:0xfffbee)
          for(const k of [-1,0,1])b.box('steel',u,x+k*1.192,y-.206,.048,.037,.768,0x817f78)
        }
      }
      if(i%2!==0&&r-l<12)continue
      for(const x of rows){
        if(reserve.some(q=>includes(q,d,x,1.262)))continue
        pier({...line.ctx[0],b},d,x,0,y,blockColor)
        state.blocks.push({axis,a:d-.184,z:d+.184,l:x-.173,r:x+.173})
      }
      if(r-l>11&&i%5===2){
        b.pole('column',d,mid,y-.308,.029,.167,steel)
        b.pole('steel',d,mid,y-.413,.117,.074,0x9f9b8e)
        b.pole('rubber',d,mid,y-.484,.081,.087,0x262832)
      }
    }
    shell(state,b,room,y)
  })
}
