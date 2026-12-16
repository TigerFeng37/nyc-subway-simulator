// 65th Street. Two unlaid roads are on the *east* side of the R under
// Fourth Avenue. Behind the riveted webs, the haunched openings are real
// holes with a view out across the freight cut, even in tunnel lighting.
import {MeshBasicMaterial} from 'three'
import type {Opening} from '../nyc-provisions.ts'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'

const iron=0x463b34,flange=0x614739,patina=0x855438
const bay=3.048,sill=.93,lintel=3.046

function embankment(b:Batch){
  const key='bay-ridge-cut',fill='bay-ridge-spill'
  b.ownSign(key);b.ownSign(fill)
  if(!b.kit.has(key)){
    const map=canvasMap(2048,384,(p,w,h)=>{
      const rng=random(5847)
      const sky=p.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#c6e6ff');sky.addColorStop(.6,'#fffff3');sky.addColorStop(1,'#979f80')
      p.fillStyle=sky;p.fillRect(0,0,w,h)
      for(let i=0;i<26;i++){
        const x=rng()*w,y=105+rng()*125,depth=39+110*rng()
        p.fillStyle=i%2?'#c4b6a8':'#ada29b';p.fillRect(x,y,depth,h)
        p.fillStyle='#938b84'
        for(let v=y+8;v<256;v+=23)for(let u=x+5;u<x+depth-9;u+=18)p.fillRect(u,v,9,12)
      }
      // The distant tree crowns are seen through a very small slit.
      // Build airy branching silhouettes and broken leaf clusters.
      const bough=(x:number,y:number,u:number,v:number,rank:number)=>{
        p.beginPath()
        p.strokeStyle=rank>2?'#635845':'#51583a'
        p.lineWidth=.9*rank+.6
        p.moveTo(x,y);p.lineTo(x+u,y+v);p.stroke()
        if(rank){
          for(const k of [-1,1]){
            const a=k*(.23+.52*rng()),l=.57+.37*rng()
            bough(x+u,y+v,l*(u*Math.cos(a)-v*Math.sin(a)),l*(u*Math.sin(a)+v*Math.cos(a)),rank-1)
          }
        }else{
          for(let i=0;i<11;i++){
            const a=rng()*6.283,r=24*rng(),dx=x+u+Math.cos(a)*r,dy=y+v+Math.sin(a)*r
            p.fillStyle=['#505e40','#73804a','#98a15d','#696f3d','#475837'][i%5]
            p.beginPath()
            p.moveTo(dx,dy)
            for(let j=0;j<9;j++){
              const t=.698*j,l=4+rng()*11
              p.lineTo(dx+l*Math.cos(t),dy+l*.689*Math.sin(t))
            }
            p.fill()
          }
        }
      }
      for(let i=0;i<23;i++)bough(rng()*w,323,rng()*43-24,-35-rng()*56,5)
      p.fillStyle='#fcfcf354';p.fillRect(0,0,w,h)
      p.fillStyle='#847560';p.fillRect(0,303,w,81)
      p.fillStyle='#544736';p.fillRect(0,311,w,4)
      for(let x=0;x<w;x+=112)p.fillRect(x,302,2,82)
      for(let i=0;i<28348;i++){
        const x=rng()*w,y=rng()*h
        p.fillStyle=i%2?'#faf1bc89':'#20252b4d'
        p.fillRect(x,y,.7+rng()*2,.7+rng()*2.1)
      }
    })
    const face=new MeshBasicMaterial({map:b.kit.keep(map)})
    // Both instance materials use the current sky including twilight.
    face.color=b.kit.portalSky
    b.kit.set(key,face)
    const spill=new MeshBasicMaterial({transparent:true,opacity:.033,depthWrite:false,
      map:b.kit.keep(canvasMap(128,64,(p,w,h)=>{
        const falloff=p.createRadialGradient(w/2,h/2,0,w/2,h/2,h/2)
        falloff.addColorStop(0,'#fff');falloff.addColorStop(.64,'#fff6');falloff.addColorStop(1,'#fff0')
        p.fillStyle=falloff;p.fillRect(0,0,w,h)
      }))})
    spill.color=b.kit.portalSky
    b.kit.set(fill,spill)
  }
  return {key,fill}
}

export function ridgeSpans(b:Batch,p:Opening,a:number,z:number,edge:(d:number)=>number,roof:number){
  const s=p.side,axis=(d:number)=>edge(d)+s*p.width
  const {key,fill}=embankment(b)
  const mid=(p.start+p.end)/2
  if(mid>=a&&mid<z){
    b.face(key,mid,axis(mid)+s*15,1.82,111,17.7,-s*HALF)
    for(const k of [-1,1]){
      b.box('cement',mid+k*23.4,axis(mid)+s*8,1.788,16,8.6,1,0x55493c)
      // Section of retaining wall, set back beyond the bridge.
      b.box('column',mid+k*16.3,axis(mid)+s*7.7,1.258,.25,9.8,.218,0x47423b)
    }
    for(const h of [2.17,2.276,3.651])
      b.pipe('rubber',mid-23,mid+23,axis(mid)+s*6.177,h,.026,0x383027)
    b.box('stone',mid,axis(mid)+s*8,-2.344,16,.44,49,0x857b68)
  }
  // Longitudinal plate girders, exposed rows of rivets and the distinct
  // intermediate sill of the two track spaces. There are no sleepers.
  for(const v of [0,3.86,7.72]){
    const outer=v===7.72
    const line=(d:number)=>edge(d)+s*v
    const top=outer?sill:.31,l=outer?.42:.157
    b.sweep('column',a,z,[[-l,top-.068],[-l,top],[l,top],[l,top-.068],
      [l*.38,top-.068],[l*.38,-.421],[-l*.38,-.421],[-l*.38,top-.068],[-l,top-.068]],
      v?iron:flange,1,1.524,line)
    b.sweep('column',a,z,[[-l,roof],[-l,roof-.614],[l,roof-.614],[l,roof]],iron,1,1.524,line)
    for(const y of [top-.121,roof-.653])
      b.sweep('steel',a,z,[[-l,y-.032],[-l,y],[l,y],[l,y-.032]],patina,1.3,1.524,line)
  }
  const lip=roof-.613
  b.sweep('cement',a,z,[[-.37,lip],[-.37,lintel],[.37,lintel],[.37,lip]],0x827263,1.6,1.524,axis)
  for(const h of [sill+.607,3.491])b.pipe('steel',a,z,axis((a+z)/2)-s*.059,h,.023,0x483731)
  for(let i=0;i<=15;i++){
    const d=p.start+Math.sign(p.end-p.start)*bay*i
    if(d<a-.00001||d>=z-.00001&&i!==15||d>z+.00001)continue
    const x=axis(d)
    b.box('cement',d,x,1.92,.78,4.29,.277,0x89705a)
    for(const k of [-1,1]){
      // Segmental returns of the raised top corners.
      for(let j=0;j<4;j++){
        const v=(j+.5)*.109,h=.436-Math.sqrt(.436**2-(.436-v)**2)
        b.box('cement',d+k*(.138+v),x,lintel-h/2,.748,h+.024,.112,0x7c6955)
      }
    }
    if(i%2===0||i===15)b.box('column',d,x-s*.412,1.814,.164,4.34,.074,iron)
    for(const v of [0,3.86]){
      const u=edge(d)+s*v,col=i%5?iron:flange
      b.box('column',d,u,(roof-.394)/2,.246,roof+.394,.091,col)
      for(const k of [-1,1])b.box('column',d,u+k*.125,(roof-.394)/2,.055,roof+.394,.299,col)
      b.box('column',d,u,roof-.552,.417,.429,.531,flange)
      b.box('column',d,u,.185,.456,.621,.426,iron)
      if(i===15)continue
      const center=d+Math.sign(p.end-p.start)*bay*.5
      b.box('column',d,u+s*1.93,roof-.415,3.86,.463,.149,iron)
      b.box('column',d,u+s*1.93,roof-.653,3.86,.054,.243,flange)
      b.box('grime',d,u+s*1.93,-.244,3.86,.251,.103,patina)
      b.face(fill,center,u+s*1.94,-.352,8.71,3.931,0,0xcfb28e,-HALF)
      b.face(fill,center,u+s*1.94,roof-.087,8.254,4.82,0,0xacafa3,HALF)
      for(let j=0;j<14;j++)b.box('steel',d+Math.sign(p.end-p.start)*(j+.5)*bay/14,
        u-s*.098,.323,.048,.029,.048,j%3?tint(patina,1.39):iron)
    }
  }
}
