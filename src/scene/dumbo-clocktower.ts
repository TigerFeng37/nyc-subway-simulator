// One Main Street and the south side of Water Street as seen over
// Empire Stores from the Manhattan Bridge. All heights in metres NAVD88.
import * as T from 'three'
import {PI,tint} from './geometry.ts'
import {Face,finish,type frontage} from './dumbo-facades.ts'

const cream=0xe5dfcf,shadow=0x827767,dark=0x454340,stone=0xb8ae99

function dial(s:Face){
  return finish(s.b,'One Main Street clock',384,384,(g,w,h)=>{
    g.translate(w/2,h/2)
    const circle=(r:number,color:string)=>{
      g.beginPath();g.arc(0,0,r,0,PI*2);g.fillStyle=color;g.fill()
    }
    circle(190,'#918979');circle(184,'#d7d0b5');circle(163,'#48534d')
    circle(152,'#a5c5b5');circle(135,'#d0dec9')
    g.fillStyle='#1e2926';g.font='bold 41px Georgia';g.textAlign='center'
    for(let j=0;j<60;j++){
      if(j%5===0)g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-89,56)
      g.fillRect(-2,-150,4,j%5===0?17:7);g.rotate(PI/30)
    }
    circle(12,'#232824')
  },true)
}

const hand=new T.BoxGeometry()
const eastern=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',hour:'2-digit',minute:'2-digit'})

// The four dials share one set of hands. Only upload a new pose on a
// change of simulated minute, including a jump to a different time of day.
function clockHands(tower:Face,w:number){
  const b=tower.b,mesh=new T.InstancedMesh(hand,b.kit.material('gloom'),8)
  mesh.name='One Main Street • clock hands'
  b.group.add(mesh)
  const faces=tower.sides(w,w).map(f=>({
    pivot:f.at(w/2,71.26,-.54),right:f.at(0,0,0).sub(f.at(1,0,0))
  }))
  const pose=new T.Object3D(),up=new T.Vector3(0,1,0)
  let last=-1
  function set(h:number,m:number){
    faces.forEach(({pivot,right},i)=>{
      for(const k of [0,1]){
        const angle=PI*2*(k?m/60:(h+m/60)/12),length=k?2.04:1.36
        const dir=right.clone().multiplyScalar(Math.sin(angle)).addScaledVector(up,Math.cos(angle))
        pose.position.copy(pivot).addScaledVector(dir,length*.42)
        pose.quaternion.setFromUnitVectors(up,dir)
        pose.scale.set(k?.118:.177,length*1.16,.097)
        pose.updateMatrix()
        mesh.setMatrixAt(2*i+k,pose.matrix)
      }
    })
    mesh.instanceMatrix.needsUpdate=true
    mesh.computeBoundingSphere()
  }
  set(10,10)
  return {update(ms:number){
    const minute=Math.floor(ms/60000)
    if(minute===last)return
    last=minute
    const [h,m]=eastern.format(ms).split(':').map(Number)
    set(h,m)
  },dispose(){mesh.dispose()}}
}

function loft(s:Face,w:number,l:number,h:number,count:number,colors:number[],n:number,m:number,clock=false){
  for(const [i,f] of s.sides(w,l).entries()){
    const side=i%2?l:w,bays=i%2?m:n,dx=side/bays
    const bottom=clock?2.14:2.78,floor=(h-bottom-1.42)/count
    f.wall(0,.06,side,-.29,h,colors[0])
    f.box('base',side/2,.86,.22,side,2.52,.52,shadow)
    for(let k=0;k<=bays;k++){
      const u=k*dx
      f.box('base',u,(h+bottom)/2,-.045,k===0||k===bays?.74:.53,h-bottom,.34,colors[1])
      f.box('base',u,h-5.06,-.119,.8,.88,.51,stone)
      if(k===bays)break
      const x=u+dx/2
      for(let j=0;j<count;j++){
        const y=bottom+floor*j
        const span=(j===0?dx-1.49:dx-1.09),height=floor*(j===0?.814:.587)
        const glass=f.pane(i%2?2:3)
        if(clock&&(j===count-2||j===0)){
          // Shallow segmental arches on the first and twelfth floors.
          f.b.ribbon(glass,0xd0d3cf,8,(t,b)=>{
            const py=b?height+.44*Math.sin(PI*t):0
            return [f.at(x+span*(t-.5),y+.59+py,-.014),1-t,py/(height+.44)]
          })
        }else{
          f.panel(glass,x,y+floor*.52,-.014,span,height,tint(0xe2e5de,.48+.82*f.rng()))
        }
      }
    }
    for(const y of [bottom+floor*2,h-5.31,h-1.11,h-.16]){
      f.box('base',side/2,y,-.151,side+.84,.27,.54,colors[1])
      f.panel('base',side/2,y-.23,-.243,side+.5,.132,shadow)
    }
    f.box('base',side/2,h-.67,-.065,side+.65,.61,.59,stone)
    if(clock)f.box('base',side/2,h-1.09,.34,side,2.17,.61,cream)
  }
  if(clock)s.roof(.28,.3,54.4,w-.56,l-.6)
  else s.roof(-.39,-.37,h,w+.78,l+.74)
}

export function clocktower(lib:ReturnType<typeof frontage>){
  const s=new Face(lib,-39.23,3466.72,.0327),width=35.54,length=62.48
  loft(s,width,length,56.54,13,[0xfbf8f0,cream],6,11,true)
  // The north/south centreline of the clock is 9.3 m inside the
  // Main Street wall. The 2017 surface gives a separate 87.6 m cupola.
  const tower=s.from(-.09,22.91),w=18.72,clock=dial(s)
  for(const f of tower.sides(w,w)){
    f.wall(0,.038,w,54.23,75.02,0xfffaeb)
    for(const u of [0,6.88,11.84,w]){
      f.box('base',u,64.2,-.074,.64,15.4,.32,cream)
      f.box('base',u,68.57,-.163,.96,.48,.48,stone)
    }
    for(let j=0;j<4;j++){
      const y=58.36+j*3.91
      for(const u of [3.48,w-3.48]){
        const ww=j===3?3.27:4.57
        f.panel(f.pane(j===3?1:2),u,y,-.071,ww,j===3?1.65:2.37,0xd5d5d2)
        f.box('base',u,y-1.27,-.119,ww+.22,.116,.275,stone)
        if(j===2)f.b.ribbon('paint',0x55696f,7,(t,k)=>[
          f.at(u+ww*(t-.5),y+1.17+k*Math.sin(t*PI)*.91,-.07),t,k])
      }
      if(j!==3)f.panel(f.pane(0),w/2,y,-.071,1.72,2.37,0x979599)
    }
    for(const y of [68.58,74.92])f.box('base',w/2,y,-.13,w+.55,.28,.54,stone)
    f.panel(clock,w/2,71.26,-.476,6.35,6.35)
    // Four sloping copper faces, skylights and a glazed rooftop belvedere.
    f.b.ribbon('base',0x564944,1,(t,j)=>[
      f.at(w/2+(t-.5)*(j?7.39:w+.37),j?83.9:74.94,j?5.665:-.185),t,j])
    for(const k of [-1,0,1]){
      f.b.ribbon('paint',0x332f2f,1,(t,j)=>[
        f.at(w/2+k*2.74+(t-.5)*1.62,j?81.25:78.47,j?3.89:2.08),t,j])
    }
    f.box('base',w/2,83.84,5.5,7.81,.79,.43,dark)
    f.from(5.89,5.89).curtain(6.94,84.1,87.32,1,1.83)
  }
  tower.roof(5.45,5.45,87.62,7.82,7.82,dark)
  // East of the clock tower is a separate, lower industrial loft.
  const east=s.from(35.54,14.21)
  loft(east,32.5,48.1,31.2,7,[0x955a48,0x805140],6,8)
  loft(s.from(35.62,3.03),31.9,10.94,21.24,5,[0xa96349,0x9c6147],7,3)
  for(let j=0;j<2;j++){
    const f=s.from(23.76,45.65+6.98*j)
    f.box('base',3.48,57.1,2.6,6.96,5.8,5.2,0xa29c91)
    f.roof(-.12,-.12,60.03,7.2,5.44,dark)
  }
  return clockHands(tower,w)
}

export function waterStreet(lib:ReturnType<typeof frontage>){
  // 60 Water is stepped. The broad low roof, narrow high east wing and
  // setback section preserve the gap between the tower and the bridge.
  const front=new Face(lib,-209.12,3532.81,.0518)
  function glass(s:Face,w:number,d:number,y:number,h:number,count:number){
    for(const [i,f] of s.sides(w,d).entries()){
      const side=i%2?d:w
      f.curtain(side,y,h,count,1.89)
      const n=Math.ceil(side/3.74)
      for(let j=0;j<=n;j++)f.box('paint',j*side/n,(y+h)/2,-.274,.169,h-y,.663,0x89aaab)
    }
    s.roof(-.28,-.28,h,w+.56,d+.56)
  }
  glass(front,70.31,61.83,-.42,12.1,3)
  glass(front.from(1.73,3.09),47.13,18.95,12.1,26.1,4)
  glass(front.from(8.6,6.5),40.2,15.54,26.1,32.13,2)
  glass(front.from(49.3,7.2),19.28,53.62,12.1,55.2,13)
  front.box('base',59.7,59.31,18.14,7.47,8.35,15.5,0x4d5051)
  front.panel('base',59.7,60.29,10.32,7.39,2.39,0x2d3436)
  const address=finish(front.b,'60 Water',512,128,(g,w)=>{
    g.fillStyle='#ccccbd';g.font='bold 72px Arial'
    g.textAlign='center';g.fillText('60  WATER',w/2,88)
  })
  front.panel(address,59.7,60.29,10.27,7.32,1.88)
  for(let i=0;i<3;i++){
    front.box('base',9.18+13.1*i,13.94,41.08,11.27,3.68,26.44,0x85857d)
  }
  loft(new Face(lib,-138.11,3536.67,.0448),34.15,29.12,21.18,5,[0xac6753,0x8c4937],6,5)
  const old=new Face(lib,-103.59,3538.68,.0448)
  loft(old,39.54,34.95,48.77,11,[0xb69e85,0xd4c1a8],8,7)
  old.box('base',22.57,50.2,18.04,14.15,2.93,21.79,0xa69887)
  old.box('base',23.69,54.29,18.62,7.94,5.88,8.06,0x85796c)
  old.roof(19.34,14.19,57.37,8.76,8.91,dark)
}
