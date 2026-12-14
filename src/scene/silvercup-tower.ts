// Railway buildings and surviving transverse steel over the Queens end
// of the bridge. Coordinates are in the same survey frame as the ramps.
import * as T from 'three'
import {type Batch,random,tint} from './geometry.ts'

const sides=[-1,1],green=0x43594f,flange=0x627369,rust=0x55483f

export function plazaTower(b:Batch,broadway:boolean){
  // The two smoothed railway alignments diverge more slowly than the
  // surveyed rails. Fit the narrower house between the four real paths.
  const cx=93.37,cz=132.6,yaw=-.04
  const half=3.14,end=8.23,eave=26.42,ridge=28.78
  const c=Math.cos(yaw),s=Math.sin(yaw),rng=random(7187)
  const point=(x:number,y:number,z:number)=>new T.Vector3(cx+c*x+s*z,y,cz+c*z-s*x)
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:number|T.Color)=>{
    const p=point(x,y,z)
    b.block('base',p.x,y,p.z,w,h,d,color,yaw)
  }
  const lamp=b.kit.has('cityLamp')?'cityLamp':'light'
  const window=(x:number,y:number,z:number,w:number,d:number,lit:boolean)=>{
    const p=point(x,y,z),glass=b.kit.has('silvercup-sashes')?'silvercup-sashes':'base'
    b.block(glass,p.x,y,p.z,w,1.53,d,tint(0x667c8f,.72+rng()*.68),yaw)
    if(lit)b.block(lamp,p.x,y+.41,p.z,w*1.03,.054,d*1.03,0xac9879,yaw)
  }
  const seam=(p:T.Vector3,q:T.Vector3,r:number,col:number)=>b.rod('base',p,q,r,col,r*2)
  // The two floors sit on deep girders above the roadway. The hip
  // pitches to a short ridge between the two elevated lines.
  box(0,17.45,0,half*2,.99,end*2,green)
  box(0,18.03,0,half*2+.12,.23,end*2+.15,flange)
  box(0,22,0,2*half-.56,8,2*end-.61,0x9b8170)
  for(const y of [18.22,21.51,22.13,25.68]){
    box(0,y,0,2*half-.31,.22,2*end-.33,0x796251)
    box(0,y+.11,0,2*half-.28,.088,2*end-.29,0xc4ad95)
  }
  for(const side of sides){
    box(side*(half-.45),17.5,0,.42,1.3,2*end+.19,green)
    box(side*(half-.45),16.9,0,.58,.1,2*end+.2,flange)
    for(let i=-4;i<=4;i++)box(side*(half-.2),17.48,i*1.93,.15,1.09,.1,flange)
    for(let i=-3;i<=3;i++){
      const x=side*(half-.26),z=i*2.16
      box(x,23.89,z,.066,1.78,1.72,0x453f39)
      window(x+side*.049,23.88,z,.051,1.54,i%3===0)
      box(x+side*.076,23.89,z,.065,1.6,.071,0xb8a687)
      box(x+side*.07,24.31,z,.068,.077,1.61,0xa99c88)
      box(x+side*.11,22.98,z,.224,.095,1.88,0xb4a495)
      box(x,21.89,z+1.05,.115,7.45,.23,0xaf9182)
      if(i%2===0){
        box(x,19.87,z,.092,1.33,1.48,0x3d3936)
        for(let j=0;j<8;j++)box(x+side*.06,19.3+j*.16,z,.066,.067,1.38,0x79736b)
      }
    }
    const z=side*(end-.28)
    for(const x of [-1.32,1.32]){
      box(x,23.9,z,1.92,1.7,.17,0x4c423c)
      window(x,23.9,z+side*.1,1.74,.085,x>0)
      box(x,23.9,z+side*.18,.076,1.6,.054,0xb2a595)
      box(x,24.3,z+side*.17,1.84,.073,.066,0xb2a595)
      box(x,23,z+side*.15,2.04,.13,.22,0xc1aa91)
    }
    box(0,19.91,z,2.44,3.47,.072,0x423d37)
    box(0,19.87,z+side*.04,2.29,3.31,.08,0x646363)
    box(0,19.91,z+side*.09,.082,3.36,.08,0x343536)
    box(0,21.81,z+side*.41,3.19,.15,1.1,0x6e5447)
    for(const k of sides){
      box(k*(half-.48),21.94,z,.41,7.51,.27,0xb09a83)
      box(k*(half-.62),22.04,z+side*.195,.113,7.74,.12,0x6a574c)
    }
  }
  // Landings and access rails are supported on the same bents as the
  // tower. On the Flushing alignment one leg sits on the road median.
  for(const offset of [-5.3,4.9]){
    const z=cz+offset
    const left=89.97,right=95.58
    const x=(left+right)/2
    b.block('base',x,16.56,z,right-left+1.8,.91,.9,green)
    b.block('base',x,16.09,z,right-left+2,.14,1.1,flange)
    for(const u of broadway?[left,right]:[92.68+.05*offset]){
      b.block('base',u,9.2,z,.54,14.55,.6,green)
      b.block('base',u,15.9,z,.92,.93,.92,flange)
    }
  }
  box(0,18.04,end+1.02,2*half,.3,2.27,green)
  box(0,18.22,end+1.02,2*half+.09,.084,2.27,flange)
  for(const side of sides){
    const x=side*(half+1.31)*.5,w=half-1.31
    for(const y of [18.35,18.89,19.51]){
      box(x,y,end+2.12,w,.077,.077,flange)
      box(side*(half-.1),y,end+1.02,.075,.076,2.19,flange)
    }
    for(let j=0;j<=5;j++)box(side*(1.31+j*w*.196),18.91,end+2.12,.081,1.33,.077,green)
    for(const x of [side*1.24,side*2.93])
      seam(point(x,16.82,end-.25),point(x,17.9,end+1.91),.114,green)
    for(const x of [side*.48,side*.6])box(x,20.15,end-.108,.038,.45,.067,0xad9e7b)
    box(side*.58,20.67,end-.103,.74,.79,.056,0x2f3b42)
  }
  box(0,18.08,end+6.37,2.48,.31,8.54,green)
  for(const side of sides){
    for(let j=0;j<=6;j++)box(side*1.22,18.89,end+2.12+j*1.415,.087,1.31,.081,green)
    for(const y of [18.38,18.89,19.52])box(side*1.22,y,end+6.37,.066,.072,8.51,flange)
  }
  // A narrow crew walk returns to the gate at the end of the upper
  // island. The actual passage has a cover. Keep the stair open here so
  // the signal tower stays visible from both platform tracks.
  const start=point(0,18.235,end+10.61),count=22,step=.317,top=22.01
  const rise=(top-start.y)/count,run=step*count
  const way=(d:number,x=0,h=0)=>new T.Vector3(start.x+d*.078+x,
    start.y+Math.min(1,d/run)*(top-start.y)+h,start.z+d)
  const length=196.48-start.z,angle=Math.atan(.078)
  for(let i=0;i<count;i++){
    const {x,y,z}=way((i+.5)*step)
    b.block('base',x,y,z,1.61,rise,.33,green,angle)
    b.block('base',x,y+rise*.5,z,1.67,.032,.34,0x8a8880,angle)
  }
  const bays=16,span=(length-run)/bays
  for(let i=0;i<bays;i++){
    const {x,y,z}=way(run+(i+.5)*span)
    b.block('sleeper',x,y-.108,z,1.67,.195,span+.016,0x928e82,angle)
    for(let j=-2;j<=2;j++){
      const t=way(run+(i+.5+j/5)*span)
      b.block('base',t.x,t.y-.006,t.z,1.59,.019,.022,0x272925,angle)
    }
    b.block('base',x,y-.29,z,1.82,.19,.21,green,angle)
    if(i%8===0)b.block('base',x,(y-1.7)/2,z,.41,y+.99,.44,green,angle)
  }
  const joins=[0,run,run+span*4,run+span*8,run+span*12,length]
  for(const side of sides){
    const x=side*.813
    for(let i=1;i<joins.length;i++){
      const a=joins[i-1],d=joins[i]
      seam(way(a,x,-.282),way(d,x,-.282),.149,green)
      for(const h of [.33,.735,1.132])seam(way(a,x,h),way(d,x,h),.032,flange)
      const intervals=Math.ceil((d-a)/1.63)
      for(let j=0;j<intervals;j++){
        const p=way(a+(d-a)*j/intervals,x,.48)
        b.block('base',p.x,p.y,p.z,.071,1.37,.079,green,angle)
      }
    }
  }
  box(0,25.96,0,half*2+.44,.41,end*2+.37,0x503633)
  box(0,26.27,0,half*2+.82,.28,end*2+.81,0x813d38)
  const x=half+.46,z=end+.46
  const a=point(-x,eave,-z),d=point(x,eave,-z),m=point(x,eave,z),n=point(-x,eave,z)
  const p=point(0,ridge,x-z),q=point(0,ridge,z-x)
  const vertices:number[]=[],colors:number[]=[],indices:number[]=[]
  function panel(l:T.Vector3,r:T.Vector3,top:T.Vector3,last?:T.Vector3){
    const first=vertices.length/3,color=tint(0x954541,.89+.19*rng())
    for(const corner of last?[l,r,top,last]:[l,r,top]){
      vertices.push(...corner.toArray());colors.push(...color.toArray())
    }
    indices.push(first,first+1,first+2)
    if(last)indices.push(first,first+2,first+3)
  }
  panel(d,a,p);panel(n,m,q);panel(m,d,p,q);panel(a,n,q,p)
  const hip=new T.BufferGeometry()
  hip.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  hip.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  hip.setIndex(indices);hip.computeVertexNormals()
  b.ownMesh(hip,b.kit.material('base',true)).name='Queensboro Plaza • hipped roof'
  for(const [l,r] of [[p,q],[a,p],[d,p],[n,q],[m,q]])seam(l,r,.056,0xa65648)
  for(let j=-5;j<=5;j++){
    const u=x*j/6,v=Math.abs(u)
    seam(point(u,eave+.025,z),point(u,ridge+.025-(ridge-eave)*v/x,z-x+v),.022,0x6d3832)
  }
  for(const side of sides)for(let j=-11;j<=11;j++){
    const v=j*(z-.2)/11,u=Math.max(0,Math.abs(v)-z+x)
    seam(point(side*x,eave+.019,v),point(side*u,ridge+.019-(ridge-eave)*u/x,v),.018,0x71332f)
  }
}

// Sections of the old elevated connection remain over the traffic.
// Open web girders and cable trays leave glimpses of the roadway.
export function approachSteel(b:Batch,broadway:boolean){
  const centre=(z:number)=>86.4+.047*z-(broadway?5:3.25*T.MathUtils.smoothstep(z,75,108))
  const at=(x:number,y:number,z:number)=>new T.Vector3(centre(z)+x,19.72-(z-63)*.043+y,z)
  const beam=(a:T.Vector3,p:T.Vector3,w:number,t:number,color=green)=>b.rod('base',a,p,t*.5,color,w)
  const gap=13.5,width=8.95
  for(let i=0;i<5;i++){
    const z=65+gap*i,p=at(0,0,z)
    b.block('base',p.x,p.y-.71,z,19.1,1.07,.48,green)
    b.block('base',p.x,p.y-1.25,z,19.38,.105,.72,flange)
    b.block('base',p.x,p.y-.19,z,19.38,.13,.72,flange)
    for(const k of sides){
      const x=k*(width+.11)
      const leg=at(x,-1.2,z)
      // Taper to the margin of the actual road at the divider.
      const edge=84.9+.059*z+(broadway?-20.6:0)+k*10.65-(!broadway&&k>0?3.8*T.MathUtils.smoothstep(z,77,113):0)
      const base=new T.Vector3(edge,12.91-(z-81)*.048,z)
      if(!broadway||k<0&&i<4){
        beam(leg,base,.58,.53)
        beam(base,new T.Vector3(edge,2.7,z),.58,.53)
        beam(base.clone().add(new T.Vector3(0,1.7,0)),at(x-k*2.22,-1.22,z),.28,.19,flange)
      }else{
        const y=leg.y-4.1
        b.block('base',leg.x,y/2+1.9,z,.62,y+3.8,.68,green)
      }
    }
    if(i===4)break
    const end=z+gap
    for(const offset of [-width,-4.5,-1.89,1.89,4.5,width]){
      beam(at(offset,-.39,z),at(offset,-.39,end),.21,.69)
      beam(at(offset,-.016,z),at(offset,-.016,end),.44,.09,flange)
    }
    for(let j=0;j<5;j++){
      const u=z+j*gap/5,v=u+gap/5
      beam(at(-width,-.08,u),at(width,-.08,u),.21,.135,flange)
      for(const x of [-6.7,0,6.7]){
        const d=x?2.14:1.79
        beam(at(x-d,.03,u),at(x+d,.03,v),.112,.104,rust)
      }
    }
    for(const side of sides)for(const y of [.61,1.11]){
      beam(at(side*width,y,z),at(side*width,y,end),.072,.072,flange)
      for(let j=0;j<4&&y>1;j++){
        const u=z+gap*j/4
        beam(at(side*width,-.02,u),at(side*width,1.15,u),.086,.086)
      }
    }
    for(const x of [-2.1,-1.68,1.81,2.16])beam(at(x,.17,z),at(x,.17,end),.18,.196,rust)
  }
}
