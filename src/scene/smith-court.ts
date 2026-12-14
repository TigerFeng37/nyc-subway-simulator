// Court Street ridge above Smith–9 Sts. U runs along the nave towards
// the canal. V runs south. Heights are absolute metres in NAVD88.
// USGS roof returns distinguish a single belfry with four steep gables.
import * as T from 'three'
import {Batch,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {runningBond} from './nyc-running-bond.ts'

const box=new T.BoxGeometry()
const dial=new T.CircleGeometry(.5,24)
const arch=()=>{
  const s=new T.Shape()
  s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.15)
  s.bezierCurveTo(.5,.325,.23,.426,0,.5)
  s.bezierCurveTo(-.23,.426,-.5,.325,-.5,.15)
  s.closePath()
  return new T.ShapeGeometry(s,5)
}
const lancet=arch()
const gable=new T.BufferGeometry()
gable.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
gable.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
gable.computeVertexNormals()
const clock=()=>{
  const g=new T.BufferGeometry()
  const coords:number[]=[]
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,r=.427,dx=Math.sin(a),dy=Math.cos(a)
    const p=(x:number,y:number)=>coords.push(dx*y+dy*x,dy*y-dx*x,0)
    p(-.028,r-.115);p(.028,r-.115);p(.028,r)
    p(-.028,r-.115);p(.028,r);p(-.028,r)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.computeVertexNormals();return g
}
const hours=clock()

const localTime=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'})

// Share the solar clock with all four dials. Update once a displayed
// minute, even when the player scrubs across midnight or changes season.
function clockHands(b:Batch,x:number,z:number){
  const tmp=new T.Object3D(),hands=new T.InstancedMesh(box,b.kit.material('base'),8)
  hands.name='Court Street clock hands'
  hands.boundingSphere=new T.Sphere(new T.Vector3(x,38.78,z),5.3)
  for(let i=0;i<8;i++)hands.setColorAt(i,new T.Color(0xf1d894))
  b.group.add(hands)
  let previous=NaN
  const set=(ms:number)=>{
    const key=Math.floor(ms/60000)
    if(key===previous)return
    previous=key
    const [hour,minute]=localTime.format(ms).split(':').map(Number)
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const yaw=i*Math.PI/2,d=4.01+j*.051
      const a=Math.PI*2*(j?minute/60:(hour+minute/60)/12)
      const length=j?.82:.58,side=Math.sin(a)*length*.38
      tmp.position.set(x+side*Math.cos(yaw)+d*Math.sin(yaw),38.78+Math.cos(a)*length*.38,
        z+d*Math.cos(yaw)-side*Math.sin(yaw))
      tmp.rotation.set(0,yaw,-a,'YXZ')
      tmp.scale.set(j?.067:.097,length,.034)
      tmp.updateMatrix();hands.setMatrixAt(i*2+j,tmp.matrix)
    }
    hands.instanceMatrix.needsUpdate=true
  }
  return {set,dispose(){hands.dispose()}}
}

// Four seams radiate from the end of the ridge. Triangles meet on the
// crease so that the clerestory has no overlapping rectangular roof tiles.
const hips=[Math.PI*3/8,Math.PI/8,-Math.PI/8,-Math.PI*3/8].map(a=>
  new T.Vector3(18.6+6.185*Math.cos(a)/Math.cos(Math.PI/8),26.61,.37+6.185*Math.sin(a)/Math.cos(Math.PI/8)))
const peak=new T.Vector3(18.6,33.664,.37)
const apseRoof=(()=>{
  const g=new T.BufferGeometry(),positions:number[]=[],uv:number[]=[]
  const eaves=[new T.Vector3(18.6,26.61,6.555),...hips,new T.Vector3(18.6,26.61,-5.815)]
  for(let i=1;i<eaves.length;i++){
    const a=eaves[i-1],b=eaves[i]
    const run=a.distanceTo(b)/41
    for(const p of [peak,a,b])positions.push(p.x,p.y,p.z)
    uv.push(.5,1,.5-run*.5,0,.5+run*.5,0)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  return g
})()

function slate(b:Batch){
  const key='Court Street slate'
  if(!b.kit.has(key)){
    const rng=random(2299)
    const tex=canvasMap(768,384,(g,w,h)=>{
      g.fillStyle='#878380';g.fillRect(0,0,w,h)
      const dx=w/151,dy=h/57
      for(let j=0;j<57;j++)for(let i=-1;i<151;i++){
        const level=66+24*rng()
        g.fillStyle='hsl(34 6% '+level+'%)'
        g.fillRect((i+j%2*.5)*dx,j*dy,dx-.37,dy-.72)
      }
      for(let i=0;i<118;i++){
        g.fillStyle='rgba(82,77,64,'+(.034+.121*rng())+')'
        g.fillRect(rng()*w,h*.64*rng(),2+12*rng(),h*.89)
      }
    })
    b.kit.set(key,new T.MeshStandardMaterial({map:b.kit.keep(tex),roughness:.82}))
  }
  b.ownSign(key)
  return key
}

export function starOfTheSea(b:Batch){
  const roof=slate(b),bond=runningBond(b,33,19),tmp=new T.Object3D()
  const cream=0xede2c0,limestone=0xcec6a8,dark=0x222426,patina=0x699a88
  const brick=0xab6555,lintel=0xb8a18b,flashing=0x6d706c,rng=random(7418)
  const face=(g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,l:number,
     c:number,yaw=0,pitch=0,key='base')=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,h,l)
    tmp.rotation.set(pitch,yaw,0,'YXZ')
    tmp.updateMatrix();b.add(g,key,tmp.matrix,c)
  }
  const solid=(x:number,y:number,z:number,w:number,h:number,l:number,c:number,key='base')=>
    b.block(key,x,y,z,w,h,l,c)
  const span=(x:number,z:number,w:number,half:number,eave:number,rise:number,c:number)=>{
    const len=Math.hypot(half,rise)
    for(const k of [-1,1]){
      face(box,x,eave+rise*.5,z+k*half/2,w,.22,len,c,0,k*Math.atan2(rise,half),roof)
      solid(x,eave,z+k*half,w+.14,.183,.238,flashing)
      b.rod('base',new T.Vector3(x-w/2,eave+rise,z),new T.Vector3(x-w/2,eave,z+k*half),.121,0x6a625b,.183)
    }
    face(gable,x-w/2+.079,eave,z,half*2,rise,1,brick,-Math.PI/2,0,bond)
    solid(x,eave+rise+.094,z,w,.167,.39,0x908578)
  }
  // Lower aisles and brick clerestory. The main ridge is about 33.6 m.
  solid(-1,9,.37,42,22,22.9,0xa95847,bond)
  solid(-1,22.31,.37,41.1,9.21,11.87,brick,bond)
  span(-1.88,.37,40.96,6.185,26.52,7.04,0xb7b5b0)
  for(const s of [-1,1]){
    face(box,-1,21.69,.37+9.01*s,42.18,.23,6.68,0x9c968a,0,s*.45,roof)
    solid(-1,20.24,.37+11.84*s,42.43,.234,.189,flashing)
    for(let j=0;j<9;j++){
      const x=-20.1+j*4.61
      solid(x,15.4,.37+11.61*s,.69,10.1,.56,0x884036)
      solid(x,20.58,.37+11.61*s,.79,.23,.76,limestone)
      if(j===8)continue
      const rot=s<0?Math.PI:0
      face(lancet,x+2.31,16.2,.37+11.68*s,1.88,6.4,1,dark,rot)
      solid(x+2.31,13.12,.37+11.52*s,2.12,.29,.23,lintel)
      face(lancet,x+2.31,24.97,.37+6.13*s,2.13,2.64,1,0x352f33,rot)
      solid(x+2.31,24.8,.37+6.24*s,.093,2.1,.17,lintel)
      solid(x+2.31,23.63,.37+6.14*s,2.46,.18,.37,lintel)
    }
  }
  // Polygonal east end.
  face(apseRoof,0,0,0,1,1,1,0xb7b5b0,0,0,roof)
  for(const end of hips)b.rod('base',peak,end,.091,flashing,.105)
  for(const i of [-1,0,1]){
    const a=i*Math.PI/4
    const px=18.6+Math.cos(a)*5.426,pz=.37+Math.sin(a)*5.426
    b.block(bond,px,14.58,pz,4.57,22.92,.72,brick,Math.PI/2-a)
    b.block('column',px,26.156,pz,4.864,.342,1.08,limestone,Math.PI/2-a)
    face(lancet,px+Math.cos(a)*.58,22.611,pz+Math.sin(a)*.58,2.11,5.79,1,dark,Math.PI/2-a)
    b.block('column',px+Math.cos(a)*.694,22.35,pz+Math.sin(a)*.694,.119,5.24,.144,lintel,Math.PI/2-a)
    b.rod('base',hips[i+1],hips[i+2],.154,flashing,.213)
  }
  // Clock stage and four triangular pediments on the one northwest tower.
  const u=-18.54,v=-8.075
  solid(u,17.4,v,6.88,38.98,6.88,cream)
  for(const [h,w,t] of [[26.98,7.31,.51],[29.04,7.21,.27],[36.49,7.54,.35],[37.08,7.71,.27]])
    solid(u,h,v,w,t,w,limestone)
  const side=(x:number,z:number,angle:number)=>[u+x*Math.cos(angle)+z*Math.sin(angle),v-x*Math.sin(angle)+z*Math.cos(angle)]
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    const along=(g:T.BufferGeometry,h:number,x:number,d:number,w:number,l:number,c:number)=>{
      const [p,q]=side(x,d,a)
      face(g,p,h,q,w,l,1,c,a)
    }
    const [x,z]=side(0,1.802,a)
    face(box,x,39.714,z,7.46,.204,6.36,patina,a,.948,'column')
    along(gable,37.16,0,3.61,7.59,5.32,cream)
    along(lancet,39,0,3.75,2.9,3.64,0x463f38)
    along(dial,38.78,0,3.861,1.94,1.94,0x171d22)
    along(hours,38.78,0,3.956,1.938,1.938,0xf6f3da)
    for(const k of [-1,1]){
      const [j,m]=side(k*3.238,3.235,a)
      solid(j,25.314,m,.692,23.37,.692,limestone)
      along(lancet,33.11,k*1.321,3.644,1.47,5.15,dark)
      const [a1,b1]=side(k*3.739,3.746,a),[a2,b2]=side(0,3.746,a)
      b.rod('base',new T.Vector3(a1,37.13,b1),new T.Vector3(a2,42.54,b2),.127,patina,.27)
    }
  }
  // Parish school on Nelson Street, shallow slate mansard around a
  // central flat service roof. The prominent chimney faces the tracks.
  const sx=-2.742,sz=25.72
  solid(sx,11.45,sz,37.7,26.52,16.62,brick,bond)
  solid(sx,24.62,sz,38.24,.47,17.04,limestone)
  solid(sx,26.52,sz,32,4.76,11.61,0x77726c)
  for(const k of [-1,1]){
    face(box,sx,26.83,sz+k*6.856,37.86,.169,5.037,0xa19c98,0,k*.98,roof)
    face(box,sx+k*17.426,26.83,sz,16.43,.182,5.28,0x908e90,k*Math.PI/2,.979,roof)
    for(let i=0;i<12;i++){
      const x=sx-16.6+i*3.03
      for(const y of [13.41,17.37,21.33]){
        solid(x,y,sz+k*8.498,1.62,2.964,.213,0x34383b)
        solid(x,y+1.572,sz+k*8.64,1.935,.271,.325,lintel)
        solid(x,y-1.49,sz+k*8.64,1.872,.146,.355,limestone)
        solid(x,y+.235,sz+k*8.638,1.64,.098,.113,flashing)
      }
    }
    for(let i=-2;i<=2;i++)for(const y of [13.41,17.37,21.33]){
      const z=sz+i*2.874
      solid(sx+k*18.97,y,z,.217,2.95,1.36,0x3d3936)
      solid(sx+k*19.127,y+1.54,z,.367,.264,1.68,lintel)
      solid(sx+k*19.127,y-1.445,z,.301,.238,1.67,limestone)
    }
  }
  for(const x of [-11.5,.9,11.2]){
    solid(x,28.47,sz+1.95,1.54,5.83,1.28,brick,'column')
    solid(x,31.41,sz+1.95,1.77,.218,1.592,limestone)
  }
  for(let i=0;i<9;i++){
    const x=sx-12+3*i,z=sz-2+rng()*4
    b.block('base',x,29.52,z,1.9,1.28,1.67,tint(0x928c84,.6+.44*rng()))
    solid(x,30.223,z,1.72,.16,1.5,flashing)
  }
  // Long, narrow annex along the back of the court.
  solid(29.252,10.523,1.15,10.58,24.31,37.41,0xa76b57,bond)
  solid(29.252,22.752,1.15,11.19,.52,38.03,0x756e66)
  solid(29.252,23.1,1.15,10.48,.32,37.58,0x9f9484)
  for(let i=-5;i<=5;i++){
    const z=1.15+i*3.22
    solid(34.71,18.921,z,.287,4.89,1.72,0x343839)
    solid(34.92,21.38,z,.45,.213,2.27,limestone)
    solid(34.92,18.91,z,.32,.223,1.834,lintel)
    solid(34.899,18.92,z,.15,4.992,.12,0x897661)
  }
  // A small cross at the west gable of the nave.
  solid(-22.013,34.23,.37,.083,1.63,.131,dark)
  solid(-22.013,34.63,.37,.092,.113,.946,dark)
  return clockHands(b,u,v)
}

// At Hicks and Summit, the footprint file ends at the 35 m ridge.
// The independent point cloud places the spire over the street end of
// the nave, 28 m off the rectangle's centroid. Y is absolute NAVD88.
const octagon=new T.ConeGeometry(.5,1,8,1,false,Math.PI/8)
export function sacredHearts(b:Batch){
  const tmp=new T.Object3D(),brick=0x993e29,light=0xedd9bd,slate=0x555652
  const panel=(g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,l:number,
    c:number,yaw=0,tilt=0)=>{
    tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(tilt,yaw,0,'YXZ')
    tmp.updateMatrix();b.add(g,'base',tmp.matrix,c)
  }
  const block=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>
    b.block('base',x,y,z,w,h,d,c)
  block(0,16,-20.5,18.62,26.6,41.2,brick)
  block(15.3,13.7,-15,11.8,18.2,30,0x774632)
  const ridge=35.19
  for(const k of [-1,1]){
    panel(box,k*4.79,(ridge+29.1)/2,-20.44,42.3,.257,11.38,slate,k*Math.PI/2,.567)
    panel(gable,0,29.16,-20.44+k*20.83,19.06,6.05,1,brick,k===1?0:Math.PI)
    block(k*9.28,28.99,-20.44,.407,.301,41.88,light)
    for(let j=0;j<5;j++)block(k*9.36,21,-5-j*7,.7,16,.714,0x9a533d)
    block(k*9.1,24,.203,1.16,12,1.16,brick)
    panel(octagon,k*9.1,31.41,.203,1.79,3.56,1.79,light)
  }
  block(0,23.15,0,7.462,39.3,7.462,brick)
  for(const [y,w] of [[34.11,7.89],[35.14,7.99],[42.46,8.17]])block(0,y,0,w,.334,w,light)
  for(let i=0;i<4;i++){
    const ang=i*Math.PI/2,cs=Math.cos(ang),sn=Math.sin(ang)
    const face=(geo:T.BufferGeometry,y:number,v:number,w:number,h:number,color:number)=>
      panel(geo,sn*v,y,cs*v,w,h,1,color,ang)
    face(gable,42.49,3.89,8.19,4.12,light)
    face(gable,42.518,3.952,7.33,3.7,brick)
    face(dial,43.88,4.01,2.46,2.46,0x24282a)
    face(dial,43.88,4.109,2.01,2.01,0xbab9aa)
    face(lancet,38.72,3.834,3.82,5.59,light)
    face(lancet,38.72,3.91,3.29,5.16,0x275947)
    const u=(sn+cs)*3.69,v=(cs-sn)*3.69
    block(u,36.66,v,.91,14.09,.91,0xae5b42)
    block(u,39.03,v,.627,9.06,.627,light)
    panel(octagon,u,45.09,v,1.37,4.63,1.37,light)
  }
  panel(octagon,0,56.67,0,8.958,28.43,8.958,slate)
  block(0,71.25,0,.14,3.3,.14,0xb59256)
  block(0,72.11,0,1.65,.154,.144,0xcdae6c)
}
