import * as T from 'three'
import {pointAt} from '../lines.ts'
import {section} from '../union.ts'
import {type Batch,random} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

// CityView occupies the long factory on the inside of the Rawson curve.
// The footprint's single roof estimate cuts straight through the bubbles.
const east=4816.5,south=-1196,deck=26.22
export const isCityView=(x:number,z:number)=>x===east&&z===south

// Fit the arched crowns and rounded ends to the 2017 lidar cross sections.
// A little tension at the panel seams picks up grazing light near sunset.
function membrane(b:Batch,x:number,start:number,end:number,r:number,h:number){
  const geometry=new T.BufferGeometry(),vertices=[],indices=[],colors=[]
  const n=48,m=24
  for(let i=0;i<=m;i++){
    const u=start+(end-start)*i/m
    const edge=Math.max(0,1-Math.min(u-start,end-u)/Math.min(10,(end-start)*.38))
    const rise=Math.sqrt(1-edge*edge)
    for(let j=0;j<=n;j++){
      const v=Math.PI*(j/n-.5),sn=Math.sin(v),cs=Math.cos(v)
      const seam=j%4===0
      const w=seam?.078:0
      const y=(h+.08-w)*cs*rise-.08
      const p=b.coord(u,x+sn*(r-w)*(.75+.25*rise),deck+y)
      vertices.push(p.x,p.y,p.z)
      const k=(seam?.79:.95)*(.76+.24*cs)
      colors.push(.95*k,.965*k,.953*k)
      if(i&&j){
        const a=i*(n+1)+j
        indices.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
      }
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  b.ownMesh(geometry,b.kit.material('base',true))
}

export function cityView(b:Batch){
  const c=b.course,st=c.scenery.find(s=>s.nyc?.id==='716')!
  const q=pointAt(c.line.path,c.dir===1?st.d:c.length-st.d),rails=section(st).rails
  const origin=b.coord(st.d,(rails[0]+rails.at(-1)!)/2,0)
  const x=origin.x+east-q.x,z=origin.z+south-q.y
  const yaw=-.1498,dx=-Math.sin(yaw),dz=-Math.cos(yaw)
  b.onRail(d=>({x:x+d*dx,y:0,z:z+d*dz,dx,dz,yaw,pitch:0}),()=>{
    const rng=random(4334),brick=exteriorSkin(b,'brick'),steel=0x395553
    // Two rows of multi-pane factory windows above the loading dock.
    b.box(brick,-1.5,0,17.28,57.25,17.78,132.4,0xa56d59)
    b.box('base',-1.5,0,26.11,57.47,.34,132.45,0x857e6c)
    for(const k of [-1,1]){
      for(const h of [20.53,25.58]){
        b.box('base',-1.5,k*28.69,h,.29,.35,132.48,steel)
        b.box('base',k*66.2-1.5,0,h,57.41,.35,.29,steel)
      }
      for(const y of [18.22,23.18]){
        function glass(u:number,v:number,w:number,l:number){
          b.box('base',u,v,y,w,3.98,l,0x272c2d)
          for(let j=-2;j<=2;j++){
            const shade=rng()<.27?0x797668:rng()<.4?0x4a5052:0x596e72
            b.box('base',u+(l>1?j:0),v+(w>1?j:0),y,w>1?.912:.24,3.69,l>1?.912:.24,shade)
          }
          for(let j=-1;j<=1;j++)b.box('base',u,v,y+j*.94,w>1?w:.26,.068,l>1?l:.26,0x292d2a)
          b.box('base',u,v,y-1.96,w>1?w+.16:.49,.135,l>1?l+.16:.49,0x998e7f)
        }
        for(let i=-10;i<=10;i++)glass(-1.5+i*6.25,k*28.64,.14,5.12)
        for(let i=-4;i<=4;i++)glass(k*66.2-1.5,i*6.32,5.12,.14)
      }
    }
    // Service gate apron beneath the large windows facing the bend.
    for(let i=-4;i<=3;i++){
      const d=-34+i*6.18
      b.box('base',d,-28.67,14.26,1.43,.18,5.38,steel)
      b.box('base',d,-28.71,12.18,.16,3.97,4.68,0x615c55)
      for(let j=0;j<8;j++)b.box('base',d,-28.83,10.49+j*.46,.096,.079,4.64,0x433f3c)
    }
    b.box('base',-4.5,-18.5,30.13,19.39,7.88,89.75,0x8d7965)
    b.box('base',-4.5,-18.5,34.17,19.64,.26,90,0xc0b9ab)
    for(let i=0;i<9;i++){
      const u=-42+i*8.2
      b.box('base',u,-19,35.15,4.41,1.95,2.71,0xadaca1)
      b.box('base',u-1.36,-19,35.17,4.16,1.32,.17,0x575b58)
    }
    membrane(b,11.4,-67.21,-33.8,16.15,11.91)
    membrane(b,10.88,-23,40.4,15.97,12.2)
  })
}
