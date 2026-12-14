// One indexed surface per district. Dimensions, setback polygons, window
// pitch and roof fittings are expressed in metres up to this boundary.
import * as T from 'three'
import {districtSize,type Districts} from './nyc-districts.ts'
import {facadeStyle,localEra,moduleWidth} from './nyc-eras.ts'

export const skin={
  brick:0,limestone:1,glass:2,ribbon:3,deco:4,factory:5,block:6,
  roof:7,louver:8,steel:9,crown:10,beacon:11,bronze:12,smoke:13,copper:14,
  apartment:15,concrete:16,porcelain:17,crystal:18,
  aluminium:19,graphite:20,brass:21,stonePier:22,diagrid:23
} as const

export type Point2=[number,number]
export type RoofProbe={x:number;z:number;level:number}
export type Site={
  east:number;south:number;x:number;z:number;base:number;w:number;l:number;yaw:number;h:number
  seed:number;year:number;storeys:number;kind:string;pitch:number;finish:number
  style?:number
}

export function building(t:Districts,i:number){
  const a=t.blocks,east=a[i]*.25,south=a[i+1]*.25
  // Two Park Avenue redevelopments occupy the old office sites. Keep
  // the original survey keys, but use the actual new superstructures.
  const chase=east===1182.5&&south===-2337.75,park=east===1601&&south===-2832.5
  const h=chase?423:park?262.2:a[i+5]*.1,year=chase?2025:park?2022:a[i+7]
  const w=a[i+2]*.1,l=a[i+3]*.1,yaw=-a[i+4]*.001
  const seed=(Math.imul(a[i],3317)^Math.imul(a[i+1],9199))>>>0
  const kind=String.fromCharCode(t.storeys[i/4+1]||0)
  const industry='EFGJ'.includes(kind)||!year&&h<13&&w*l>900||w*l>1150&&h<10
  const office=kind==='O'||h>112&&kind!=='R'
  const original=year>0&&year<1955
  const pitch=industry?4.7:office?3.96:original?3.13:3.05
  const storeys=chase?60:park?47:t.storeys[i/4]||Math.max(1,Math.round(h/pitch))
  let finish:number=skin.brick
  if(industry)finish=year>=1970||storeys<2?skin.block:skin.factory
  else if(original)finish=h>=66?skin.deco:seed%6<2?skin.limestone:skin.brick
  else if(year>=1994||h>=58){
    if(office||h>143)finish=[skin.glass,skin.glass,skin.ribbon,skin.smoke,skin.bronze][seed%5]
    else finish=[skin.apartment,skin.limestone,skin.apartment,skin.apartment,skin.smoke][seed%5]
  }else if(office)finish=skin.ribbon
  else if(seed%5>2)finish=skin.limestone
  if(h>=35&&year>=1995&&h<150&&finish===skin.brick)finish=skin.apartment
  // Downtown, seen together behind the church at Smith–9 Streets.
  if(east===-1857&&south===3662.25)finish=skin.graphite // One New York Plaza
  if(east===-1608&&south===3535.75)finish=skin.smoke // 55 Water Street
  if(east===-1601.25&&south===3020.75)finish=skin.aluminium // 28 Liberty
  // Preserve special crowns, large glass towers and service buildings.
  // Ordinary faces keep the same bay family across the streaming boundary.
  const street=finish===skin.brick||finish===skin.limestone||finish===skin.factory||
    finish===skin.apartment||h<58&&(finish===skin.ribbon||finish===skin.smoke||finish===skin.glass)
  const style=street&&h<112?facadeStyle(localEra(t,i),kind,h,seed):undefined
  return {east,south,x:east,z:south,base:a[i+6]*.1,w,l,h,yaw,year,kind,storeys,seed,finish,style,pitch:h/storeys}
}

// Immutable templates translated to either the local track frame or the
// survey-space horizon. The first pair of UVs counts bays and floors.
// 'panel' carries a material number, fixed site seed and vertical falloff.
// 'district' suppresses the distant copy while a detailed site is loaded.
export class Envelope{
  private xyz:number[]=[]
  private normal:number[]=[]
  private uv:number[]=[]
  private panel:number[]=[]
  private district:number[]=[]
  private index:number[]=[]
  site!:Site
  private si=0
  private co=1
  private col=0
  private row=0
  private entropy=0
  private pitch=1
  private probes?:RoofProbe[]
  readonly far:boolean
  constructor(far=false){this.far=far}
  get triangles(){return this.index.length/3}
  begin(s:Site,probes?:RoofProbe[]){
    this.site=s;this.si=Math.sin(s.yaw);this.co=Math.cos(s.yaw)
    this.probes=probes
    this.col=this.far?Math.floor(s.east/districtSize):1024
    this.row=this.far?Math.floor(s.south/districtSize):1024
    this.entropy=(s.seed%65521)/65521
    this.pitch=s.pitch
  }
  private put(x:number,y:number,z:number,nx:number,ny:number,nz:number,u:number,v:number,finish:number){
    this.xyz.push(this.site.x+x,this.site.base+y,this.site.z+z)
    this.normal.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127))
    this.uv.push(u,v)
    // Preserve the integer material id. Encode the optional street atlas
    // in unused fractional bits, without another GPU vertex attribute.
    const variant=finish===this.site.finish&&this.site.style!==undefined?(1+this.site.style)/32:0
    this.panel.push(finish+variant,this.entropy,Math.min(1,Math.max(0,y/this.site.h)),y)
    // z/w remain in survey space as the smoothed alignment curves away.
    // This also keeps the relief map stable through the LOD transition.
    this.district.push(this.col,this.row,Math.round(this.site.east+x),Math.round(this.site.south+z))
  }
  local(x:number,z:number):Point2{
    return [x*this.co+z*this.si,z*this.co-x*this.si]
  }
  private face(a:Point2,b:Point2,c:Point2,d:Point2,y:number,top:number,end:number,finish:number){
    const x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z)
    if(length<.005||Math.max(top,end)<=y)return
    const slope=((c[1]-a[1])*x-(c[0]-a[0])*z)/Math.max(.001,top-y)
    const scale=1/Math.hypot(x,slope,z),nx=z*scale,ny=slope*scale,nz=-x*scale
    const id=this.xyz.length/3
    const module=finish===this.site.finish&&this.site.style!==undefined?
      moduleWidth[this.site.style]*(.92+.16*this.entropy):
      finish===skin.glass||finish===skin.smoke||finish===skin.bronze||finish===skin.crystal||
      finish===skin.graphite||finish===skin.diagrid?1.5:finish===skin.stonePier?5.45:
      finish===skin.deco?2.13:finish===skin.factory?3.9:finish===skin.porcelain?4.73:2.94+.88*this.entropy
    const bays=Math.max(1,Math.round(length/module))
    const start=Math.round(y/this.pitch),count=(t:number)=>start+Math.max(1,Math.round((t-y)/this.pitch))
    // On triangular panels the mullions stay vertical even where the
    // face shrinks to a point. Do not pull a single bay into a fan.
    const u=(p:Point2,rect:number)=>finish===skin.crystal?(p[0]*x+p[1]*z)/(length*module):rect
    this.put(a[0],y,a[1],nx,ny,nz,u(a,0),start,finish)
    this.put(c[0],top,c[1],nx,ny,nz,u(c,0),count(top),finish)
    this.put(d[0],end,d[1],nx,ny,nz,u(d,bays),count(end),finish)
    this.put(b[0],y,b[1],nx,ny,nz,u(b,bays),start,finish)
    this.index.push(id,id+1,id+2,id,id+2,id+3)
  }
  // Rings are counter-clockwise on the east/south map. Roof winding is
  // reversed since the outward direction of a horizontal surface is +Y.
  layer(low:number,high:number,ring:Point2[],finish=this.site.finish,upper=ring,heights?:number[]){
    const n=ring.length
    if(n<3||high<=low)return
    // Find the actual supporting setback of each surveyed roof fitting.
    // A bounding rectangle can include an open court or a stepped void.
    if(this.probes&&!heights)for(const p of this.probes){
      if(high<=p.level)continue
      let inside=false
      for(let j=0;j<n;j++){
        const [x,z]=upper[j],[a,b]=upper[(j+1)%n]
        if((z>p.z)!==(b>p.z)&&p.x<x+(p.z-z)*(a-x)/(b-z))inside=!inside
      }
      if(inside)p.level=high
    }
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      this.face(ring[j],ring[k],upper[j],upper[k],low,heights?.[j]??high,heights?.[k]??high,finish)
    }
    const first=this.xyz.length/3
    for(let j=0;j<n;j++){
      const [x,z]=upper[j]
      this.put(x,heights?.[j]??high,z,0,1,0,x,z,heights?finish:skin.roof)
    }
    if(n===4)this.index.push(first,first+2,first+1,first+2,first,first+3)
    else for(const [a,b,c] of T.ShapeUtils.triangulateShape(upper.map(p=>new T.Vector2(...p)),[]))
      this.index.push(first+a,first+c,first+b)
  }
  // Coordinates of a surveyed zone already run east and south. A second
  // rotation by the bounding rectangle's azimuth would twist the block.
  // Stop at a measured setback when a custom spire continues above it.
  surveyed(zones:Int16Array[],limit=this.site.h){
    const top=zones[zones.length-1][1],factor=this.site.h/top
    for(const a of zones){
      const low=a[0]*factor,high=Math.min(limit,a[1]*factor)
      if(high<=low)continue
      const polygon:Point2[]=[]
      for(let j=3;j<a.length;j+=2)polygon.push([a[j]*.1,a[j+1]*.1])
      const roofRoom=a[0]>0&&high-low<6.7&&a[1]===top
      this.layer(low,high,polygon,roofRoom?skin.louver:this.site.finish)
      if(!a[0]&&this.far)this.layer(-30,0,polygon,skin.block)
    }
  }
  rect(w:number,l:number,x=0,z=0){
    const a=w/2,b=l/2
    return [this.local(x-a,z-b),this.local(x+a,z-b),this.local(x+a,z+b),this.local(x-a,z+b)]
  }
  box(low:number,high:number,w=this.site.w,l=this.site.l,finish=this.site.finish,
      x=0,z=0,topW=w,topL=l,topX=x,topZ=z){
    const ring=this.rect(w,l,x,z)
    this.layer(low,high,ring,finish,w===topW&&l===topL&&x===topX&&z===topZ?ring:this.rect(topW,topL,topX,topZ))
  }
  shaft(low:number,high:number,diameter:number,end=diameter,finish:number=skin.steel,x=0,z=0,sides=8){
    const ring=(d:number)=>Array.from({length:sides},(_,i)=>{
      const a=i*Math.PI*2/sides
      return this.local(x+Math.cos(a)*d*.5,z+Math.sin(a)*d*.5)
    })
    this.layer(low,high,ring(diameter),finish,ring(end))
  }
  geometry(){
    if(!this.index.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    g.setAttribute('normal',new T.Int8BufferAttribute(this.normal,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('panel',new T.Float32BufferAttribute(this.panel,4))
    g.setAttribute('district',new T.Int16BufferAttribute(this.district,4))
    g.setIndex(this.index);g.computeBoundingSphere()
    return g
  }
}
