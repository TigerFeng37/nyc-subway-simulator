import * as T from 'three'
import type {Course} from '../course.ts'
import {segment,smoothstep} from '../lines.ts'
import {streetElevation} from '../nyc-atlas.ts'
import {signatureTower} from './nyc-crowns.ts'
import {jerseyCity} from './jersey-city.ts'
import {districtId,districtSize,type Districts} from './nyc-districts.ts'
import {Envelope,building,skin,type Site,type RoofProbe} from './nyc-envelope.ts'
import {glazing,illuminate} from './nyc-glazing.ts'
import {relief} from './nyc-relief.ts'
import {prefs} from '../preferences.ts'
import {landmarkRange,surveyOrigin,type StationViews} from './nyc-vistas.ts'
import type {Surfaces} from './materials.ts'
import type {solarPosition} from './solar.ts'

// Reuse the surveyed zones on both sides of the near-field boundary.
export function mass(e:Envelope,s:Site,zones?:Int16Array[],probes?:RoofProbe[]){
  e.begin(s,probes)
  if(s.h>=190&&signatureTower(e,zones))return
  if(zones)return e.surveyed(zones)
  const {w,l,h,seed,year}=s
  const tall=h>54&&Math.min(w,l)>14
  if(e.far)e.box(-30,0,w,l,skin.block)
  if(!tall||seed%5===2){
    e.box(0,h)
    return
  }
  // No historical solid match. Use a conservative rule based on the
  // occupied site, era and storey count, with setbacks at floor lines.
  const low=year&&year<1955
  const slab=h>110&&w*l>2800
  const roof=Math.min(6,s.pitch*1.23)
  const shoulder=Math.round(s.storeys*(slab?.22:low?.66:.78))*s.pitch
  const f=slab?.63:low?.73:.84
  const px=slab?((seed>>6)%3-1)*.12*w:0
  e.box(0,shoulder)
  e.box(shoulder,h-roof,w*f,l*(low?.74:slab?.72:.9),s.finish,px)
  e.box(h-roof,h,w*f*.71,l*.53,skin.louver,px)
}

type Region={
  x:number;z:number;ids:number[];max:number
  mesh?:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  limits:number[]
  empty?:boolean
}
const width=districtSize*12
const ranks=[180,106,74,49,35]
const spans=[18400,11900,7750,5220,3260]

export class Architecture{
  readonly material:T.ShaderMaterial
  readonly group=new T.Group()
  private regions=new Map<number,Region>()
  private anchors:{d:number;half:number;at:T.Vector3}[]
  private atlas:Districts
  private shore:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  private substitutes:{at:number;mesh:T.Mesh}[]=[]
  constructor(c:Course,kit:Surfaces,atlas:Districts,frontage?:T.Texture,views?:StationViews){
    this.material=glazing(kit,frontage,prefs.quality==='high'?relief(atlas):undefined)
    this.group.name='NYC surveyed rooflines'
    this.group.userData.noSSR=true
    this.atlas=atlas
    const across=new Envelope(true)
    jerseyCity(across)
    this.shore=new T.Mesh(across.geometry()!,this.material)
    this.shore.name='Hudson • Jersey City'
    this.group.add(this.shore)
    for(const k of atlas.distant){
      const at=views?.owner(atlas.blocks[k]*.25,atlas.blocks[k+1]*.25)
      // A hand-built tower can remain on screen after the local street
      // tile has unloaded. Give its distant version an independent switch.
      if(at!==undefined){
        const far=new Envelope(true)
        mass(far,building(atlas,k),atlas.roofs.get(k))
        const mesh=new T.Mesh(far.geometry()!,this.material)
        mesh.name='Landmark beyond station • '+at
        this.substitutes.push({at,mesh});this.group.add(mesh)
        continue
      }
      const x=Math.floor(atlas.blocks[k]*.25/width),z=Math.floor(atlas.blocks[k+1]*.25/width)
      const id=districtId(x,z)
      let region=this.regions.get(id)
      if(!region){
        region={x:(x+.5)*width,z:(z+.5)*width,ids:[],max:0,limits:[]}
        this.regions.set(id,region)
      }
      region.ids.push(k)
      region.max=Math.max(region.max,atlas.blocks[k+5]*.1)
    }
    this.anchors=c.scenery.map(s=>{
      const at=surveyOrigin(c,s.d)
      at.y-=streetElevation(s.nyc!.id)??0
      return {d:s.d,at,half:s.half}
    })
  }
  light(s:ReturnType<typeof solarPosition>){illuminate(this.material,s)}
  private unpack(r:Region){
    const t=this.atlas,e=new Envelope(true)
    r.ids.sort((a,b)=>t.blocks[b+5]-t.blocks[a+5])
    let i=0
    for(let j=0;j<ranks.length;j++){
      while(i<r.ids.length&&t.blocks[r.ids[i]+5]>=10*ranks[j]){
        const k=r.ids[i++]
        mass(e,building(t,k),t.roofs.get(k))
      }
      r.limits[j]=e.triangles*3
    }
    const geom=e.geometry()
    if(!geom){r.empty=true;return}
    r.mesh=new T.Mesh(geom,this.material)
    r.mesh.name='Rooflines '+r.x+'/'+r.z
    this.group.add(r.mesh)
    return r.mesh
  }
  // Course applies a small horizontal fit to each platform apron. Blend
  // the correction between stations and hold it fixed while walking.
  locate(d:number){
    const i=segment(this.anchors,d,a=>a.d),a=this.anchors[i],b=this.anchors[i+1]
    this.group.position.lerpVectors(a.at,b.at,smoothstep(a.d+a.half,b.d-b.half,d))
    for(const item of this.substitutes){
      const distance=Math.abs(item.at-d)
      item.mesh.visible=distance>landmarkRange&&distance<spans.at(-1)!+width
    }
  }
  step(i:number,j:number,active:boolean,maxUnpacks=1,updateLocalCell=true){
    if(!active){
      this.group.visible=false
      return false
    }
    if(updateLocalCell){
      this.group.visible=true
      this.material.uniforms.localCell.value.set(i,j)
    }
    const x=(i+.5)*districtSize,z=(j+.5)*districtSize
    if(updateLocalCell)this.shore.visible=(x+3800)**2+(z-1850)**2<15700**2
    let unpacked=0,pending=false
    for(const r of this.regions.values()){
      const range=Math.hypot(Math.max(0,Math.abs(x-r.x)-width/2),Math.max(0,Math.abs(z-r.z)-width/2))
      const band=spans.findLastIndex(d=>range<d)
      const min=ranks.findIndex(h=>h<=r.max)
      if(band<min){
        if(updateLocalCell&&r.mesh){
          r.mesh.visible=false
          if(range>spans[min]+900){
            r.mesh.removeFromParent();r.mesh.geometry.dispose();r.mesh=undefined
          }
        }
        continue
      }
      let mesh=r.mesh
      if(!mesh&&!r.empty){
        if(unpacked>=maxUnpacks){pending=true;continue}
        mesh=this.unpack(r)
        if(mesh&&!updateLocalCell)mesh.visible=false
        unpacked++
      }
      if(updateLocalCell&&mesh){
        mesh.visible=true;mesh.geometry.setDrawRange(0,r.limits[band])
      }
    }
    return pending
  }
  update(i:number,j:number,active:boolean,maxUnpacks=Infinity,updateLocalCell=true){
    return this.step(i,j,active,maxUnpacks,updateLocalCell)
  }
  dispose(){
    for(const r of this.regions.values())r.mesh?.geometry.dispose()
    for(const item of this.substitutes)item.mesh.geometry.dispose()
    this.substitutes.length=0
    this.shore.geometry.dispose()
    this.group.removeFromParent();this.group.clear()
    this.regions.clear()
    this.material.uniforms.rooftops.value?.dispose()
    this.material.dispose()
  }
}
