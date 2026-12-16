// 52 St. The full wooden house still connects both platforms. The far
// staircases land outside a former house and stay on their own side.
import {avenue,type Layout} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import type {Batch} from './geometry.ts'
import {wells,cuts} from './paid-wells.ts'
import {canopy} from './corona-canopy.ts'
import {screens} from './corona-screens.ts'
import {coveredStairs} from './corona-street.ts'
import {box,run,blade} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'
import {gates} from './willets-point-fares.ts'
import {vending} from './queens-fares.ts'
import {booth} from './atlas-stack-gates.ts'
import {pickets} from './verdi-gates.ts'
import {cage} from './bergen-control.ts'
import {slab,tubes,column,brace,guard,floor} from './willets-point-steel.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {across,girder} from './outdoor-members.ts'
import {rail,hall,roof,cross,ascent,manhattan,flushing,green,teal,steel,cream} from './corona-plan.ts'

export const street=-10.123
const rise=hall.h-street
const stop={title:'52 St',id:'713' as const,street,cap:0x546356,color:teal,span:11.741,mid:-23.74}
export const lincolnDoors=[[-1,-1,-44.849,-8.017],[-1,1,-44.849,8.017],
  [1,-1,114.42,-8.156],[1,1,106.41,7.389]].map(([side,k,foot,x])=>{
  const w=2.137
  return {across:false,side,k,x,foot,top:foot-side*ascent(rise),rise,w,l:x-w/2,r:x+w/2}
})
const west=lincolnDoors[0].top,east=-14.618,half=9.493,old=83.216
const dark=0x552922,red=0x924438,brass=0xc2ab7f
export const xStair=7.744,width=1.894
export const stairs=[{k:1,mid:east+ascent(hall.h)/2,to:'52 St'},{k:-1,mid:old-ascent(hall.h)/2,to:'53 St'}]

function boards(b:Batch,a:number,z:number,x:number){
  if(z-a<.024)return
  const n=Math.ceil((z-a)/1.291),d=(a+z)/2
  b.sweep(exteriorSkin(b,'siding'),a,z,[[x,.011],[x,1.221]],red,1.016)
  b.sweep(exteriorSkin(b,'siding'),a,z,[[x,2.33],[x,roof]],red,1.016)
  b.box('glass',d,x,1.795,.044,1.149,z-a,0x95aaa7)
  for(const h of [.12,1.224,2.36,roof-.132])b.box('column',d,x,h,.178,.166,z-a,dark)
  for(let i=0;i<n;i++){
    const u=a+(z-a)*i/n
    b.box('column',u,x,roof/2,.18,roof,.089,dark)
    b.box('paint',u+(z-a)/n/2,x,1.804,.138,1.119,.039,dark)
  }
  b.box('column',d,x,-.228,.161,.432,z-a,green)
}

function ticketHouse(state:Layout,b:Batch){
  const d=(west+east)/2
  state.rooms.push(box(hall,west-.346,east+.374,-half,half))
  run(state,b,hall,()=>{
    slab(b,west,east,-half,half,0,.238,0xa6674d)
    slab(b,west,east,-half,half,roof-.108,.099,cream)
    for(let j=0;j<10;j++){
      const at=west+(j+.5)*(east-west)/10
      across(b,at,-half,half,roof-.329,.185,.303,green)
      b.box('paint',at,0,0,2*half,.008,.018,0x70554a)
    }
    for(let j=-5;j<=5;j++)b.box('paint',d,j*1.742,0,.015,.008,east-west,0x70554a)
    for(const x of [-7.72,-3.801,0,3.801,7.72])tubes(b,west+.089,east-.089,x,roof-.516)
    for(const k of [-1,1]){
      boards(b,west,east,k*half)
      const m=k*7.016
      girder(b,west,east,m,roof-.243,.194,.392,green)
      for(let i=0;i<=9;i++)
        b.rivet(west+1.212+(east-west-2.424)*i/9,m-.036,roof-.281,steel,0,.02,.021)
    }
    gates(state,b,hall,d,0,5,4.926,1,'Local','52 Street',false,2.84)
    for(const k of [-1,1]){
      const l=k<0?-half:2.456,r=k<0?-2.456:half
      state.blocks.push(box(hall,d-.118,d+.118,l,r))
      pickets(b,d,l,r,0,2.763)
      b.box('paint',d,(l+r)/2,2.577,r-l,.218,.128,green)
    }
    booth({...state.main.ctx[0],b},d-1.257,-4.913,1,0,'Station Agent')
    state.blocks.push(box(hall,d-2.28,d-.241,-5.832,-4.009))
    blade(b,d+4.283,-5.341,2.799,2.76,wayfinding(b,'Manhattan','7'),wayfinding(b,'Exit 52 St'))
    blade(b,d+4.283,5.341,2.799,2.76,wayfinding(b,'Flushing','7'),wayfinding(b,'Exit 52 St'))
  })
  run(state,b,cross,()=>{
    for(const [x,c] of [[-west,8.017],[-east,xStair]]){
      const w=x===-west?1.088:width/2
      boards(b,-half,-c-w,x)
      boards(b,-c+w,c-w,x)
      boards(b,c+w,half,x)
      for(const k of [-1,1])b.box('column',k*c,x,roof-.176,.144,.335,w*2,green)
    }
  })
  vending(state,b,cross,-1.875,-west-.718,-1,1)
}

function formerHouse(state:Layout,b:Batch){
  const end=95.008
  run(state,b,hall,()=>{
    slab(b,old,end,-5.33,5.33,0,.316,0x5b5140)
    slab(b,old,end,-5.33,5.33,roof-.114,.167,green)
    for(const k of [-1,1]){
      b.box('base',(old+end)/2,k*5.278,roof/2,.127,roof,end-old,0x6a4942)
      b.sweep(exteriorSkin(b,'siding'),old,end,[[k*5.358,0],[k*5.358,roof]],red,1.192)
    }
    for(const d of [old,end])b.box('base',d,0,roof/2,10.619,roof,.217,red)
  })
  for(const door of lincolnDoors.slice(2)){
    const {k,top,x}=door
    const edge=9.549,near=5.444
    const l=k<0?-edge:near,r=k<0?-near:edge
    const gate=89.871
    state.rooms.push(box(hall,old-.331,top+.211,l,r))
    run(state,b,hall,()=>{
      slab(b,old,top,l,r,0,.285,0x867664)
      slab(b,old,top,l,r,2.869,.198,cream)
      tubes(b,old+.155,top-.167,k*7.499,2.739)
      guard(b,old,top,k*edge,0,0,true,green)
      if(top>end)guard(b,end,top,k*near,0,0,true,green)
      for(let d=old+.351;d<top;d+=3.048){
        column(b,d,k*edge,0,2.788,false,.131)
        if(d>end)column(b,d,k*near,0,2.784,false,.129)
      }
      for(const s of [-1,1]){
        const q=s<0?l:r,f=x+s*1.068
        if((f-q)*s< -.034)pickets(b,top,Math.min(q,f),Math.max(q,f),0,2.638)
      }
      const cabinet=k*6.531
      state.blocks.push(box(hall,gate-.716,gate+.716,k*near,k*7.251))
      pickets(b,gate,Math.min(k*near,cabinet-k*.705),Math.max(k*near,cabinet-k*.705),0,2.636)
      b.box('column',gate,k*7.324,1.246,.129,2.482,.147,green)
      b.box('steel',gate+.631,k*7.433,.612,.083,1.134,1.232,steel)
      b.box('column',gate,k*8.497,2.408,2.252,.327,.109,green)
      blade(b,gate,k*8.495,2.682,1.937,wayfinding(b,'Exit 53 St'),wayfinding(b,k<0?manhattan:flushing,'7'))
      for(const u of [old+.514,gate,top-.163]){
        across(b,u,l,r,-.377,.285,.473,green)
        for(const s of [l+.134,r-.134])column(b,u,s,-rise,rise-.401,false,.248)
      }
    })
    run(state,b,cross,()=>cage(b,k*6.531,-gate,-1,k>0))
  }
}

function substructure(state:Layout,b:Batch){
  run(state,b,rail,()=>{
    for(const x of [-3.86,0,3.86])for(const s of [-1,1]){
      for(const [a,z] of [[-87.5,west],[east,old]])
        girder(b,a,z,x+s*.762,-1.821,.364,.867,teal)
    }
    for(const d of [-82.296,-68.58,-54.864,9.144,22.86,36.576,50.292,64.008]){
      across(b,d,-9.072,9.072,-2.464,.43,.463,teal)
      for(const k of [-1,1]){
        const x=k*7.654
        column(b,d,x,street,-2.598-street,true,.361)
        for(const s of [-1,1])brace(b,d,x,-2.614,s*1.382,green)
      }
    }
    for(const d of [west+.544,east-.744,old+.291]){
      across(b,d,-half,half,hall.h-.422,.532,.611,teal)
      for(const k of [-1,1]){
        column(b,d,k*8.114,street,hall.h-street-.625,true,.348)
        b.box('cement',d,k*8.114,street+.215,.581,.491,.754,0x716859)
      }
    }
  })
}

export const lincolnAvenue:Crossing={
  tracks:{'713':{service:'7',grid:rail}},
  access(ctx,line){
    const {deck,north,b,f}=ctx
    const k=deck.slot===0?-1:1
    const offset=k*xStair-north*((deck.left+deck.right)/2-line.axis.x)
    for(const stair of stairs){
      const landing=stair.k===1?ctx:{...ctx,y:f+2.92}
      wells(landing,line,hall.h,roof,k<0?manhattan:flushing,'7',undefined,'Exit '+stair.to)
        .stairs(stair.mid,stair.k,width,offset)
    }
    screens(ctx,stop)
    canopy(ctx,stop)
    const x=(deck.left+deck.right)/2
    const a=deck.d-stop.span*4.572,z=deck.d+stop.span*4.572
    for(let i=0;i<6;i++)b.pipe('steel',a,z,x+deck.inward*(.548+.081*i),f+3.356,.034,i<4?cream:brass)
    const d=deck.d+north*79.231,center=x+north*offset
    b.box('paint',d,center,f+2.999,2.309,.173,10.613,green)
    for(const s of [-1,1]){
      b.box('column',d,center+s*1.14,f+2.844,.083,.352,10.699,green)
      for(const j of [-1,1])b.box('column',d+j*5.187,center+s*1.133,f+1.388,.084,2.766,.096,green)
    }
    tubes(b,d-5.096,d+5.096,center,f+2.819)
  },
  parts:[{name:'52 & 53 Streets • Roosevelt Avenue',make(state,b){
    cuts(state,hall.h)
    ticketHouse(state,b)
    formerHouse(state,b)
    substructure(state,b)
    coveredStairs(state,b,stop,lincolnDoors,green)
    const curb=avenue(street)
    for(const {side,x,k,foot} of lincolnDoors){
      floor(state,b,curb,foot-side*.206,foot+side*2.619,x+k*1.461,k*12.782,0xa09a88)
      state.rooms.push(box(curb,foot,foot+side*2.513,x+k*1.01,k*12.681))
    }
  }}]
}
