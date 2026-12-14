// Repeating glazed wall fields and pavement. The profile U coordinate is
// height on a wall, cross-track distance underfoot, and V is stationing.
import {MeshStandardMaterial,MirroredRepeatWrapping,RepeatWrapping} from 'three'
import {random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {BayContext} from './nyc-bay.ts'

type Ctx=CanvasRenderingContext2D
type Pattern='upright'|'subway'|'square'|'brick'|'granite'|'paver'|'marble'|'warning'
function joints(c:Ctx,pattern:Pattern){
  const rng=random(634)
  const floor=pattern==='paver'||pattern==='granite',brick=pattern==='brick'
  const width=floor?192:brick?32:pattern==='square'?96:48
  const height=floor?192:brick?192:96
  c.fillStyle=floor?'#616264':brick?'#92765d':'#a9a395'
  c.fillRect(0,0,768,768)
  for(let u=0;u<768;u+=width)for(let v=brick||pattern==='subway'?(u/width%2)*height*.5-height:0;v<768;v+=height){
    const n=rng(),t=Math.round(floor?192+n*28:231+n*22)
    const fill=brick?'rgb('+Math.round(174+42*n)+','+Math.round(133+49*n)+','+Math.round(83+n*42)+')':
      'rgb('+t+','+(t-1)+','+(t-(floor?4:8))+')'
    const joint=floor?2:brick?1.9:1.14
    c.fillStyle=fill;c.fillRect(u+joint,v+joint,width-joint,height-joint)
    c.fillStyle='#ffffffe0';c.fillRect(u+joint,v+joint,width-joint,.82)
    c.fillStyle='#37271924';c.fillRect(u+width-1.05,v,1.05,height)
    c.fillStyle='#44312020';c.fillRect(u,v+height-1.15,width,1.15)
  }
  // Small inclusions, embedded dark stone and mica. Keep chips in the
  // texture so the tiled floor is still one draw per material.
  const grain=pattern==='granite'
  for(let i=0;i<(floor?21500:2700);i++){
    const x=rng()*768,y=rng()*768,d=(grain?2.1:1)*rng()+.6
    c.fillStyle=rng()<.45?(floor?'#261e196e':'#78624933'):(grain?'#fffefaab':'#ffffff51')
    c.fillRect(x,y,d,d*(.49+rng()))
  }
  if(floor)for(let i=0;i<73;i++){
    const x=rng()*768,y=rng()*768
    c.fillStyle='#2f282541';c.beginPath();c.ellipse(x,y,.46+2*rng(),1+rng()*3,rng()*3,0,6.29);c.fill()
  }
}

// Four separate marble panels. Bookmatch the ends so diagonal veins
// continue across the return instead of restarting at every joint.
function veining(c:Ctx,w:number,h:number){
  const rng=random(23)
  c.lineJoin='round';c.lineCap='round'
  for(let panel=0;panel<h;panel+=w){
    c.save();c.translate(0,panel)
    c.beginPath();c.rect(0,0,w,w);c.clip()
    c.fillStyle=rng()>.42?'#ae8b74':'#b69278';c.fillRect(0,0,w,w)
    // Cloudy patches of different mineral density behind the veins.
    for(let j=0;j<196;j++){
      const u=rng()*w,v=rng()*w,r=7+rng()**2*143
      const color=c.createRadialGradient(u,v,0,u,v,r)
      color.addColorStop(0,rng()>.52?'#fce8cb39':'#50332828')
      color.addColorStop(1,'#ac806800')
      c.fillStyle=color;c.fillRect(u-r,v-r,2*r,2*r)
    }
    function vein(u:number,v:number,slope:number,len:number,thick:number,pale:boolean){
      const hue=pale?'#fff4dc':'#522d25'
      let heading=slope
      c.beginPath();c.moveTo(u,v)
      for(let i=0;i<len;i++){
        if(!(i%11))heading+=.33*(slope-heading)+(rng()-.5)*.9
        u+=heading*2+(rng()-.5)*4.5;v+=1.5+rng()
        c.lineTo(u,v)
      }
      for(const [width,alpha] of [[34,'08'],[11,'12'],[3,'17'],[.95,'38']] as const){
        c.lineWidth=width*thick;c.strokeStyle=hue+alpha;c.stroke()
      }
    }
    const slope=(.32+rng()*.4)*(rng()>.5?1:-1)
    for(let j=0;j<24;j++){
      const u=rng()*w*1.7-w*.35,v=-30+rng()*w*.8,pale=rng()>.43
      vein(u,v,slope,48+rng()*230,.53+rng()*1.6,pale)
      for(let k=0;k<4;k++)vein(u,v,slope+(rng()-.5)*.73,15+rng()*95,.26+rng()*.6,pale)
    }
    for(let i=0;i<4100;i++){
      c.fillStyle=i%2?'#fff8d82b':'#53332229'
      c.fillRect(rng()*w,rng()*w,.5+rng(),.26+rng()*1.46)
    }
    c.fillStyle='#241b1981';c.fillRect(0,0,w,.85);c.fillRect(0,w-.85,w,.85)
    c.restore()
  }
}

export function ceramic(b:Batch,pattern:Pattern){
  const key='nyct-'+pattern
  if(!b.kit.has(key)){
    const stripe=pattern==='warning',stone=pattern==='marble'
    const map=canvasMap(stripe?128:stone?512:768,stripe?192:stone?2048:768,(c,w,h)=>{
      if(stripe){
        c.fillStyle='#f5ecd9';c.fillRect(0,0,w,h)
        c.fillStyle='#c13327'
        for(const y of [-h,0,h]){
          c.beginPath();c.moveTo(0,y);c.lineTo(0,y+h/2)
          c.lineTo(w,y+h/2+w);c.lineTo(w,y+w);c.fill()
        }
      }else if(pattern==='upright'){
        c.save();c.translate(w,0);c.rotate(Math.PI/2);joints(c,'subway');c.restore()
      }else if(stone)veining(c,w,h)
      else joints(c,pattern)
    })
    map.wrapS=map.wrapT=RepeatWrapping
    if(stone){map.wrapT=MirroredRepeatWrapping;map.repeat.y=.25}
    const floor=pattern==='paver'||pattern==='granite'
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,
      bumpScale:floor?.005:.0024,roughness:floor?.58:pattern==='brick'?.69:.35,metalness:.035}))
  }
  return key
}

export function trackChevrons({b,f}:BayContext,a:number,z:number,x:number,s:number){
  const edge=x+s*.042
  b.sweep('base',a,z,[[edge,f-.205],[edge,f+.16]],0x312d2a,1,1)
  b.sweep(ceramic(b,'warning'),a,z,[[edge+s*.008,f-.021],[edge+s*.008,f+.155]],0xfdf9f2,.246,.83)
}

export function irtFloor(ctx:BayContext,a:number,z:number,l:number,r:number,light:(d:number)=>number){
  const {b,id,f,deck}=ctx
  const small=id==='629'||id==='630'||id==='631'||id==='636'||id==='639'||id==='632'
  const pitch=id==='636'?.19:small?.305:.6096
  const tone=id==='629'?0xe0d5bd:id==='630'?0xb79b7e:id==='631'?0xadaea9:id==='636'?0xafa38f:id==='634'?0xa4a4a4:
    id==='635'?0xb5b8b9:id==='640'?0xd2c3ac:id==='633'?0xd1ccbf:0xc5bcac
  const key=ceramic(b,small?'granite':'paver')
  const edge=id==='631'?.96:id==='640'?.82:0
  const cuts=[l,...[deck.left+edge,deck.right-edge].filter(v=>v>l&&v<r),r]
  for(let i=1;i<cuts.length;i++){
    const left=cuts[i-1],right=cuts[i],mid=(left+right)*.5
    const border=mid<deck.left+edge||mid>deck.right-edge
    // Darken the wall/floor junction and let the light fall away below the
    // upper walk. Keep all patches trimmed to the actual shaft cutouts.
    const rear=!deck.island?(deck.inward===1?deck.right:deck.left):Infinity
    const ambient=(x:number)=>Math.abs(x-rear)<.1?.49:1
    b.sweep(key,a,z,[[left,f,ambient(left)],[mid,f,1.03],[right,f,ambient(right)]],
      border?0x817f78:tone,4*pitch,.88,undefined,light)
  }
}
