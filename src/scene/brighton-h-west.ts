import {hRise} from '../nyc-avenue-h.ts'
import type {Batch} from './geometry.ts'
import {street,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {wayfinding} from './union-stairs.ts'
import {helpPoint} from './nyc-furniture.ts'
import {member} from './outdoor-frame.ts'
import {column} from './sheepshead-finish.ts'
import {facing,ground,navy,silver,green} from './sheepshead-plan.ts'
import {southbound,upper} from './brighton-avenue-h-plan.ts'

const metal=0x284f44,stone=0xcbbba0,dark=0x5d5753,oxide=0x97442c
const cream=0xd5cab4,warm=0xffefcf
const {a,z,l,r,x}=southbound

function masonry(state:Layout,b:Batch){
  const skin=exteriorSkin(b,'brick')
  run(state,b,ground,()=>{
    b.box('cement',(a+z)/2,(l+r)/2,hRise/2-.227,r-l,hRise+.397,z-a,0x746556)
    b.sweep(skin,a,z,[[l-.151,-.216],[l-.151,6.883]],0xa27350,1.363)
    for(const y of [.297,3.799,4.857,6.368,6.847])b.box('cement',(a+z)/2,l-.199,y,.246,.139,z-a+.257,stone)
    for(let i=0;i<=4;i++){
      const d=a+.131+i*(z-a-.262)/4
      b.box('cement',d,l-.224,3.286,.301,7.049,.292,0x895839)
      for(const y of [.331,3.885,6.76])b.box('cement',d,l-.241,y,.374,.259,.526,stone)
      if(i===4)continue
      const v=d+1.894
      b.box('column',v,l-.191,5.591,.07,1.419,2.579,metal)
      b.sweep(exteriorSkin(b,'glass-block'),v-1.222,v+1.222,[[l-.246,4.953],[l-.246,6.221]],0x83a7a4,1.389)
      for(const side of directions)b.box('column',v+side*.399,l-.269,5.592,.099,1.331,.081,green)
    }
    for(const k of directions){
      const d=k<0?a:z
      run(state,b,street(0),()=>{
        const u=-d-k*.129
        b.sweep(skin,l-.149,r,[[u,-.197],[u,3.845]],0x9d6042,1.367)
        for(const [p,q] of [[l-.149,x-1.021],[x+1.021,r]]){
          b.sweep(skin,p,q,[[u,3.817],[u,6.921]],0xb07752,1.367)
          for(const h of [4.151,4.81,6.287,6.686])b.box('cement',(p+q)/2,u,h,.213,.147,q-p,stone)
        }
      })
    }
    const m=(l+r)/2,w=(r-l)/2
    for(const k of directions){
      const e=m+k*(w+.516)
      b.sweep(exteriorSkin(b,'roof'),a-.898,z+.899,[[m,7.816],[e,7.122],[e,6.979],[m,7.617]],metal,1.467)
      b.box('column',(a+z)/2,e,7.041,.147,.175,z-a+1.982,oxide)
      for(const d of [a-.912,z+.912])member(b,'column',b.coord(d,m,7.733),b.coord(d,e,7.042),.173,.166,oxide)
      for(const d of [a,z])for(let i=0;i<16;i++){
        const u=(i+.5)/16
        b.box('column',d,m+(e-m)*u,6.839+.447*(1-u),.257,.15+.839*(1-u),.228,metal)
      }
    }
    b.box('column',(a+z)/2,m,7.826,.142,.11,z-a+1.976,oxide)
  })
  run(state,b,upper,()=>{
    for(const k of directions){
      const d=k<0?a:z,p=facing(b,d,x,k)
      for(const s of directions){
        const u=s*1.089
        p.box('column',.19,u,1.363,.178,2.763,.216,green)
        p.box('paint',.193,u,.252,.286,.497,.323,dark)
        p.box('cement',.194,u,2.302,.234,.103,.258,cream)
      }
      p.box('column',.281,0,2.669,3.492,.684,.334,metal)
      p.sign(entryBoard(b,'Avenue H','Q',true),.458,0,2.671,3.447,.646,1)
      p.box('lamp',.655,0,2.866,1.482,.063,.193,warm)
      p.box('rubber',-.891,0,2.44,2.239,.371,.113,navy)
      p.sign(wayfinding(b,'Coney Island','Q'),-.823,0,2.443,2.174,.354,1)
    }
    for(const d of [86.531,101.275])helpPoint(b,d,r-.144,0,-1)
  })
}

// Fences rise with each approach. Between them are separate level
// landings. The service space below the west return has brick infill.
function flights(state:Layout,b:Batch){
  run(state,b,ground,()=>{
    for(const f of state.main.flights){
      if(!f.axis)continue
      const {a,z,l,r,ascent:k}=f.o
      const H=f.from,Y=f.to
      const y=(d:number)=>H+(Y-H)*(k!>0?d-a:z-d)/(z-a)
      const stair=Math.abs(Y-H)>1.5
      for(const s of directions){
        const u=s<0?l:r
        const bottom=stair?-.139:.057
        member(b,'column',b.coord(a,u,y(a)+bottom),b.coord(z,u,y(z)+bottom),
          .089,stair?.346:.137,metal)
        b.rod('column',b.coord(a,u,y(a)+1.134),b.coord(z,u,y(z)+1.134),.038,green)
        const n=Math.ceil((z-a)/.177)
        for(let j=0;j<=n;j++){
          const d=a+j*(z-a)/n
          b.box('column',d,u,y(d)+.572,.035,1.086,.038,metal)
        }
      }
      for(let d=a+.416;d<z;d+=2.322){
        if(y(d)<.349||stair)continue
        b.box('cement',d,(l+r)/2,y(d)/2-.143,r-l-.142,y(d)+.063,.442,0xa79881)
      }
    }
    for(const [d,x] of [[77.883,-17.554],[77.862,-21.177],[107.719,-17.559],[116.78,-21.089]]){
      const p=facing(b,d,x,-1)
      if(d<80){
        globePost(p,0,0,0)
        state.blocks.push(box(ground,d-.111,d+.111,x-.111,x+.111))
      }else{
        b.pole('column',d,x,3.281,.081,6.858,metal)
        b.box('lamp',d,x,6.639,.314,.076,.567,warm)
      }
    }
    const p=facing(b,77.859,-17.557,-1)
    for(const [i,t] of ['Coney Island','Ramp'].entries()){
      const h=2.44-.475*i
      p.box('rubber',.115,0,h,1.654,.38,.115,navy)
      p.sign(wayfinding(b,t,i?'':'Q'),.182,0,h,1.637,.374,1)
    }
    // The threshold to the long northbound ramp has an inward-facing
    // panel at its top and another inside the paid passage.
    for(const [d,x,k,h] of [[55.469,12.174,-1,hRise],[46.801,14.418,1,0]]){
      const p=facing(b,d,x,k)
      p.box('column',0,0,h+2.124,2.257,.388,.141,green)
      p.sign(wayfinding(b,h?'Exit Avenue H':'Manhattan','Q'),.078,0,h+2.126,2.237,.374,1)
      for(const s of directions)p.box('column',0,s*1.113,h+1.162,.068,2.313,.086,green)
    }
  })
}

function passage(state:Layout,b:Batch){
  run(state,b,ground,()=>{
    for(const k of directions){
      for(const d of [43.061,49.163,56.876])column(state,b,d,k*4.264)
      const x=k*4.264
      b.box('column',50.47,x,2.279,.239,.206,19.155,metal)
      for(const d of [43.061,56.876])helpPoint(b,d,x+k*.279,0,k)
      const v=62.274
      const p=facing(b,v,0,1)
      p.box('column',2.228,-k*6.372,1.488,3.687,.618,.147,metal)
      p.sign(wayfinding(b,'Avenue H','Q'),2.139,-k*6.372,1.49,3.648,.594,-1)
      for(const h of [.687,1.125])b.pipe('steel',64.397,64.656,k*5.129,h,.031,silver)
    }
  })
}

export function westH(state:Layout,b:Batch){
  masonry(state,b)
  flights(state,b)
  passage(state,b)
}
