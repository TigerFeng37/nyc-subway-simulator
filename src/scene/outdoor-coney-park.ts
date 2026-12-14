import {MeshBasicMaterial,Vector3} from 'three'
import {Batch} from './geometry.ts'
import {member} from './outdoor-frame.ts'
import {coastData} from './outdoor-coney-data.ts'
import {bulb,ground,tubes,tau} from './outdoor-coney-lattice.ts'
import {wonderWheel} from './outdoor-coney-wheel.ts'
import {steelCoaster,woodenCoaster} from './outdoor-coney-coasters.ts'
import {boardwalk} from './outdoor-coney-beach.ts'
import {midway} from './outdoor-coney-midway.ts'

const red=0xc44c37,amber=0xfd4920

// NYC LPC designation 1638, pp. 8–9. Six tapering columns, twelve
// box-truss arms and an octagon at each former parachute position.
function parachute(b:Batch){
  const [x,z]=coastData.jump
  const strut=tubes(b),lit=tubes(b,bulb)
  const h=262*.3048
  const pt=(i:number,r:number,y:number,v=0)=>{
    const a=tau*(i/12-.024)
    return new Vector3(x+Math.cos(a)*r-Math.sin(a)*v,y+ground,z+Math.sin(a)*r+Math.cos(a)*v)
  }
  const radius=(y:number)=>2.003+4.871*Math.pow(Math.max(0,1-y/(h-7)),1.738)
  const leg=(i:number,y:number)=>pt(i*2,radius(y),y)
  const rows=36
  for(let i=0;i<6;i++){
    for(let j=0;j<rows;j++){
      const y=(h-2)*j/rows,t=(h-2)*(j+1)/rows
      const a=leg(i,y),c=leg(i,t),d=leg(i+1,y),e=leg(i+1,t)
      strut.add(a,c,.338,red)
      strut.add(a,d,.174,red)
      strut.add(j%2?a:d,j%2?e:c,.136,red)
      if(j%4===0)strut.add(j%2?d:a,j%2?c:e,.126,red)
      lit.add(pt(2*i,radius(y)+.196,y),pt(2*i,radius(t)+.196,t),.127,amber)
    }
    strut.add(leg(i,h-15),pt(i*2,9.426,h-2),.183,red)
    for(const y of [12,38,62]){
      strut.add(leg(i,y),leg(i+1,y),.282,red)
      lit.add(pt(i*2,radius(y)+.2,y),pt(i*2+2,radius(y)+.2,y),.17,0xffab3d)
    }
  }
  for(let i=0;i<12;i++){
    const r=13.814
    const outer=(j:number,y:number)=>pt(i,r+2.991*Math.cos(tau*j/8),y,2.991*Math.sin(tau*j/8))
    for(const y of [h-3.114,h-1.26]){
      for(let j=0;j<8;j++)strut.add(outer(j,y),outer(j+1,y),.162,red)
      for(const k of [-.914,.914])strut.add(pt(i,1.82,y,k),pt(i,r,y,k),.244,red)
      strut.add(pt(i,7.266,y),pt(i+1,7.266,y),.202,red)
      strut.add(pt(i,r,y),pt(i+1,r,y),.175,red)
    }
    for(let j=0;j<8;j++){
      strut.add(outer(j,h-3.114),outer(j+1,h-1.26),.118,red)
      lit.add(outer(j,h-1.096),outer(j+1,h-1.096),.126,amber)
      const a=2+(r-2)*j/8,c=2+(r-2)*(j+1)/8
      for(const k of [-.914,.914])strut.add(pt(i,a,h-(j%2?3.08:1.28),k),
        pt(i,c,h-(j%2?1.28:3.08),k),.146,red)
    }
    strut.add(pt(i,1.91,h-8.876),pt(i,r-1.43,h-2.932),.229,red)
    lit.add(pt(i,1.999,h-7.857),pt(i,r,h-3.252),.278,0xff9729)
    lit.add(pt(i,1.945,h-1.2),pt(i,r,h-1.2),.334,0xffc1ad)
    const a=pt(i,8.022,3.116),q=pt(i+1,8.022,3.116)
    member(b,'base',a,q,.261,6.396,i%2?0xb84034:0xe3ac58)
    member(b,'base',pt(i,8.392,6.478),pt(i+1,8.392,6.478),1.144,.342,0x584139)
  }
  b.block('base',x,ground+6.364,z,12.807,.257,12.801,0x8c5537,.13)
  b.block('base',x,h+ground-1.26,z,.647,2.535,.645,red)
  strut.finish();lit.finish()
}

export function coneyPark(parent:Batch){
  const b=new Batch(parent.course,parent.kit,'Coney Island • Riegelmann Boardwalk')
  if(!b.kit.has(bulb))b.kit.set(bulb,new MeshBasicMaterial())
  b.ownSign(bulb)
  parachute(b)
  boardwalk(b)
  midway(b)
  woodenCoaster(b)
  steelCoaster(b)
  const wheel=wonderWheel(b)
  b.finish()
  parent.group.add(b.group)
  let lamp=-1
  return {update(seconds:number,night:number){
    if(Math.abs(lamp-night)>.005){
      const power=.628+night*4.322
      b.kit.material(bulb).color.setScalar(power)
      b.kit.material(bulb,true).color.setScalar(power)
      lamp=night
    }
    wheel.update(seconds)
  },dispose(){wheel.dispose();b.dispose()}}
}
