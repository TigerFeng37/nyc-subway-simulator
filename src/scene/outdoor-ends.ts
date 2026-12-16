import type {BayContext} from './nyc-bay.ts'
import {endHelpPoint} from './nyc-help-points.ts'
import {doNotEnter} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {HALF,tint} from './geometry.ts'
import {center,directions,clear,bay} from './outdoor-members.ts'
import {finish,green,ink,type Finish} from './outdoor-profile.ts'
import {windowLight} from './outdoor-surfaces.ts'

function rail(ctx:BayContext,d:number,s:number,l:number,r:number,c:number,signed:boolean){
  const {b,f}=ctx,w=r-l,x=center(l,r)
  if(w<.059)return
  for(const h of [.092,.862,1.149])b.box('column',d,x,f+h,w,.05,.067,c)
  const count=Math.ceil(w/.128)
  for(let i=0;i<=count;i++){
    const heavy=i===0||i===count||i%10===0
    b.box('column',d,l+w*i/count,f+.581,heavy?.084:.025,heavy?1.174:1.064,heavy?.094:.037,c)
  }
  if(signed&&w>.672){
    b.box('rubber',d+s*.063,x,f+.724,.398,.465,.035,ink)
    flushPanel(b,doNotEnter(b),d+s*.063,x,f+.724,.381,.4477,s*.021)
  }
}

function equipment(ctx:BayContext,d:number,x:number,dir:number,w:number,style:Finish){
  const {b,f,deck}=ctx
  const c=style.metal,h=2.577
  b.box('cement',d,x,f+.069,w+.085,.142,2.861,0x877b6b)
  b.box('column',d,x,f+h*.5,w,h,2.713,0xb3b6a8)
  b.box('column',d,x,f+h,w+.227,.178,2.997,c)
  for(const k of directions){
    const side=x+k*w/2
    b.box('paint',d,side,f+1.73,.048,.976,1.947,ink)
    b.box('glass',d,side+k*.027,f+1.73,.061,.88,1.84,0x9cadbf)
    for(const j of [-1,0,1])b.box('column',d+j*.469,side+k*.061,f+1.73,.043,.957,.045,c)
    b.face(deck.panels.name,d,side+k*.042,f+1,1.727,.356,k*HALF)
  }
  const v=d+dir*1.37
  b.box('column',v,x,f+1.129,1.128,2.245,.109,c)
  b.box('paint',v+dir*.06,x,f+1.098,.981,2.154,.061,tint(c,1.28))
  b.box('steel',v+dir*.116,x+.347,f+1.062,.05,.137,.083,0xa7afa9)
  for(let i=0;i<7;i++)b.box('rubber',v+dir*.096,x,f+.225+i*.046,.741,.022,.039,ink)
  b.box('strip',v+dir*.096,x,f+2.339,.851,.073,.112,0xfff3d4)
  ctx.blocks.push({a:d-1.404,z:d+1.404,l:x-w/2-.052,r:x+w/2+.052})
}

function signEnclosures(ctx:BayContext,style:Finish){
  const {id,deck,f,b}=ctx
  const x=center(deck.left,deck.right)
  const painted=['J20','J21','J22','J23','J24'].includes(id)
  if(!deck.island||!painted&&id!=='M08')return
  const n=Math.floor((deck.z-deck.a)/(2*bay))
  for(let i=2,j=0;i<n-1;i+=3){
    const d=deck.a+(i+.5)*bay*2
    if(!clear(ctx,d,x,2.37,1.184))continue
    if(id==='M08'&&Math.abs(d-deck.d)<45)continue
    // Avoid the central furniture bays and T-column lines.
    const u=deck.d+bay*(Math.round((d-deck.d)/bay-.5)+.5)
    const slot=Math.round((u-deck.d)/bay-.5)+Math.floor((deck.d-deck.a)/bay)
    if([2,4,5,8,9].includes(slot%11)||!clear(ctx,u,x,1.938,1.022))continue
    const c=style.fence
    for(const k of directions){
      b.box('column',u+k*1.36,x,f+1.13,.124,2.26,.159,c)
      b.box('steel',u+k*1.36,x,f+.069,.223,.138,.229,0x757b77)
      b.box('rubber',u,x+k*.042,f+2.066,.08,.486,2.735,ink)
      b.face(deck.panels.name,u,x+k*.087,f+2.066,2.352,.45,k*HALF)
    }
    if(painted)b.face(windowLight(b,id,j++%3),u,x,f+1.068,2.59,1.451,HALF)
    else b.box('glass',u,x,f+1.068,.064,1.454,2.592,0xbfced1)
    b.box('column',u,x,f+.356,.108,.104,2.772,c)
    ctx.blocks.push({a:u-1.428,z:u+1.428,l:x-.094,r:x+.094})
  }
}

export function platformEnds(ctx:BayContext){
  const {deck,id,north}=ctx,style=finish(ctx)
  const {left:l,right:r}=deck,m=center(l,r)
  for(const k of directions){
    if(id==='L22'&&k===-north)continue
    const d=(k>0?deck.z:deck.a)-k*.171
    const walkway=k===-north?['L29','H15','S09','A65'].includes(id):['101','201','501','S31','S01'].includes(id)
    if(walkway){
      const reach=Math.min(2.262,(r-l-1)/2)
      rail(ctx,d,-k,l+.079,m-reach,green,false)
      rail(ctx,d,-k,m+reach,r-.079,green,false)
      continue
    }
    const c=style.fence
    const gate=deck.island?m:deck.inward>0?r-1.181:l+1.181
    const setback=id==='D43'||id==='D42'?.198:.072
    rail(ctx,d,-k,l+setback,gate-.611,c,false)
    rail(ctx,d,-k,gate-.581,gate+.581,c,true)
    rail(ctx,d,-k,gate+.611,r-setback,c,false)
    // These islands have an end entrance and no platform stair enclosure.
    // The fixed fence either side of the service gate carries the units.
    if(deck.island&&['101','201','L29','H15'].includes(id)){
      for(const j of directions)endHelpPoint(ctx,d,m+j*1.241,k)
    }
    const room=deck.island&&['201','401','213','608','712','B21','F35','F38','R01','601','D35','D39','D40'].includes(id)
    if(k===north&&room&&clear(ctx,d-k*2.13,m,2.45,2.14))equipment(ctx,d-k*2.13,m,-k,2.146,style)
  }
  signEnclosures(ctx,style)
}
