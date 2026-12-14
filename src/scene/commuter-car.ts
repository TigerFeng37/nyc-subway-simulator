import {Matrix4,type Vector3} from 'three'
import type {Train,TrainSpec} from '../train/index.ts'
import type {ServiceHour} from '../nyc-ridership.ts'
import {random,HALF} from './geometry.ts'
import {person,type Person} from './commuter-platform.ts'

export type PlaceActor=(actor:Person,transform:Matrix4,opacity?:number,cabin?:number)=>void
type Seat={x:number;z:number;y:number;yaw:number}
const local=new Matrix4(),transform=new Matrix4()

/** Match the fixed seats in scripts/train/nyc/{seating,smee_seats}.py.
 * Use the actual car layouts, so the reversed B car on an R46 and the
 * offset doors on the A Division NTTs also reverse the bays. Leave the
 * player's seat and accessible bays free in every car. */
export function coachSeats(f:TrainSpec,layout:Train['layout'][number]){
  const seats:Seat[]=[]
  const long=f.series==='R46'||f.series.startsWith('R68')
  const modern=f.series.startsWith('R211'),irt=f.series.startsWith('R62')
  const height=long||irt?.426:modern?.443:.432
  const x=f.width/2-.1-.312
  for(const side of [-1,1]){
    const doors=side<0?layout.left:layout.right
    for(let i=1;i<doors.length;i++){
      const mid=(doors[i-1]+doors[i])/2
      const span=doors[i]-doors[i-1]-f.doorWidth-2*(long||irt?.082:.096)
      // A row of three folded seats and a low divider take up most
      // of the first bay in an R211 cab.
      if(modern&&layout.cab&&i===(layout.reversed?doors.length-1:1))continue
      const split=long?.765:0
      const width=(span*.5-split)/(irt?4:modern?2.5:3)
      const offsets=long?[-split-1.5*width,split+1.5*width]:
        irt?[-2.5*width,-.5*width,1.5*width]:modern?[-width,width]:[-1.5*width,1.5*width]
      for(const relative of offsets){
        const z=mid+relative
        if(i===2&&!long&&Math.abs(relative-.47)<.55)continue
        if(Math.abs(z-doors[0])<.99||Math.abs(z-doors.at(-1)!)<.99)continue
        seats.push({x:side*x,z,y:height,yaw:-side*HALF})
      }
    }
  }
  return seats
}

type Rider={local:Matrix4;passenger:Person;rank:number}
const seated=new WeakMap<Train,Rider[][]>()
function fill(train:Train,spec:TrainSpec,seed:number){
  // Avoid giving every line the same faces in the same places. A
  // repeated visit to this consist still reproduces its original riders.
  const rng=random((seed^Math.imul(spec.band,1039)^Math.imul(+spec.number,4033))>>>0)
  const cars=train.layout.map(layout=>{
    const pool=coachSeats(spec,layout).map((seat,i)=>({seat,i,order:rng()})).sort((a,b)=>a.order-b.order)
    let model=Math.floor(16*rng())
    return pool.map(({seat},i)=>{
      model=(model+3+Math.floor(rng()*9))%16
      return {local:new Matrix4().makeRotationY(seat.yaw).setPosition(seat.x,train.floor+.004,seat.z),
        passenger:person(rng,model,seat.y),rank:i+rng()}
    })
  })
  seated.set(train,cars)
  return cars
}

export function saloon(train:Train,spec:TrainSpec,seed:number,clock:ServiceHour,eye:Vector3,
                       draw:PlaceActor,secondary=false,low=false){
  const cars=seated.get(train)??fill(train,spec,seed)
  const {hour,weekend}=clock
  const peak=!weekend&&(hour>=7&&hour<10||hour>=16&&hour<19)
  const intensity=hour<5?.15:hour>=22||hour<6?.36:peak?.94:.69
  const density=intensity*(spec.series==='R211S'?.55:1)*(low?.7:1)
  const distance=secondary?(low?31:57):(low?41:68)
  for(let i=0;i<cars.length;i++){
    const car=train.cars[i]
    if(!car.visible||car.position.distanceToSquared(eye)>distance*distance)continue
    local.makeRotationFromQuaternion(car.quaternion).setPosition(car.position)
    const riders=cars[i],count=riders.length*density
    for(const p of riders){
      if(p.rank>count)continue
      draw(p.passenger,transform.multiplyMatrices(local,p.local),1,1)
    }
  }
}
