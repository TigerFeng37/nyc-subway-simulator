import type {Tile} from '../city.ts'
import type {Mouth} from './curbs.ts'

// Asphalt widths shared with the opaque street atlas. The two surveys
// differ by a few metres even on straight blocks. A land-cover patch
// spanning a street can put its nominal tree right on the centreline.
export const roadWidths=[0,0,0,0,0,0,8,4.2,8.4,12.3,16.2,14.5]
export const canopyRange=615
const reach=canopyRange+14,step=48
type Road={x:number;z:number;u:number;v:number;length:number;half:number;paved?:[number,number]}
const cell=(x:number,z:number)=>Math.floor(x/step)*65536+Math.floor(z/step)

function segment(x:number,z:number,a:number,b:number,half:number){
  const length=Math.hypot(a-x,b-z)
  if(length>.5)return {x,z,u:(a-x)/length,v:(b-z)/length,length,half}
}

export class TreeSites{
  private cells=new Map<number,Road[]>()
  private arms=new Map<Mouth,Road[]>()
  // The near paved strips can be wider or bend away from a survey
  // line. Keep their actual axes as additional clearance constraints.
  arm(mouth:Mouth,start:number,end:number,half:number,sample:(x:number)=>[number,number]){
    if(this.arms.has(mouth))return
    const roads:Road[]=[]
    let p=sample(start)
    for(let x=start;x<end;x+=10){
      const next=Math.min(end,x+10),q=sample(next),road=segment(...p,...q,half)
      if(road){
        const scale=road.length/(next-x)
        roads.push({...road,paved:[(start+1.1-x)*scale,(end-3.2-x)*scale]})
      }
      p=q
    }
    this.arms.set(mouth,roads)
  }
  index(tiles:Tile[],cx:number,cz:number){
    this.cells.clear()
    const insert=(r:Road)=>{
      const a=r.x+r.u*r.length,b=r.z+r.v*r.length,pad=r.half+2
      const x0=Math.floor((Math.min(r.x,a)-pad)/step),x1=Math.floor((Math.max(r.x,a)+pad)/step)
      const z0=Math.floor((Math.min(r.z,b)-pad)/step),z1=Math.floor((Math.max(r.z,b)+pad)/step)
      for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
        const key=i*65536+j,list=this.cells.get(key)
        if(list)list.push(r)
        else this.cells.set(key,[r])
      }
    }
    for(const arm of this.arms.values())for(const r of arm)
      if(Math.abs(r.x-cx)<reach+16&&Math.abs(r.z-cz)<reach+16)insert(r)
    for(const tile of tiles){
      if(!tile.lines||tile.x>cx+reach||tile.x+tile.size<cx-reach||tile.y>cz+reach||tile.y+tile.size<cz-reach)continue
      const scale=tile.size/4096
      for(const [kind,data] of tile.lines){
        if(kind<8||kind>11)continue
        for(let i=0;i<data.length;){
          const count=data[i++],end=i+count*2
          let x=tile.x+scale*data[i],z=tile.y+scale*data[i+1]
          for(let j=i+2;j<end;j+=2){
            const a=tile.x+scale*data[j],b=tile.y+scale*data[j+1]
            if(Math.abs(x+a-2*cx)<2*reach+Math.abs(a-x)&&Math.abs(z+b-2*cz)<2*reach+Math.abs(b-z)){
              const road=segment(x,z,a,b,roadWidths[kind]*.5)
              if(road)insert(road)
            }
            x=a;z=b
          }
          i=end
        }
      }
    }
  }
  private lane(x:number,z:number){
    const roads=this.cells.get(cell(x,z))
    if(roads)for(const r of roads){
      const a=x-r.x,b=z-r.z,along=a*r.u+b*r.v
      if(along<-.42||along>r.length+.42)continue
      const offset=a*r.v-b*r.u
      if(Math.abs(offset)<r.half+.67)return {r,offset}
    }
  }
  sidewalk(x:number,z:number){
    const roads=this.cells.get(cell(x,z))
    if(roads)for(const {x:a,z:b,u,v,length,half,paved} of roads){
      if(!paved)continue
      const along=(x-a)*u+(z-b)*v
      if(along<0||along>length||along<paved[0]||along>paved[1])continue
      const edge=Math.abs((x-a)*v-(z-b)*u)-half
      const width=2*Math.min(.57,edge-.11,2.38-edge)
      if(width>.64)return {u,v,width}
    }
  }
  // Prefer the original side. At intersections, slide the pit along
  // the sidewalk or try the other side before discarding a tree.
  site(x:number,z:number,free:(a:number,b:number)=>boolean){
    const hit=this.lane(x,z)
    if(!hit)return [x,z]
    const {r,offset}=hit,bank=offset<0?-1:1
    for(const sign of [bank,-bank]){
      const across=sign*(r.half+1.28)-offset
      for(const along of [0,3.4,-3.4,6.8,-6.8,10.2,-10.2]){
        const a=x+r.v*across+r.u*along,b=z-r.u*across+r.v*along
        if(!this.lane(a,b)&&free(a,b))return [a,b]
      }
    }
  }
}
