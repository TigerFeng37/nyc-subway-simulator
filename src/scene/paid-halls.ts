// A rectangular paid hall with explicit ends, openings onto adjoining
// rooms and recessed gates. The coordinates are measured on its own grid.
import type {Batch} from './geometry.ts'
import {type Layout,type Line,type Room,inside,position} from './hub-plan.ts'
import {box,room,run,side,strip} from './hub-room.ts'
import {gate} from './hub-paid.ts'
import {postPair} from './nyc-sign-placement.ts'

export type Mouth={k:number;d:number;w:number;exit?:string;lanes?:number;lift?:string;highExit?:boolean|'paired';levelExit?:boolean}
type Hall={
  holes?:Room[];above?:Room[];open?:Mouth[]
  lights?:number[];band?:number;warm?:boolean;tone?:number;breaks?:number[]
}
export function lobby(state:Layout,b:Batch,line:Line,q:Room,y:number,
  {holes=[],above=[],open=[],lights=[],band=0x426057,warm=false,tone=1,breaks=[]}:Hall={}){
  const {axis,a,z,l,r}=q
  room(state,b,q,y,holes,above,tone)
  for(const k of [-2,-1,1,2]){
    const paths:[number,number][]=[]
    const end=Math.abs(k)===2
    const x=end?k<0?a:z:k<0?l:r
    for(const m of open.filter(m=>m.k===k)){
      const lo=m.d-m.w/2,hi=m.d+m.w/2
      if(m.exit){
        // On a transverse wall the new axis points along positive x.
        // Its positive lateral direction is back toward the old -d.
        const frame=end?{...axis,s:axis.c,c:-axis.s,x:-axis.d,d:axis.x}:axis
        gate(state,b,line,frame,m.d,end?-x:x,Math.sign(k)*(end?1:-1),
          m.w,m.exit,m.lanes??5,y,m.lift,m)
      }else{
        state.rooms.push(end?box(axis,x-.71,x+.71,lo,hi):box(axis,lo,hi,x-.71,x+.71))
      }
      paths.push([lo,hi])
    }
    side(state,b,q,k,y,paths,band)
  }
  run(state,b,axis,()=>{
    for(const x of lights){
      let start=a+.02
      const cut=(d:number)=>{if(d-start>.26)strip(b,start,d,x,y-.036,warm)}
      if(above.length||breaks.length)for(let d=start;d<z;d+=.151){
        const p=position(axis,d,x)
        if(breaks.some(u=>Math.abs(u-d)<.225)||above.some(h=>inside({...h,axis:{...h.axis,h:axis.h}},p,.214))){
          cut(d);start=d+.151
        }
      }
      cut(z-.02)
    }
  })
}

// Riveted I-beams with a shoe and cap. Once a hole or another object
// occupies a structural bay, the transverse header is carried over it.
export function girders(state:Layout,b:Batch,line:Line,q:Room,y:number,paint:number,
  rows:number[],start=q.a+2.159,step=6.096,signEvery=3,skip?:(d:number,x:number)=>boolean,above:Room[]=[]){
  const {axis,l,r,z}=q
  const free=(d:number,x:number,pad:number)=>!state.blocks.some(t=>inside(t,position(axis,d,x),pad))
  run(state,b,axis,()=>{
    for(let i=0,d=start;d<z-.61;d+=step,i++){
      // Cut the channel out of the street stair openings above this hall.
      const beam=(a:number,z:number)=>{
        if(z-a<.024)return
        b.box('column',d,(a+z)/2,y-.094,z-a,.163,.056,0x59514a)
        b.box('steel',d,(a+z)/2,y-.186,z-a,.031,.244,0x4a4540)
      }
      let lo=l
      if(above.length)for(let x=l;x<r;x+=.075){
        if(above.some(q=>inside(q,position(axis,d,x),.175))){beam(lo,x);lo=x+.075}
      }
      beam(lo,r)
      for(const x of rows){
        if(skip?.(d,x)||!free(d,x,1.569))continue
        const size=.341
        state.blocks.push(box(axis,d-size/2,d+size/2,x-size/2,x+size/2))
        b.box('column',d,x,y/2,.053,y,.311,paint)
        for(const k of [-1,1]){
          b.box('column',d+k*.146,x,y/2,size,y,.049,paint)
          b.box('column',d,x+k*.126,.295,.09,.573,.062,paint)
        }
        for(const v of [.112,y-.29]){
          b.box('steel',d,x,v,.434,.166,.371,v<1?0x524c43:paint)
          b.box('steel',d,x,v+.088,.525,.038,.413,paint)
        }
        if(signEvery&&i%signEvery===0)postPair(b,line.ctx[0].deck.panels.name,d,x,1.7,size,.328,.347)
      }
    }
  })
}
