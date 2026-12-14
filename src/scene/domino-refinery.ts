import * as T from 'three'
import type {Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {type DominoBays,west} from './domino-bays.ts'

const brick=0x8e4934,red=0x99482f,stone=0xb29d87,dark=0x4a332d,iron=0x48575b
const oval=new T.CylinderGeometry(.48,.5,1,32)
const vaultGlass='Domino • barrel vault'
const brass='Domino • illuminated letters'
const radius=15.75,spring=53.2,cx=76.18

function masonry(b:Batch,bays:DominoBays){
  // The Filter House and the lower Pan & Finishing House share a
  // party wall. The primary chimney projects toward the East River.
  for(const [x,w,top,rows] of [[65.81,21.33,50.14,11],[86.17,21.23,37.87,8]]){
    bays.block('brick',x,168.21,4,top,w,76.14,7,23,rows)
    b.box('base',168.21,x,2.25,w+.19,3.76,76.46,dark)
    for(const [y,r,t,col] of [
      [6.41,.17,.76,dark],[15.44,.25,.39,brick],[15.87,.27,.3,stone],
      [top-9.12,.16,.53,red],[top-4.22,.18,.35,dark],[top-.56,.35,.53,red],[top-.14,.39,.26,stone]
    ])b.box('base',168.21,x,y,w+r*2,t,76.14+r*2,col)
    for(const j of [0,1,4,6,7])for(const side of [-1,1]){
      const mid=x+w*(j/7-.5)
      b.box('base',168.21+side*38.11,mid,(top+3)/2,j===0||j===7?.98:.37,top-3,.76,red)
    }
    for(const sign of [-1,1])for(const j of [0,2,5,8,11,12,15,18,21,23]){
      const n=130.14+76.14*j/23
      b.box('base',n,x+sign*w/2,(top+3)*.5,.72,top-3,j===0||j===23?1.2:.54,brick)
      b.box('base',n,x+sign*(w/2+.31),top-7.1,.37,13.68,.74,red)
    }
  }
  // Large southern opening and trussed iron lintel, facing the bridge.
  b.box('base',129.98,88.74,26.21,7.31,7.35,.34,0x232528)
  b.box('base',129.51,88.74,22.66,7.8,.59,1.45,iron)
  for(const side of [-1,1])b.rod('base',b.coord(129.1,88.74+side*2.81,22.4),
    b.coord(129.68,88.74+side*2.81,21),.15,iron,.27)

  const n=167.28,x=53.55
  b.box('base',n,54.19,30.92,7.06,54.1,8.59,brick)
  for(const h of [6.2,15.63,40.4,42.6,51.83,56.5,57.7]){
    b.box('base',n,54.11,h,7.24,.49,9.07,h===15.63?stone:red)
  }
  for(const sign of [-1,1])b.box('base',n+sign*3.94,50.81,30.98,.84,52.42,.77,red)
  b.place(oval,'base',n,x,70.9,4.8,27.78,7.97,brick)
  for(let i=0;i<14;i++){
    b.place(oval,'base',n,x,58.82+1.89*i,4.89-i*.014,.135,8.03-i*.015,dark)
  }
  b.place(oval,'base',n,x,84.43,4.89,.84,8.05,red)
  b.place(oval,'base',n,x,84.86,4.34,.07,7.33,0x352625)

  const tablet='Domino • Havemeyers'
  if(!b.kit.has(tablet)){
    const map=b.kit.keep(canvasMap(384,180,p=>{
      p.fillStyle='#753a2f';p.fillRect(0,0,384,180)
      p.fillStyle='#e8d6b1';p.textAlign='center';p.font='bold 57px Georgia,serif'
      p.fillText('HAVEMEYERS',192,76,369);p.fillText('& ELDER',192,144,338)
    }))
    b.kit.set(tablet,new T.MeshStandardMaterial({map,roughness:.86}))
  }
  b.face(tablet,n,50.57,53.79,6.38,2.91,west)
}

function glassRoof(b:Batch,bays:DominoBays){
  // New glass envelope fits inside the surviving 1880s masonry.
  if(!b.kit.has(vaultGlass))b.kit.set(vaultGlass,new T.MeshStandardMaterial({
    color:0x57828b,roughness:.21,metalness:.32,emissive:0xffcb96,emissiveIntensity:0
  }))
  const arch:T.Vector2[]=[],profile:[number,number][]=[]
  const curve=(i:number)=>Math.PI*i/32
  for(let i=0;i<=32;i++){
    const dx=-radius*Math.cos(curve(i)),h=radius*Math.sin(curve(i))
    profile.push([cx+dx,spring+h])
    arch.push(new T.Vector2(dx,h))
  }
  bays.block('glass',cx,168.21,36.74,spring,radius*2,67.75,15,30,4)
  b.sweep(vaultGlass,134.34,202.08,profile,0xffffff,1,9)
  const end=new T.ShapeGeometry(new T.Shape(arch))
  for(const side of [-1,1]){
    const n=168.21+side*33.88
    b.place(end,vaultGlass,n,cx,spring,1,1,1,0xffffff,side===1?Math.PI:0)
    for(let i=-7;i<=7;i++){
      const x=i*2.06,h=Math.sqrt(radius**2-x**2)
      b.box('base',n+side*.05,cx+x,spring+h/2,.11,h,.18,iron)
    }
    for(let i=0;i<5;i++){
      const h=i*3.1,w=2*Math.sqrt(radius**2-h**2)
      b.box('base',n+side*.11,cx,spring+h,w,.14,.17,iron)
    }
  }
  for(let i=0;i<=32;i+=2){
    const [x,h]=profile[i]
    b.box('base',168.21,x,h,.134,.16,67.93,iron)
  }
  for(let j=0;j<=20;j++){
    const n=134.22+67.98*j/20
    const major=j%5===0
    for(let i=0;i<32;i+=2){
      const [x0,y0]=profile[i],[x1,y1]=profile[i+2]
      const p=(x:number,y:number)=>b.coord(n,cx+(x-cx)*1.006,spring+(y-spring)*1.006)
      b.rod('base',p(x0,y0),p(x1,y1),major?.17:.065,major?0x9caaaa:iron,major?.34:.137)
    }
  }
}

function lettering(b:Batch){
  if(!b.kit.has(brass)){
    // Custom letter strokes in the dimensions of the west-facing
    // two-line installation. The gaps between glyphs reveal the roof.
    const map=b.kit.keep(canvasMap(1024,680,p=>{
      p.textAlign='center';p.lineJoin='round'
      p.translate(512,308)
      p.rotate(-.104)
      const line=(s:string,y:number,width:number)=>{
        p.lineWidth=18;p.strokeStyle='#703a14';p.strokeText(s,0,y,width)
        p.lineWidth=11;p.strokeStyle='#ec8a0c';p.strokeText(s,0,y,width)
        p.fillStyle='#ffcc42';p.fillText(s,0,y,width)
        p.strokeStyle='#ffdc56';p.lineWidth=3;p.strokeText(s,0,y,width)
      }
      p.font='bold italic 326px Georgia,serif';line('Domino',37,963)
      p.rotate(.104);p.translate(0,50);p.scale(1,.91)
      p.font='bold italic 243px Arial,sans-serif';line('SUGAR',265,933)
    }))
    b.kit.set(brass,new T.MeshStandardMaterial({
      map,emissiveMap:map,emissive:0xffcc64,alphaTest:.38,side:T.DoubleSide,roughness:.47
    }))
  }
  const n=147.71
  for(const h of [51.2,55.5,61.6])b.box('base',n,55.41,h,.17,.18,19.96,iron)
  for(let j=-2;j<=2;j++){
    const m=n+4.4*j
    b.box('base',m,55.54,56.51,.24,13.21,.25,iron)
    b.rod('base',b.coord(m,55.58,62.91),b.coord(m,61.22,49.19),.091,iron,.2)
  }
  b.face(brass,n,55.23,57.44,20.02,13.27,west)
  const sign=b.kit.material(brass) as T.MeshStandardMaterial
  const glass=b.kit.material(vaultGlass) as T.MeshStandardMaterial
  const roof=b.kit.material(vaultGlass,true) as T.MeshStandardMaterial
  return (night:number)=>{
    sign.emissiveIntensity=.41+night*2.48
    roof.emissiveIntensity=glass.emissiveIntensity=.076*night
  }
}

export function refinery(b:Batch,bays:DominoBays){
  masonry(b,bays)
  glassRoof(b,bays)
  return lettering(b)
}
