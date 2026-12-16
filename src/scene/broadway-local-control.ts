import {type Batch,HALF} from './geometry.ts'
import type {Walking} from './hub-walk.ts'
import {type Axis,type Layout,local} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {dark,steel,paint} from './broadway-local-plan.ts'

const exits=new WeakMap<Layout,Axis[]>()

// The emergency control on the uptown 79 St passage and the isolated
// 104 St exit let a passenger out only. The opposite 79 St opening
// accepts entry as well. Test the crossing plane in each portal frame.
export const walking:Walking={
  step(state,p,next){
    for(const q of exits.get(state)??[]){
      const at=local(q,p)
      if(Math.abs(at.height)>.001||Math.abs(at.x)>.94||at.d<0||at.d>.11)continue
      if(local(q,next).d<0)return p
    }
  }
}

export function agent(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number,closed=false){
  state.blocks.push(box(axis,d-.975,d+.975,x-.826,x+.826))
  run(state,b,axis,()=>{
    booth({...state.main.ctx[0],b},d,x,k,0,closed?'Booth closed':'Station Agent')
    if(closed){
      b.box('column',d,x+k*.761,1.681,.036,1.249,1.777,0x6b706e)
      for(let i=0;i<15;i++)b.box('steel',d,x+k*.781,1.106+i*.081,.034,.012,1.773,steel)
    }else{
      b.box('steel',d,x+k*.837,.962,.213,.029,.817,steel)
      b.box('base',d,x+k*.858,.981,.134,.02,.402,dark)
      for(const y of [1.441,1.512,1.583])
        b.box('steel',d,x+k*.784,y,.049,.011,.177,steel)
    }
  })
}

export function bars(state:Layout,b:Batch,q:Axis,a:number,z:number,x:number,y:number,k:number){
  if(z<=a)return
  state.blocks.push(box(q,a,z,x-.07,x+.07))
  run(state,b,q,()=>{
    const length=z-a,n=Math.ceil(length/1.406),m=Math.ceil(length/.122)
    for(let j=0;j<=n;j++)b.box('column',a+length*j/n,x,y/2,.114,y,.093,paint)
    for(let j=1;j<m;j++)b.box('column',a+length*j/m,x,y*.5,.025,y-.216,.024,0x344744)
    for(const h of [.125,1.098,2.189,y-.177])b.box('column',(a+z)/2,x,h,.093,.085,length,paint)
    if(length>3.5){
      const d=(a+z)/2
      b.box('base',d,x,1.574,.107,.989,.766,dark)
      b.face('ad1',d,x+k*.064,1.574,.721,.937,k*HALF)
      b.face('ad0',d,x-k*.064,1.574,.721,.937,-k*HALF)
    }
  })
}

export function rotor(state:Layout,b:Batch,axis:Axis,street:string,noEntry:boolean,routes='1',direction=routes==='1'?'Downtown':'Trains'){
  if(noEntry)exits.set(state,[...exits.get(state)??[],axis])
  const inward=wayfinding(b,noEntry?'No Entry':direction,noEntry?'':routes)
  const outward=wayfinding(b,'Exit '+street)
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      state.blocks.push(box(axis,-.582,.582,k*.548,k*.964))
      for(let i=-5;i<=5;i++){
        const d=.105*i,x=k*(.532+.071*Math.cos(i*.298))
        b.pole('steel',d,x,1.078,.026,2.142,steel)
      }
      for(const y of [.16,1.095,2.069])b.box('steel',0,k*.581,y,.083,.055,1.12,steel)
      for(const v of [-1,1])b.box('steel',v*.565,k*.561,1.107,.106,2.216,.09,steel)
    }
    b.pole('steel',0,-.782,1.072,.132,2.148,steel)
    for(let i=0;i<14;i++){
      const y=.196+i*.137
      for(const k of [-1,1])b.rod('steel',b.coord(0,-.784,y),b.coord(.437*k,-.477,y),.026,steel)
    }
    b.box('steel',0,0,2.291,1.921,.383,1.21,steel)
    b.box('base',0,0,2.298,1.823,.316,1.239,dark)
    flushPanel(b,inward,0,0,2.3,1.773,.296,.633)
    flushPanel(b,outward,0,0,2.3,1.773,.296,-.633)
    b.box('light',.66,.633,1.831,.063,.07,.013,noEntry?0xee2c24:0x5df699)
    if(!noEntry){
      b.box('steel',.672,.635,1.17,.274,.426,.273,steel)
      b.box('base',.811,.635,1.177,.191,.29,.036,dark)
      b.box('light',.838,.635,1.192,.149,.181,.021,0x299aa8)
    }
  })
}
