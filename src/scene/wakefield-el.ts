// West-to-east sections at EAST 238 STREET. Two lower mainline
// tracks run alongside the 4B lead, directly below the rising W3.
import {smoothstep} from '../lines.ts'
import {streetHeight} from '../nyc-land.ts'
import {wSplit,wtU,wtElevation,wtDivide,wtEntry,wtX,wtWest,yardB,leadA,type Wakefield} from '../nyc-wakefield.ts'
import type {Batch} from './geometry.ts'
import {edge,trunk} from './pelham-yard.ts'
import {interval} from './tunnels.ts'
import {turnoutGear} from './nyc-points.ts'
import {plateGirder} from './nyc-open.ts'

const green=0x465b4f,patina=0x6e6555,flange=0x4e6659
type Shift=(d:number)=>number
type Draw=(x:Shift,power:number,points:boolean)=>void

export function pier(b:Batch,d:number,x:number,floor:number){
  const y=(floor-1.516)*.5,h=-floor-1.501
  b.box('column',d,x,-1.211,4.599,.511,.437,green)
  for(const v of [-1.463,-.966])b.box('column',d,x,v,4.749,.083,.578,patina)
  b.box('column',d,x,y,.436,h,.438,flange)
  b.box('cement',d,x,floor+.273,1.121,.58,1.109,0x8b8174)
  b.box('column',d,x,-1.609,.733,.337,.651,patina)
  for(const k of [-1,1]){
    b.box('column',d+k*.211,x,y,.619,h,.078,green)
    b.rod('column',b.coord(d,x,-2.869),b.coord(d,x+k*1.941,-1.435),.132,green,.211)
  }
}

export function span(b:Batch,a:number,z:number,middle:Shift){
  for(const s of [-1,1]){
    const line=(d:number)=>middle(d)+s*2.631
    plateGirder(b,a,z,line,1.117,green)
    for(const y of [-.724,.953]){
      const w=.128
      b.sweep('column',a,z,[[-w,y-.11],[-w,y+.11],[w,y+.11],[w,y-.11],[-w,y-.11]],
        y>0?flange:green,1.872,1.661,line)
    }
    interval(a,z,4.572,d=>{
      const back=b.coord(d,line(d),-.651),top=b.coord(d,line(d),.881)
      b.rod('column',back,top,.135,flange,.186)
      for(const k of [-1,1]){
        const u=d+k*2.286
        b.rod('column',top,b.coord(u,line(u),-.636),.067,green,.136)
      }
      b.box('steel',d,line(d),.614,.304,.616,.145,patina)
      for(const y of [.421,.571,.721])b.rivet(d,line(d)-s*.147,y,0x786b55,s<0?0:Math.PI,.031)
    })
  }
}

export function wakefieldDeck(b:Batch,a:number,z:number,q:Wakefield,rows:(d:number)=>number[]){
  const {k}=q,u=wtU(q,(a+z)/2)
  for(const j of [0,1,2]){
    const i=k>0?j:2-j
    const x=(d:number)=>rows(d)[i]
    b.grade(d=>wtElevation(b.course,d,i),()=>{
      trunk(b,a,z,x)
      if(j===0)edge(b,a,z,k,x)
      if(j===2){
        edge(b,a,z,-k,x)
        if(u>152.88&&u<312)edge(b,a,z,k,x)
        if(u>215.04&&u<312)span(b,a,z,x)
      }
      interval(a,z,13.716,d=>{
        if(j===2&&u>215.04&&u<312)return
        pier(b,d,x(d),streetHeight(b.course,d)-wtElevation(b.course,d,i))
      })
    })
  }
}

export function wakefieldGap(q:Wakefield,d:number,i:number){
  const u=wtU(q,d)
  if(u<96.23||u>wtDivide)return false
  return i===1||i===(q.k>0?2:0)&&u<152.88
}

export function wakefieldRails(b:Batch,a:number,z:number,q:Wakefield,draw:Draw){
  const {k,mark}=q,u=wtU(q,(a+z)/2)
  if(u<wSplit||u>wtDivide)return
  const yard=(d:number)=>wtX(k,wtU(q,d),yardB)
  const center=(d:number)=>wtX(k,wtU(q,d),3.86)
  b.grade(d=>wtElevation(b.course,d,1),()=>{
    // The two lower tracks and 4B share their elevation through the
    // 943/945 scissors. W3 goes over the eastward bend of the three leads.
    if(u<wtEntry){
      draw(yard,0,false)
      trunk(b,a,z,yard)
      if(u>152.88)interval(a,z,13.716,d=>pier(b,d,yard(d),
        streetHeight(b.course,d)-wtElevation(b.course,d,1)))
      if(u>152.88&&u<175.91){
        const lo=mark-k*152.88,hi=mark-k*175.91
        for(const from of [center,yard]){
          const to=from===center?yard:center
          const cut=(d:number)=>{
            const t=smoothstep(152.88,175.91,wtU(q,d))
            return (1-t)*from(d)+t*to(d)
          }
          draw(cut,0,true)
          turnoutGear(b,a,z,Math.min(lo,hi),Math.max(lo,hi),lo<hi?from:to,lo<hi?to:from,
            cut,true,true,from===center,'service')
        }
      }
    }
    if(u>wtWest){
      const cut=(d:number)=>wtX(k,wtU(q,d),leadA(Math.max(wtWest,wtU(q,d))))
      draw(cut,0,false)
      trunk(b,a,z,cut)
      const toe=mark-k*wtWest,end=mark-k*wtDivide
      turnoutGear(b,a,z,Math.min(toe,end),Math.max(toe,end),toe<end?center:yard,
        toe<end?yard:center,cut,toe<end,toe>end,true,'service')
    }
  })
}
