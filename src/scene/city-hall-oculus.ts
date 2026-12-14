import {BufferGeometry,Float32BufferAttribute,LatheGeometry,Vector2} from 'three'
import {PI,type Batch} from './geometry.ts'
import {oculusBars} from './city-hall-oculus-design.ts'
import {litArch} from './city-hall-ceramic.ts'
import {lampGlow} from './city-hall-fittings.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'

// The opening is a little over half the diameter of the tiled collar.
// Its glass sits above a recessed metal rebate in the shallow crown.
export const glassRadius=.889
const glass=glassRadius,inside=.909,outside=1.613
const turn=2*PI
const rise=(r:number)=>.044*(1-r*r)

function crown(){
  const n=128,m=12
  const pos=[0,rise(0),0],uv=[.5,.5],index:number[]=[]
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    const r=(i+1)/m,a=j*turn/n,x=r*Math.cos(a),y=r*Math.sin(a)
    const here=i*n+j+1,next=i*n+1+(j+1)%n
    pos.push(glass*x,rise(r),-glass*y);uv.push(.5+x*.5,.5+y*.5)
    if(i===0)index.push(0,here,next)
    else index.push(here-n,here,next,next,next-n,here-n)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
  return g
}

const pane=crown()

function ironwork(b:Batch,centre:number,h:number){
  // In section the four structural ribs have a dark projecting flange
  // and a pair of beads. The fine leads meet farther back at the glass.
  for(const {points,width,closed} of oculusBars){
    const n=points.length-1,major=width>=.03
    const profile=major?[[-1,.001],[-1,.84],[-.83,1],[-.61,.95],[.61,.95],[.83,1],[1,.84],[1,.001]]:
      [[-1,.001],[-.62,1],[.62,1],[1,.001]]
    const depth=major?width>=.04?.065:.049:width>.01?.026:.011
    const path=points.map(([x,y],i)=>{
      const [x0,y0]=points[i?i-1:closed?n-1:0]
      const [x1,y1]=points[i===n?closed?1:n:i+1]
      const f=width*.5/Math.hypot(x1-x0,y1-y0)
      return [x,y,(y0-y1)*f,(x1-x0)*f]
    })
    for(let j=0;j+1<profile.length;j++){
      const color=major?[0x342a20,0x826247,0x482e22,0x32251f,0x533723,0x715239,0x272119][j]:0x393031
      b.ribbon(major?'steel':'column',color,n,(u,k)=>{
        const [x,y,dx,dy]=path[Math.round(n*u)],[s,d]=profile[j+k]
        const a=x+s*dx,z=y+s*dy
        return [b.coord(glass*z,centre+glass*a,h+rise(Math.hypot(a,z))-d*depth),u,k]
      })
    }
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4
    for(const r of j%2?[.758,.99]:[.105,.758,.99])
      b.pole('steel',glass*r*Math.sin(a),centre+glass*r*Math.cos(a),
        h+rise(r)-(r>.97?.049:.065),.008,.009,0x99724b)
  }
}

function turned(path:number[][]){
  return new LatheGeometry(path.map(([r,y])=>new Vector2(r,y)),16)
}
const socket=turned([[.019,-.091],[.028,-.084],[.028,-.057],[.033,-.053],[.033,-.044],
  [.045,-.026],[.066,-.015],[.069,-.008],[.069,.001],[.062,.007],[0,.009]])
const bulb=turned([[0,-.119],[.017,-.113],[.027,-.104],[.031,-.087],
  [.029,-.074],[.017,-.05],[.014,-.028],[.014,-.021],[0,-.021]])

function collar(b:Batch,t:CityHallTiles,centre:number,high:(r:number)=>number){
  const level=(r:number)=>high(r)-.114
  const sweep=(angle:number,r:number,h:number)=>b.coord(r*Math.sin(angle),centre+r*Math.cos(angle),h)
  const vertex=(u:number,v:number,h:number)=>{
    const r=inside+(outside-inside)*v
    return sweep(turn*u,r,level(r)-h)
  }
  litArch(b,t,64,[0,8,16,24,32,40,48,56,64],(u,v,h)=>vertex(u-.5/64,v,h))
  // Rabbet at the glass and stepped dark ceramic edge above the sails.
  const y=level(inside),z=level(outside)
  const profile=[[.876,y+.115],[.876,y+.044],[.875,y+.026],[.886,y+.019],[.886,y-.006],
    [.898,y-.015],[.918,y-.015],[.918,y+.006]]
  const border=[[1.605,z-.012],[1.625,z-.011],[1.633,z],[1.633,z+.044],[1.64,z+.046],[1.64,z+.163]]
  for(const path of [profile,border])for(let j=0;j+1<path.length;j++){
    b.ribbon('paint',j%2?0x57412a:0x31271e,128,(u,k)=>{
      const [r,h]=path[j+k]
      return [sweep(u*turn,r,h),u,k]
    })
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4,r=(inside+outside)/2
    const d=r*Math.sin(a),x=centre+r*Math.cos(a),y=level(r)-.012
    b.place(socket,'steel',d,x,y,1,1,1,0x8c714e)
    b.pole('steel',d,x,y-.078,.021,.023,0xc09143)
    b.place(bulb,'lamp',d,x,y-.048,1,1,1,0xffdda3)
    lampGlow(b,d,x,y-.134,1.088)
  }
}

export function oculus(b:Batch,t:CityHallTiles,centre:number,high:(r:number)=>number){
  const h=high(inside)-.034
  b.place(pane,t.oculus,0,centre,h,1,1,1)
  ironwork(b,centre,h)
  collar(b,t,centre,high)
}
