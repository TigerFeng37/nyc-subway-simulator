// Three shared outside landings, each serving two opposed stairways.
// The projecting street hoods sit below the ends of the sloping roofs.
import {level,entries,landing,curb} from './outdoor-ocean-walk.ts'
import {type Axis,member} from './outdoor-frame.ts'
import {type concourse} from './outdoor-concourse.ts'
import {entryBoard,streetStair} from './outdoor-vestibule.ts'
import {directions} from './outdoor-members.ts'

const iron=0x204d43,trim=0x3c6755,red=0xa14538,brass=0xb29a62,cream=0xccc5ad

function porch(a:Axis,d:number,low:number){
  const {at,box,b,sign}=a
  const base=low+2.619
  const corners=[[-.747,-1.382],[.301,-1.382],[1.177,-.963],
    [1.177,.963],[.301,1.382],[-.747,1.382]]
  // Shallow hipped standing-seam porch with chamfered street corners.
  // All six faces get the same cast-iron fascia, discs and wave moulding.
  for(let j=0;j<corners.length;j++){
    const p=corners[j],q=corners[(j+1)%corners.length]
    const u=(t:number,y:number)=>at(d+p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,base+y)
    const apex=at(d+.151,0,base+.352)
    b.ribbon('paint',red,1,(t,k)=>[k?apex:u(t,.036),t,k])
    b.ribbon('paint',cream,1,(t,k)=>[k?at(d+.151,0,base+.233):u(t,-.051),t,k])
    b.rod('column',u(0,.035),apex,.033,iron)
    member(b,'column',u(0,0),u(1,0),.116,.259,iron)
    for(const y of [-.134,.108,.282])member(b,'paint',u(0,y),u(1,y),.153,.047,trim)
    const n=Math.max(3,Math.round(u(0,0).distanceTo(u(1,0))/.169))
    const line=(t:number)=>u(t,.193+.066*Math.sin(t*Math.PI*n))
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const edge=u(t,0),v=edge.clone().sub(at(d+.146,0,base)).normalize()
      b.rod('paint',edge,edge.clone().addScaledVector(v,.114),.051,brass)
      for(let k=0;k<4;k++)b.rod('column',line((i+k/4)/n),line((i+(k+1)/4)/n),.019,iron)
    }
  }
  const plane=d+1.111
  box('lamp',d+.176,0,base-.088,1.379,.041,.125,0xfff4ce)
  box('column',plane,0,base+.613,2.216,.571,.119,iron)
  sign(entryBoard(b,'Ocean Parkway','Q'),plane+.067,0,base+.618,2.172,.453,1)
  box('paint',plane,0,base+.919,2.21,.073,.184,trim)
  for(const s of directions){
    const x=s*1.023
    for(const [y,h,r] of [[.661,.902,.043],[.982,.091,.088],[1.101,.195,.051],[1.226,.073,.029]])
      b.rod('steel',at(plane,x,base+y-h/2),at(plane,x,base+y+h/2),r,brass)
    const scroll=(t:number)=>{
      const r=.216-.123*t
      return at(plane,s*(1.238+r*Math.sin(t*6.424)),base+.476+r*Math.cos(t*6.424))
    }
    for(let i=0;i<16;i++)b.rod('paint',scroll(i/16),scroll((i+1)/16),.029,iron)
    b.rod('column',at(d,s*1.094,base-.717),at(d+.764,s*1.094,base-.111),.048,iron)
    box('column',d,s*1.094,low+1.317,.176,2.652,.176,iron)
    box('paint',d,s*1.094,low+.218,.233,.464,.237,trim)
    for(const h of [.487,1.163,2.355])box('column',d,s*1.094,low+h,.237,.086,.235,trim)
    b.rod('steel',at(d,s*.98,low+.941),at(d+.306,s*.98,low+.941),.035,cream)
    b.rod('steel',at(d+.306,s*.98,low+.941),at(d+.306,s*.98,low+.514),.035,cream)
  }
}

function stairs(a:Axis,run:number,low:number){
  const {at,b,box}=a
  const start=landing,half=1.11,top=(t:number)=>2.604+t*low
  const step=(t:number)=>start+(run-start)*t
  const p=(t:number,x:number)=>at(step(t),x,top(t)+.211-Math.abs(x)*.131)
  streetStair(a,start,run,0,2.104,0,low,iron)
  for(const k of directions){
    const x=k*half
    const edge=(t:number)=>at(step(t),x,top(t))
    member(b,'column',edge(0),edge(1),.137,.182,iron)
    b.ribbon('paint',red,1,(t,s)=>[p(t,k*s*1.216),t,s])
    for(let j=0;j<4;j++){
      const d=step(j/4),h=top(j/4)
      box('column',d,x,h-1.338,.136,2.764,.132,iron)
      box('paint',d,x,h-.21,.196,.167,.202,trim)
      box('column',d,x,h-2.226,.181,.112,.196,trim)
      b.rod('column',at(d,x,h-.727),at(d,x*.524,h+.035),.039,iron)
    }
    for(let j=0;j<18;j++){
      const t=j/18
      b.rod('column',p(t,0),p(t,k*1.207),.027,red)
      if(j%3===0)member(b,'paint',p(t,0),p(t,k*1.144),.091,.104,trim)
    }
    member(b,'column',at(start,x,-.293),at(run,x,low-.296),.128,.309,iron)
  }
  for(let i=0;i<3;i++){
    const t=(i+.5)/3
    box('lamp',step(t),0,top(t)+.056,1.131,.061,.109,0xfff6d8)
  }
  porch(a,run,low)
}

export function oceanEntrances(site:ReturnType<typeof concourse>){
  const {along,out,h}=site
  const low=level-h
  for(const {u,s,lo,hi} of entries){
    const v=s*curb,land=out(u,s*11.318,s)
    land.box('cement',2.101,0,-.132,2.711,.271,4.219,0x978e7f)
    land.box('column',2.131,0,2.511,2.929,.203,4.345,iron)
    for(const k of directions){
      land.box('column',1.246,k*1.244,.401,.119,.832,2.556,iron)
      land.box('glass',1.244,k*1.306,1.558,.035,1.348,2.461,0x8ca7a2)
      for(const y of [.138,.878,1.564,2.253])
        land.box('column',1.231,k*1.351,y,.101,.103,2.558,trim)
      for(let j=0;j<4;j++)land.box('column',.336+j*.578,k*1.351,1.518,.051,1.484,.052,iron)
      land.box('column',3.812,k*1.069,low/2,.235,-low,.239,iron)
      land.box('cement',3.812,k*1.069,low+.184,.497,.371,.503,0x908675)
      land.box('column',4.064,k*1.037,1.274,.133,2.619,.136,iron)
    }
    for(const y of [.14,.554,1.133])land.box('column',4.113,0,y,2.669,.077,.079,trim)
    for(let j=-9;j<=9;j++)land.box('column',4.115,j*.128,.543,.029,1.112,.041,trim)
    for(const d of [lo,hi])stairs(along(u,v,Math.sign(d-u)),Math.abs(d-u),low)
  }
}
