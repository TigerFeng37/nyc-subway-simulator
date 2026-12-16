// The original 72 Street walls read like a series of hung carpets. No
// initial or street number interrupts the frieze over the local tracks.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import type {Wall} from './atlas-wall.ts'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {dot,type Ctx} from './nyc-sign-graphics.ts'

const cobalt='#31445f',slate='#566277',oat='#f1dda8',ochre='#b9925c',red='#884b39'
const iron=0x303131,bay=1.524

function floret(p:Ctx,x:number,y:number,scale=1){
  p.save();p.translate(x,y);p.scale(scale,scale)
  for(let i=0;i<8;i++){
    p.rotate(PI/4)
    p.fillStyle=i%2?ochre:oat
    p.beginPath();p.ellipse(0,-11,6,8,0,0,2*PI);p.fill()
  }
  dot(p,0,0,11,red);dot(p,0,0,4,'#61392b')
  p.restore()
}

function tapestry(p:Ctx){
  p.fillStyle=cobalt;p.fillRect(0,0,480,768)
  p.fillStyle=slate;p.fillRect(9,10,462,748)
  for(const s of [-1,1]){
    p.save();p.translate(240,0);p.scale(s,1)
    p.fillStyle='#535841';p.fillRect(177,31,39,706)
    for(let i=0;i<2;i++){
      p.beginPath();p.moveTo(196,34)
      for(let j=0;j<16;j++)p.quadraticCurveTo(196+(-1)**(j+i)*29,56+43.5*j,196,77.5+43.5*j)
      p.strokeStyle=i?ochre:oat;p.lineWidth=6;p.stroke()
    }
    for(let i=0;i<9;i++)floret(p,196,36+i*87,1.13)
    for(const [i,color] of [oat,'#826844','#ddbc7e'].entries()){
      p.fillStyle=color;p.fillRect(70,63+i*6,90-6*i,642-12*i)
    }
    for(const y of [109,656]){
      dot(p,105,y,23,'#836549')
      floret(p,105,y,.92)
    }
    p.restore()
  }
  for(const [i,color] of [cobalt,ochre,'#433429',oat,'#4c442c'].entries()){
    p.fillStyle=color;p.fillRect(161+i*6,i*6,158-i*12,706-i*12)
  }
  for(let j=0;j<5;j++){
    const y=28+134*j
    for(const [i,color] of [oat,ochre,cobalt,slate,'#858077'].entries()){
      p.fillStyle=color;p.fillRect(188+i*6,y+i*6,104-12*i,108-12*i)
    }
    if(j===4)break
    p.fillStyle=oat;p.fillRect(230,y+107,20,30)
    for(const x of [198,282])floret(p,x,y+121,.71)
  }
}

// Use 3 by 6 inch tile with the long dimension vertical. The buff and
// cream mosaic courses get much finer joints than the white field.
function panel(b:Batch,kind:'field'|'carpet'|'extension'){
  const key='verdi-'+kind
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(480,1104,(p,w,h)=>{
    const rng=random(72),ext=kind==='extension'
    p.fillStyle='#736e64';p.fillRect(0,0,w,h)
    for(let i=0;i<20;i++)for(let j=-1;j<24;j++){
      const x=i*24,y=j*48+24*(i%2),value=228+Math.round(rng()*24)
      p.fillStyle='rgb('+value+','+(value-2)+','+(value-12)+')'
      p.fillRect(x+.5,y+.5,23,47)
      p.fillStyle='#fffcec9b';p.fillRect(x+1,y+1,1,45)
    }
    const stripe=(y:number,h:number,col:string)=>{p.fillStyle=col;p.fillRect(0,y,w,h)}
    const band=(y:number)=>{
      stripe(y,86,cobalt);stripe(y+10,66,'#73614e')
      stripe(y+16,54,ochre);stripe(y+22,42,'#d3ab76')
    }
    if(ext){
      stripe(241,38,slate);stripe(281,16,ochre);stripe(933,19,slate)
      return
    }
    band(126);band(957)
    if(kind==='carpet'){
      p.save();p.translate(0,198);tapestry(p);p.restore()
      p.fillStyle=cobalt;p.fillRect(210,147,60,42)
      floret(p,240,168,.86)
    }else{
      p.fillStyle='#766346';p.fillRect(213,130,54,172)
      for(let i=0;i<3;i++){
        p.fillStyle=i%2?'#684837':'#716645';p.fillRect(218,136+i*54,44,47)
        floret(p,240,159+i*54,1.18)
      }
    }
    const grout=(x:number,y:number,w:number,h:number)=>{
      for(let i=x;i<x+w;i+=6)for(let j=y;j<y+h;j+=6){
        p.fillStyle=rng()<.46?'#20191440':'#fff5ce38'
        p.fillRect(i,j,5.4,5.4)
        p.fillStyle='#4430188c';p.fillRect(i,j,6,.75);p.fillRect(i,j,.66,6)
      }
    }
    if(kind==='carpet')grout(0,126,480,918)
    else{grout(0,126,480,84);grout(0,960,480,84);grout(216,210,48,90)}
  })
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.31,metalness:.05,
    bumpMap:map,bumpScale:.0034,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.072}))
  return key
}

export function verdiWall(w:Wall){
  const {ctx:{b,f,y},x,s,a,z,bays,box,illumination}=w
  const field=panel(b,'field'),carpet=panel(b,'carpet'),extension=panel(b,'extension')
  b.sweep('liner',a,z,[[x-s*.151,-.48,.4],[x-s*.151,y+.1,.82]],0x554e44,2.4384)
  for(const h of [.354,.526,.713]){
    const u=x+s*.111
    b.sweep('rubber',a,z,[[u,h-.055],[u+s*.086,h-.039],[u+s*.086,h+.042],[u,h+.053]],0x2e2c29)
  }
  bays(bay,(d,i,_free,width)=>{
    const late=i< -36||i>=31
    const key=late?extension:i%10===0?carpet:field
    // The wall bows away from the train between the posts. Keep the
    // small return to the iron visible when looking along the track.
    b.ribbon(key,0xffffff,late?1:6,(t,k)=>{
      const u=d+(t-.5)*width,v=x+s*(.015-(late?0:.092*4*t*(1-t)))
      return [b.coord(u,v,f-.028+k*3.505),t,k,illumination(u)*(.93-.24*(2*t-1)**2)]
    })
    const joint=d-width*.5
    if(joint<a+.03)return
    box('column',joint,1.742,.063,3.496,.116,iron)
    box('column',joint,3.108,.11,.983,.145,iron)
    b.rod('column',b.coord(joint,x+s*.103,f+2.821),b.coord(joint,x+s*.717,y-.154),.038,iron,.082)
    box('steel',joint,2.818,.132,.163,.043,0x4a4946,.147)
    if(i!==-27&&i!==23)return
    box('steel',d,1.041,.93,1.741,.127,0x40392e)
    box('paint',d,1.03,.81,1.608,.034,0x656251,.127)
    b.pole('steel',d+.281,x+s*.177,f+1.036,.024,.235,0xae9a77)
  })
}

// Refracting edge, inner reflection and a rippled centre. The transparent
// cores retain a view of the trees beyond the north wall of the pavilion.
export function blockGlass(b:Batch){
  const key='verdi-prismatic'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(384,384,p=>{
    const rng=random(239)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*96,y=j*96
      for(const [k,c] of ['#565b55','#b6b8b1','#dce6dfda','#7e918cce','#e1fafac0','#a9c0b861'].entries()){
        p.fillStyle=c;p.fillRect(x+k*2,y+k*2,96-k*4,96-k*4)
      }
      for(let k=0;k<34;k++){
        const a=x+12+rng()*72,c=y+12+rng()*72
        p.lineWidth=1+rng()*6
        p.strokeStyle=rng()<.7?'#fffdf859':'#6479706f'
        p.beginPath();p.arc(a,c,4+rng()*8,k,k+.5+rng()*2);p.stroke()
      }
      p.fillStyle='#ffffecbf';p.fillRect(x+8,y+8,3,72);p.fillRect(x+11,y+82,69,3)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,bumpScale:.022,
    transparent:true,depthWrite:false,roughness:.24,metalness:.088,emissiveMap:map,
    emissive:0xd4e5dc,emissiveIntensity:.24}))
  return key
}

// Do not stretch the glass-block bond over an end wall's entire width.
export function endGlass(b:Batch,d:number,l:number,r:number,lo:number,hi:number){
  b.ribbon(blockGlass(b),0xfaf9ee,1,(t,k)=>
    [b.coord(d,l+t*(r-l),k?hi:lo),t*Math.round((r-l)/.194)/4,k*Math.round((hi-lo)/.194)/4])
}

export function cornerRivet(b:Batch,d:number,x:number,y:number,side:number){
  b.rivet(d,x,y,0x687670,side*HALF,.032,.025)
}
