/** Local, prefiltered OpenFreeMap vector tiles. See public/data/README.md for licences. */
import {Blocks} from './map-blocks.ts'
const scale=6378137*Math.cos(40.735*Math.PI/180)
export function project(lon:number,lat:number){
  const radians=Math.PI/180
  return {x:scale*(lon+73.99)*radians,
    y:scale*(Math.asinh(Math.tan(40.735*radians))-Math.asinh(Math.tan(lat*radians)))}
}

export async function unzip(file:string){
  const res=await fetch(file)
  if(!res.ok||!res.body)throw new Error('Unable to load '+file)
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export type Tile={x:number;y:number;size:number;paths:Map<number,Path2D>;lines?:Map<number,Int16Array>}
const originX=scale*(Math.PI-73.99*Math.PI/180)
const originY=scale*(Math.PI-Math.asinh(Math.tan(40.735*Math.PI/180)))
async function loadTiles(z:number,url='/data/nyc'+z+'.bin'){
  const raw=new Int16Array(await unzip(url))
  const tiles:Tile[]=[]
  let off=0
  const size=2*Math.PI*scale/(1<<z)
  while(off<raw.length){
    if(raw[off++]!==z)throw new Error('Invalid city tile')
    const x=raw[off++]*size-originX,y=raw[off++]*size-originY
    const layers=raw[off++]
    const paths=new Map<number,Path2D>(),lines=z===12?new Map<number,Int16Array>():undefined
    for(let k=0;k<layers;k++){
      const kind=raw[off++],count=raw[off++]&65535,p=new Path2D()
      const first=off
      paths.set(kind,p)
      for(let n=0;n<count;n++){
        const l=raw[off++]
        p.moveTo(raw[off++],raw[off++])
        for(let j=1;j<l;j++)p.lineTo(raw[off++],raw[off++])
        if(kind<=3||kind===5)p.closePath()
      }
      // The scene only needs a few streets in each 7 km tile. Retain
      // views into the same compact data so it can select those paths.
      if(kind>=6)lines?.set(kind,raw.subarray(first,off))
    }
    tiles.push({x,y,size,paths,lines})
  }
  return tiles
}
// The route map and 3D street surface can share the same immutable paths.
// The standalone game passes its embedded blob URL here.
let streets:Promise<Tile[]>|undefined
export function streetTiles(url?:string){
  return streets??=loadTiles(12,url).catch(e=>{streets=undefined;throw e})
}
// The subway lines and station names sit above a quieter street layer.
const colors=['#f1efe9','#eae7de','#c5dfbc','','','#b0d8e8','#b0d8e8','#e4e3d9',
  '#fcfcfa','#fff','#fff','#fff']
const widths=[0,0,0,0,0,0,1.9,2.3,.95,1.65,2.25,2.8]
const metres=[0,0,0,0,0,0,8,5,8.4,12.3,16.2,14.5]
export type Viewport={x:number;y:number;z:number;w:number;h:number;cx:number;cy:number;ratio:number}
export class City {
  layers=new Map<number,Tile[]>()
  private requested=new Set<number>()
  private coverage=new Map<number,{left:number;right:number;top:number;bottom:number}>()
  private blocks=new Blocks(unzip,()=>{this.invalid=true;this.redraw()})
  get roads(){return this.blocks.roads}
  private atlas=document.createElement('canvas')
  private last?:Viewport
  private drawTimer=0
  private invalid=true
  private enabled=true
  private redraw:()=>void
  constructor(invalidate:()=>void){this.redraw=invalidate}
  set visible(v:boolean){this.enabled=v;this.invalid=true;this.redraw()}
  get visible(){return this.enabled}
  private async load(level:number){
    this.requested.add(level)
    try{
      const tiles=await (level===12?streetTiles():loadTiles(level))
      this.layers.set(level,tiles)
      // The packs are rectangular grids. Use their actual footprints, so
      // regenerating a wider street map needs no matching viewport constants.
      this.coverage.set(level,{
        left:Math.min(...tiles.map(t=>t.x)),right:Math.max(...tiles.map(t=>t.x+t.size)),
        top:Math.min(...tiles.map(t=>t.y)),bottom:Math.max(...tiles.map(t=>t.y+t.size))
      })
    }catch(e){
      console.warn('city tiles',e)
      this.layers.set(level,[]) // A coarser layer can still fill the map.
    }
    this.invalid=true;this.redraw()
  }
  private ensure({x,y,z,cx,cy,w,h}:Viewport){
    // Keep a pan margin. The downtown pack normally covers the whole first
    // view. At street scale level 12 also supplies the separate rail overlay.
    for(let level=z>.026?13:11;level>=11;level--){
      if(!this.requested.has(level))void this.load(level)
      if(!this.layers.has(level))return
      const bounds=this.coverage.get(level)
      if(!bounds||(level===13&&z>.15))continue
      if(x-(cx+200)/z>=bounds.left&&x+(w-cx+200)/z<=bounds.right&&
         y-(cy+200)/z>=bounds.top&&y+(h-cy+200)/z<=bounds.bottom)return
    }
  }
  private paint(v:Viewport){
    const {x,y,z,cx,cy,ratio}=v, w=this.atlas.width=Math.round((v.w+400)*ratio), h=this.atlas.height=Math.round((v.h+400)*ratio)
    const ctx=this.atlas.getContext('2d',{alpha:false})!
    const m=ratio*z,ox=(cx+200)*ratio-x*m,oy=(cy+200)*ratio-y*m
    ctx.fillStyle=colors[0];ctx.fillRect(0,0,w,h)
    const detail=Math.max(0,Math.min(1,(z-.15)*4))
    const draw=(tile:Tile)=>{
      const ts=tile.size*m,tx=ox+tile.x*m,ty=oy+tile.y*m
      if(tx>w||ty>h||tx+ts<0||ty+ts<0)return
      ctx.save();ctx.beginPath();ctx.rect(Math.floor(tx),Math.floor(ty),Math.ceil(tx+ts)-Math.floor(tx),Math.ceil(ty+ts)-Math.floor(ty));ctx.clip()
      ctx.fillStyle=colors[0];ctx.fillRect(Math.floor(tx),Math.floor(ty),Math.ceil(ts)+1,Math.ceil(ts)+1)
      const scale=ts/4096
      ctx.setTransform(scale,0,0,scale,tx,ty)
      ctx.lineJoin='round'
      ctx.lineCap='round'
      const width=(k:number)=>{
        const screen=widths[k]*Math.min(2.1,Math.max(.54,Math.pow(z/.116,.55)))
        return Math.max(screen,metres[k]*z*detail)*ratio/scale
      }
      for(const k of [1,2,5,6,7,8,9,10,11]){
        if(k===8&&detail){
          ctx.strokeStyle='#dfdcd2'
          for(let j=8;j<=11;j++){
            const street=tile.paths.get(j)
            if(street){ctx.lineWidth=width(j)+1.6*ratio/scale*detail;ctx.stroke(street)}
          }
        }
        const p=tile.paths.get(k)
        if(!p)continue
        if(!widths[k]){ctx.fillStyle=colors[k];ctx.fill(p)}
        else{
          ctx.strokeStyle=colors[k]
          ctx.lineWidth=width(k)
          ctx.stroke(p)
        }
      }
      ctx.restore()
    }
    for(const tile of this.layers.get(11)||[])draw(tile)
    if(z>.026)for(const level of [12,13])for(const tile of this.layers.get(level)||[])draw(tile)
    this.blocks.paint(ctx,v)
    // The same above-ground railway yards and sidings as the moving 3D view.
    if(detail)for(const tile of this.layers.get(12)??[]){
      const path=tile.paths.get(12),ts=tile.size*m,tx=ox+tile.x*m,ty=oy+tile.y*m
      if(!path||tx>w||ty>h||tx+ts<0||ty+ts<0)continue
      ctx.save()
      ctx.beginPath();ctx.rect(tx,ty,ts,ts);ctx.clip()
      ctx.setTransform(ts/4096,0,0,ts/4096,tx,ty)
      ctx.globalAlpha=detail*.77
      ctx.strokeStyle='#b7b5ae';ctx.lineWidth=(1.2+z)*ratio*4096/ts;ctx.stroke(path)
      ctx.strokeStyle='#f5f5f3';ctx.lineWidth=(.5+z*.5)*ratio*4096/ts
      ctx.setLineDash([5*4096/tile.size,5*4096/tile.size]);ctx.stroke(path)
      ctx.restore()
    }
    this.invalid=false;this.last={...v}
  }
  draw(ctx:CanvasRenderingContext2D,v:Viewport,moving:boolean){
    ctx.fillStyle=colors[0];ctx.fillRect(0,0,v.w,v.h)
    if(!this.enabled)return
    this.ensure(v)
    const last=this.last
    const dz=last?v.z/last.z:1
    if(this.invalid||!last||last.ratio!==v.ratio||last.w!==v.w||last.h!==v.h||Math.abs(last.x-v.x)*v.z>178||
      Math.abs(last.y-v.y)*v.z>178||dz<.8||dz>1.42||(!moving&&Math.abs(dz-1)>.012)){
      this.paint(v)
    }
    if(moving&&dz!==1){
      window.clearTimeout(this.drawTimer)
      this.drawTimer=window.setTimeout(()=>this.redraw(),120)
    }
    const p=this.last!,k=v.z/p.z
    ctx.drawImage(this.atlas,v.cx-(p.cx+200)*k+(p.x-v.x)*v.z,
      v.cy-(p.cy+200)*k+(p.y-v.y)*v.z,(p.w+400)*k,(p.h+400)*k)
  }
}
