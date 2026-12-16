import {HALF,type Batch} from './geometry.ts'
import {type Layout,type Axis} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {agent} from './broadway-local-control.ts'
import {cross} from './broadway-local-plan.ts'
import {pickets,reader,ticketMachine,turnstiles} from './verdi-gates.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'
import {deck,green,ivory,black,steel,cap,elStops} from './broadway-el-plan.ts'
import {nature} from './broadway-el-art.ts'

// In addition to the timber floor, retain the green web, flange and
// cantilever knee braces visible from the sidewalk and adjacent trains.
export function apron(state:Layout,b:Batch,a:number,z:number,l:number,r:number,roof=0){
  const floor=box(deck,a,z,l,r)
  const left=floor.l,right=floor.r,x=(l+r)/2,d=(a+z)/2,w=right-left,L=Math.abs(z-a)
  state.rooms.push({...floor,l:left-.274,r:right+.274,a:floor.a-.274,z:floor.z+.274})
  run(state,b,deck,()=>{
    b.box('cement',d,x,-.119,w,.237,L,0xaca699)
    for(const u of [left+.07,right-.07]){
      b.box('column',d,u,-.373,.078,.493,L,green)
      for(const h of [-.174,-.601])b.box('column',d,u,h,.196,.057,L,green)
    }
    const n=Math.ceil(L/2.619)
    for(let j=0;j<=n;j++)b.box('column',a+(z-a)*j/n,x,-.397,w,.322,.116,green)
    if(roof){
      b.box('column',d,x,2.958,w+.196,.168,L+.096,roof)
      b.box('lamp',d,x,2.828,.139,.073,Math.min(2.175,L*.73),0xfff4d8)
      for(const u of [left,right])b.box('column',d,u,2.771,.122,.259,L,green)
    }
  })
}

export function parapet(state:Layout,b:Batch,axis:Axis,a:number,z:number,x:number,high=1.13){
  if(z<a+.014)return
  state.blocks.push(box(axis,a,z,x-.052,x+.052))
  run(state,b,axis,()=>{
    const n=Math.ceil((z-a)/.131)
    for(let j=0;j<=n;j++){
      const w=j%10&&j!==n?.025:.087
      b.box('column',a+(z-a)*j/n,x,high/2,w,high,w,green)
    }
    for(const y of [.12,high])b.box('column',(a+z)/2,x,y,.083,.091,z-a,green)
  })
}

export function timber(b:Batch,a:number,z:number,x:number,solid=false){
  const L=z-a,d=(a+z)/2
  if(L<.05)return
  const n=Math.ceil(L/1.218),m=Math.ceil(L/.165)
  for(const [low,h] of (solid?[[0,2.896]]:[[0,.883],[2.168,.728]])){
    b.box('paint',d,x,low+h/2,.126,h,L,ivory)
    for(let j=1;j<m;j++)b.box('column',a+L*j/m,x,low+h/2,.144,h,.015,0xb2a58d)
  }
  for(const h of [.099,.266,.831,2.188,2.778,2.901])
    b.box('column',d,x,h,.187,.092,L,green)
  for(let j=0;j<=n;j++){
    const v=a+L*j/n
    b.box('column',v,x,1.481,.193,2.89,.096,green)
    if(j<n&&!solid){
      b.box('glass',v+L/(2*n),x,1.521,.04,1.294,L/n,0x547978)
      b.box('column',v+L/(2*n),x,1.529,.093,1.317,.046,green)
    }
  }
  if(!solid)for(const h of [1.489,1.94])b.box('column',d,x,h,.084,.06,L,green)
}

export function gable(b:Batch,a:number,z:number,l:number,r:number,id:string){
  const L=z-a,d=(a+z)/2,x=(l+r)/2,half=Math.abs(r-l)/2+.314,rise=half*.237
  const beam=green
  b.box('paint',d,x,2.963,half*2-.56,.104,L,0xd7cdb9)
  for(const k of [-1,1]){
    const y=3.062+rise/2,tilt=-k*Math.atan(.237),u=x+k*half/2
    b.box('column',d,u,y,half*1.03,.114,L+.684,cap(id),0,0,tilt)
    b.box('column',d,x+k*half,3.019,.125,.231,L+.709,beam)
    b.box('column',d,x+k*half,2.926,.159,.031,L+.739,0xc6b79e)
    for(let v=a-.289;v<z+.311;v+=.364)
      b.box('column',v,u,y+.065,half*1.029,.052,.036,cap(id),0,0,tilt)
    for(const v of [a-.07,z+.07]){
      b.box('column',v,u,y,half*1.03,.137,.211,beam,0,0,tilt)
      const n=Math.ceil(half/.152)
      for(let i=0;i<n;i++){
        const h=rise*(1-i/n)
        b.box('paint',v,x+k*half*(i+.5)/n,3.015+h*.5,half/n+.001,h,.092,ivory)
      }
    }
  }
  b.box('column',d,x,3.147+rise,.164,.121,L+.77,cap(id))
  const n=Math.ceil(L/3.534)
  for(let j=0;j<=n;j++){
    const t=a+L*j/n
    b.box('column',t,x,2.847,half*2-.501,.119,.143,beam)
    for(const k of [-1,1]){
      b.box('column',t,x+k*(half-.611),2.575,.863,.109,.125,beam,0,0,-k*.742)
      if(j<n)b.box('lamp',t+L/(2*n),x+k*half*.584,2.81,.177,.084,1.826,0xfff6ec)
    }
  }
}

// A wide gate flanks the rotary bank. The painted strips and separated
// upright controls mark the open passage used by passengers with luggage.
export function localBank(state:Layout,b:Batch,axis:Axis,count:number,width:number,street:string,title:string){
  const half=count*.3915+.103,center=-half-1.052
  run(state,b,axis,()=>{
    turnstiles(b,0,1,count)
    pickets(b,0,-width,center-.787,0,2.782)
    pickets(b,0,center-.787,-half,2.248,2.781)
    pickets(b,0,center+.787,-half,0,2.781)
    pickets(b,0,-half,half,2.248,2.781)
    pickets(b,0,half,width,0,2.781)
    for(const x of [center-.784,center+.784]){
      b.box('steel',0,x,.568,.143,1.14,.597,steel)
      b.box('column',-.393,x,.583,.092,.957,.714,0x365b6d)
    }
    reader(b,.284,center-.784,1)
    for(let i=0;i<=count;i++){
      const x=(i-count/2)*.783
      state.blocks.push(box(axis,-.643,.643,x-.091,x+.091))
    }
    state.blocks.push(box(axis,-.358,.358,-width,center-.719),
      box(axis,-.358,.358,center+.719,-half),box(axis,-.352,.352,half,width))
    b.box('column',0,0,2.837,width*2,.147,.148,green)
    b.box('base',0,0,2.497,3.728,.444,.164,black)
    flushPanel(b,wayfinding(b,'Exit '+street),0,0,2.497,3.674,.401,-.09)
    flushPanel(b,wayfinding(b,title,'1'),0,0,2.497,3.674,.401,.09)
  })
}

// The west houses have three glazed, open leaves onto a waiting area.
// The booth and the vending machine face the unpaid stair passage.
export function staffed(state:Layout,b:Batch,id:string,edge:number,a:number,z:number,out:number){
  const {west,bank,street}=elStops[id],d=west.center,x=-edge,metal=green
  const data=id==='104',u=cross(deck,d,-(edge+2.985),-1)
  state.rooms.push(box(deck,d-2.407,d+2.407,x-.669,x+.886))
  run(state,b,deck,()=>{
    gable(b,a,z,x,-out,id)
    for(const k of [-1,1]){
      const v=k>0?z:a
      const t=cross(deck,v,0,1),s=id==='106'?[x, -out]:[x,-(out-3.138)]
      run(state,b,t,()=>{
        timber(b,Math.min(...s),Math.max(...s),0)
        state.blocks.push(box(t,Math.min(...s),Math.max(...s),-.073,.073))
      })
      const left=k>0?d+2.317:a,right=k>0?z:d-2.317
      timber(b,left,right,x,true)
      state.blocks.push(box(deck,left,right,x-.091,x+.091))
      if(id!=='103')nature(b,d+k*3.849,x+.01,k>0,data)
      if(data){
        const v=d+k*6.013
        b.box('column',v,x+.098,1.102,.129,2.205,1.537,metal)
        for(let j=0;j<10;j++)b.box('steel',v-.627+j*.139,x+.175,1.147,.026,1.932,.022,0xa4a196)
        b.box('steel',v,x+.222,1.001,.079,.114,1.313,steel)
        b.box('base',v,x+.207,1.546,.081,.305,1.319,black)
        b.face(wayfinding(b,'Emergency Exit'),v,x+.256,1.546,1.239,.258,HALF)
      }
    }
    if(id==='106'){
      const d0=-54.41
      timber(b,a,d0-1.386,-out)
      timber(b,d0+1.386,z,-out)
      state.blocks.push(box(deck,a,d0-1.386,-out-.06,-out+.06),
        box(deck,d0+1.386,z,-out-.06,-out+.06))
    }else{
      timber(b,data?2.524:a,z,-out)
      state.blocks.push(box(deck,data?2.524:a,z,-out-.063,-out+.063))
    }
    for(let j=0;j<=3;j++){
      const v=d-2.316+1.544*j
      b.box('column',v,x,1.382,.167,2.787,.107,metal)
      state.blocks.push(box(deck,v-.052,v+.052,x-.109,x+.109))
      if(j<3){
        b.box('glass',v+.772,x,2.682,.058,.391,1.418,0x6c857b)
        b.box('column',v+.772,x,2.469,.181,.094,1.522,metal)
      }
    }
    b.box('base',d,x+.104,2.524,.096,.435,3.412,black)
    b.face(wayfinding(b,'Exit '+street),d,x+.157,2.524,3.361,.398,HALF)
  })
  localBank(state,b,u,bank,(z-a)/2,street,'Downtown & Brooklyn')
  agent(state,b,deck,d+4.833,-(edge+3.713),-1)
  const machine=cross(deck,d-4.583,-(edge+3.381),-1)
  run(state,b,machine,()=>ticketMachine(b,0,0,-1))
  state.blocks.push(box(machine,-.276,.276,-.396,.396))
}
