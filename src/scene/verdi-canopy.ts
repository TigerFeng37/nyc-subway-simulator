// Original interwoven glass and steel for the Verdi Square pavilion.
// The score-like knots are offset across the barrel. Eight panes per
// bay continue around the vault, including the narrow edge lights.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {bronze,north,patina} from './verdi-plan.ts'
import {cornerRivet} from './verdi-finish.ts'
import {pendant} from './verdi-house.ts'

const {a,z}=north,bays=14,pitch=(z-a)/bays,mid=(a+z)/2
export const radius=2.873,spring=5.947
const arcH=1.686,iron=0x233e37
const arc=(u:number)=>spring+arcH*Math.sqrt(Math.max(0,1-u*u))
export const crown=(x:number)=>arc(x/radius)

export function skylight(b:Batch,lace:boolean){
  const key=lace?'verdi-weave':'verdi-old-glass'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(768,768,(p,w,h)=>{
    const rng=random(721)
    p.fillStyle=lace?'#d9e4db78':'#e5e5d694';p.fillRect(0,0,w,h)
    if(lace){
      // Alternate which strand catches the light at each crossing.
      // Dark seams between the pieces make the curves visible from
      // the stair landing even against the sunlit sky.
      for(let row=0;row<2;row++)for(let col=0;col<4;col++){
        const x=96+col*192,y=192+row*384
        for(let s=0;s<2;s++){
          const k=(s+col+row)%2?1:-1
          p.beginPath()
          for(let j=0;j<=108;j++){
            const u=j/108,angle=u*4*PI
            p.lineTo(x+k*(44*Math.sin(angle)-19*Math.sin(2*angle)),y-192+u*384)
          }
          for(const [i,c] of ['#475b54d6','#faf4dfed','#b5c2b6ed'].entries()){
            p.lineWidth=15-i*5;p.strokeStyle=c;p.stroke()
          }
        }
        p.save();p.translate(x,y+(row===0?1:-1)*[0,96,-96,0][col])
        for(let k=0;k<4;k++){
          p.rotate(HALF);p.beginPath();p.ellipse(0,-30,19,34,.32,0,PI*2)
          p.lineWidth=11;p.strokeStyle='#586e63de';p.stroke()
          p.lineWidth=6;p.strokeStyle='#ede9d5eb';p.stroke()
        }
        p.restore()
      }
    }
    const spacing=lace?7:24
    for(let x=0;x<w;x+=spacing)for(let y=0;y<h;y+=spacing){
      p.fillStyle=rng()>.4?'#fff7d421':'#92957717'
      p.fillRect(x+.5,y+.6,spacing-.6,spacing-.7)
      p.fillStyle=lace?'#44778553':'#39403320'
      p.fillRect(x,y,spacing,.6);p.fillRect(x,y,.5,spacing)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),transparent:true,depthWrite:false,
    roughness:.34,metalness:.072,emissiveMap:map,emissive:0xe5e7d9,emissiveIntensity:lace?.43:.31}))
  return key
}

function pierced(b:Batch){
  const key='verdi-drilled-girder'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(144,96,(p,w,h)=>{
    p.fillStyle='#fff';p.fillRect(0,0,w,h)
    p.globalCompositeOperation='destination-out'
    p.beginPath();p.arc(w/2,h/2,27,0,PI*2);p.fill()
  })
  map.wrapS=map.wrapT=RepeatWrapping
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.4,alphaTest:.43}))
  return key
}

// A web of crossed tension rods held by one circular hub at each bay.
function web(b:Batch,d:number,k:number){
  const x=k*radius,h=4.331
  b.rod('paint',b.coord(d,x-.052,h),b.coord(d,x+.052,h),.143,patina)
  for(const i of [-1,1])for(const j of [-1,1]){
    const point=(p:number)=>b.coord(d+i*.942*p,x,h+j*.549*p)
    b.rod('column',point(.095),point(1),.019,patina)
    b.rod('steel',point(.704),point(.934),.032,bronze)
    b.box('column',d+i*.914,x,h+j*.552,.107,.118,.153,patina)
    cornerRivet(b,d+i*.919,x-k*.066,h+j*.545,-k)
  }
}

export function canopy(b:Batch){
  const glass=skylight(b,true),webbing=pierced(b)
  const rib=(u:number)=>[radius*Math.cos(PI*u),spring+arcH*Math.sin(PI*u)]
  // Segmented bowed glass. UV axes are arc length and the distance
  // along Broadway, so neither side gets stretched at the springing.
  for(let j=0;j<8;j++){
    const [x,y]=rib(j/8),[u,h]=rib((j+1)/8)
    b.ribbon(glass,0xf4f4e9,1,(t,k)=>[b.coord(a+t*(z-a),k?u:x,k?h:y),(j+k)/4,t*bays/2])
    b.box('column',mid,x,y,.057,.101,z-a,patina,0,0,PI*j/8-HALF)
  }
  for(let j=0;j<=bays;j++){
    const d=a+j*pitch,height=(t:number)=>spring+arcH*Math.sin(t*PI)
    b.ribbon(webbing,iron,32,(t,k)=>{
      const x=radius*Math.cos(PI*t)
      return [b.coord(d,x,height(t)-.32*k-.03),t*14,k]
    })
    for(const y of [.043,.351]){
      b.ribbon('column',patina,32,(t,k)=>
        [b.coord(d+.145*(k-.5),radius*Math.cos(PI*t),height(t)-y),t,k])
    }
    if(j%2===0){
      b.ribbon(webbing,iron,1,(t,k)=>[b.coord(d,(2*t-1)*radius,5.068+.299*k),t*12,k])
      for(const y of [5.052,5.384])b.box('column',d,0,y,2*radius,.042,.139,patina)
    }
    for(const k of [-1,1]){
      const x=k*radius
      b.box('column',d,x,4.829,.149,2.309,.128,patina)
      if(j<bays)web(b,d+pitch/2,k)
      if(j%2===1){
        b.rod('column',b.coord(d,x,5.021),b.coord(d,x-k*.426,5.021),.035,bronze)
        b.pole('steel',d,x-k*.414,4.862,.026,.308,bronze)
        pendant(b,d,x-k*.414,4.539)
      }
    }
  }
  for(const k of [-1,1]){
    const x=k*radius
    for(const h of [3.601,3.771,4.936,5.014,spring]){
      b.box('column',mid,x,h,.198,.134,z-a+.067,patina)
      b.box('paint',mid,x,h-.078,.242,.032,z-a+.067,bronze)
    }
    b.sweep('glass',a,z,[[x,5.042],[x,spring]],0xd8dad2)
    b.box('base',mid,x+k*.121,4.316,.064,1.243,z-a,0xbcb6a6)
    b.box('column',mid,x-k*.181,3.646,.192,.133,z-a,iron)
    for(let j=0;j<bays;j++)for(const side of [-1,1]){
      b.box('lamp',a+(j+.5)*pitch,x-k*.18+side*.044,3.567,.062,.041,pitch-.092,0xfff2d9)
    }
  }
}
