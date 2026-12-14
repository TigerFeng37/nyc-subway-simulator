import {ceramic} from './irt-surfaces.ts'
import {terminalDetails} from './nyc-terminal.ts'
import {grille,iron,wall,steel,ivory,lightRun} from './shuttle-finish.ts'
import {eastHall,westHall,pitch,type Hall,type Flight} from './shuttle-plan.ts'

// The walking solver and the modeled flights use two equal runs and
// the same intermediate landing. Rails meet the first and last tread.
export function steps(h:Hall,flight:Flight,rise:number,colour=false){
  const {b,d,x,f}=h,{foot,head,v,width}=flight
  const t=Math.sign(head-foot),length=Math.abs(head-foot)
  const run=(length-1.16)/2,count=Math.round(Math.abs(rise)/.332)
  const tread=run/count,riser=rise/(count*2)
  const at=(s:number)=>d(foot+t*s)
  for(let i=0;i<2;i++){
    const start=i*(run+1.16),level=f+i*rise/2
    for(let j=0;j<count;j++){
      const atD=at(start+tread*(j+.5)),floor=level+(j+1)*riser
      b.box('cement',atD,x(v),floor-.161,width-.076,.322,tread+.025,0x716d69)
      b.box('steel',atD,x(v),floor+.002,width-.081,.011,tread+.004,0x6f7272)
      b.box('base',at(start+tread*(j+.08)),x(v),floor+.009,width-.09,.012,.027,0x282932)
      if(!j||j===count-1)b.box('paint',at(start+tread*(j+.245)),x(v),floor+.012,width-.087,.012,.062,0xffbf1c)
      if(colour&&rise>0){
        const hues=[0xc63835,0x935783,0x385482,0x186b83]
        b.box('paint',at(start+tread*j-.019),x(v),floor-riser/2,width-.136,riser*.864,.016,hues[(i*count+j)%4])
      }
    }
  }
  b.box('cement',at(run+.58),x(v),f+rise/2-.13,width,.262,1.17,0x777570)
  const point=(u:number,height:number,off:number,above:number)=>b.coord(at(u),x(v+off),f+height+above)
  const rails=flight.lanes===3?[-1,-1/3,1/3,1]:width>=2.85?[-1,0,1]:[-1,1]
  for(const s of rails){
    const outer=Math.abs(s)===1
    const side=s*(outer?width/2-.118:width/2)
    const points=[[0,0],[run*.5,rise*.25],[run,rise*.5],
      [run+1.16,rise*.5],[length-run*.5,rise*.75],[length,rise]]
    for(const [i,[u,y]] of points.entries()){
      b.rod('steel',point(u,y,side,0),point(u,y,side,1.021),.032,steel)
      b.rod('chrome',point(u,y,side,.013),point(u,y,side,.088),.054,steel)
      const prev=points[i-1]
      if(i)for(const k of [.55,1.02]){
        b.rod('chrome',point(prev[0],prev[1],side,k),point(u,y,side,k),.029,0xbfc2bf)
      }
      if(i&&outer){
        const edge=s*(width/2-.016)
        b.rod('column',point(prev[0],prev[1],edge,-.06),point(u,y,edge,-.06),.12,0x494445,.083)
        if(rise<0)b.rod('steel',point(prev[0],prev[1],edge,.814),point(u,y,edge,.814),.022,steel)
      }
    }
  }
}

// The buffer at each stop is visible over a low railing. On the other
// side the unpaired lead disappears toward the connected IRT line.
export function tail(h:Hall){
  const {b,grand,d,x,f,y,end,span,radius:r,dir}=h
  terminalDetails(h)
  const k=grand?1:-1,outer=grand?eastHall:westHall,start=k*end
  const open=k*(r+1.459),stub=-open,edge=k*r
  const [a,z]=span(start,outer)
  b.sweep('bed',a,z,[[x(edge),-.438],[x(edge+3.89*k),-.438]],0x464241,1.86)
  const face=x(edge+k*3.796)
  b.sweep('liner',a,z,[[face,-.411,.38],[face,y,.75],[x(edge),y]],0x71695d,2.229,1.19)
  wall(h,start,outer,edge+k*3.767,-.32,y-.23,0xb5af9c)
  b.sweep('cement',a,z,[[x(edge),-.413],[x(edge),f]],0x675f51)
  for(const side of [-1,1]){
    for(const off of [-.131,0,.131]){
      const v=x(open+side*.517+off)
      b.sweep('rubber',a,z,[[v-.061,y-.21],[v-.061,y-.329],[v,y-.374],[v+.061,y-.329]],0x2b2c2b)
    }
  }
  for(let s=2.4;s<Math.abs(outer-start);s+=pitch){
    const u=start+k*s
    b.box('column',d(u),x(open+k*.43),y-.196,3.81,.306,.24,iron)
    b.box('column',d(u),x(open+k*2.17),y*.5,.241,y,.247,iron)
    b.box('column',d(u),x(edge-.107*k),f+(y-f)/2,.227,y-f,.26,iron)
    h.box(u,edge-.107*k,.231,.226)
  }
  const lo=Math.min(start,outer),hi=Math.max(start,outer)
  grille(h,lo,hi,edge-k*.092)
  h.block(lo,hi,edge,edge-k*.158)
  lightRun(h,lo,hi,edge-k*.467)
  // Close only the service lead beyond the public area. A dark reveal
  // in the end lintel lets the remaining track continue into the tunnel.
  const tooth=x(open+.414*k)
  b.box('column',d(outer),tooth,y-.083,3.79,.165,.221,0x423b35)
  // At the Times Square turn the public walk crosses beyond this
  // tangent. Hide the last joint in the shadow inside the lead.
  const capEnd=outer-.025*k
  b.box('liner',d(capEnd),tooth,2.149,4.13,5.07,.216,grand?0x131211:0x090908)
  const cap=start+k*2.28
  b.sweep('bed',...span(start,cap),[[x(stub-1.91),-.435],[x(stub+1.91),-.435]],0x574f41,1.6)
  b.box('cement',d(cap),x(stub),(f-.438)/2,3.91,f+.438,.211,0x645c55)
  b.box('steel',d(cap),x(stub),f+.042,3.92,.083,.211,steel)
  for(let i=-2;i<=2;i++)b.pole('column',d(cap),x(stub+i*.903),f+.577,.038,1.154,iron)
  for(const high of [.143,.468,.769,1.125])b.box('column',d(cap),x(stub),f+high,3.686,.046,.044,iron)
  for(const s of [-1,1]){
    const v=stub+s*1.824
    b.box('column',d(start+k*1.17),x(v),f+.929,.091,2.61,2.327,iron)
    if(s===k)h.box(start+k*1.17,v,2.327,.092)
  }
  const rear=x(stub-k*1.984)
  b.sweep(ceramic(b,'square'),...span(start,cap),[[rear,f-.223],[rear,y]],ivory,1.2192)
  const back=dir*k
  b.box('column',d(start),rear+back*.081,y*.5,.171,y,.233,iron)
}
