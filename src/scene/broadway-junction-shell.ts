import {MeshStandardMaterial} from 'three'
import {canarsieLevel} from '../nyc-broadway-junction.ts'
import {canvasMap} from './materials.ts'
import {HALF,random,type Batch} from './geometry.ts'
import {type Room,type Axis} from './hub-plan.ts'
import {at,balustrade,block,line,run,strip,type XY} from './hub-room.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {canopyGreen,white,red,type Plan} from './broadway-junction-plan.ts'

// Original leaded glass. Uneven concentric courses, curved dark came and
// irregular coloured pieces catch the light in the long transfer gallery.
export function window(b:Batch,variant:number){
  const key='bjt-jewel-'+variant
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(448,384,(p,w,h)=>{
      const palette=['#8c3129','#358086','#384996','#e2a338','#f0d778','#4b72bd','#455c46','#833e78','#e7733b']
      const rng=random(5131+214*variant)
      p.fillStyle='#1c273e';p.fillRect(0,0,w,h)
      p.translate(w*(.28+variant*.11),h*(.28+rng()*.34));p.rotate(variant*.71)
      p.strokeStyle='#181928';p.lineWidth=7;p.lineJoin='round'
      for(let j=0;j<8;j++){
        const n=5+j*2
        const angle=(i:number)=>i*Math.PI*2/n+.317*j
        const inner=j*56,outer=inner+57
        for(let i=0;i<n;i++){
          p.beginPath()
          p.arc(0,0,outer,angle(i),angle(i+1))
          p.arc(0,0,inner,angle(i+1)-.12,angle(i)-.12,true)
          p.closePath()
          p.fillStyle=palette[Math.floor(rng()*palette.length)]
          p.fill();p.stroke()
        }
      }
      p.lineWidth=16
      for(let i=0;i<3;i++){
        p.beginPath();p.moveTo(-500,-265+i*177)
        p.bezierCurveTo(-220,-440+i*211,110,120,396,-82+i*66);p.stroke()
      }
    }))
    b.kit.set(key,new MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,
      emissiveIntensity:.372,metalness:.12,roughness:.32,transparent:true,opacity:.891,depthWrite:false}))
  }
  return key
}

// A waist-high coloured panel, desk-height sill, paired row of glazing
// bars and ribbed exterior panels. The red east tower steps up a storey.
export function galleryWall(b:Batch,a:number,z:number,x:number,s:number,y:number,paint=white,jewels=false){
  const len=z-a
  if(len<.08)return
  const d=(a+z)*.5,base=.982,top=Math.min(y-.35,2.36),mid=(base+top)*.5
  const panel=exteriorSkin(b,'board'),inside=jewels?0x2e4365:0xa2734b
  for(const [p,q] of [[0,base],[top,y]]){
    b.box('column',d,x,(p+q)*.5,.137,q-p,len,inside)
    b.sweep(panel,a,z,[[x+s*.083,p],[x+s*.083,q]],paint,1.31)
  }
  for(const h of [base,top,y,.066]){
    b.box('steel',d,x,h,.248,.083,len+.054,h===.066?0x3c342e:white)
  }
  b.box('column',d,x,-.26,.261,.521,len,canopyGreen)
  b.pipe('steel',a,z,x-s*.131,.871,.028,0xbfbab0)
  const cells=Math.max(1,Math.round(len/1.486)),stride=len/cells
  b.box('glass',d,x,mid,.022,top-base,len,0x94c1cb)
  for(let i=0;i<=cells;i++){
    const u=a+i*stride
    b.box('steel',u,x,mid,.193,top-base,.073,0x363f46)
    if(i%4===0)b.box('column',u,x-s*.107,y/2,.128,y,.159,0x3c443d)
    if(jewels&&i<cells&&i%4!==1){
      const pane=window(b,(i+(s>0?1:0))%4)
      for(const k of [-1,1])b.face(pane,u+stride*.5,x+k*.025,mid,stride-.062,top-base-.052,k*HALF)
    }
  }
}

export function partition(state:Plan,b:Batch,a:XY,z:XY,y:number,paint=red,h=canarsieLevel){
  line(state,b,a,z,h,len=>galleryWall(b,0,len,0,1,y,paint))
}

// The staircase landings are bounded by the same rectangles used by the
// renderer and walking tests. A return at the low end closes the void.
export function railWell(state:Plan,b:Batch,q:Room,sign:number,paint:number){
  const {a,z,l,r,axis}=q
  block(state,q,.242)
  run(state,b,axis,()=>{
    const end=sign>0?a:z
    for(const x of [l,r]){
      balustrade(b,a,z,x,0)
      b.box('column',(a+z)/2,x,-.084,.134,.253,z-a,paint)
    }
    for(const h of [.146,.492,.773,1.098])b.box('steel',end,(l+r)/2,h,r-l,.047,.054,0xbdbcb2)
  })
}

export function joists(b:Batch,a:number,z:number,w:number,y:number,tone:number,wide=false){
  const n=Math.ceil((z-a)/3.048)
  for(let i=0;i<n;i++){
    const d=a+(z-a)*(i+.5)/n
    b.box('column',d,0,y-.113,w,.226,.135,tone)
    b.box('steel',d,0,y-.222,w,.033,.259,tone)
  }
  for(const x of wide?[-w*.39,0,w*.39]:[-w*.341,w*.341])strip(b,a,z,x,y-.243,true)
}
export const cap=(state:Plan,b:Batch,q:Axis,d:number,l:number,r:number,y:number,c:number)=>
  partition(state,b,at(q,d,l),at(q,d,r),y,c)

