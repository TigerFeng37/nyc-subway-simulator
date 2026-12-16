import {MeshStandardMaterial,RepeatWrapping} from 'three'
import type {Wall} from './atlas-wall.ts'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {frame,mosaic,porcelain,diamond} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {label,plate} from './union-signs.ts'

// The scarlet platform has upright tiles with short horizontal courses
// between them. The raised rails frame a recessed red station legend.
export function fultonField(b:Batch,red=false){
  const key=red?'hoyt-red-glaze':'hoyt-upright'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(768,768,(p,w,h)=>{
    const rng=random(636)
    p.fillStyle='#7f6f61';p.fillRect(0,0,w,h)
    for(let i=0;i<12;i++)for(let j=0;j<24;j++){
      const x=64*i,y=32*j,v=Math.floor(218+rng()*30)
      p.fillStyle=red?['#92252c','#7a2326','#9a3431','#84222a'][Math.floor(4*rng())]:
        'rgb('+v+','+(v-11)+','+(v-33)+')'
      p.fillRect(x+.7,y+.7,62.8,30.7)
      p.fillStyle='#502c2446';p.fillRect(x+.9,y+.9,2,30)
      p.fillStyle='#fff3da85';p.fillRect(x+62,y+1,1,30)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,bumpScale:.0042,
    metalness:.021,roughness:.297}))
  return key
}

function mallWall(w:Wall){
  const {ctx:{b,f,y},line,x,s,a,z}=w
  const field=fultonField(b)
  const name=plate(b,'hoyt-fulton-mall',1036,160,(p,w,h)=>{
    p.fillStyle='#882528';p.fillRect(0,0,w,h)
    label(p,'Hoyt Street',26,h/2+2,124,w-362,'#fbfbf1')
    label(p,'Fulton',w-236,47,64,199)
    label(p,'Mall',w-236,111,64,186)
  })
  b.sweep('liner',a,z,[[x,f-.02],[x,y]],0x9e9784,1.829)
  line(.001,.223,0xa99c80,.02,ceramic(b,'granite'),.914)
  const strip=fultonField(b,true)
  for(let j=0;j<9;j++){
    const h=.223+.314*j
    line(h,h+(j===4?.314:.237),0xfffdf7,.029,field,2.844)
    if(j===4||j===5){
      b.pipe('paint',a,z,x+s*.047,f+h+.038,.032,0x732326)
      b.pipe('steel',a,z,x+s*.049,f+h+.055,.011,0x9d3e32)
    }
    if(j===4)continue
    b.ribbon(strip,0xffffff,Math.ceil((z-a)/1.08),(t,n)=>{
      const d=a+(z-a)*t
      return [b.coord(d,x+s*.033,f+h+.237+n*.077),d/2.844,(j+n)/24,w.illumination(d)]
    })
  }
  for(const v of [3.081,3.159,3.234])b.pipe('paint',a,z,x+s*.052,f+v,.04,0x802326)
  w.bays(9.144,(d,i,free)=>{
    if(!free)return
    const u=(d-w.ctx.deck.d)*w.ctx.north
    if(u>64){
      // Retain a locked service grille beside the former shop entrance.
      w.box('rubber',d,1.446,3.089,2.889,.067,0x23211f,.087)
      for(let j=-12;j<=12;j++)w.box('column',d+j*.121,1.436,.033,2.824,.049,0x494645,.128)
      for(const v of [.095,1.155,2.409,2.781])w.box('column',d,v,3.044,.068,.047,0x343639,.138)
    }else if((i%5+5)%5===2){
      w.box('steel',d,1.537,2.846,1.269,.074,0x655d54,.116)
      w.face('ad3',d,1.537,2.77,1.195,.158)
    }else w.face(name,d,1.675,1.628,.242,.063)
  })
}

function nameTile(b:Batch){
  return mosaic(b,'hoyt-bridge',1160,424,(p,w,h)=>{
    frame(p,w,h,[[0,'#83877c'],[26,'#a78358'],[38,'#c4a178'],[65,'#31335b']])
    const cream='#f8f0d6'
    p.fillStyle=cream;p.textAlign='center';p.textBaseline='middle'
    p.font='500 209px Arial, sans-serif'
    p.fillText('HOYT  ST',w/2,168,943)
    p.font='500 104px Arial, sans-serif'
    p.fillText('BRIDGE STREET',w/2,310,957)
    for(let i=0;i<20;i++){
      const x=78+i*52,y=45
      p.fillStyle='#f6deae';p.beginPath();p.ellipse(x,y,29,9,i%2?.361:-.361,0,Math.PI*2);p.fill()
    }
    for(const x of [46,w-46]){
      for(let i=0;i<7;i++){
        p.save();p.translate(x,79+i*39)
        p.fillStyle='#eee2b4'
        for(const k of [-1,1]){
          p.beginPath();p.ellipse(k*6,0,12,6,-k*.725,0,Math.PI*2);p.fill()
        }
        p.restore()
      }
      p.fillStyle='#535c63';p.fillRect(x-17,h-64,34,32)
      diamond(p,x,h-48,10,10,cream)
    }
  },11,'irt-')
}

function bridgeWall(w:Wall){
  const {ctx:{b,f,y},line}=w
  const name=nameTile(b)
  line(.001,.683,0xffe4cf,.023,ceramic(b,'marble'),1.2192)
  line(.683,y-f,0xfffcf1,.023,porcelain(b,true),1.8288)
  for(const h of [.682,2.547])line(h,h+.083,0x909896,.031,porcelain(b),.326)
  w.bays(13.716,(d,i,free)=>{
    if(!free)return
    if((d-w.ctx.deck.d)*w.ctx.north< -52){
      w.box('steel',d,1.173,1.685,2.345,.062,0x757871,.051)
      for(const k of [-1,1]){
        w.box('column',d+k*.396,1.132,.78,2.26,.067,0xc2bcae,.094)
        w.box('column',d+k*.091,1.067,.088,.183,.072,0x6b665f,.143)
      }
      return
    }
    if(i!==2){
      // Keep the tablet one half bay clear of the help point.
      const v=d+2.286*w.ctx.north
      w.face(name,v,2.151,2.671,.994,.043)
      for(const k of [-1,1])w.box('tile',v+k*1.397,2.491,.127,.183,.013,0x7a7970,.067)
    }else w.face('ad0',d,1.613,2.376,1.231,.047)
  })
}

export function hoytIRTWall(w:Wall){
  if(w.ctx.deck.uptown)bridgeWall(w)
  else mallWall(w)
}
