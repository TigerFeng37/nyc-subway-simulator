// The Queens-bound ADA route occupies a new bay behind the platform
// wall. The project section fixes its direction and the 5 ft clear width.
// Public commissioning could not be established for the 2026 study, so
// retain the blue barricades at both ends of the graded corridor.
import type {Layout} from './hub-plan.ts'
import {type Batch,HALF} from './geometry.ts'
import {incline} from './hub-paid.ts'
import {box,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {label,plate} from './union-signs.ts'
import {queens,e,lower,under,black,steel} from './court-square-plan.ts'
import {workStart,workEnd} from './court-square-tile.ts'

const y=2.424,n=6
const gain=(lower-queens.grid.h)/n,grade=gain*12.105,flat=1.829
export const head=workEnd+n*grade+(n-1)*flat
export const inner=8.612,outer=10.535,rampX=(inner+outer)/2
const blue=0x2f3f85,gold=0xffdc3b

function tape(b:Batch){
  return plate(b,'court-23-safety-tape',1070,121,(p,w,h)=>{
    p.fillStyle='#171819';p.fillRect(0,0,w,h)
    p.fillStyle='#ffd22a'
    for(let i=-1;i<8;i++){
      const x=i*w/7
      p.beginPath();p.moveTo(x,0);p.lineTo(x+84,0);p.lineTo(x+175,h);p.lineTo(x+91,h);p.closePath();p.fill()
    }
  })
}
function panel(b:Batch){
  return plate(b,'court-23-work-panel',983,644,(p,w,h)=>{
    p.fillStyle='#1c3a66';p.fillRect(0,0,w,h)
    label(p,'We’re making this',43,112,87,898)
    label(p,'station accessible',43,206,87,898)
    p.fillStyle='#89cbee';p.fillRect(43,293,w-86,4)
    label(p,'New ramp to the Queens-bound',43,367,49,903)
    label(p,'E and F platform',43,435,49,897)
    label(p,'Construction & Development',43,564,36,898,'#d6eaf5')
  })
}

function wall(state:Layout,b:Batch){
  const axis=queens.grid
  const a=workStart-.856,z=workEnd+7.911,x=7.261
  state.blocks.push(box(axis,a,z,x,8.357))
  run(state,b,axis,()=>{
    const h=3.147,len=z-a,center=(z+a)/2
    b.box('paint',center,x,h/2,.086,h,len,blue)
    b.box('paint',center,x-.051,.121,.057,.235,len,0x20265e)
    for(let i=0;i<6;i++){
      const d=a+len*(i+.5)/6
      b.face(tape(b),d,x-.053,1.137,len/6,.238,-HALF)
      b.box('column',a+len*i/6,x-.034,h/2,.022,h,.023,0x162656)
    }
    for(const k of [-1,1]){
      const d=k<0?a:z
      b.box('paint',d,7.741,h/2,1.024,h,.077,blue)
      b.face(tape(b),d+k*.046,7.721,1.137,.984,.239,k>0?Math.PI:0)
      b.box('paint',d,x-.088,1.518,.122,3.033,.109,blue)
      for(let i=0;i<9;i++){
        const v=i*.292+.19
        b.box('paint',d,x-.088,v,.146,.149,.142,gold,0,k*.239)
      }
    }
    for(const d of [a+2.834,z-2.497]){
      b.box('paint',d,x-.049,1.782,.013,.879,1.344,steel)
      b.face(panel(b),d,x-.067,1.782,1.321,.856,-HALF)
    }
    b.box('paint',center,x-.053,1.058,.027,2.111,1.133,0x253672)
    b.box('steel',center-.366,x-.096,.932,.122,.084,.151,steel)
    b.box('paint',center+.524,x-.082,1.028,.061,2.049,.044,black)
  })
  // At the high landing the work limit is short of the usable transfer.
  state.blocks.push(box(e,head+1.017,head+1.496,inner-.167,outer+.216))
  run(state,b,e,()=>{
    const d=head+1.383
    b.box('paint',d,rampX,under/2,outer-inner,under,.086,blue)
    b.box('paint',d,rampX,.094,outer-inner,.184,.124,0x253361)
    b.face(tape(b),d+.053,rampX,1.106,outer-inner,.197,Math.PI)
    b.face(panel(b),d+.052,rampX,1.765,1.397,.904,Math.PI)
  })
}

export function courtRamp(state:Layout,b:Batch){
  const line=state.lines.get('F09')!
  const width=outer-inner
  const bottom=box(queens.grid,workStart,workEnd,8.133,outer)
  lobby(state,b,line,bottom,y,{band:0,open:[
    {k:-1,d:(workEnd+workStart)/2,w:workEnd-workStart},{k:2,d:rampX,w:width}
  ]})
  for(let i=0;i<n;i++){
    const start=workEnd+i*(grade+flat),axis={...queens.grid,h:queens.grid.h+gain*i}
    const z=start+grade,top={...axis,h:axis.h+gain}
    incline(state,b,line,axis,start,z,rampX,width,top.h,y,true)
    if(i<n-1)lobby(state,b,line,box(top,z,z+flat,inner,outer),y,{band:0,lights:[rampX],
      open:[{k:-2,d:rampX,w:width},{k:2,d:rampX,w:width}]})
  }
  lobby(state,b,line,box(e,head,108.318,inner,outer),under,{band:0,lights:[rampX],
    open:[{k:-2,d:rampX,w:width},{k:-1,d:(head+1.415+108.318)/2,w:108.318-head-1.415},{k:1,d:101.4,w:8.8}]})
  wall(state,b)
}
