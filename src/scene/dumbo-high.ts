import type {Batch} from './geometry.ts'
import {HALF,PI} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {box,run,blade} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {glassBank,bankRun} from './mixed-station.ts'
import {mosaic} from './bmt-ceramic.ts'
import {wayfinding} from './union-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {assistance,bankLining,paintedName,underpass} from './dumbo-adams.ts'

const rise=4.62,level=avenue(rise),roof=2.911,indigo=0x38385b
const west='Cadman Plaza West|Cranberry St & Henry St'
const east='Adams St & Red Cross Pl'
const end=90.61

export function highAccess(ctx:BayContext,line:Line){
  for(const k of [-1,1]){
    const street=wells(ctx,line,rise,roof,'All trains','AC',undefined,'Exit '+(k>0?west:east))
    for(const u of [43.18,77.33])street.stairs(k*u,k,1.769,.419)
  }
}

// Separate from the modern station names. Small white glass squares
// on dark violet point to the stairs, retaining the former street name.
function ceramicArrow(b:Batch,words:string,k:number){
  return mosaic(b,'arrow-'+words+k,800,192,(p,w,h)=>{
    p.fillStyle='#2b2948';p.fillRect(0,0,w,h)
    p.fillStyle='#f1e7ca';p.font='bold 111px Arial, sans-serif'
    p.textAlign='center';p.textBaseline='middle'
    p.fillText(words,w*.5,76,w-63)
    p.save();p.translate(w/2,154);p.scale(k,1)
    p.fillRect(-323,-6,623,12)
    p.beginPath();p.moveTo(291,-17);p.lineTo(361,0);p.lineTo(291,17)
    p.closePath();p.fill();p.restore()
  },10,'dumbo-')
}

function ad(b:Batch,d:number,x:number,k:number,n:number){
  b.box('steel',d,x+k*.029,1.343,.059,1.326,2.683,0x6c6c68)
  b.face('ad'+n,d,x+k*.069,1.343,2.635,1.277,k*HALF)
}

function utilities(b:Batch,a:number,z:number,l:number,r:number){
  for(const k of [-1,1]){
    const u=k<0?l:r
    for(let i=0;i<6;i++){
      const x=u-k*(.083+.105*i)
      b.pipe('column',a,z,x,roof-.152-.019*i,i===2?.057:.035,
        k<0&&i===2?0x773431:i%2===0?0x76736a:0x534e47)
    }
    for(let d=a+.241;d<z;d+=3.048){
      b.box('steel',d,u-k*.351,roof-.301,.71,.044,.078,0x58504d)
      b.box('column',d,u-k*.636,roof-.153,.031,.305,.044,0x534e47)
    }
  }
}

// One narrow passage alongside the wells. The grids below sit off
// centre so the stair rails can touch the tiled wall on one side.
export function highGallery(state:Layout,b:Batch){
  const left=-2.846,right=1.489
  const {holes}=cuts(state,rise)
  const q=box(level,-end,end,left,right)
  lobby(state,b,state.main,q,roof,{holes,lights:[-.767],band:0,tone:.854,
    open:[-2,2].map(k=>({k,d:(left+right)/2,w:right-left}))})
  run(state,b,level,()=>{
    utilities(b,-end,end,left,right)
    for(const k of [-1,1]){
      for(const u of [43.18,77.33]){
        const d=u*k
        b.face(ceramicArrow(b,'TO ALL TRAINS',k),d+4.83*k,right-.028,2.16,1.733,.394,-HALF)
        // The return of the well has a black iron picket screen above
        // the concrete curb, with higher newel posts on both corners.
        const back=d-k*4.556
        for(let i=0;i<=13;i++)b.box('column',back,-.386+.124*i,.627,.024,1.209,.051,0x1c2021)
        for(const x of [-.391,1.23])b.box('column',back,x,.692,.077,1.359,.078,0x292928)
        for(const h of [.093,1.19])b.box('column',back,.419,h,1.71,.074,.057,0x292928)
      }
      const key=ceramicArrow(b,k>0?'FULTON ST.':'ADAMS ST.',-k)
      for(const u of [2.25,33.337,64.149])b.face(key,u*k,right-.021,2.19,1.731,.401,-HALF)
      for(let i=0;i<11;i++){
        const d=k*(4.258+7.817*i)
        ad(b,d,left,1,(i+(k>0?2:1))%4)
        if(i<4||i===7)ad(b,d-.814*k,right,-1,(i+2)%4)
      }
    }
    // The gate swings across only the former second lane. The open
    // side serves the entire mezzanine and both sets of staircases.
    for(const d of [-27.88,27.88]){
      const x=.427
      state.blocks.push(box(level,d-.07,d+.07,x-1.01,x+1.01))
      b.box('column',d,x,roof-.109,2.067,.155,.079,0x22232b)
      b.box('column',d,x,.128,2.067,.122,.079,0x22232b)
      for(let i=0;i<=16;i++)b.box('column',d,x-1.008+.126*i,roof/2,
        i%8?.021:.071,roof,.046,0x292727)
      b.rod('column',b.coord(d,x-.99,.167),b.coord(d,x+.99,roof-.157),.028,0x23282a,.049)
    }
  })
  return [{axis:level,a:-end+.943,z:end-.943,lanes:[-1.001,-2.089],spacing:20.05}]
}

// Each end has a fixed stair as well as the moving units. The step
// count in the equipment register includes the concealed return chain.
// Distances here describe only the exposed incline and its two combs.
export function highEnd(state:Layout,b:Batch,westEnd:boolean){
  const k=westEnd?1:-1,target=westEnd?west:east
  const height=(westEnd?39+11.5/12:37)*.3048
  const to=rise+height,width=westEnd?7.62:5.821,at=end+7.074
  const upper=at+bankRun(height)
  const axis=roomFrame(0,0,rise,westEnd?0:PI)
  const high={...axis,h:to}
  const units:[number,string,boolean][]=westEnd?
    [[-2.833,'ES321',false],[-1.128,'ES322',true],[2.841,'ES350',false]]:
    [[.194,'ES324',true],[1.929,'ES323',false]]
  const fixed=westEnd?.899:-1.789,span=westEnd?2.134:1.918
  const room=box(axis,end,at,-5.436,5.436)
  lobby(state,b,state.main,room,roof,{lights:[-4.362,-1.989,1.411,4.286],band:0,
    open:[{k:-2,d:k*(-2.846+1.489)/2,w:2.846+1.489},{k:2,d:0,w:width}]})
  glassBank(state,b,{id:'A40',axis,a:at,to,width,units,stair:[fixed,span],
    paint:indigo,glass:false,y:roof,cap:roof})
  run(state,b,axis,()=>bankLining(b,at,upper,height,width/2,westEnd,indigo))
  const cap=box(high,upper,upper+9.374,-5.061,5.061)
  lobby(state,b,state.main,cap,roof,{lights:[-3.902,-.821,1.927,4.01],band:0,
    open:[{k:-2,d:0,w:width},{k:2,d:0,w:8.962,exit:westEnd?target:undefined,lanes:3,highExit:false}]})
  const up=wayfinding(b,'Exit '+target),down=wayfinding(b,'All trains','AC','',true)
  const stop=wayfinding(b,'No Entry')
  for(const a of [axis,high])run(state,b,a,()=>{
    const top=a===high,u=top?upper+.839:at-.864
    for(const [x,,descending] of units)blade(b,u,x,roof,1.632,descending?stop:up,descending?down:stop)
    blade(b,u,fixed,roof,span-.071,up,down)
    const q=top?cap:room
    utilities(b,q.a,q.z,q.l,q.r)
    for(const j of [-1,1]){
      const x=j>0?q.r:q.l
      ad(b,q.a+(top?4.417:3.61),x,-j,j>0?0:3)
      b.face(ceramicArrow(b,top?'TO ALL TRAINS':'TO STREET',j*(top?1:-1)),
        q.a+(top?4.155:3.631),x-j*.019,2.273,1.622,.36,-j*HALF)
      const d=q.a+(top?5.53:2.93),v=j*(top?3.404:3.788)
      state.blocks.push(box(a,d-.19,d+.19,v-.19,v+.19))
      b.box('column',d,v,roof/2,.297,roof,.337,indigo)
      for(const m of [-1,1])b.box('column',d+m*.169,v,roof/2,.385,roof,.047,indigo)
      b.box('column',d,v,roof-.217,.449,.418,.421,indigo)
      b.box('column',d,v,.071,.396,.144,.398,0x2c3033)
      b.box('steel',d,v-.166*j,1.384,.063,1.133,.3,0x8d928a)
      assistance(b,d,v,j)
    }
  })
  run(state,b,axis,()=>{
    const key=ceramicArrow(b,westEnd?'FULTON ST.':'ADAMS ST.',1)
    b.face(key,end+.037,4.082,2.227,1.978,.452,PI)
    if(westEnd)b.face(paintedName(b,'HOTEL ST. GEORGE',1),at-.036,-4.601,1.796,1.537,.22,0)
  })
  // The full-time booth is on the unpaid side of the west turnstiles.
  if(westEnd)run(state,b,street(to),()=>{
    booth({...state.main.ctx[0],b},1.879,-cap.z-4.415,1,0,'High St')
  })
  else underpass(state,b,cap,roof,east)
}
