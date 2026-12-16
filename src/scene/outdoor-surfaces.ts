// Shared skins for the outdoor kit. Sweep U runs across a section, V
// follows the alignment. The holes in a fence cast actual broken shadows.
import {DoubleSide,FrontSide,MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,PI,random} from './geometry.ts'
import {cladding} from './surface-finish.ts'
import {canvasMap} from './materials.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {culverGlass} from './mcdonald-glass.ts'

type Canvas=CanvasRenderingContext2D
type Skin='wire'|'coastal-wire'|'picket'|'tin'|'board'|'brick'|'roof'|'solar'|'concrete'|'glass-block'|'siding'
function path(c:Canvas,p:number[],color:string,w:number){
  c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function woven(c:Canvas,width:number,picket:boolean){
  if(picket){
    for(let j=0;j<16;j++){
      const y=width*j/16
      c.fillStyle='#d5d5d5';c.fillRect(0,y,width,6)
      c.fillStyle='#fefefe';c.fillRect(0,y,width,1.2)
      c.fillStyle='#6c6c6c';c.fillRect(0,y+5,width,1.3)
    }
    return
  }
  for(const s of [-1,1])for(let i=-16;i<32;i++){
    const a=i*width/16
    path(c,[0,a,width,a+s*width],'#9b9c9b',2.85)
    path(c,[0,a+1.05,width,a+s*width+1.05],'#f8f8f8',1.05)
  }
}
function masonry(c:Canvas,n:number,glass:boolean){
  const rng=random(165)
  const step=n/(glass?8:16)
  c.fillStyle=glass?'#727f80':'#c3c0af';c.fillRect(0,0,n,n)
  const len=glass?step:n/5
  for(let i=0;i<n/step;i++){
    const x=i*step
    for(let j=glass||!(i%2)?0:-len*.5;j<n;j+=len){
      if(glass){
        const pale=rng()>.43
        c.fillStyle=pale?'#a6d0d8':'#89b9c4';c.fillRect(x+1,j+1,step-2,len-2)
        c.strokeStyle='#ffffff96';c.lineWidth=3;c.strokeRect(x+5,j+5,step-10,len-10)
        c.fillStyle='#23393b55';c.fillRect(x+9,j+9,step-18,3)
        for(let u=14;u<step-9;u+=6)c.fillRect(x+u,j+11,1.4,len-22)
      }else{
        const v=Math.floor(154+100*rng())
        c.fillStyle='rgb('+v+','+Math.floor(v*.97)+','+Math.floor(v*.9)+')'
        c.fillRect(x+1.1,j+1.25,step-2.3,len-2.5)
        c.fillStyle='#2119135a';c.fillRect(x+1,j+1,1.9,len-2)
        c.fillStyle='#fffbdb79';c.fillRect(x+step-2.4,j+1,.84,len-2)
      }
    }
  }
}
function metal(c:Canvas,n:number,kind:Skin){
  const rng=random(8034)
  c.fillStyle='#efede9';c.fillRect(0,0,n,n)
  const step=n/(kind==='tin'?12:kind==='siding'?8:kind==='board'?15:kind==='concrete'?2:4)
  const vertical=kind!=='board'&&kind!=='siding'
  c.save()
  if(!vertical){c.translate(n,0);c.rotate(PI/2)}
  for(let y=0;y<n-.5;y+=step){
    if(kind==='tin'){
      const rib=c.createLinearGradient(0,y,0,y+step)
      rib.addColorStop(0,'#b6b3a9');rib.addColorStop(.2,'#e3dfd7')
      rib.addColorStop(.52,'#f6f5f0');rib.addColorStop(.86,'#dedbd6')
      rib.addColorStop(1,'#b6b3a9');c.fillStyle=rib;c.fillRect(0,y,n,step+1)
      continue
    }
    const inset=kind==='siding'?4:2.5
    c.fillStyle='#544e4b';c.fillRect(0,y,n,inset)
    c.fillStyle='#c1bbb0';c.fillRect(0,y+inset,n,inset)
    c.fillStyle='#fffdf6';c.fillRect(0,y+inset*2,n,inset*1.4)
    if(kind==='roof'){
      c.fillStyle='#211d1a2d';c.fillRect(0,y+9,n,8)
      for(let x=32;x<n;x+=64){
        c.fillStyle='#45352d85';c.beginPath();c.arc(x,y+10,2.4,0,2*PI);c.fill()
        c.fillStyle='#e2ddd4';c.beginPath();c.arc(x+.4,y+10,1.36,0,2*PI);c.fill()
      }
    }
    if(kind==='board'){
      for(let k=0;k<128;k++){
        c.fillStyle=rng()>.4?'#63473512':'#fffbe429'
        c.fillRect(n*rng(),y+step*rng(),2+139*rng(),.4+1.1*rng())
      }
    }
  }
  c.restore()
  if(kind==='concrete'){
    c.fillStyle='#58545185';c.fillRect(0,0,2,n)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const u=64+128*i,v=64+128*j
      const recess=c.createRadialGradient(u,v,0,u,v,5)
      recess.addColorStop(0,'#716659');recess.addColorStop(.64,'#a99d92')
      recess.addColorStop(.8,'#faf6ee');recess.addColorStop(1,'#efede900')
      c.fillStyle=recess;c.fillRect(u-5,v-5,10,10)
      if(rng()>.51)continue
      const rain=c.createLinearGradient(u-47,v,u,v)
      rain.addColorStop(0,'#865b3700');rain.addColorStop(1,'#865b372a')
      c.fillStyle=rain;c.fillRect(u-47,v-2.4,44,1+3.6*rng())
    }
  }
  for(let i=0;i<2300;i++){
    c.fillStyle=i%2?'#221b1744':'#ffffff56'
    c.fillRect(rng()*n,rng()*n,rng()*1.9,rng()*2.75)
  }
  for(let i=0;i<40;i++){
    c.fillStyle='#5836160c';c.fillRect(rng()*40,rng()*n,rng()*125,rng()*12)
  }
}
export function exteriorSkin(b:Batch,kind:Skin){
  const key='outdoor-'+kind
  if(b.kit.has(key))return key
  const coastal=kind==='coastal-wire'
  const cutout=coastal||kind==='wire'||kind==='picket'||kind==='solar'
  const map=canvasMap(512,512,(c,n)=>{
    if(coastal){
      // On the eastern Rockaway platforms each opening is a welded
      // square. Filter wire coverage continuously at long range.
      for(let i=0;i<16;i++){
        const x=n*(i+.5)/16
        path(c,[x,0,x,n],'#96a29c',1.56)
        path(c,[0,x,n,x],'#a7a9a1',1.68)
      }
    }else if(kind==='wire'||kind==='picket')woven(c,n,kind==='picket')
    else if(kind==='brick'||kind==='glass-block')masonry(c,n,kind==='glass-block')
    else if(kind==='solar'){
      c.fillStyle='#6c8290';c.fillRect(0,0,512,7);c.fillRect(0,0,8,512)
      for(let j=0;j<6;j++)for(let i=0;i<6;i++){
        const x=i*83+14,y=j*83+13
        c.fillStyle='#a4b2b8';c.fillRect(x,y,68,70)
        c.fillStyle='#c0c8cc'
        for(let k=0;k<4;k++)c.fillRect(x+5+17*k,y,1.38,70)
      }
    }else metal(c,n,kind)
  })
  map.wrapS=map.wrapT=RepeatWrapping;map.anisotropy=4
  const glass=kind==='glass-block'
  const material=new MeshStandardMaterial({map:b.kit.keep(map),roughness:glass?.23:kind==='brick'?.87:.61,
    metalness:kind==='brick'||kind==='concrete'?.02:.21,alphaTest:kind==='solar'?.688:coastal?.008:cutout?.37:0,transparent:glass||coastal,
    emissive:kind==='solar'?0xd1e1f1:0x000000,emissiveIntensity:.145,
    opacity:glass?.78:1,depthWrite:!glass&&!coastal,bumpMap:cutout?null:map,bumpScale:glass?.014:.004})
  if(!cutout&&!glass&&b.kit.has('bed')){
    const pitch={brick:1.12,tin:1.37,siding:1.49,board:1.85,concrete:3.17,roof:1.76}
    const dirt=b.kit.material('bed').map
    if(dirt)cladding(material,pitch[kind],dirt)
  }
  b.kit.set(key,material)
  return key
}

// Original geometric color studies for the glazed transoms. The palettes
// and broad subject matter follow the locations in the atlas. Each panel
// occupies its own framed opening, so buildings and sky remain visible.
function lightPanel(c:Canvas,id:string,part:number){
  if(culverGlass(c,id,part))return
  if(id==='F22'){
    // Thin silvery sight lines and circular bearings over a clear pane.
    // Their paths are original, with the local chart as a visual cue.
    const rng=random(912+part*101)
    c.fillStyle='#63839432';c.fillRect(0,0,384,320)
    for(let n=0;n<2;n++){
      c.save()
      c.translate(n*2.63,n*.924)
      const line=n?'#f6fbee':'#263e4f95'
      c.lineWidth=n?1.12:1.54;c.strokeStyle=line
      const x=116+part*42,y=211-part*54
      for(let i=0;i<3;i++){
        c.beginPath();c.arc(x,y,44+55*i,0,PI*2);c.stroke()
      }
      for(let i=0;i<64;i++){
        const a=i*PI/32,r=i%4===0?15:6
        const pt=(radius:number)=>[x+Math.cos(a)*radius,y+Math.sin(a)*radius]
        path(c,[...pt(154-r),...pt(154)],line,i%4===0?1.87:.93)
      }
      for(let i=0;i<12;i++){
        const a=(i+part*.37)*PI/6
        path(c,[x+Math.cos(a)*44,y+Math.sin(a)*44,x+Math.cos(a)*469,y+Math.sin(a)*469],line,1.13)
      }
      c.restore()
    }
    c.font='italic 11px Georgia, serif';c.fillStyle='#f7faf0'
    for(let i=0;i<53;i++)c.fillText(String(Math.round(rng()*32)),rng()*380,rng()*320)
    return
  }
  const art=atlasStops[id].art||''
  const marine=id[0]==='H'||id==='F22'||/sea|marine|beach|water/i.test(art)
  const sky=id==='206'||id==='M16'||/astro|space|sky/i.test(art)
  const flower=id==='205'||id==='M13'||/botanic|flower|plant|leaf|garden|tree|habitat|floral/i.test(art)
  const metal=id==='A59'||id==='A60'||id==='A63'||id==='A64'
  const palette=marine?['#12747f','#8dc6da','#f3e4af','#e68159','#18588d','#64c4b0']:
    sky?['#25315b','#b49ba2','#8a652b','#f3b73f','#504991','#efca97']:
    ['#468553','#ab4459','#fab634','#bf6523','#8ab764','#197d9c']
  const seed=[...id].reduce((n,v)=>n+v.charCodeAt(0)*311,3321*part)
  const rng=random(seed)
  const choose=()=>palette[Math.floor(rng()*palette.length)]
  c.lineJoin='round';c.lineCap='round'
  if(metal){
    c.fillStyle='#616967';c.fillRect(0,0,384,320)
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<26;i++){
      const angle=i*PI/13
      c.save();c.translate(192,160);c.rotate(angle)
      c.beginPath();c.ellipse(108,0,45+31*Math.cos(5*angle+part),6.4,0,0,2*PI);c.fill()
      c.restore()
    }
    c.globalCompositeOperation='source-over'
    return
  }
  c.fillStyle=sky?'#253a73':marine?'#8bd0d6':'#86c0cb';c.fillRect(0,0,384,320)
  for(let i=0;i<17;i++){
    const x=rng()*400,y=rng()*320
    c.beginPath();c.moveTo(x,y)
    c.lineTo(x+rng()*164-77,y+rng()*132-59);c.lineTo(x+rng()*271-122,y+rng()*260-110)
    c.closePath();c.fillStyle=choose();c.fill();c.strokeStyle='#162520ad';c.lineWidth=2;c.stroke()
  }
  if(flower){
    for(let j=0;j<3;j++){
      const x=37+rng()*310,y=49+rng()*185,r=16+rng()*42
      path(c,[x,y,x+15,242,x-21,333],'#285941',8)
      const color=choose()
      for(let i=0;i<8;i++){
        c.save();c.translate(x,y);c.rotate(i*PI/4+part)
        c.beginPath();c.ellipse(r*.67,0,r*.63,r*.28,0,0,2*PI)
        c.fillStyle=color;c.fill();c.strokeStyle='#182d28';c.lineWidth=3;c.stroke()
        c.restore()
      }
      c.fillStyle='#f1cd51';c.beginPath();c.arc(x,y,.31*r,0,2*PI);c.fill()
    }
  }
  if(marine||sky){
    for(let j=0;j<10;j++){
      const u=rng()*384,v=rng()*320
      c.strokeStyle=choose();c.lineWidth=rng()*11+1.5
      c.beginPath();c.arc(u,v,rng()*90+12,0,PI*(sky?2:1.07));c.stroke()
    }
    if(marine)for(let i=0;i<6;i++){
      const y=i*18+211
      c.strokeStyle=i%2?'#1c597c':'#b4efe3';c.lineWidth=6
      c.beginPath();c.moveTo(0,y)
      for(let x=0;x<384;x+=96)c.bezierCurveTo(x+31,y-23,x+64,y+26,x+96,y)
      c.stroke()
    }
  }
  for(let j=0;j<25;j++){
    const x=rng()*384,y=rng()*320
    c.beginPath();c.arc(x,y,rng()*6+1,0,2*PI);c.fillStyle='#fff3a2dc';c.fill()
  }
  for(let i=0;i<11;i++)path(c,[rng()*384,0,rng()*384,320],'#14202076',1.42)
}
export function windowLight(b:Batch,id:string,part:number){
  const key='outdoor-window-'+id+'-'+part
  b.ownSign(key)
  if(!b.kit.has(key)){
    const metal=['A59','A60','A63','A64'].includes(id)
    const map=b.kit.keep(canvasMap(384,320,c=>lightPanel(c,id,part)))
    b.kit.set(key,new MeshStandardMaterial({map,metalness:metal||id==='F22'?.52:.13,roughness:.22,
      side:id==='F39'?DoubleSide:FrontSide,
      transparent:!metal,opacity:metal?1:.82,depthWrite:metal,alphaTest:metal?.45:0,
      emissive:0xffffff,emissiveMap:map,emissiveIntensity:metal?0:.18}))
  }
  return key
}
