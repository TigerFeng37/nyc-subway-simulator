// The storage yards lie beyond the usual rail clearance. Clip the
// district trees, roof blocks and parked cars to the same local planes
// as the hand-built shop tracks. World coordinates are east and south.
import type {Course} from './course.ts'
import {mix,pointAt,smoothstep} from './lines.ts'
import {wtDivide,wtElevation,wtWidth,wakefield} from './nyc-wakefield.ts'
import {pwElevation,yard} from './nyc-westchester-yard.ts'
import {dyre} from './nyc-dyre.ts'
import {archStreetSite} from './nyc-hunters-point.ts'

export type YardFootprint={inside:(x:number,z:number)=>boolean;floor:(x:number,z:number,y:number)=>number}
export function irtYard(c:Course):YardFootprint|undefined{
  if(c.line.code==='NYC7'||c.line.code==='NYC7X')return archStreetSite
  const el=terminalYard(c),q=dyre(c)
  if(!q)return el
  const d=q.mark-q.k*501
  const p=pointAt(c.line.path,c.dir>0?d:c.length-d),f=c.frame(d)
  const dx=-c.dir*f.dx,dz=-c.dir*f.dz
  return {
    inside(x,z){
      if(el?.inside(x,z))return true
      const a=x-p.x,b=z-p.y
      if(Math.abs(a)>380||Math.abs(b)>380)return false
      const u=501+dx*a+dz*b,east=3.86+b*dx-a*dz
      if(u<290||u>917)return false
      if(u<678&&east>-20&&east<101)return true
      if(u<744&&east>-3&&east<46)return true
      const v=u-744
      return Math.abs(east-(q.five?-1:1)*(u>744?26+.19*v+.00072*v*v:17))<17
    },
    floor:(x,z,y)=>el?el.floor(x,z,y):y
  }
}

function terminalYard(c:Course):YardFootprint|undefined{
  const wt=wakefield(c),pw=yard(c)
  if(!wt&&!pw)return
  const start=wt?wtDivide:336
  const d=(wt??pw)!.mark-c.dir*start
  const p=pointAt(c.line.path,c.dir>0?d:c.length-d),f=c.frame(d)
  const dx=-c.dir*f.dx,dz=-c.dir*f.dz
  const width=wt?wtWidth(start):13.27
  const level=f.y+(wt?wtElevation(c,d,1)-5.981:(pwElevation(c,d,c.dir>0?2:0)??0)-1.547)
  const distance=(x:number,z:number)=>{
    const a=x-p.x,b=z-p.y
    if(Math.abs(a)>765||Math.abs(b)>765)return -Infinity
    const u=start+dx*a+dz*b,east=width/2+b*dx-a*dz
    if(wt){
      const approach=Math.min(u-220,322-u,east-13,160-east)
      const fan=Math.min(u-301,658-u,east-31,374-east)
      return Math.max(approach,fan)
    }
    const throat=Math.min(u-235,423-u,-east-10,137+east)
    const berths=Math.min(u-235,419-u,-east-100,594+east)
    const north=Math.min(u-398,467-u,-east-108,376+east)
    return Math.max(throat,berths,north)
  }
  return {
    inside:(x,z)=>distance(x,z)>-6.3,
    floor(x,z,y){return mix(y,Math.min(y,level-.662),smoothstep(-31,-3,distance(x,z)))}
  }
}
