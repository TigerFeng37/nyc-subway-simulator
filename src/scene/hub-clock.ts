// Working New York dials reuse the station clock and local light setting.
import {BoxGeometry,CircleGeometry,CylinderGeometry} from 'three'
import {prefs} from '../preferences.ts'
import {PI,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {SolarClock} from './solar.ts'

const dial=new CircleGeometry(.5,42)
const disk=new CylinderGeometry(.5,.5,1,32).rotateX(PI/2)
const eastern=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const movements=new WeakMap<Batch,(elapsed:number)=>void>()
const edge=0xd9c9ad,bronze=0x493d32
export function clockUpdate(b:Batch,elapsed:number){movements.get(b)?.(elapsed)}

export function dialClock(b:Batch,d:number,h:number,keyName='east-180-clock',street=false){
  const key=plate(b,keyName,384,384,(p,w,h)=>{
    p.fillStyle='#ecede3';p.fillRect(0,0,w,h)
    p.translate(w/2,h/2);p.fillStyle='#171917';p.textAlign='center'
    p.font='bold 33px Georgia,serif'
    const numbers=street?['12','1','2','3','4','5','6','7','8','9','10','11']:
      ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    for(let j=0;j<60;j++){
      p.fillRect(-2,-180,4,j%5===0?16:7)
      if(j%5===0){
        if(street)p.rotate(-j*PI/30)
        if(street)p.fillText(numbers[j/5],136*Math.sin(j*PI/30),11-136*Math.cos(j*PI/30),55)
        else p.fillText(numbers[j/5],0,-125,62)
        if(street)p.rotate(j*PI/30)
      }
      p.rotate(PI/30)
    }
  })
  const diameter=1.143
  b.place(disk,'base',d-.169,0,h,diameter+.187,diameter+.187,.253,street?0x162325:edge)
  b.place(disk,'paint',d-.063,0,h,diameter+.073,diameter+.073,.148,street?0x263131:bronze)
  b.place(dial,key,d+.024,0,h,diameter,diameter,.023,0xffffff,PI)
  b.place(disk,'paint',d+.079,0,h,.108,.108,.083,bronze)
  const hands=[.339,.511].map((length,i)=>({
    length,arm:b.ownMesh(new BoxGeometry(i?.027:.048,length,.021),b.kit.material('gloom')),
    center:b.coord(d+.048+i*.021,0,h),right:b.coord(d,0,0).sub(b.coord(d,1,0))
  }))
  const clock=new SolarClock(),yaw=b.frame(d).yaw
  let last=-1
  const update=(elapsed:number)=>{
    const stamp=clock.sample(prefs.light,elapsed).timestamp
    const n=Math.floor(stamp/60000)
    if(n===last)return
    const [hours,minutes]=eastern.format(stamp).split(':').map(Number)
    for(const [i,{arm,length,center,right}] of hands.entries()){
      const theta=2*PI*(i?minutes/60:(hours+minutes/60)/12)
      arm.position.copy(center).addScaledVector(right,Math.sin(theta)*length*.423)
      arm.position.y+=Math.cos(theta)*length*.423
      arm.rotation.set(0,yaw+PI,-theta,'YXZ')
    }
    last=n
  }
  update(0)
  const previous=movements.get(b)
  movements.set(b,previous?elapsed=>{previous(elapsed);update(elapsed)}:update)
}

