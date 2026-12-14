import * as T from 'three'
import {PI,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'

type Ink=CanvasRenderingContext2D
type Parking='no-parking'|'meter'|'no-standing'
const white='#fffef4',red='#c81727',green='#00643e',inch=.0254
const corners=Array.from({length:8},(_,i)=>{
  const angle=(i+.5)*PI/4,r=.5/Math.cos(PI/8)
  return new T.Vector2(Math.cos(angle)*r,Math.sin(angle)*r)
})

function rounded(x:number,y:number){
  const s=new T.Shape()
  s.moveTo(-.5+x,-.5)
  s.lineTo(.5-x,-.5);s.quadraticCurveTo(.5,-.5,.5,-.5+y)
  s.lineTo(.5,.5-y);s.quadraticCurveTo(.5,.5,.5-x,.5)
  s.lineTo(-.5+x,.5);s.quadraticCurveTo(-.5,.5,-.5,.5-y)
  s.lineTo(-.5,-.5+y);s.quadraticCurveTo(-.5,-.5,-.5+x,-.5)
  return s
}

// Keep the post axis at the instance origin. Even on curves and slopes the
// metal back, rim and painted face share a single transform and draw call.
// The last eighth of the sheet is bare metal for the return and the back.
const front=7/8
function plate(shape:T.Shape,twoSided=false){
  const g=new T.ExtrudeGeometry(shape,{depth:twoSided?.006:.009,bevelEnabled:false,curveSegments:3})
  const {position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)+.5,v=p.getY(i)+.5
    const back=twoSided&&n.getZ(i)<-.5
    uv.setXY(i,back?(1-u)*front:n.getZ(i)>.5?u*front:front+(.25+.5*u)*(1-front),v)
  }
  return twoSided?g.translate(.5,0,-.003):g.translate(0,0,.114)
}
const blade=plate(rounded(.004,.013),true),stop=plate(new T.Shape(corners)),oneWay=plate(rounded(.035,.105))

function artwork(b:Batch,key:string,w:number,h:number,draw:(p:Ink)=>void){
  if(b.kit.has(key))return
  const map=b.kit.keep(canvasMap(Math.round(w/front),h,(p,total)=>{
    draw(p)
    p.fillStyle='#a6a69e';p.fillRect(w,0,total-w,h)
  }))
  b.kit.set(key,new T.MeshStandardMaterial({map,roughness:.48,emissiveMap:map,emissive:0x676965}))
  b.kit.material(key).side=T.FrontSide
}

// Draw on an inch grid. The bundled condensed typeface has a .70 em cap height.
function lettering(p:Ink,text:string,x:number,baseline:number,cap:number,width:number,color=white){
  p.save()
  p.font='600 '+cap*24/.7+'px "Barlow Condensed",Arial,sans-serif'
  p.textAlign='center';p.textBaseline='alphabetic';p.fillStyle=color
  p.letterSpacing=cap*(cap===4||cap===2?4.8:1.6)+'px'
  p.fillText(text,x*24,baseline*24,width*24)
  p.restore()
}
function bolt(p:Ink,x:number,y:number,r:number){
  p.fillStyle='#4e4d46'
  p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()
  p.fillStyle='#ddd9ce'
  p.beginPath();p.arc(x,y-r*.21,r*.73,0,2*PI);p.fill()
}

function mount(b:Batch,shape:T.BufferGeometry,key:string,d:number,x:number,y:number,yaw:number,
  width:number,height:number,spacing:number,mast=false){
  const depth=mast?1:.5
  for(const k of [-1,1])b.box('steel',d,x,y+spacing*k,.103,.041,.234*depth,0x87867b,yaw)
  b.place(shape,key,d,x,y,width*inch,height*inch,depth,0xffffff,yaw)
}

// NYC DOT SG-124 A–D (City Record 84120MBTP370, pp. 50–53).
// Short names have a raised abbreviation. On longer names the street
// type is written out under the name, clear of any descending letters.
const types:Record<string,string>={St:'Street',Av:'Avenue',Blvd:'Boulevard',Rd:'Road',Pl:'Place',
  Pkwy:'Parkway',Dr:'Drive',Ln:'Lane',Ter:'Terrace',Hwy:'Highway',Expy:'Expressway',Cir:'Circle'}
function bladeLayout(label:string){
  const words=label.split(' '),end=words.at(-1)!
  const suffix=types[end]&&words.length>1?words.pop()!:''
  const name=words.join(' ')
  if(suffix&&(name.length>8||suffix.length>2&&name.length>5)){
    return {size:name.length<=8?30:36,name,below:types[suffix]}
  }
  if(name.length>11&&words.length>1){
    const spaces=[...label.matchAll(/ /g)].map(m=>m.index)
    const split=spaces.sort((a,z)=>Math.abs(a-label.length/2)-Math.abs(z-label.length/2))[0]
    return {size:36,name:label.slice(0,split),below:label.slice(split+1)}
  }
  const size=name.length<=3&&suffix.length<=2?24:name.length<=5?30:36
  return {size,name,suffix}
}

export function streetBlade(b:Batch,d:number,x:number,y:number,yaw:number,street:string,radius=.0365){
  const label=street.trim().replace(/ +/g,' ').replace(/ (Ave|Avenue)$/,' Av').replace(/ Street$/,' St')
  const key='cross-street-'+label,{size,name,suffix,below}=bladeLayout(label)
  b.ownSign(key)
  artwork(b,key,size*24,9*24,p=>{
    p.fillStyle='#afb2ab';p.fillRect(0,0,size*24,216)
    p.fillStyle=green;p.fillRect(0,3,size*24,210)
    if(below){
      lettering(p,name,size/2,4.9,4,size-3)
      const right=/[gjpqy]/.test(name)
      lettering(p,below,right?size*.72:size/2,8.2,2,right?size*.46:size-3)
    }else if(suffix){
      const small=1.95*suffix.length,gap=3.2,cap=name.length===8?5.5:6
      const large=Math.min(size-3-small-gap,name.length*3.45)
      lettering(p,name,(size-small-gap)/2,4.5+cap/2,cap,large)
      lettering(p,suffix,(size+large+gap)/2,4.5,.6*cap,small)
    }else lettering(p,name,size/2,7.5,6,size-3)
    for(const edge of [18,size*24-18])for(const h of [18,108,198]){
      p.fillStyle='#122923';p.beginPath();p.arc(edge,h,4,0,2*PI);p.fill()
    }
  })
  // SG-213/215: one double-sided extrusion projecting from a three-bolt
  // end bracket with two bands. Keep every part in the same post frame.
  const angle=b.frame(d).yaw+yaw,origin=b.coord(d,x,y)
  const along=new T.Vector3(Math.cos(angle),0,-Math.sin(angle))
  for(const k of [-1,1])b.pole('steel',d,x,y+k*.082,radius+.005,.019,0xb2b6b0)
  const bracket=origin.clone().addScaledVector(along,radius+.022)
  b.block('steel',bracket.x,bracket.y,bracket.z,.059,.229,.028,0x929991,angle)
  const through=new T.Vector3(Math.sin(angle),0,Math.cos(angle))
  for(const k of [-1,0,1]){
    const bolt=bracket.clone().addScaledVector(along,.009)
    bolt.y+=k*.095
    b.rod('steel',bolt.clone().addScaledVector(through,-.02),bolt.addScaledVector(through,.02),.0095,0xcbd1ce)
  }
  const start=origin.addScaledVector(along,radius+.012)
  const matrix=new T.Matrix4().makeRotationY(angle).setPosition(start).scale(new T.Vector3(size*inch,9*inch,1))
  b.add(blade,key,matrix,0xffffff)
}

export function stopPlate(b:Batch,d:number,x:number,y:number,yaw:number){
  const key='street-stop'
  artwork(b,key,720,720,p=>{
    p.fillStyle=red;p.fillRect(0,0,720,720)
    p.strokeStyle=white;p.lineWidth=24;p.lineJoin='round'
    p.beginPath()
    for(const v of corners)p.lineTo(360+672*v.x,360+672*v.y)
    p.closePath();p.stroke()
    lettering(p,'STOP',15,20,10,25)
    for(const h of [84,636])bolt(p,360,h,7)
  })
  mount(b,stop,key,d,x,y,yaw,30,30,.29)
}

export function oneWayPlate(b:Batch,d:number,x:number,y:number,yaw:number,direction:number,mast:boolean){
  const key=direction>0?'street-one-way-right':'street-one-way-left'
  artwork(b,key,864,288,p=>{
    p.fillStyle=white;p.fillRect(0,0,864,288)
    p.fillStyle='#151719';p.beginPath();p.roundRect(10,10,844,268,21);p.fill()
    p.fillStyle=white;p.beginPath()
    for(const [u,v] of [[34,57],[694,57],[694,24],[834,144],[694,264],[694,231],[34,231]])
      p.lineTo(direction>0?u:864-u,v)
    p.fill()
    lettering(p,'ONE WAY',18-direction*2.8,8.55,5.1,25.5,'#151719')
    for(const h of [32,256])bolt(p,432,h,7)
  })
  mount(b,oneWay,key,d,x,y,yaw,36,12,.117,mast)
}

// NYC DOT Parking Regulations Sign Legend, pp. 1–2. Recreate the three
// example panels on a 30 px/in grid. The hours are illustrative.
const parking=plate(rounded(1/36,1/24)),metered=plate(rounded(1/36,1/36))
function parkingLegend(p:Ink,kind:Parking,h:number){
  const meter=kind==='meter',standing=kind==='no-standing'
  const color=meter?'#005345':'#c51b27',ink=standing?white:color
  const code=meter?'PS-65C':standing?'PS-1G':'PS-151B'
  p.fillStyle=white;p.fillRect(0,0,540,h)
  p.fillStyle=p.strokeStyle=color;p.lineWidth=11
  p.beginPath();p.roundRect(16,16,508,h-32,7);p.stroke()
  if(standing)p.fill()
  else p.fillRect(16,16,158,162)
  // Use the bundled condensed face for Highway-style mixed case lettering.
  p.textAlign='left';p.textBaseline='alphabetic'
  const line=(text:string,x:number,y:number,size:number,width:number,fill=ink)=>{
    p.font='600 '+size+'px "Barlow Condensed",Arial,sans-serif'
    p.fillStyle=fill;p.fillText(text,x,y,width)
  }
  if(meter){
    line('2',54,157,179,81,white)
    line('hour',196,74,52,96);line('metered',196,122,52,180);line('parking',196,170,52,161)
    line('8am - 7pm',42,275,62,251);line('Except Sunday',42,337,62,350)
  }else if(standing){
    line('NO STANDING',41,100,82,405);line('Anytime',41,180,82,252)
  }else{
    line('Tuesday',193,90,56,164);line('8am - 11am',193,155,56,232)
    // The diagonal through the P is a sanitation broom.
    p.strokeStyle=white;p.lineWidth=12
    p.beginPath();p.arc(95,99,58,0,2*PI);p.stroke()
    p.beginPath();p.moveTo(71,138);p.lineTo(71,65);p.lineTo(97,65)
    p.bezierCurveTo(123,65,123,99,97,99);p.lineTo(71,99);p.stroke()
    p.save();p.translate(113,118);p.rotate(-PI/4)
    p.fillStyle=color;p.fillRect(-6,-80,12,80)
    p.fillStyle=white;p.fillRect(-4,-82,8,82);p.fillRect(-23,-3,46,10)
    for(let x=-23;x<23;x+=3)p.fillRect(x,7,2,5)
    p.restore()
  }
  const y=h-84
  p.fillStyle=ink;p.fillRect(70,y-11,300,22)
  for(const k of [-1,1]){
    p.beginPath();p.moveTo(220+k*180,y)
    p.lineTo(220+k*134,y-30);p.lineTo(220+k*144,y)
    p.lineTo(220+k*134,y+30);p.fill()
  }
  // Pre-punched channels along the perimeter and the shop's ID line.
  const holes=meter?[180,270,360]:[90,180,360,450]
  for(const edge of [16,h-16])for(const x of holes)bolt(p,x,edge,6)
  for(const edge of [16,524])for(const v of meter?[180,360]:[90,180,270])bolt(p,edge,v,6)
  line('Dept of Transportation',34,h-2,10,156,color);line(code,476,h-2,10,44,color)
}

export function parkingPlate(b:Batch,d:number,x:number,y:number,yaw:number,kind:Parking){
  const key='street-'+kind,meter=kind==='meter',inches=meter?18:12
  artwork(b,key,540,inches*30,p=>parkingLegend(p,kind,inches*30))
  mount(b,meter?metered:parking,key,d,x,y,yaw,18,inches,(inches/2-1)*inch)
}
