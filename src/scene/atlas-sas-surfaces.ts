// Horizontal reveals in the station panels are substantially stronger than
// the narrow vertical joints. All maps are generated once per visible stop.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {HALF,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {BayContext} from './nyc-bay.ts'
import {label,plate,sasName} from './union-signs.ts'

type Draw=(p:CanvasRenderingContext2D,w:number,h:number)=>void
export function finish(b:Batch,id:string,width:number,height:number,draw:Draw,emission=.09,metal=.15,rough=.46){
  const key='atlas-sas-'+id
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(width,height,draw))
    map.wrapS=map.wrapT=RepeatWrapping
    b.kit.set(key,new MeshStandardMaterial({map,bumpMap:map,bumpScale:.006,roughness:rough,metalness:metal,
      emissive:0xffffff,emissiveMap:map,emissiveIntensity:emission}))
  }
  return key
}

export function panel(b:Batch){
  return finish(b,'porcelain',512,512,(p,w,h)=>{
    p.fillStyle='#918f87';p.fillRect(0,0,w,h)
    const rng=random(2388)
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const v=224+Math.floor(rng()*12)
      p.fillStyle='rgb('+v+','+v+','+(v-4)+')'
      p.fillRect(i*64+.56,j*128+.55,63.13,126.94)
      p.fillStyle='#ffffff8f';p.fillRect(i*64+1,j*128+1,1.8,126)
    }
  },.168,.065,.44)
}

export function metalSkin(b:Batch){
  return finish(b,'ribbed',512,512,(p,w,h)=>{
    p.fillStyle='#373934';p.fillRect(0,0,w,h)
    for(let i=0;i<32;i++){
      const g=p.createLinearGradient(i*16,0,i*16+16,0)
      g.addColorStop(0,'#575654');g.addColorStop(.21,'#d6d5cc')
      g.addColorStop(.76,'#bfbab4');g.addColorStop(1,'#595856')
      p.fillStyle=g;p.fillRect(i*16,0,14.94,h)
    }
    for(let i=0;i<4;i++){
      p.fillStyle='#474b4c3d';p.fillRect(0,128*i,w,2)
    }
  },.16,.51,.31)
}

export function grille(b:Batch){
  return finish(b,'mesh',256,256,(p,w,h)=>{
    p.fillStyle='#767a79';p.fillRect(0,0,w,h)
    for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){
      p.fillStyle='#2f3334';p.fillRect(i,j,5,5)
      p.fillStyle='#abadac';p.fillRect(i,j+6,5,1)
    }
  },.085,.27,.54)
}

export function brushed(b:Batch){
  return finish(b,'brushed',384,384,(p,w,h)=>{
    const rng=random(922)
    p.fillStyle='#b2b3ae';p.fillRect(0,0,w,h)
    for(let i=0;i<384;i++){
      p.fillStyle=rng()<.5?'#eae5dc30':'#4a4c511b'
      p.fillRect(i,0,.88,h)
    }
    p.fillStyle='#a2a099';p.fillRect(0,0,1.9,h)
    p.fillStyle='#7478787a';p.fillRect(0,0,w,1.8)
  },.093,.55,.389)
}

function whiteWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,deck}=ctx
  // Roosevelt Island has convex feet and eaves. The ceramic courses on the
  // middle field remain vertical where they meet the steel expansion covers.
  const white=finish(b,'roosevelt',384,384,(p,w,h)=>{
    p.fillStyle='#77796f';p.fillRect(0,0,w,h)
    const rng=random(60)
    for(let i=-1;i<4;i++)for(let j=0;j<16;j++){
      const v=213+Math.floor(rng()*36)
      const r=i*96+(j%2)*48
      p.fillStyle='rgb('+v+','+v+','+(v-1)+')';p.fillRect(r+.55,j*24+.77,94.77,22.86)
      p.fillStyle='#ffffffb0';p.fillRect(r+1,j*24+1,93,1.24)
    }
  },.244,.071,.395)
  const points:[number,number][]=[[.246,0],[.144,.226],[.057,.516],[.018,.813],[.012,1.379],
    [.03,1.931],[.098,2.287],[.219,2.479],[.414,2.623],[.675,2.751]]
  b.sweep(white,a,z,points.map(([u,h])=>[x+s*u,f+h]),0xf5f2e8,1.218,1.622)
  const u=x+s*.711
  b.sweep('rubber',a,z,[[x,f+2.55],[u,f+2.55],[u,f+2.941],[x,f+3.393],[x,y]],0x232427)
  b.sweep('steel',a,z,[[u,f+2.55],[u+s*.127,f+2.55],[u+s*.11,f+2.612]],0xa49e91)
  b.sweep('lamp',a,z,[[u-s*.227,f+2.605],[u-s*.057,f+2.605]],0xeee3c9)
  b.sweep('base',a,z,[[x+s*.258,f],[x+s*.258,f+.132]],0x504840)
  for(let i=Math.ceil((a-deck.d)/4.572);deck.d+4.572*i<z;i++){
    const d=deck.d+4.572*i
    if(ctx.openings.some(q=>q.a-1<d&&q.z+1>d&&q.l<x+2&&q.r>x-2))continue
    if(i%3===0){
      for(let j=1;j<points.length;j++){
        const [ax,ay]=points[j-1],[bx,by]=points[j]
        b.rod('steel',b.coord(d,x+s*ax,f+ay),b.coord(d,x+s*bx,f+by),.042,0x959894,.081)
      }
    }else if(i%2!==0&&d-1.1>a&&d+1.1<z){
      b.face(deck.panels.name,d,u+s*.023,f+2.759,2.03,.379,s*HALF)
    }
  }
}

export function sasWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  if(ctx.id==='B06'){whiteWall(ctx,x,s,a,z);return}
  const {id,b,f,y,deck}=ctx
  const lex=id==='B08'
  const at=(r:number)=>x+s*r
  const band=(key:string,h:number,top:number,r:number,color:number,scale=1.83)=>{
    b.sweep(key,a,z,[[at(r),f+h],[at(r),f+top]],color,scale,1.6)
  }
  b.sweep('liner',a,z,[[x,-.412,.68],[x,f+.181]],0x5b574c)
  for(const h of [.368,.497,.631]){
    b.sweep('rubber',a,z,[[at(.061),h-.051],[at(.134),h-.036],[at(.134),h+.041],[at(.061),h+.044]],0x242425)
  }
  const cold=lex?0xd4d4cd:0xece7e0
  const cap=lex?1.967:2.275
  b.sweep(panel(b),a,z,[[x,f+.133,.8],[x,f+.818],[x,f+1.664,1.093],[x,f+cap,.84]],cold,2.4384,1.35)
  for(let j=0;j<=(lex?6:7);j++){
    const h=.133+j*.3048
    band('base',h-.012,h+.012,.01,0x2b2827)
    band('steel',h+.012,h+.019,.017,0x837e76)
  }
  // Brushed service band above window level with a recessed light strip.
  b.sweep(brushed(b),a,z,[[x,f+cap],[at(.116),f+cap+.101],[at(.116),f+3.126],[x,y+.304]],lex?0x87867f:0xcbc9bd,1.219,1.324)
  band('rubber',cap+.085,cap+.148,.131,0x282929)
  band('lamp',cap+.023,cap+.065,.152,0xf9f4e8)
  band('base',3.047,3.104,.164,0x373739)
  band(grille(b),3.111,3.573,.125,0x9d9990,.582)
  for(let j=Math.ceil((a-deck.d)/4.572);deck.d+j*4.572<z;j++){
    const d=deck.d+j*4.572
    if(d-a<.74||z-d<.74)continue
    if(lex)b.face(sasName(b,id,s,true),d,at(.024),f+1.2,1.251,.298,s*HALF)
    else{
      const key=plate(b,'atlas-sas-digits-'+id,256,160,(p,w,h)=>{
        p.fillStyle='#deddd6';p.fillRect(0,0,w,h)
        label(p,id==='Q03'?'72':id==='Q04'?'86':'96',w*.5,h*.533,121,w-8,'#222426','center')
      })
      b.face(key,d,at(.023),f+1.199,.346,.222,s*HALF)
    }
    if(j%2===0&&d-a>1.55&&z-d>1.55){
      const width=lex?2.864:1.971,h=lex?2.532:2.792
      b.box('column',d,at(.168),f+h,.082,width/6.5+.018,width+.02,0x292727)
      b.face(sasName(b,id,s),d,at(.214),f+h,width,width/6.5,s*HALF)
    }
    if(j%3===0){
      b.box('column',d+.43,at(.083),f+1.518,.159,.156,.105,0x353838)
      b.pole('rubber',d+.43,at(.135),f+1.802,.015,.449,0x2f3131)
    }
  }
}

export function terrazzo(b:Batch){
  return finish(b,'terrazzo',512,512,(p,w,h)=>{
    const rng=random(1967)
    p.fillStyle='#cac8c3';p.fillRect(0,0,w,h)
    for(let i=0;i<27162;i++){
      const v=1+rng()**2*2.37
      p.fillStyle=i%3===0?'#3029229c':i%3===1?'#fffef3b5':'#62656b85'
      p.fillRect(rng()*w,rng()*h,v,v*(.57+rng()*.71))
    }
  },.071,.103,.522)
}
