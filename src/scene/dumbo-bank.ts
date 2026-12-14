// Topography from the Empire Fulton Ferry landing to the Manhattan
// Bridge. Keep the irregular rock armour and sandstone seats separate
// from the fine-grained pebble pocket below the Main Street lawn.
import * as T from 'three'
import {type Batch,random,tint} from './geometry.ts'
import {mix} from '../lines.ts'
import shore from '../data/nyc-hydrography.json' with {type:'json'}

type Point=[x:number,z:number,y?:number]
const rock=new T.IcosahedronGeometry(1,0)
const o=new T.Object3D()
const edge=shore.manhattan.find(([p])=>p.includes(-3662)&&p.includes(958))![0]
export function dumboShore(x:number,z:number){return x> -366.3&&x<95.8&&z>3325&&z<3405+.48*Math.max(120,-x)}
export function parkGround(x:number,z:number){
  return x> -366&&x<96&&z>3322&&z<(x< -286?3484:x< -52?3469:3473)
}
export function parkBuilding(x:number,z:number){
  return x> -224&&x< -177&&z>3384&&z<3424||x> -37&&x<26&&z>3420&&z<3462
}

function border(l:number,r:number){
  const pts:Point[]=[]
  for(let i=edge.indexOf(Math.round(l*10));i>=0&&i<edge.length;i+=2){
    pts.push([edge[i]*.1,edge[i+1]*.1])
    if(edge[i]===Math.round(r*10))break
  }
  return pts
}

// In plan vertices are [east, south, optional spot height]. Triangulating
// the actual boundary prevents slabs extending out across the cove.
export function patch(b:Batch,p:Point[],y:number,color:number,key='bed',label=''){
  const geometry=new T.BufferGeometry(),rgb=new T.Color(color)
  const index=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
  geometry.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z,h])=>[x,h??y,z]),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x*.23,(z-3412)*.23]),2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(p.flatMap(()=>rgb.toArray()),3))
  geometry.setIndex(index.flatMap(([i,j,k])=>[i,k,j]))
  geometry.computeVertexNormals()
  const mesh=b.ownMesh(geometry,b.kit.material(key,true))
  mesh.name=label
}

function beach(b:Batch){
  const rng=random(1908)
  // The gravel beach lies between the two stone arms of the cove.
  patch(b,[[-58,3418,.021],[-55,3414,.04],[-48,3411,.04],[-38,3403,.03],[-34,3398,.011],
    [-29,3398,1.31],[-30,3413,1.71],[-35,3419,1.57],[-51,3423,1.42]],1,0xd9c299,'bed','Pebble Beach')
  const at=(a:number,r:number)=>new T.Vector2(-66.09+r*Math.cos(a),3388.22+r*Math.sin(a))
  // Long curved granite seats rising to the path.
  for(let i=0;i<5;i++){
    const rad=33.56+i*.873
    for(let j=0;j<13;j++){
      const a=.108+j*.069,p=at(a,rad)
      b.block('cement',p.x,1.111+.279*i,p.y,.963,.52,rad*.069+.018,
        tint(0xa49b8b,.83+.23*rng()),-a)
      const q=at(a,rad-.466)
      b.block('base',q.x,1.067+.279*i,q.y,.034,.184,rad*.069+.018,0x544f49,-a)
    }
  }
  for(let i=0;i<178;i++){
    const f=rng(),v=rng(),r=.055+rng()*.119
    const x=-56+22*f+v*3.75,z=3416.6-17*f+v*5.54
    o.scale.set(r*1.59,r*.67,r)
    o.position.set(x,.12+v*.831,z)
    o.rotation.set(.5*rng(),6.283*rng(),.56*rng())
    o.updateMatrix()
    b.add(rock,'base',o.matrix,tint(0xb2a38c,.49+.768*rng()))
  }
}

function riprap(b:Batch,pts:Point[],height:number,width:number){
  const rng=random(2034+Math.round(pts[0][0]))
  for(let j=1;j<pts.length;j++){
    const [x,z]=pts[j-1],[a,c]=pts[j],dx=a-x,dz=c-z
    const len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len
    patch(b,[[x+dz*.03,z-dx*.03,-.38],[a+dz*.03,c-dx*.03,-.38],
      [a+nx*width,c+nz*width,height],[x+nx*width,z+nz*width,height]],0,0x756e60)
    for(let t=0;t<1;t+=1.19/len)for(let n=0;n<5;n++){
      const u=t+(rng()-.34)*.903/len,v=(n+rng())*.196
      const r=.64+rng()*.859
      const h=height*v-.115
      o.scale.set(r,.45+rng()*.545,r*(.83+rng()*.51))
      o.position.set(x+dx*u+nx*width*v,h,z+dz*u+nz*width*v)
      o.rotation.set(.84*rng(),rng()*6.28,.73*rng())
      o.updateMatrix()
      const color=rng()>.44?0x9f9586:0x888578
      b.add(rock,'base',o.matrix,tint(color,(.63+.53*rng())*mix(.42,1,Math.min(1,v*2))))
    }
  }
}

export function parapet(b:Batch,line:Point[],y:number,wall=true){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,c]=line[i],dx=a-x,dz=c-z,angle=Math.atan2(dx,dz)
    const len=Math.hypot(dx,dz),mx=x+dx*.5,mz=z+dz*.5
    if(wall){
      b.block('cement',mx,y*.5-.6,mz,.627,y+1.2,len+.22,0x756e62,angle)
      b.block('base',mx,.049,mz,.659,.89,len+.24,0x484943,angle)
      b.block('cement',mx,y-.038,mz,.838,.266,len+.17,0xb4a99a,angle)
    }
    for(const h of [.194,.47,.75,1.097])b.block('paint',mx,y+h,mz,.071,h>1?.095:.031,len+.06,0x525b5e,angle)
    const count=Math.ceil(len/2.08)
    for(let j=0;j<count;j++){
      const f=j/count
      b.block('paint',x+f*dx,y+.58,z+f*dz,.109,1.156,.099,0x464f51,angle)
    }
  }
}

export function banks(b:Batch){
  patch(b,[...border(-366.2,-318.3),[-302.8,3392.5],[-286,3457],[-317,3462],[-364,3411]],2.27,0x948e84)
  parapet(b,border(-366.2,-318.3),2.27)
  patch(b,[...border(-305.9,-179.9),[-180,3404],[-169,3424],[-147,3444],[-138,3457,2.05],
    [-194,3456,2.05],[-212,3459,2.5],[-293,3463,2.5],[-318,3401]],2.782,0xc4b6a0)
  patch(b,[[-320,3399],[-305,3392],[-284,3434],[-287,3463],[-317,3453]],2.52,0xa1998c)
  patch(b,[[-285,3455,2.49],[-209,3452,2.45],[-189,3445],[-142,3446],[-82,3452.4],[-78,3441],
    [-65,3432],[-35,3459],[-28,3529],[-282,3527,2.47]],2.05,0xa39988)
  patch(b,[[-207,3454],[-161,3446],[-132,3449],[-82,3452],[-66,3441],[-62,3468],[-207,3470]],
    2.073,0xb1a18c)
  const east:Point[]=[[-179.9,3403],[-169.6,3417.1],[-155.4,3436.9],[-144.6,3442.6],[-126.8,3447.8]]
  riprap(b,east,2.24,6.4)
  riprap(b,border(-82.2,-56.3),1.86,4.1)
  riprap(b,border(-35.2,95.8),2.17,6.63)
  patch(b,[[-77,3450],[-69,3423,1.14],[-55,3418,1.19],[-39,3414,1.22],[-31,3403,1.37],
    [-28,3385],[-32,3377],[-18,3355],[-10,3348],[16,3355],[28,3353],[57,3380],[96,3393],
    [93,3477],[34,3473],[-65,3465]],2.25,0x9d998b)
  parapet(b,border(-126.8,-82.2),2.038)
  // Timber walk and steps at the point by the carousel.
  const pier:Point[]=[...border(-305.9,-179.9),[-180,3404]]
  parapet(b,pier,2.787)
  patch(b,[...pier,[-183.3,3405],[-183.4,3384],[-285,3385],[-300,3394]],2.813,0xb69b7e)
  for(let i=0;i<217;i++){
    const x=-287.22+i*.475
    b.block('base',x,2.814,3382.03,.029,.018,4.383,0x78624d)
  }
  for(let i=0;i<4;i++)b.block('cement',-200,2.784+i*.026,3384.32+.362*i,31.97,.135,.385,0xc4bdac)
  beach(b)
}
