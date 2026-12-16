import {crossAxis} from './hub-curve.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {HALF,type Batch} from './geometry.ts'
import {reader,ticketMachine,turnstiles,pickets} from './verdi-gates.ts'
import {cage} from './bergen-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {streetStair} from './lexington-fares.ts'
import {controlEntry,label,plate} from './union-signs.ts'

// Paid areas are actual rooms. Retain the opening of the wide gate in
// the collision plan as well as between the steel stanchions.
export function queensBank(state:Layout,b:Batch,axis:Axis,d:number,l:number,r:number,
                            k:number,title:string,routes:string,roof:number,count:number,agent='',wheels=0,direction='',exitOnly=0){
  const mid=(l+r)/2,half=count*.3915+.105
  const gate=mid+half+1.126,left=gate-.896,right=gate+.896
  state.blocks.push(box(axis,d-.716,d+.716,l,left),box(axis,d-.716,d+.716,right,r))
  run(state,b,axis,()=>{
    if(count)turnstiles(b,d,k,count,mid)
    const end=mid-half-1.422*wheels
    pickets(b,d,l,end,0,roof-.247)
    if(wheels){
      pickets(b,d,end,mid-half,2.381,roof-.247)
      const face=crossAxis(axis,d)
      run(state,b,face,()=>{
        for(let i=0;i<wheels;i++)cage(b,end+(i+.5)*1.422,0,-k,i<exitOnly)
      })
    }
    pickets(b,d,mid-half,mid+half,2.28,roof-.247)
    pickets(b,d,mid+half,left,0,roof-.247)
    pickets(b,d,right,r,0,roof-.247)
    b.box('column',d,mid,roof-.124,r-l,.242,.298,0x30413d)
    for(const x of [left,right]){
      b.box('steel',d,x,.573,.184,1.146,.481,0x868783)
      b.box('rubber',d,x,.061,.218,.122,.496,0x434442)
    }
    reader(b,d+k*.232,left,k)
    const blue=0x326b91
    for(const x of [left+.047,right-.047]){
      b.box('paint',d-k*.469,x,.603,.054,.922,.872,blue)
      b.box('steel',d-k*.469,x,1.09,.077,.065,.902,0xb8bcb2)
    }
    const exit=wayfinding(b,'Exit '+title),entry=controlEntry(b,routes,direction,10)
    // The bottom of the sign clears the arches over the readers.
    // Mount both pans proud of the pickets and their horizontal brace.
    const height=2.554
    b.box('rubber',d,mid,height,3.274,.466,.162,0x131516)
    flushPanel(b,exit,d,mid,height,3.227,.433,-k*.087)
    flushPanel(b,entry,d,mid,height,3.227,.433,k*.087)
    if(agent){
      const x=end-1.681
      booth({...state.main.ctx[0],b},d+k*1.117,x,1,0,agent)
      state.blocks.push(box(axis,d+k*1.117-1.03,d+k*1.117+1.03,x-.864,x+.864))
    }
  })
  return gate
}

// Street exits begin at the edge of the walkable area. The green
// stringers, step nosings and signs can be seen through the vestibule.
export function queensExit(state:Layout,b:Batch,axis:Axis,width:number,title:string,code:string){
  run(state,b,axis,()=>streetStair(b,width,title,code))
}
export function vending(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number,n:number){
  run(state,b,axis,()=>{
    for(let i=0;i<n;i++){
      const u=d+(i-(n-1)/2)*1.116
      const face=crossAxis(axis,u,x)
      run(state,b,face,()=>ticketMachine(b,0,0,-k))
      b.box('column',u,x-k*.218,.107,.648,.193,.981,0x4d4a41)
      b.face('reflection',u,x+k*.462,1.811,1.232,1.177,k*HALF,0xabc9dc)
    }
    state.blocks.push(box(axis,d-n*.558,d+n*.558,x-.63,x+.63))
  })
}

// Recessed service door on the hall wall. The platforms and concourses
// are playable, the interior beyond this door is not a public game room.
export function restroom(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number,
                         which:'Women'|'Men'|'Restroom'){
  state.blocks.push(box(axis,d-.668,d+.668,x,x+k*.177))
  run(state,b,axis,()=>{
    const sign=plate(b,'queens-restroom-'+which,546,144,(p,w,h)=>{
      p.fillStyle='#121718';p.fillRect(0,0,w,h)
      label(p,which,w*.5,h*.538,78,w-39,'#f7f3e7','center')
    })
    const jamb=0x535c60
    b.box('rubber',d,x+k*.048,1.119,.096,2.238,1.293,0x1d2224)
    b.box('steel',d,x+k*.087,1.073,.045,2.146,1.133,0x777f80)
    for(const a of [-1,1])b.box('column',d+a*.613,x+k*.092,1.129,.173,2.258,.103,jamb)
    b.box('column',d,x+k*.09,2.2,.184,.151,1.327,jamb)
    b.box('steel',d,x+k*.115,.143,.02,.267,1.107,0xbfc0bb)
    b.box('steel',d-.461,x+k*.129,1.024,.044,.274,.123,0xd1d2cd)
    b.box('chrome',d-.397,x+k*.17,1.017,.067,.038,.174,0xd3d6cf)
    b.face(sign,d,x+k*.147,1.652,.821,.218,k*HALF)
    b.box('base',d,x+k*.076,2.52,.087,.335,1.217,0x151919)
    b.face(sign,d,x+k*.125,2.52,1.187,.312,k*HALF)
  })
}
