import * as T from 'three'
import {Batch} from './geometry.ts'
import {billboard,member} from './outdoor-frame.ts'
import {coastData} from './outdoor-coney-data.ts'
import {bulb,ground,tubes,marquee,tau} from './outdoor-coney-lattice.ts'

const spoke=tau/16,radius=140*.3048/2,axle=150*.3048-radius
const green=0x38a786,blue=0x1960ad,orange=0xf66f36,red=0xd82c29,white=0xfff7e4
const sides=[-1,1]
const p=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const rim=(i:number,r:number,z:number)=>p(Math.cos(i*spoke)*r,Math.sin(i*spoke)*r,z)

// The sixteen red and blue cars run on captive serpentine tracks
// between the spokes. Each track and its car use this same parameter.
function runner(i:number,s:number,z:number){
  return rim(i+.5+.165*Math.sin(Math.PI*(s-.5)),11.58+8.42*s,z)
}
export function wheelCar(i:number,angle:number){
  if(i>=16)return rim((i-16)*2,radius,0).applyAxisAngle(up,angle)
  const u=(i+.5)*spoke+angle
  const t=.5-.5*Math.tanh(Math.sin(u-.177)*4.138)
  return runner(i,t,0).applyAxisAngle(up,angle)
}
const up=p(0,0,1)

function structure(b:Batch){
  const lace=tubes(b)
  for(const s of sides){
    const z=s*2.13
    for(const k of sides){
      // Paired A-frames carry the centre axle. The spreading legs sit
      // either side of the loading platform and its corrugated roof.
      const at=(t:number,dx:number)=>p(k*(1-t)*11.682+dx,-axle*(1-t),z)
      for(const x of [-.588,.588])member(b,'base',at(0,x),at(1,x),.238,.262,blue)
      for(let i=0;i<16;i++){
        const t=i/16
        lace.add(at(t,-.61),at(t,.61),.122,blue)
        lace.add(at(t,k*.563),at(t+1/16,-k*.563),.105,blue)
      }
      b.block('base',k*11.682,.4-axle,z,2.28,.827,2.137,0xbcb8af)
    }
    for(let i=0;i<6;i++){
      const y=i*2.7-axle,l=(1-(y+axle)/axle)*11.682
      lace.add(p(-l,y,z),p(l,y,z),.163,blue)
      if(i<5){
        lace.add(p(-l,y,z),p(0,y+2.7,z),.117,blue)
        lace.add(p(l,y,z),p(0,y+2.7,z),.117,blue)
      }
    }
    b.block('base',0,0,z,4.218,3.94,.579,blue)
    billboard(b,marquee(b,'WONDER WHEEL','#ff722e'),p(0,0,2.546*s),p(0,0,s),7.386,3.46)
    b.block('base',0,-axle+2.048,s*4.147,16.872,4.04,4.096,0x9cabc1)
    b.block('base',0,-axle+4.15,s*4.147,17.323,.28,4.54,white)
    b.block('base',0,-axle+2.311,s*6.214,14.136,1.986,.133,0x33415a)
  }
  lace.finish()
}

function rotating(b:Batch){
  const lace=tubes(b),lights=tubes(b,bulb)
  for(const s of sides){
    const z=s*1.448
    for(let i=0;i<16;i++){
      const outer=rim(i,radius,z),next=rim(i+1,radius,z)
      lace.add(rim(i,1,z),outer,.228,green)
      lace.add(outer,next,.212,green)
      lace.add(rim(i,7.382,z),rim(i+1,7.382,z),.158,green)
      lace.add(rim(i,11.75,z),rim(i+1,11.75,z),.094,green)
      for(const k of sides){
        lace.add(rim(i,7.382,z),rim(i+k,11.75,z),.12,green)
        lace.add(rim(i,1,z),rim(i+k,7.382,z),.123,green)
        lace.add(rim(i,11.75,z),rim(i+k,radius,z),.094,green)
      }
      for(let j=0;j<12;j++)lace.add(runner(i,j/12,z),runner(i,(j+1)/12,z),.165,0x5fc19c)
      lights.add(rim(i,2.47,z+s*.086),rim(i,radius,z+s*.086),.105,orange)
      lights.add(rim(i,radius,z+s*.1),rim(i+1,radius,z+s*.1),.126,red)
      if(s<0){
        lace.add(outer,rim(i,radius,-z),.184,green)
        lace.add(outer,rim(i+1,radius,-z),.133,green)
      }
    }
  }
  lace.finish()
  lights.finish()
}

export function wonderWheel(parent:Batch){
  const {course,kit}=parent
  const base=new Batch(course,kit,'Coney Island • Wonder Wheel')
  const wheel=new Batch(course,kit,'Wonder Wheel • rim and connecting tracks')
  const [x,z]=coastData.wheel
  structure(base)
  rotating(wheel)
  base.finish();wheel.finish()
  base.group.position.set(x,ground+axle,z)
  base.group.rotation.y=.145
  parent.group.add(base.group)
  base.group.add(wheel.group)
  // One dynamic draw for all 24 cabins. Each hangs below its wheel pin,
  // independent of the rotating trusses and guides.
  const parts:[[number,number,number,number,number,number],number?][]=[
    [[0,-1.565,0,1.78,1.022,2.156]],[[0,-.649,0,1.666,.87,2.046],0x35566b],
    [[0,-.164,0,1.862,.129,2.218]],[[0,-1.186,0,1.82,.203,2.219],0xffd84e],
    [[0,-.655,0,.137,.979,2.162]],[[0,0,0,.16,.16,2.896],0xa36738]
  ]
  const shape=new T.BoxGeometry()
  const cabins=new T.InstancedMesh(shape,kit.material('base'),parts.length*24)
  cabins.name='Wonder Wheel • twenty-four cabins'
  cabins.instanceMatrix.setUsage(T.DynamicDrawUsage)
  cabins.boundingSphere=new T.Sphere(p(0,0,0),radius+2.46)
  for(let i=0;i<24;i++)for(const [j,[,paint]] of parts.entries()){
    const color=i>=16?white:i%2?red:blue
    cabins.setColorAt(i*parts.length+j,new T.Color(paint??color))
  }
  base.group.add(cabins)
  const matrix=new T.Matrix4()
  function update(seconds:number){
    const angle=seconds*tau/126
    wheel.group.rotation.z=angle
    for(let i=0;i<24;i++){
      const q=wheelCar(i,angle)
      for(const [j,[[x,y,z,w,h,d]]] of parts.entries()){
        matrix.makeScale(w,h,d).setPosition(x+q.x,y+q.y,z+q.z)
        cabins.setMatrixAt(i*parts.length+j,matrix)
      }
    }
    cabins.instanceMatrix.needsUpdate=true
  }
  update(0)
  return {update,dispose(){
    shape.dispose()
    cabins.dispose()
    wheel.dispose()
    base.dispose()
  }}
}
