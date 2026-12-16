// The 2022 platform lifts are outside the old windscreen. Each upper
// door opens to a short, enclosed bay set back from the through lane.
import type {BayContext} from './nyc-bay.ts'
import {concourse} from './outdoor-concourse.ts'
import {member,type Axis} from './outdoor-frame.ts'
import {streetLift} from './outdoor-vestibule.ts'
import {gateArrow} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {bay,carD,carX,cream,drop,green,iron,jeromeExit,mouth,red,vestibule} from './jerome-plan.ts'

const pearl=0xc0c2bf,zinc=0x939a96
function cap(a:Axis,level:number,w:number,l:number){
  const {at,b,box}=a
  box('steel',0,0,level,w,.171,l,zinc)
  for(const k of [-1,1]){
    const edge=k*w*.54
    member(b,'column',at(0,edge,level+.014),at(0,0,level+.388),l+.227,.093,red)
    const n=Math.floor(l/.306)
    for(let i=0;i<=n;i++){
      const u=l*(i/n-.5)
      member(b,'paint',at(u,edge,level+.081),at(u,0,level+.464),.039,.065,red)
    }
    box('column',0,edge,level+.015,.071,.162,l+.238,red)
  }
}
export function platformLifts(ctx:BayContext,location:(side:number)=>{d:number;code:string}=side=>({d:carD,code:bay(side)}),exit=jeromeExit){
  const base=concourse(ctx,drop),{out,along}=concourse(ctx,0)
  for(const side of [-1,1]){
    const x=side*carX,{d,code}=location(side)
    const door=d-1.245,entry=door-(mouth-vestibule)
    const name=side>0?'Woodlawn':'Manhattan & Brooklyn'
    streetLift(base.along(d,x),0,0,0,drop,code,wayfinding(ctx.b,name,'4',code),exit,1,true)
    const a=along(d,x)
    // Metal-faced overrun, recessed louvers, drip rail and the red
    // standing seam extensions visible over the original pitched roof.
    a.box('steel',0,0,3.636,2.611,1.394,2.616,pearl)
    for(const k of [-1,1]){
      a.box('column',0,k*1.308,3.762,.034,.626,1.882,iron)
      for(let j=0;j<7;j++)a.box('steel',0,k*1.345,3.5+j*.087,.066,.035,1.875,zinc)
      for(const s of [-1,1]){
        a.box('steel',k*1.292,s*1.297,3.697,.077,1.494,.068,zinc)
        a.box('steel',k*1.33,s*.771,3.679,.032,1.295,.032,zinc)
      }
    }
    cap(a,4.424,2.996,3.072)
    const length=door-entry,mid=(door+entry)/2
    const {box,sign}=out(mid,x,side)
    box('cement',0,0,-.149,length,.298,3.013,0xb6afa3)
    box('paint',1.408,0,.445,length,.891,.106,cream)
    box('paint',1.408,0,2.568,length,.554,.106,cream)
    for(const j of [-1,0,1]){
      const w=j?.423:.152
      box('paint',1.408,j*(length/2-.206),1.59,w,1.416,.106,cream)
    }
    box('paint',-.017,-side*length/2,1.432,.118,2.864,2.965,cream)
    box('paint',0,0,2.943,length,.193,3.052,0xc0bdb1)
    for(const k of [-1,1]){
      for(const s of [-1,1]){
        box('steel',1.367,k*.808,1.592+s*.675,1.527,.068,.103,iron)
        box('steel',1.367,k*.808+s*.733,1.592,.068,1.393,.103,iron)
      }
      box('glass',1.376,k*.808,1.592,1.409,1.308,.045,0x93bdc9)
      box('steel',1.266,k*.808,1.592,1.423,.054,.062,zinc)
      box('steel',1.331,k*1.821,1.405,.092,2.881,.203,green)
      box('lamp',k*.618,0,2.779,2.462,.066,.16,0xfffbe8)
    }
    box('steel',1.34,0,.074,length,.147,.146,zinc)
    box('steel',0,0,3.11,length+.212,.085,3.36,red)
    for(let i=-6;i<=6;i++)box('paint',0,i*.317,3.17,.037,.058,3.34,red)
    box('column',-1.456,0,2.566,length,.186,.167,green)
    for(const k of [-1,1])box('column',-1.456,k*(length/2-.066),1.293,.136,2.584,.141,green)
    box('rubber',-1.457,0,2.353,2.737,.412,.143,0x1b1c1c)
    sign(gateArrow(ctx.b,'Elevator to '+exit.split(' & ')[0],0,true),-1.535,0,2.353,2.696,.391,-1)
  }
}
