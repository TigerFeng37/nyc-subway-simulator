import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {member} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {entryBoard,streetStair,streetLift} from './outdoor-vestibule.ts'
import {stairs,bars,rotors} from './jerome-steel.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {exitStreets} from './nyc-sign-exits.ts'
import {wayfinding} from './union-stairs.ts'
import {spruce,red,cream,wprStreet,wprTrain} from './wpr-plan.ts'
import {depth,edge,porch,liftSide,type Porch} from './wpr-ports.ts'

function glassBlock(a:Axis,h:number){
  const {box}=a
  for(const s of [-1,1]){
    const x=s*1.33
    for(let i=0;i<11;i++)box('steel',i*.231-1.155,x,(2.835-h)/2,.022,2.835+h,.018,0xa4bdbe)
    for(let i=0;i<43;i++)box('steel',0,x,2.831-i*.231,.023,.019,2.392,0xa4bdbe)
  }
}

export function simpson(ctx:BayContext,q:Porch,s:number){
  const {id,b}=ctx
  if(!q.lift)return
  const {d,x,code}=q.lift,k=liftSide(q)
  const {out,along}=concourse(ctx,0)
  const a=along(d,x),low=wprStreet(id),title=entryBoard(b,'Simpson St','25',true)
  streetLift(a,0,0,-low,0,code,title,wprTrain(id,s),k,true)
  glassBlock(a,low)
  const street=along(d,x,k)
  street.box('cement',3.362,0,-low-.112,4.221,.228,4.663,0xb09f87)
  street.box('column',2.624,0,-low+2.743,3.512,.149,2.774,spruce)
  street.box('lamp',2.619,0,-low+2.636,1.932,.052,.141,0xfff4de)
  const length=Math.abs(x-edge(id,s))+.827,at=q.d+k*(porch+1.454)
  const u=edge(id,s)+.639*s
  const side=out(at,u,s)
  side.box('cement',length/2,0,-.168,2.894,.336,length,0x827f74)
  side.box('paint',length/2,0,2.823,3.215,.158,length+.219,red)
  side.box('lamp',length/2,0,2.679,.137,.063,length-.167,0xfff5db)
  bars(out(at,u+length*s),2.924,2.783)
  const door=q.d+porch*k
  bars(along(door,u+s*(length+3.079)/2),length-3.079,2.805)
  // Fence the platform side. The only way to the street tower from a
  // train is through the waiting room and this turn behind the doors.
  bars(out(at,u),2.871,2.801)
  bars(along(door+2.886*k,u+s*(length-2.891)/2),length-2.891,2.806)
  const gap=Math.abs(d-door)-4.131
  if(gap>.03){
    const v=along(d-k*1.245,x,-k)
    v.box('cement',gap/2,0,-.167,2.904,.334,gap,0x817969)
    v.box('paint',gap/2,0,2.815,3.104,.157,gap,red)
    for(const r of [-1,1])bars(out(d-k*(1.245+gap/2),x+r*1.427),gap,2.759)
  }
  const board=along(door,edge(id,s)+s*2.143,k)
  board.box('rubber',-.138,0,2.464,2.625,.442,.118,0x13191a)
  board.sign(wayfinding(b,'Elevator to street','',code),-.207,0,2.462,2.563,.401,-1)
}

function acorn(a:Axis,run:number,h:number,width:number){
  const {box,b,at}=a
  for(const s of [-1,1]){
    const x=(width/2+.092)*s
    member(b,'paint',at(run+.664,x,2.751-h),at(run+.664,0,3.411-h),.146,.123,spruce)
    for(let i=0;i<6;i++){
      const rise=.661-i*.109
      box('column',run+.641,x*(i+.5)/6,2.756-h+rise/2,.213,rise,.091,i%2?spruce:cream)
    }
    for(let i=0;i<2;i++){
      const d=i?0:run
      const y=i?0:-h
      box('column',d,x,y+1.261,.124,2.623,.148,spruce)
      for(const v of [.14,.295,2.114,2.283])box('column',d,x,y+v,.222,.094,.256,spruce)
      for(let j=0;j<7;j++){
        const t=(n:number)=>at(d+.155+.292*Math.sin(n*Math.PI/7),x,y+1.912+.45*Math.cos(n*Math.PI/7))
        b.rod('column',t(j),t(j+1),.027,spruce)
      }
    }
  }
}

function landing(ctx:BayContext,q:Porch,s:number,k:number,end:number,x:number){
  const {id}=ctx
  const {out,along}=concourse(ctx,0),base=edge(id,s)
  const lift=q.lift&&k===liftSide(q)
  const d=q.d+k*(porch+(lift?2.887:0))
  const mid=(d+end)/2,len=Math.abs(end-d)
  const w=Math.max(depth,Math.abs(x-base)+1.249)
  const top=out(mid,base,s)
  top.box('cement',w/2,0,-.158,len,.32,w,0x90816c)
  top.box('paint',w/2,0,2.768,len+.271,.138,w+.188,red)
  for(let j=0;j<Math.ceil(len/3.218);j++){
    const v=len*((j+.5)/Math.ceil(len/3.218)-.5)
    top.box('lamp',w/2,v,2.646,.136,.061,w-.239,0xfff6d9)
  }
  bars(out(mid,base+s*w),len,2.714)
  if(lift)bars(out(mid,base),len,2.728)
  else{
    rotors(out(q.d+k*(porch+1.226),base,s),2.449,exitStreets[id],1)
    if(len>2.462)bars(out(mid+k*1.225,base),len-2.445,2.73)
  }
  const west=(x-base)*s-1.165,east=w-west-2.33
  if(west>.061)bars(along(end,base+s*west/2),west,2.714)
  if(east>.061)bars(along(end,base+s*(w-east/2)),east,2.714)
  const lower=wprStreet(id)
  for(const u of [.709,w-.721]){
    top.box('column',u,0,-lower/2,.284,lower-.029,.294,spruce)
    top.box('cement',u,0,-lower+.275,.741,.554,.741,0x8c8270)
    top.box('steel',u,0,-.444,.492,.261,.497,0x818676)
  }
}

function double(ctx:BayContext,s:number,head:number,drop:number){
  const {along}=concourse(ctx,0)
  const run=drop*.805,turn=head+run
  const a=along(head,s*14.164)
  streetStair(a,0,run,0,1.951,0,-drop/2,spruce,1)
  streetStair(along(turn,s*16.187,-1),0,run,0,1.952,-drop/2,-drop,spruce,1)
  const mid=along(turn+1.021,s*15.177)
  mid.box('cement',0,0,-drop/2-.155,4.137,.309,2.061,0x94856b)
  mid.box('paint',0,0,-drop/2+2.633,4.348,.152,2.173,red)
  for(const u of [14.164,16.187]){
    const y=u===14.164?0:-drop
    const {b,at}=along(head,s*u)
    member(b,'paint',at(0,0,y+2.71),at(run,0,-drop/2+2.71),2.185,.137,red)
    for(const i of [0,1])for(const k of [-1,1])
      b.rod('column',at(run*i,k,0),at(run*i,k,-drop),.055,spruce)
  }
  bars(concourse(ctx,drop/2).along(turn+2.042,s*15.177),4.119)
  const title=entryBoard(ctx.b,atlasStops[ctx.id].name,'25')
  const end=along(head,s*16.187)
  end.box('rubber',-.103,0,-drop+2.319,2.175,.423,.174,0x171b1b)
  end.sign(title,-.198,0,-drop+2.319,2.127,.377,-1)
}

export function parapets(ctx:BayContext,s:number,q:Porch){
  const {id}=ctx,{along,out}=concourse(ctx,0),street=wprStreet(id)
  const label=atlasStops[id].name
  for(const [index,[d,v,dir]] of q.steps.entries()){
    const k=dir||Math.sign(d-q.d)
    const base=edge(id,s)
    const min=porch+(q.lift&&k===liftSide(q)?5.305:2.685)
    const run=1.354+street*1.664
    if(!dir){
      const stair=out(q.d+k*(min-1.416),v-s*run,s)
      const u=q.d+k*(min-.145)
      landing(ctx,q,s,k,u,v-s*run)
      stairs(ctx,stair,run,2.263,false,label,'25',0)
      acorn(stair,run,street,2.263)
    }else if(s>0&&(id==='220'||id==='219')&&index===1){
      double(ctx,s,q.d+min,street)
    }else if(s>0&&id==='219'&&index===2){
      const u=-13.756,a=out(u,base,s)
      a.box('cement',1.724,0,-.164,2.364,.334,3.447,0x7c775d)
      a.box('paint',1.72,0,2.738,2.688,.132,3.526,red)
      rotors(a,2.304,exitStreets[id],1)
      stairs(ctx,along(u-1.182,s*11.183,-1),run,2.213,false,label,'25',0)
    }else{
      const paired=s>0&&(id==='220'||id==='219')
      const end=q.d+k*(paired?min:Math.max(min,Math.abs(d-q.d)-run))
      const x=Math.abs(v)<10.677?s*10.677:v
      landing(ctx,q,s,k,end,x)
      const stair=along(end,x,k)
      stairs(ctx,stair,run,2.211,false,label,'25',0)
      acorn(stair,run,street,2.211)
    }
  }
}
