// Archer Avenue's two stacked islands use different circulation plans.
// Sutphin's machines change at the E. At Parsons and 153 St, separate
// pairs of escalators pass straight from the J/Z to fare control.
import {serviceSeparation} from '../nyc-stacks.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {center} from './atlas-sas-layout.ts'
import {shaft,type Routewell} from './atlas-service-stairs.ts'
import {paidHall,upperFlight,throughMachine,type Control} from './atlas-paid-hall.ts'
import {accessBay} from './union-stairs.ts'
import {registerLevel} from './atlas-levels.ts'
import {rect} from './atlas-deep-layout.ts'
import {plate,label} from './union-signs.ts'
import {sutphinHall} from './archer-finish.ts'
import {HALF} from './geometry.ts'

const liftAt=(id:string)=>id==='G05'?57.83:6.553
const heading='Manhattan & Brooklyn'
const belt=1.576
const steel=0x97948b

function elevator(ctx:BayContext,hall?:Control):Rect{
  const {b,deck,f,y,north:k,id,labels,plan}=ctx
  const h=hall?.rise??0
  const x=center(deck.left,deck.right)
  const q=accessBay(b,deck.d,x,f+h,h?f+h+3.19:y,k,labels,plan.site.post)
  const to=h?'To E and J Z':deck.level?'To E & street':'To J Z & street'
  q.elevator(liftAt(id),-1,id==='G05'?'EL413':'EL411',0,2.19,2.39,to)
  if(!h)ctx.openings.push(...q.openings)
  return q.openings[0]
}

function landing(ctx:BayContext,hall:Control,x:number,offset:number,k:number,up:string,down:string){
  const wells:Routewell[]=[]
  const to:Routewell['down']=['Queens Blvd','E']
  for(const m of [-1,1]){
    const u=x+m*ctx.north*(belt/2+.048)
    wells.push(upperFlight(ctx,hall,u,{at:offset,dir:k,width:belt,motor:m,code:m>0?up:down},
      m===1?['No Entry','']:to))
  }
  return wells
}

function sutphin(ctx:BayContext,x:number,low:boolean,level:number){
  const {north:k}=ctx
  const street='Sutphin Blvd & Archer Av'
  for(const at of [-64.97,27.85,64.11]){
    shaft(ctx,x,at,at>0?-1:1,2.196,0,level,['Queens Blvd','E',true],[heading,'JZ'])
  }
  for(const m of [-1,1]){
    const u=x+m*k*(belt/2+.048)
    shaft(ctx,u,-16.68,1,belt,0,level,m===1?['Queens Blvd','E',true]:['No Entry',''],
      m===1?['No Entry','']:[heading,'JZ'],m===1?'ES436':'ES437',3.19,true,m,m===1?'To E':'No Entry')
  }
  if(low)return
  const hall:Control={a:sutphinHall.a,z:sutphinHall.z,pad:8.846,rise:sutphinHall.h,street,accessible:true,
    gates:[{at:-25.487,width:16.886,side:k,street:'AirTrain JFK • LIRR',lift:'EL448X',lanes:7,modern:true},
      {at:35.18,width:9.146,side:-k,street,highExit:true}]}
  const wells=landing(ctx,hall,x,-32.98,-1,'ES434','ES435')
  wells.push(upperFlight(ctx,hall,x,{at:-48.495,dir:1,width:2.348},['Jamaica & Manhattan','E']))
  wells.push(upperFlight(ctx,hall,x,{at:41.871,dir:-1,width:2.348},['Jamaica & Brooklyn','EJZ']))
  paidHall(ctx,hall,wells,[elevator(ctx,hall)])
}

function parsons(ctx:BayContext,x:number,low:boolean,level:number){
  const {north:k}=ctx
  for(const [at,dir] of [[-20.05,-1],[3.05,1],[41.95,-1]]){
    shaft(ctx,x,at,dir,2.227,0,level,['Manhattan','E',true],[heading,'JZ'])
  }
  for(const end of [-1,1]){
    const east=end>0
    const street=east?'Parsons Blvd & Archer Av':'153 St & Archer Av'
    const hall:Control={a:east?8.554:-84.76,z:east?97.85:-15.336,pad:10.338,
      rise:east?4.039:3.942,street,accessible:east,
      gates:[{street,at:east?71.92:-63.93,side:k,width:east?17.487:12.43,lanes:east?9:5,lift:east?'EL412':undefined}]}
    const wells:Routewell[]=[]
    const offset=east?78.017:-58.61
    for(const m of [-1,1]){
      const u=x+m*k*(belt/2+.048)
      const up=m===1
      const target:Routewell['down']=up?['No Entry','']:[heading,'JZ']
      const code=east?up?'ES445':'ES446':up?'ES442':'ES441'
      if(low){
        shaft(ctx,u,offset,end,belt,0,level+hall.rise,up?[street,'',true]:['No Entry',''],
          target,code,3.19,true,m)
      }else wells.push(throughMachine(ctx,hall,u,offset,end,belt,level,target,m))
    }
    if(low)continue
    if(east){
      wells.push(upperFlight(ctx,hall,x,{at:29.431,dir:1,width:2.162},['Manhattan','E']))
      wells.push(upperFlight(ctx,hall,x,{at:16.691,dir:1,width:belt,code:'ES447',motor:1},['No Entry','']))
    }else{
      wells.push(...landing(ctx,hall,x,-37.424,-1,'ES443','ES444'))
      wells.push(upperFlight(ctx,hall,x,{at:-75.45,dir:1,width:2.16},['Manhattan','E']))
    }
    paidHall(ctx,hall,wells,east?[elevator(ctx,hall)]:[])
  }
}

// The lower platform was built to full IND length. Keep the shorter
// Eastern Division berths inside the two cross fences.
function fence(ctx:BayContext){
  const {deck,b,f}=ctx
  const x=center(deck.left,deck.right)
  const w=deck.right-deck.left-.376
  const key=plate(b,'nyc-archer-staff',576,272,(p,w,h)=>{
    p.fillStyle='#191b1c';p.fillRect(0,0,w,h)
    p.fillStyle='#ac241c';p.fillRect(0,0,w,112)
    label(p,'No Entry',w/2,58,83,w-56,'#fff','center')
    label(p,'Employees Only',w/2,184,63,w-33,'#fff','center')
  })
  for(const k of [-1,1]){
    const d=deck.d+79.76*k
    const limit=k>0?deck.z:deck.a
    for(let i=0;i<=6;i++){
      const u=x+w*(i/6-.5)
      b.box('steel',d,u,f+.79,.087,1.58,.105,steel)
      b.box('base',d,u,f+.107,.151,.214,.162,0x48494a)
    }
    for(const y of [.119,1.501])b.box('steel',d,x,f+y,w,.09,.089,steel)
    const n=Math.floor(w/.113)
    for(let i=1;i<n;i++)b.box('column',d,x+w*(i/n-.5),f+.79,.032,1.391,.031,0x47484a)
    const u=x+k*w/4
    b.box('rubber',d-k*.075,u,f+1.079,.755,.367,.058,0x191a1a)
    b.face(key,d-k*.107,u,f+1.079,.735,.347,k>0?0:2*HALF)
    const area=rect(d,limit,deck.left,deck.right)
    ctx.blocks.push(area)
    registerLevel(ctx,0,[],[area])
  }
}

export function archerAccess(ctx:BayContext){
  const {id,deck}=ctx
  const low=!!deck.level,level=serviceSeparation(id),x=center(deck.left,deck.right)
  elevator(ctx)
  if(id==='G06')return sutphin(ctx,x,low,level)
  parsons(ctx,x,low,level)
  if(low)fence(ctx)
}
