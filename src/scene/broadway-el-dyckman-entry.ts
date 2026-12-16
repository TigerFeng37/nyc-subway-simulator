import {type Batch,PI} from './geometry.ts'
import {type Layout,avenue,roomFrame} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {cross} from './broadway-local-plan.ts'
import {parapet} from './broadway-el-house.ts'
import {globe} from './broadway-96-entry.ts'
import {wayfinding} from './union-stairs.ts'
import {black,green,ground,steel} from './broadway-el-plan.ts'
import {light} from './broadway-el-dyckman-tile.ts'

export const dyLobby=avenue(-6.556)
const street=ground('109'),rise=dyLobby.h-street.h
const half=rise/2,turn=avenue(street.h+half)
const stone=0xb5a791

// Two exterior ramps meet on one level turning platform. Both the
// plinth and the handrails use the actual walking slope of the walker.
function ramp(state:Layout,b:Batch,k:number){
  const d=k>0?68.518:66.354
  const axis=cross(k>0?street:turn,d,k>0?.858:14.258,k)
  const length=13.4,w=.904
  const o={a:0,z:length,l:-w,r:w,rise:half,opening:'up' as const,ascent:1,ramp:true}
  state.main.flights.push({o,axis,from:axis.h,to:axis.h+half,ctx:state.main.ctx[0]})
  run(state,b,axis,()=>{
    const len=Math.hypot(half,length),tilt=Math.atan2(half,length)
    b.box('cement',length/2,0,half/2-.102,w*2,.198,len,stone,0,tilt)
    for(const s of [-1,1]){
      b.box('cement',length/2,s*w,half/2-.151,.145,.55,len,0xa1907c,0,tilt)
      for(const h of [.132,.967,1.139])
        b.rod('steel',b.coord(0,s*w,h),b.coord(length,s*w,h+half),.032,green)
      for(let j=0;j<=80;j++){
        const t=j/80,size=j%8?.022:.054
        b.pole('column',t*length,s*w,t*half+.615,size/2,.981,green)
      }
      b.rod('steel',b.coord(0,s*(w-.093),.92),b.coord(length,s*(w-.093),half+.92),.038,steel)
    }
    for(const d of [2.077,7.36,12.282]){
      const height=half*d/length+axis.h-street.h
      b.box('cement',d,0,height/2+street.h-axis.h,.33,height,.25,stone)
    }
  })
}

export function approach(state:Layout,b:Batch){
  const x=-3.794,w=2.021,n=13,len=3.926,a=66.945
  const axis=roomFrame(x,a+len,street.h,PI)
  const o={a:0,z:len,l:-w,r:w,ascent:1,rise,opening:'up' as const,ramp:true}
  state.main.flights.push({o,axis,from:axis.h,to:dyLobby.h,divided:true,ctx:state.main.ctx[0]})
  state.rooms.push(box(street,a+len-.28,79.442,-8.475,16.937),box(street,67.496,71.253,-1.482,1.16),
    box(turn,65.421,69.519,13.89,16.604),box(dyLobby,63.384,67.181,-6.327,1.193))
  run(state,b,street,()=>{
    b.box('cement',73.812,4.224,-.118,25.406,.233,11.252,0xbcb5a5)
    for(let d=68.537;d<79;d+=1.79)b.box('base',d,4.22,.002,25.375,.005,.017,0x89877d)
    b.box('cement',66.778,-2.632,rise/2-.01,7.267,rise,.333,stone)
    b.box('cement',65.333,-2.632,rise/2-.01,7.262,rise,2.558,stone)
    b.box('cement',67.41,15.439,half/2-.004,2.374,half,4.003,stone)
  })
  for(const k of [1,-1])ramp(state,b,k)
  for(const j of [65.488,69.379])parapet(state,b,cross(turn,j,0,1),14.289,16.526,0)
  parapet(state,b,turn,65.488,69.379,16.526)
  parapet(state,b,street,69.474,70.94,-1.446)
  parapet(state,b,dyLobby,64.603,66.898,-6.192)
  run(state,b,axis,()=>{
    for(let j=0;j<n;j++){
      const h=rise*(j+1)/n,d=(j+.5)*len/n
      b.box('granite',d,0,h/2,w*2,h,len/n,0xaaa294)
      b.box('steel',d-.123,0,h+.004,w*2,.012,.058,0xc0bdb6)
    }
    for(const s of [-1,0,1]){
      for(const h of [.165,.942])
        b.rod('steel',b.coord(0,s*w,h),b.coord(len,s*w,h+rise),.039,s?green:steel)
      for(let j=0;j<=n;j++){
        if(!s&&j%3)continue
        const h=rise*j/n,d=len*j/n
        b.pole('steel',d,s*w,h+.53,s?.021:.037,.858,s?green:steel)
      }
      if(!s)continue
      b.pole('column',.066,s*w,1.189,.076,2.378,green)
      globe(b,.066,s*w,2.529)
    }
  })
}

// The doors sit beneath the elevated tracks. A short angled return
// follows the triangle made by Hillside, Nagle and Dyckman Street.
export function entrance(state:Layout,b:Batch){
  const d=64.372,r=1.324,h=2.584
  for(const [l,u] of [[-7.45,-5.951],[-2.956,-2.693],[.292,.924]]){
    state.blocks.push(box(dyLobby,d-.143,d+.133,l,u))
  }
  run(state,b,dyLobby,()=>{
    for(const x of [-4.456,-1.197])light(b,d,x,r,h,4.37,true)
    for(const [x,w,height] of [[-6.686,1.485,5.767],[-2.826,.374,4.439],[.614,.654,4.428]]){
      b.box('cement',d,x,height/2,w,height,.634,stone)
      for(let y=.045;y<height;y+=.456)
        b.box('cement',d+.34,x,y,w-.015,.016,.049,0x857463)
      for(const y of [.107,2.431,4.169])b.box('cement',d+.082,x,y,w+.183,.174,.72,0xccbea4)
    }
    b.box('base',d+.514,-2.838,2.394,5.892,.483,.167,black)
    b.face(wayfinding(b,'Dyckman Street Station','1'),d+.602,-2.838,2.394,5.797,.433,PI)
    b.box('base',d-.413,-2.838,2.393,4.313,.429,.172,black)
    b.face(wayfinding(b,'Exit Dyckman St & Nagle Av'),d-.507,-2.838,2.393,4.233,.396,0)
    for(const x of [-4.456,-1.197])b.box('lamp',d+.517,x,2.136,1.204,.049,.16,0xffefcc)
    b.box('cement',d,-2.886,4.398,7.866,.228,.911,0xbab09c)
    b.box('cement',d,-6.802,5.833,1.741,.237,.967,0xada28b)
  })
  const dx=6.663,dv=-4.126,len=Math.hypot(dx,dv)
  const slant=roomFrame(.791,d,dyLobby.h,Math.atan2(dx,dv))
  state.blocks.push(box(slant,0,len,-.172,.169))
  run(state,b,slant,()=>{
    b.box('cement',len/2,0,2.214,.459,4.428,len,stone)
    for(let h=.12;h<4.35;h+=.452)b.box('base',len/2,-.233,h,.021,.017,len,0x918474)
    for(const h of [.123,1.308,4.265])b.box('cement',len/2,-.013,h,.643,.201,len+.162,0xc7bda9)
    for(const d of [0,len/2,len])b.box('cement',d,0,2.211,.554,4.431,.216,0xb1a691)
  })
}
