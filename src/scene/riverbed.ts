import type {Course} from '../course.ts'
import {clamp,mix,pointAt,smoothstep} from '../lines.ts'
import {citySpans,waterLevel} from '../nyc-land.ts'
import {surveyOrigin} from './nyc-survey.ts'
import creek from '../data/nyc-flushing-water.json' with {type:'json'}
import shoreline from '../data/nyc-hydrography.json' with {type:'json'}

type Edge={x:number;z:number;u:number;v:number;inverse:number}
const band=64

// City streets interpolate building elevations, which can raise a whole
// triangle above a river. The crossing already draws an exact land mesh
// with shoreline cutouts. Ease the coarse grid under it on both banks.
export class Riverbed{
  private rows=new Map<number,Edge[]>()
  private low:number
  private margin:number
  private reach:number
  constructor(area:number[][][],x:number,z:number,level:number,pitch:number){
    this.low=level-.72
    this.margin=pitch*Math.SQRT2+2
    this.reach=this.margin+pitch*1.7
    for(const polygon of area)for(const loop of polygon){
      for(let i=0,j=loop.length-2;i<loop.length;j=i,i+=2){
        const a=x+loop[i]*.1,b=z+loop[i+1]*.1
        const u=(loop[j]-loop[i])*.1,v=(loop[j+1]-loop[i+1])*.1
        if(!u&&!v)continue
        const edge={x:a,z:b,u,v,inverse:1/(u*u+v*v)}
        const lo=Math.floor((Math.min(b,b+v)-this.reach)/band)
        const hi=Math.floor((Math.max(b,b+v)+this.reach)/band)
        for(let k=lo;k<=hi;k++){
          const row=this.rows.get(k)
          if(row)row.push(edge)
          else this.rows.set(k,[edge])
        }
      }
    }
  }
  floor(x:number,z:number,height:number){
    if(height<=this.low)return height
    const edges=this.rows.get(Math.floor(z/band))
    if(!edges)return height
    let wet=false,sq=this.reach*this.reach
    for(const edge of edges){
      const {u,v}=edge,dx=x-edge.x,dz=z-edge.z
      if((dz<0)!==(dz<v)&&dx<dz*u/v)wet=!wet
      if(dx>Math.max(0,u)+this.reach||dx<Math.min(0,u)-this.reach)continue
      const t=clamp((dx*u+dz*v)*edge.inverse,0,1)
      sq=Math.min(sq,(dx-t*u)**2+(dz-t*v)**2)
    }
    if(wet||sq<=this.margin*this.margin)return this.low
    if(sq>=this.reach*this.reach)return height
    return mix(this.low,height,smoothstep(this.margin,this.reach,Math.sqrt(sq)))
  }
}

export function riverbed(c:Course,pitch:number){
  const willets=c.scenery.find(s=>s.nyc?.id==='702')
  if(willets){
    const {x,z}=surveyOrigin(c,willets.d)
    return new Riverbed(creek.water,x,z,.074,pitch)
  }
  for(const {kind,shore,farShore} of citySpans(c)){
    if(kind!=='manhattan'&&kind!=='williamsburg'&&kind!=='gowanus'&&kind!=='broadway')continue
    // Match the origin used in harbor(), including the course's smoothing.
    const d=(shore+farShore)/2,p=c.frame(d),q=pointAt(c.line.path,c.dir>0?d:c.length-d)
    return new Riverbed(shoreline[kind],p.x-q.x,p.z-q.y,waterLevel(kind),pitch)
  }
}
