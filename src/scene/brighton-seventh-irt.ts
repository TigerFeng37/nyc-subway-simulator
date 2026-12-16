// A sightline from the north end of the Manhattan platform catches the
// adjacent E4 local through a short opening. Only three car lengths can
// intersect the visible section. Leave the other seven out of the scene.
import {type Frame,truckChord} from '../course.ts'
import {type Flatbush,flatbushPlan,flatbushX,flatbushY} from '../nyc-flatbush.ts'
import {timetable} from '../nyc-passing.ts'
import {getTrainSpec} from '../train/fleet.ts'
import {unionJourney,unionTracks} from '../union.ts'
import {type Batch,coord,HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import type {Crossing} from './paid-station.ts'
import {plate} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {floor} from './brighton-seventh-plan.ts'

let profile:Flatbush|undefined
function local(){
  if(!profile){
    const {line}=unionJourney('3',1,true,true)
    profile=flatbushPlan(unionTracks(line)[line.code][0].stops,1,line.code)!
  }
  return profile
}
export const irtX=(d:number)=>flatbushX(local(),927-d,false)
export const irtY=(d:number)=>flatbushY(local(),927-d,false)-23.234

function truck(state:Layout,d:number):Frame{
  const frame=state.frame(floor,d),p=coord(frame,irtX(d),irtY(d))
  return {...frame,x:p.x,y:p.y,z:p.z}
}
const car=getTrainSpec('H'),pitch=car.length
const moving=new WeakMap<Batch,{state:Layout;start?:number}>()

function position(state:Layout,b:Batch,d:number){
  const half=car.truckSpacing/2
  const p=truckChord(truck(state,d-half),truck(state,d+half))
  b.group.rotation.set(p.pitch,p.yaw,0,'YXZ')
  b.group.position.set(p.x,p.y,p.z)
}

function sideSheet(b:Batch){
  const key=plate(b,'seventh-irt-local',1536,256,(c,w,h)=>{
    const shell=c.createLinearGradient(0,0,0,h)
    for(const [i,shade] of ['#61686d','#dbdcd5','#939796','#d7dad9','#b3b6b0','#717473','#d4d8cf','#969994'].entries())
      shell.addColorStop(i/7,shade)
    c.fillStyle=shell;c.fillRect(0,0,w,h)
    const scale=w/(pitch-2*car.endSetback)
    function pane(d:number,width:number){
      const mid=w/2+d*scale,t=width*scale
      c.fillStyle='#1e2425'
      c.beginPath();c.roundRect(mid-t/2,51,t,102,8);c.fill()
      c.globalCompositeOperation='destination-out'
      c.beginPath();c.roundRect(mid-t/2+4,55,t-8,94,6);c.fill()
      c.globalCompositeOperation='source-over'
      if(t>65){
        c.fillStyle='#474c4d';c.fillRect(mid-t/2+3,84,t-6,6)
        c.fillStyle='#b4bcb8';c.fillRect(mid-t/2+3,85,t-6,2)
      }
    }
    for(const y of [17,26,165,179,194,208,221]){
      c.fillStyle='#64655f';c.fillRect(0,y,w,3)
      c.fillStyle='#cecec9';c.fillRect(0,y+3,w,3)
    }
    for(const d of car.doors){
      const u=w/2+d*scale,x=car.doorWidth*scale
      c.fillStyle='#343736';c.fillRect(u-x/2-4,25,x+8,222)
      const leaf=c.createLinearGradient(u-x/2,0,u+x/2,0)
      leaf.addColorStop(0,'#89918e');leaf.addColorStop(.292,'#c9cac6')
      leaf.addColorStop(.578,'#a5abaa');leaf.addColorStop(1,'#7d8483')
      c.fillStyle=leaf;c.fillRect(u-x/2,28,x,215)
      for(const k of [-1,1]){
        c.fillStyle='#252727';c.fillRect(u+k*x/4-19,161,38,9)
        c.fillStyle='#e1e0db';c.fillRect(u+k*x/4-15,164,28,2)
        c.fillStyle='#c3c3bb';c.fillRect(u+k*(x/2-4),46,2,179)
      }
      c.fillStyle='#454949';c.fillRect(u-2,28,4,218)
      for(const k of [-1,1])pane(d+k*car.doorWidth/4,.427)
    }
    for(const k of [-1,1]){
      pane(k*6.657,1.132)
      for(const d of [1.639,3.197])pane(d*k,1.355)
    }
    c.fillStyle='#141719';c.fillRect(891,3,241,41);drawBullet(c,'3',917,24,18)
    c.fillStyle='#fff';c.font='bold 19px Arial';c.fillText('Harlem – 148 St',943,22,162)
    c.font='bold 14px Arial';c.fillText('7 Avenue Express',943,38,162)
    // Decal above the end window and a small service mark on each leaf.
    for(let i=0;i<13;i++){
      c.fillStyle=i%2?'#f7eee8':'#9d3530';c.fillRect(1437,8+i*2.13,55,2.23)
    }
    c.fillStyle='#253a5c';c.fillRect(1437,8,23,15)
    c.fillStyle='#fff';for(let i=0;i<30;i++)c.fillRect(1439+i%6*3.5,9+Math.floor(i/6)*3,1.5,1.5)
  })
  b.kit.material(key).alphaTest=.47
  return key
}

function body(b:Batch){
  const L=pitch-2*car.endSetback,W=car.width,key=sideSheet(b)
  const metal=0xaeb5b3
  // Open windows in the near sheet reveal physical seats, partitions
  // and poles. The grille frames a high three-quarter view into the car.
  b.box('steel',0,0,.994,W,.232,L,metal)
  b.box('steel',0,0,3.189,W,.145,L,metal)
  b.box('steel',0,W/2-.034,2.07,.068,2.284,L,metal)
  b.box('strip',0,.426,3.083,.217,.039,L-.265,0xf7efda)
  b.box('base',0,0,1.134,W-.083,.045,L-.291,0x787a70)
  for(const s of [-1,1]){
    const x=s*(W/2-.32)
    for(const d of [-6.467,-2.417,2.417,6.467]){
      const len=Math.abs(d)>4?1.574:3.021
      b.box('paint',d,x,1.558,.519,.155,len,0xee9c32)
      b.box('paint',d,x+s*.235,1.846,.119,.492,len,0xe47526)
      for(const k of [-1,1]){
        b.pole('steel',d+len*.489*k,x-s*.226,2.138,.021,1.946,0xc8c5bc)
        b.box('base',d+len*.473*k,x,1.658,.492,.644,.038,0xe1d1bc)
      }
    }
  }
  for(const d of [-4.741,0,4.741])b.pole('steel',d,0,2.122,.029,1.984,0xddd8c3)
  b.face(key,0,-W/2-.006,2.069,L,2.385,-HALF)
  for(const [y,w] of [[3.32,W-.074],[3.446,W-.438],[3.545,W-.852]])
    b.box('steel',0,0,y,w,.138,L-.12,0x9e9f97)
  for(const d of [-5.27,-1.472,1.486,5.274]){
    b.box('column',d,0,3.608,.986,.057,1.365,0x626562)
    for(let j=-3;j<=3;j++)b.box('steel',d+j*.151,0,3.638,.883,.022,.059,0x949794)
  }
  for(const s of [-1,1]){
    const d=s*(L/2+.014)
    b.box('steel',d,0,2.051,W-.094,2.258,.061,metal)
    b.box('grime',d+s*.035,0,2.151,.834,2.148,.047,0x515955)
    for(const k of [-1,1]){
      b.box('rubber',d,k*.848,2.396,.629,.841,.067,0x242625)
      b.box('steel',d+s*.079,k*.848,2.382,.548,.739,.09,0x747974)
    }
    b.box('steel',s*car.truckSpacing/2,0,.46,2.099,.397,2.361,0x343835)
    b.box('grime',d,0,.638,.422,.218,.423,0x4d504b)
  }
  b.box('grime',0,0,.604,2.137,.511,7.312,0x313937)
}

function slot(i:number):Crossing['parts'][number]{
  return {
    name:'Eastern Parkway local '+(i+1),
    show:p=>p.u>3.38&&p.v>66.169&&p.h<1.24,
    make(state,b){
      moving.set(b,{state})
      b.onRail(d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0,pitch:0}),()=>body(b))
      position(state,b,87.48-i*pitch)
    },
    update(b,elapsed){
      const ref=moving.get(b)!
      ref.start??=elapsed
      // Time the first train to the approach to the grille. Later
      // passes share the game's 3 headway and freeze with simulation time.
      const t=(elapsed-ref.start)%timetable['3'].headway
      const head=84.73+t*14.23
      const index=i+3*Math.max(0,Math.ceil((head-i*pitch-111.012)/(3*pitch)))
      const d=head-index*pitch,visible=index<car.count&&d>64.122
      for(const mesh of b.group.children)mesh.visible=visible
      if(visible)position(ref.state,b,d)
    }
  }
}
export const irtLocal=[slot(0),slot(1),slot(2)]
