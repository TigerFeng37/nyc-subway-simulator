// Render the NYC Open Data outlines independently of the street tiles.
// A small citywide selection keeps larger buildings visible at the
// starting zoom. Only the 512 m cells in view become canvas paths.
import keys from './data/nyc-blocks.json' with {type:'json'}
import type {Viewport} from './city.ts'

export type Street=[name:string,x:number,y:number,angle:number,length:number,width:number]
type Relief={cast:Path2D[];rim:Path2D[]}
type Cell={x:number;y:number;data:Int16Array;roads:Street[];paths?:Path2D[];relief?:Relief;overhang?:number}
const cell=512,region=16*cell
const districts=new Set([...keys,'city','outer'])
const shades=['#deddd7','#d8d8d3','#d1d3d1','#c7ccce']
// Four surveyed bands (up to 12, 26, 58 m and taller). Compress their
// shadow lengths in map metres so even towers leave the streets readable.
const reach=[1.2,2.2,3.5,5.15]
const east=.7

export function readBlocks(raw:ArrayBuffer){
  const header=new DataView(raw).getUint32(0,true)
  const index:[number,number,number,Street[]][]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,header)))
  let at=4+header
  return index.map(([i,j,count,roads]):Cell=>{
    const data=new Int16Array(raw,at,count)
    at+=2*count
    return {x:i*cell,y:j*cell,data,roads}
  })
}

const paths=()=>shades.map(()=>new Path2D())

// Cells are assigned by building centre. Check the real overhang of
// marginal cells before constructing paths for blocks outside the atlas.
function overhang(data:Int16Array){
  let span=0
  for(let i=0;i<data.length;){
    const n=(data[i++]&65535)>>2
    let x=0,y=0
    for(let j=0;j<n;j++){
      x+=data[i++];y+=data[i++]
      span=Math.max(span,-x,-y,x-2*cell,y-2*cell)
    }
  }
  return span*.5
}

// The pack winds the outside clockwise in screen space and courtyards
// the opposite way. Sweep only the edges facing away from the northwest
// light. Join each offset back to the outline at a silhouette corner, so
// even thin wings and stair towers have a continuous shadow.
export function outlines({x,y,data}:Cell,relief?:Relief){
  const roofs=paths()
  for(let i=0;i<data.length;){
    const header=data[i++]&65535,band=header&3,n=header>>2
    const roof=roofs[band]
    const a=x+data[i++]*.5,b=y+data[i++]*.5
    let u=a,v=b,shift=0
    roof.moveTo(u,v);relief?.cast[band].moveTo(u,v)
    for(let j=1;j<=n;j++){
      const nextX=j===n?a:u+data[i++]*.5,nextY=j===n?b:v+data[i++]*.5
      if(j<n)roof.lineTo(nextX,nextY)
      if(relief){
        const cast=relief.cast[band]
        const offset=nextX-u<east*(nextY-v)?reach[band]:0
        if(offset!==shift)cast.lineTo(u+east*offset,v+offset)
        cast.lineTo(nextX+east*offset,nextY+offset)
        if(!offset){
          const edge=relief.rim[band]
          if(j===1||shift)edge.moveTo(u,v)
          edge.lineTo(nextX,nextY)
        }
        shift=offset
      }
      u=nextX;v=nextY
    }
    roof.closePath();relief?.cast[band].closePath()
  }
  return roofs
}

export class Blocks{
  private loaded=new Map<string,Cell[]>()
  private loading=new Set<string>()
  private visible=new Set<Cell>()
  private load:(url:string)=>Promise<ArrayBuffer>
  private refresh:()=>void
  roads:Street[]=[]
  constructor(load:(url:string)=>Promise<ArrayBuffer>,refresh:()=>void){
    this.load=load;this.refresh=refresh
  }
  private request(key:string){
    if(this.loading.has(key)||!districts.has(key))return
    this.loading.add(key)
    this.load('/data/blocks/'+key+'.bin').then(readBlocks).then(cells=>{
      this.loaded.set(key,cells)
      this.refresh()
    }).catch(e=>console.warn('NYC map detail',e)).finally(()=>this.loading.delete(key))
  }
  paint(c:CanvasRenderingContext2D,v:Viewport){
    const {x,y,z,cx,cy,ratio}=v
    const onScreen=new Set<Cell>()
    let limit=9
    this.roads=[]
    if(z>.068){
      const halfW=(cx+200)/z,halfH=(cy+200)/z
      const dx=halfW+260,dy=halfH+260
      const m=z*ratio
      const depth=Math.min(1,Math.max(0,(z-.6)*1.4))
      const margin=reach[3]+2/m
      const select=(key:string,group:Cell[])=>{
        const cells=this.loaded.get(key)
        if(!cells){this.request(key);return}
        this.loaded.delete(key);this.loaded.set(key,cells)
        for(const q of cells){
          if(q.x>x+dx||q.x+cell<x-dx||q.y>y+dy||q.y+cell<y-dy)continue
          this.roads.push(...q.roads)
          if(depth){
            const gap=Math.max(q.x-x-halfW,x-halfW-q.x-cell,q.y-y-halfH,y-halfH-q.y-cell)-margin
            if(gap>0&&gap>(q.overhang??=overhang(q.data)))continue
          }
          if(!q.paths||depth&&!q.relief){
            if(depth)q.relief={cast:paths(),rim:paths()}
            q.paths=outlines(q,q.relief)
          }
          group.push(q);onScreen.add(q)
        }
      }
      c.save()
      c.setTransform(m,0,0,m,(cx+200)*ratio-x*m,(cy+200)*ratio-y*m)
      c.lineJoin='round'
      // A hairline of contact at the footprint, with a light edge on the
      // sunlit side. Stay below a device pixel even on dense phone screens.
      c.lineWidth=depth?(.76+.2*depth)/m:.76/z
      c.strokeStyle='#a9ada83d'
      const draw=(group:Cell[],alpha:number)=>{
        for(const [level,shade] of shades.entries()){
          if(depth){
            c.globalAlpha=alpha*(.175+(.073+.012*level)*depth);c.fillStyle='#526272'
            for(const q of group)c.fill(q.relief!.cast[level])
            // Draw contact just beyond the base. The roofs then mask any
            // shared walls of adjoining buildings in the same height band.
            const offset=.54/m
            c.globalAlpha=alpha*(.20+.17*depth);c.strokeStyle='#475966'
            c.translate(offset*east,offset)
            for(const q of group)c.stroke(q.paths![level])
            c.translate(-offset*east,-offset)
          }else{
            const shadow=Math.min(3.5/z,[.9,1.7,4,8][level])
            c.globalAlpha=alpha*.175;c.fillStyle='#65717a'
            c.translate(shadow*east,shadow)
            for(const q of group)c.fill(q.paths![level])
            c.translate(-shadow*east,-shadow)
          }
          c.globalAlpha=alpha;c.fillStyle=shade
          for(const q of group){
            const path=q.paths![level]
            c.fill(path)
            if(!depth&&z>.48)c.stroke(path)
          }
          if(depth){
            c.globalAlpha=alpha*(.18+.57*depth);c.strokeStyle='#fffef8'
            for(const q of group)c.stroke(q.relief!.rim[level])
          }
        }
      }
      const fade=Math.min(1,Math.max(0,(z-.235)*3.75))
      if(fade<1){
        const major:Cell[]=[]
        // The same 512 m grid as the full building layer. At the starting
        // zoom the camera and its pan margin fit inside the central square.
        if(Math.abs(x)-dx<region&&Math.abs(y)-dy<region)select('city',major)
        if(Math.abs(x)+dx>=region||Math.abs(y)+dy>=region)select('outer',major)
        draw(major,Math.min(.78,(z-.068)*9)*(1-fade))
      }
      if(fade>0){
        const nearby:Cell[]=[]
        const grid=(v:number)=>Math.floor(v/region+.5)
        limit=Math.max(limit,1+(grid(x+dx)-grid(x-dx)+1)*(grid(y+dy)-grid(y-dy)+1))
        for(let i=grid(x-dx);i<=grid(x+dx);i++)for(let j=grid(y-dy);j<=grid(y+dy);j++)
          select(i+'_'+j,nearby)
        this.roads.sort((a,b)=>b[5]-a[5]||b[4]-a[4])
        draw(nearby,fade)
      }
      c.restore()
    }
    for(const q of this.visible)if(!onScreen.has(q)){q.paths=undefined;q.relief=undefined}
    this.visible=onScreen
    // Retain nearby data across a zoom or a change of line, with a bound
    // when the player explores distant boroughs in one sitting.
    while(this.loaded.size>limit)this.loaded.delete(this.loaded.keys().next().value!)
  }
}
