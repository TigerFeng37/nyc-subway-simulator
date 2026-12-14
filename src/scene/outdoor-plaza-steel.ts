// Steel T-heads, seen from the boarding line, have pressed curves and
// long rounded slots under each rafter. Keep the openings in the casting.
import {ExtrudeGeometry,Path,Shape,OctahedronGeometry} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {bay,center,directions,girder,spans,support} from './outdoor-members.ts'
import {finish} from './outdoor-profile.ts'
import {PI} from './geometry.ts'

function head(slope:number,len:number){
  const y=(x:number)=>x*slope
  const q=new Shape()
  q.moveTo(0,.034);q.lineTo(len,y(len)+.034)
  q.lineTo(len,y(len)-.269)
  q.lineTo(.618,y(.618)-.269)
  q.bezierCurveTo(.277,-.247,.069,-.493,.083,-.937)
  q.lineTo(0,-.937);q.closePath()
  const slot=new Path()
  const left=.559,right=len-.184
  slot.moveTo(left,y(left)-.039);slot.lineTo(right,y(right)-.039)
  slot.bezierCurveTo(right+.127,y(right)-.039,right+.127,y(right)-.197,right,y(right)-.197)
  slot.lineTo(left,y(left)-.197)
  slot.bezierCurveTo(left-.112,y(left)-.197,left-.106,y(left)-.039,left,y(left)-.039)
  q.holes.push(slot)
  return new ExtrudeGeometry(q,{depth:.048,bevelEnabled:false,curveSegments:7}).translate(0,0,-.024)
}
const inner=head(.151,1.276),outer=head(-.188,1.204)
const bolt=new OctahedronGeometry(1)
const green=0x56695b,cap=0x4b574c,midGreen=0x737a66

export function plazaCanopy(ctx:BayContext){
  const {b,deck,y,openings}=ctx
  const {left:l,right:r,a,z}=deck
  const style=finish(ctx),mid=center(l,r),high=y+.131
  const holes=openings.filter(o=>o.opening!=='down')
  const first=Math.ceil((a+.317-deck.d)/bay)
  const clear=(d:number,x:number)=>!holes.some(q=>d>q.a-.27&&d<q.z+.27&&x>q.l-.246&&x<q.r+.246)
  for(const k of directions){
    const edge=(k>0?r:l)-k*.167,x=mid+k*1.267
    girder(b,a,z,edge,y-.239,.169,.136,cap)
    girder(b,a,z,edge,y+.006,.144,.089,cap)
    girder(b,a,z,x,y+.184,.166,.243,green)
    const step=.359
    for(let d=a+.092;d<z-step;d+=step*2){
      const p=b.coord(d,edge,y-.199),t=b.coord(d+step,edge,y-.031)
      b.rod('column',p,t,.024,cap,.055)
      b.rod('column',t,b.coord(d+2*step,edge,y-.199),.024,cap,.055)
    }
    for(let i=first,d=deck.d+i*bay;d<z-.31;i++,d+=bay){
      if(!clear(d,x)||!clear(d,mid))continue
      support(ctx,d,x,i+100,high-.183,style)
      b.place(outer,'column',d,x,high,1,1,1,green,k>0?0:PI)
      b.place(inner,'column',d,x,high,1,1,1,green,k>0?PI:0)
      for(const s of directions){
        const endpoint=s===k?edge:mid
        const h=s===k?-.204:.198
        const at=(u:number,t:number)=>b.coord(d,x+s*u,high+t)
        b.rod('column',at(0,.04),b.coord(d,endpoint,high+h+.04),.036,green,.177)
        b.rod('column',at(.592,s===k?-.371:-.183),b.coord(d,endpoint,high+h-.255),.029,cap,.126)
        for(const [a,v,u,w] of [[.081,-.892,.107,-.614],[.107,-.614,.191,-.423],
          [.191,-.423,.333,-.314],[.333,-.314,.593,s===k?-.361:-.183]]){
          b.rod('column',at(a,v),at(u,w),.022,green,.074)
        }
        for(const [u,t] of [[.187,-.358],[.237,-.093],[.337,-.167],[.333,-.251],[1.139,h-.116]])
          b.place(bolt,'steel',d,x+s*u,high+t,.028,.028,.064,midGreen)
      }
      for(let j=0;j<9;j++)
        b.place(bolt,'column',d,x+(j%2?.063:-.063),ctx.f+.158+j*.127,.027,.029,.186,midGreen)
    }
  }
  // White cable trunk suspended close below the cross beams.
  spans(a,z,mid-.125,mid+.125,holes,(a,z,l,r)=>{
    if(r-l<.21)return
    for(const j of [-1,0,1]){
      const x=mid+j*.061
      b.sweep('paint',a,z,[[x-.03,y-.177],[x-.03,y-.263],[x+.03,y-.263],[x+.03,y-.177]],0xcfcabf)
    }
    for(let d=a+.812;d<z;d+=2.286){
      b.box('steel',d,mid,y,.039,.531,.037,cap)
      b.box('steel',d,mid,y-.264,.218,.026,.038,cap)
    }
  })
}
