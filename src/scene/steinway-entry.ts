import {type Batch,HALF} from './geometry.ts'
import {type Layout,type Axis} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {spanFlight} from './hub-paid.ts'
import {globe} from './broadway-96-entry.ts'
import {header,stairRun} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {label,plate} from './union-signs.ts'

const green=0x296453,teal=0x457e73,black=0x1d2928
function subway(b:Batch,title:string,direction?:string){
  return plate(b,'steinway-street-'+title+direction,800,411,(p,w,h)=>{
    p.fillStyle='#161a1b';p.fillRect(0,0,w,h)
    p.fillStyle='#faf8ec';p.fillRect(0,34,w,5)
    const [first,second]=title.split('|')
    label(p,first,28,102,94,w-59)
    label(p,second?second+' Station':'Station',28,198,95,w-61)
    drawBullet(p,'7',94,h-84,62)
    if(direction)label(p,direction,186,h-96,58,w-204)
  })
}

export function entry(state:Layout,b:Batch,q:Axis,center:number,k:number,x:number,width:number,
  top:number,ceiling:number,exit:string,name:string,direction?:string){
  const axis=k>0?q:{...q,s:-q.s,c:-q.c}
  const a=k*center-stairRun(top-axis.h)/2
  const {low,high,flight}=spanFlight(state,b,state.main,axis,a,k*x,width,top,ceiling,teal)
  run(state,b,axis,()=>header({...state.main.ctx[0],b,f:0,y:ceiling},flight.o,wayfinding(b,exit)))
  run(state,b,high.axis,()=>{
    const {a,z}=high,u=k*x
    b.box('column',a,u,1.141,width,.11,.157,green)
    if(name){
      b.box('column',a,u,.59,width,.942,.047,black)
      b.face(subway(b,name,direction),a+.031,u,.61,width-.167,.838,Math.PI)
      b.face(subway(b,name,direction),a-.033,u,.611,width-.167,.838,0)
    }else{
      b.box('column',a,u,.193,width,.116,.127,green)
      const n=Math.ceil(width/.125)
      for(let i=1;i<n;i++)b.box('column',a,u+width*(i/n-.5),.603,.042,.854,.043,teal)
    }
    for(const side of [-1,1]){
      const v=u+side*(width/2-.012)
      b.box('cement',(a+z)/2,v,.091,.189,.183,z-a,0x9f9988)
      for(const h of [.193,.983,1.077])
        b.box('column',(a+z)/2,v,h,.118,h>1?.08:.115,z-a,green)
      const count=Math.ceil((z-a)/.124)
      for(let j=0;j<=count;j++){
        const d=a+j*(z-a)/count
        b.box('column',d,v,.583,.044,.775,.037,teal)
      }
      for(const i of [0,1,2,3,4]){
        const d=a+(z-a-.042)*i/4
        b.box('column',d,v,.648,.129,1.257,.126,green)
        for(const h of [.194,1.131,1.281])b.box('column',d,v,h,.168,.081,.166,teal)
        if(i===1){
          b.pole('column',d,v,1.783,.062,1.406,green)
          globe(b,d,v,2.627,.231)
        }
      }
      const mid=(a+z)*.5
      b.box('base',mid,v,.608,.139,.591,1.383,black)
      for(const face of [-1,1]){
        b.face(wayfinding(b,'Subway','7'),mid,v+face*.071,.628,1.231,.352,face*HALF)
      }
    }
    b.box('paint',z+.065,u,.013,width,.023,.164,0xe8aa2e)
  })
  return {low,high}
}
