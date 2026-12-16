// Street-side stair roofs, gate rails and the steel that carries the
// fare floors. Coordinates in this module are relative to the mezzanine.
import type {BayContext} from './nyc-bay.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {member,type Axis} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {streetStair,entryBoard} from './outdoor-vestibule.ts'
import {gateArrow} from './union-signs.ts'
import {ticketFace} from './verdi-gates.ts'
import {cream,drop,green,iron,red} from './jerome-plan.ts'

export function bars({box}:Axis,w:number,h=2.49){
  for(const y of [.117,h-.075])box('column',0,0,y,w,.085,.083,green)
  const n=Math.ceil(w/.136)
  for(let i=0;i<=n;i++){
    const t=i%10&&i<n?.029:.083
    box('column',0,w*(i/n-.5),h/2,t,h,t,green)
  }
}

export function vendor({box,sign,b}:Axis,d:number,x:number){
  box('steel',d,x,.952,.763,1.894,.508,0x858884)
  box('rubber',d,x,.242,.789,.489,.522,0x202425)
  sign(ticketFace(b),d-.263,x,1.221,.728,1.292,-1)
  box('strip',d-.275,x+.148,1.067,.052,.014,.023,0x30c976)
}

export function rotors(a:Axis,w:number,exit:string,count=2){
  const {at,b,box,sign}=a
  const metal=0xabb4b0
  for(let j=0;j<count;j++){
    const x=(2*j-count+1)*.603
    b.rod('steel',at(0,x,0),at(0,x,2.27),.076,metal)
    for(let j=0;j<12;j++){
      const u=j*Math.PI/11,y=.126+j*.173
      const v=x+.56*Math.sin(u),d=.553*Math.cos(u)
      b.rod('steel',at(d,v,0),at(d,v,2.233),.018,metal)
      b.rod('steel',at(0,x+.083,y+.08),at(0,x+.548,y+.08),.018,metal)
      for(let i=0;i<3;i++){
        const t=Math.PI*i*2/3
        b.rod('steel',at(0,x,y),at(.516*Math.cos(t),x+.516*Math.sin(t),y),.022,metal)
      }
    }
    box('steel',0,x,2.236,1.207,.136,.944,metal)
    box('steel',0,x-.567,1.109,.087,2.218,.541,metal)
    box('rubber',.329,x-.571,1.183,.164,.336,.085,iron)
    box('strip',.378,x-.571,1.185,.113,.101,.016,0x5ccde3)
  }
  for(const side of [-1,1]){
    const wing=.603*count
    const gap=w*.5-wing
    if(gap<.082)continue
    for(const y of [.135,1.144,2.337])box('column',0,side*(wing+gap/2),y,gap,.075,.093,green)
    for(let u=wing+.034;u<w/2;u+=.12)box('column',0,side*u,1.213,.038,2.426,.04,green)
  }
  box('rubber',-.571,0,2.182,w,.318,.168,iron)
  sign(gateArrow(b,exit,0,false),-.661,0,2.182,2.288,.302,-1)
}

// From the top landing, always facing out. The paired half-flights have
// a level turn in the roof and a shallow, flared fascia at the bottom.
export function stairs(ctx:BayContext,a:Axis,run:number,w:number,main=false,
                       title=ctx.id==='413'?'167 Street':'170 Street',routes='4',depth=drop){
  const low=atlasGround(ctx.id)-concourse(ctx,depth).h
  const {box,b,at,sign}=a
  streetStair(a,0,run,0,w,0,low,green)
  const half=(run-1.354)/2
  const hood=[[0,0],[half,low/2],[run-half,low/2],[run,low],[run+.61,low]]
  for(const k of [-1,1]){
    const x=k*(w/2+.023)
    for(const [d,y] of hood.slice(0,4)){
      box('column',d,x,y+1.249,.12,2.686,.141,green)
      box('steel',d,x,y+.101,.18,.22,.178,iron)
    }
    for(const [i,[d,y]] of hood.slice(1).entries()){
      const [u,t]=hood[i]
      member(b,'column',at(u,x,t+2.596),at(d,x,y+2.596),.15,.206,red)
      member(b,'paint',at(u,x,t+2.49),at(d,x,y+2.49),.131,.047,cream)
      member(b,'paint',at(u,x,t+.171),at(d,x,y+.171),.09,.39,green)
      if(k<0)continue
      member(b,'paint',at(u,0,t+2.681),at(d,0,y+2.681),w+.461,.118,red)
      for(let j=-3;j<=3;j++)member(b,'column',at(u,j*.324,t+2.759),at(d,j*.324,y+2.759),.038,.074,red)
      if(i===0||i===2)member(b,'lamp',at(u,0,t+2.57),at(d,0,y+2.57),.143,.062,0xfffad7)
    }
  }
  const width=w+.42
  box('column',run+.503,0,low+2.503,width,.61,.167,iron)
  sign(entryBoard(b,title,routes,main),run+.591,0,low+2.483,width-.035,.544,1)
}

export function bents(ctx:BayContext,marks:number[],width:number,edge:number,depth=drop){
  const {along,h}=concourse(ctx,depth)
  const low=atlasGround(ctx.id)-h
  for(const d of marks){
    const {box}=along(d,0)
    box('column',0,0,-.47,edge*2,.302,.112,green)
    for(const k of [-1,1]){
      const x=k*width
      box('column',0,0,-.473+k*.143,edge*2,.048,.437,green)
      box('cement',0,x,low+.157,.847,.332,.842,0x847e74)
      box('column',0,x,low/2,.112,-low-.687,.39,iron)
      for(const s of [-1,1])box('column',s*.192,x,low/2,.442,-low-.687,.065,green)
      for(const y of [low+.325,-.668])box('steel',0,x,y,.658,.142,.623,green)
    }
  }
}
