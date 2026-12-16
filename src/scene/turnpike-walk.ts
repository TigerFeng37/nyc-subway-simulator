// The open sidewalk of the Union Turnpike underpass. Viewed from the
// street elevator, the glass is on the left. The return bends right
// around the steel pier and rises to the eastern fare control.
import {Color,MeshStandardMaterial} from 'three'
import {HALF,random,type Batch} from './geometry.ts'
import {roomFrame,street,avenue,type Layout} from './hub-plan.ts'
import {box,room,run,blade,strip} from './hub-room.ts'
import {incline} from './hub-paid.ts'
import {lobby} from './paid-halls.ts'
import {wayfinding} from './union-stairs.ts'
import {plate} from './union-signs.ts'
import {panel,accessibility,bullets,center,arrow,label} from './nyc-sign-graphics.ts'
import {canvasMap} from './materials.ts'
import {streetLift} from './lexington-fares.ts'
import {queensExit} from './queens-fares.ts'

export const eastFloor=4.572,passageFloor=3.967
export const eastEnd=18.632,outer=13.665
const h=2.844,glass=11.181,inner=14.994
const ramp=15.272,rise=eastFloor-passageFloor
const bend=10.172,start=14.315,end=25.866
const landing=29.721,lobbyEdge=30.552,sidewalk=36.572
const base=street(passageFloor),top=street(eastFloor)
const tan=0xbeac8d,blue=0x24395a

// Alternating ashlar, from the curb up to the girder. The joints turn
// the corner at the framed recess above the Union Turnpike staircase.
function masonry(b:Batch,a:number,z:number,x:number,y:number,k:number){
  b.box('cement',(a+z)/2,x-k*.078,y/2,.128,y,z-a,0x766957)
  const rng=random(8269+Math.round(z*347))
  const colors=[0xb19675,0xaa987e,0xc4ad8a,0x97856c,0xab957a,0xb6a389,0x9c8b76]
  const n=Math.max(1,Math.round(y/.329))
  for(let j=0;j<n;j++){
    let d=a
    while(d<z-.015){
      let w=.407+rng()*.446
      if(z-d<w+.271)w=z-d
      b.box('base',d+w/2,x-k*.024,(j+.5)*y/n,.075+rng()*.019,y/n-.014,w-.015,colors[Math.floor(rng()*colors.length)])
      d+=w
    }
  }
}

// Ten columns by twelve rows of pressed glass. The outer bevel picks
// up the ceiling light, with a much softer green cast in the centers.
function blocks(b:Batch){
  const key='kew-pressed-glass'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(800,960,(p,w,h)=>{
    const rng=random(7635)
    p.fillStyle='#968e77';p.fillRect(0,0,w,h)
    for(let j=0;j<12;j++)for(let i=0;i<10;i++){
      p.save();p.translate(i*80,j*80)
      const rim=p.createLinearGradient(0,0,79,72)
      rim.addColorStop(0,'#fffde9');rim.addColorStop(.39,'#7f938e')
      rim.addColorStop(.67,'#d6dcdc');rim.addColorStop(1,'#5d6962')
      p.fillStyle=rim;p.fillRect(1.9,1.9,76.2,76.2)
      p.fillStyle='#354949';p.fillRect(5,5,70,70)
      const x=30+rng()*29,y=20+rng()*30
      const center=p.createRadialGradient(x,y,1,39,40,47)
      center.addColorStop(0,'#96afb0');center.addColorStop(.52,'#839793')
      center.addColorStop(.79,'#dce3d9');center.addColorStop(1,'#3c5356')
      p.fillStyle=center;p.fillRect(7,7,66,66)
      for(let n=0;n<9;n++){
        p.strokeStyle=n%3?'#ffffff40':'#f6edcf50';p.lineWidth=.85+rng()*2.1
        p.beginPath()
        const x=8+rng()*10
        p.moveTo(x,8);p.bezierCurveTo(x-5,22,x+7,49,x,70);p.stroke()
      }
      const glint=(.4+rng()*.8)*Math.max(0,1-j/8)*Math.max(0,Math.sin(i*.72-.685))
      p.fillStyle='rgba(255,254,236,'+glint+')'
      p.fillRect(8,8,61,61)
      for(let n=0;n<30;n++){
        p.fillStyle=rng()>.51?'#1019161a':'#fffded3e'
        p.fillRect(rng()*62+6,rng()*62+6,rng()*4+1,1+rng()*5)
      }
      p.lineWidth=1.4;p.strokeStyle='#fffbe0a3';p.strokeRect(10,10,59,59)
      p.restore()
    }
  }))
  b.kit.set(key,new MeshStandardMaterial({map,metalness:.16,roughness:.232,bumpMap:map,bumpScale:.004,
    emissive:0xfff7ea,emissiveMap:map,emissiveIntensity:.387}))
  return key
}

function glassWall(b:Batch,a:number,z:number,x:number,k:number){
  const key=blocks(b)
  const n=Math.max(1,Math.round((z-a)/2.038)),w=(z-a)/n
  b.box('base',(a+z)/2,x,.124,.241,.248,z-a,tan)
  b.box('column',(a+z)/2,x,h-.123,.243,.246,z-a,blue)
  for(let i=0;i<n;i++){
    const d=a+(i+.5)*w
    b.box('glass',d,x-k*.079,h/2,.115,h-.477,w,0x49959a)
    const lit=1.037+.471*Math.sin(d*.728)+.217*Math.cos(d*2.637)
    b.face(key,d,x+k*.026,h/2,w,h-.474,k*HALF,new Color(lit*.947,lit,lit*.965))
    b.box('light',d,x+k*.148,h-.21,.18,.072,w-.081,0xfff9ef)
    b.box('lamp',d,x+k*.152,h-.242,.111,.042,w-.087,0xfff7e7)
  }
  for(let i=0;i<=n;i++){
    const d=a+w*i
    b.box('column',d,x,h/2,.218,h,.109,blue)
    b.box('paint',d,x+k*.067,h/2,.12,h-.333,.151,blue)
  }
}

function porch(state:Layout,b:Batch){
  const axis=avenue(passageFloor)
  // The entrance and the street elevator stand side by side at the
  // outer end of the walkway. A small brick reveal frames each door.
  const stair=15.416,car=20.678,w=3.016
  const opening=box(base,lobbyEdge,sidewalk,-23.381,-glass)
  room(state,b,opening,h+.342)
  run(state,b,base,()=>{
    masonry(b,lobbyEdge,sidewalk,-23.381,h+.342,1)
    streetLift({...state.main.ctx[0],b},sidewalk,-car,'EL434')
    blade(b,sidewalk-1.106,-stair,h+.349,2.473,wayfinding(b,'Exit Union Tpke'),wayfinding(b,'Trains','EF'))
    blade(b,sidewalk-1.274,-car,h+.349,2.478,wayfinding(b,'To street','','EL434'),wayfinding(b,'Trains','EF'))
    strip(b,lobbyEdge,sidewalk,-stair,h+.24,true)
    strip(b,lobbyEdge,sidewalk,-car,h+.244,true)
  })
  state.blocks.push(box(base,sidewalk-.229,sidewalk+.72,-car-1.177,-car+1.177))
  run(state,b,axis,()=>{
    masonry(b,inner,23.381,lobbyEdge,h+.342,1)
    for(const [a,z] of [[glass,stair-w/2],[stair+w/2,car-1.168],[car+1.168,23.381]]){
      masonry(b,a,z,sidewalk,h+.342,-1)
    }
    // Flat springers and a shallow segmental crown. Each voussoir
    // turns its joints toward the center of the curve.
    for(const k of [-1,1]){
      const q=stair+k*(w/2+.123)
      b.box('base',q,sidewalk-.079,1.22,.428,2.44,.256,tan)
      b.box('base',q,sidewalk-.127,2.411,.458,.15,.363,0xd3c1a4)
    }
    const radius=3.569,angle=Math.asin((w/2+.17)/radius)
    for(let i=-10;i<=10;i++){
      const t=i*angle/10
      b.box('base',stair+Math.sin(t)*radius,sidewalk-.092,2.918-radius*(1-Math.cos(t)),
        .407,i?.318:.421,.175,Math.abs(i)%3?0xbda78d:0xd0b99c,0,-t)
    }
    b.box('steel',stair,sidewalk-.127,3.114,.48,.126,3.684,0x534a3b)
  })
  queensExit(state,b,roomFrame(sidewalk,stair,passageFloor,HALF),w,'','S5')
}

export function turnpikeWalk(state:Layout,b:Batch){
  const main=state.main
  // A narrow rectangular strip with a wider landing for the half turn.
  room(state,b,box(base,bend,start,-eastEnd,-glass),h)
  room(state,b,box(base,start,lobbyEdge,-inner,-glass),h)
  room(state,b,box(top,end,landing,-eastEnd,-ramp),h)
  // Overlap just the walkable rectangles at the two open seams.
  // The visible stone floors still meet at a single tile joint.
  state.rooms.push(box(base,start-.53,start+.53,-inner,-glass),
    box(base,lobbyEdge-.53,lobbyEdge+.53,-inner,-glass))
  const v=(ramp+eastEnd)/2
  incline(state,b,main,base,start,end,-v,eastEnd-ramp,eastFloor,h)
  b.onRail(d=>{
    const p=state.frame(base,d)
    p.y+=rise*(d-start)/(end-start)
    return p
  },()=>{
    b.sweep('cement',start,end,[[-eastEnd,h],[-ramp,h]],0xb6a78e)
    b.sweep('base',start,end,[[-eastEnd+.033,0],[-eastEnd+.033,h]],0xb8ab97)
    b.sweep('base',start,end,[[-ramp,0],[-ramp,h]],0xad9b82)
    strip(b,start,end,-v,h-.019,true)
  })
  run(state,b,base,()=>{
    glassWall(b,bend,sidewalk,-glass,-1)
    masonry(b,start,lobbyEdge,-inner,h,1)
    masonry(b,bend,start,-eastEnd,h,1)
    for(const y of [h-.169,h-.267]){
      b.pipe('steel',bend+.133,lobbyEdge,-inner+.179,y,.052,y>h-.2?0x413732:0xbeb5a6)
    }
    const direction=plate(b,'turnpike-ramp',1152,218,panel((p,w)=>{
      arrow(p,6,center,4.96)
      accessibility(p,14.4,center-1,2.72)
      label(p,'Ramp',18,center-1.018,5.2,17,'#ffffff')
      bullets(p,'EF',w-28,center,4.806)
      arrow(p,w-6,center,4.932,.5)
    }))
    blade(b,20.365,-13.121,h+.054,2.581,wayfinding(b,'Exit Union Tpke'),direction)
    blade(b,28.794,-13.121,h+.034,2.887,wayfinding(b,'To street','','EL434'),direction)
    strip(b,bend,start,-v,h-.015,true)
    for(const d of [16.73,21.998,27.266]){
      b.box('column',d,-13.085,h-.058,3.841,.117,.212,0x766d60)
    }
  })
  run(state,b,avenue(passageFloor),()=>{
    glassWall(b,glass,eastEnd,bend,1)
    const mid=(ramp+inner)/2
    b.pole('steel',mid,start-.415,h/2,.428,h,0x605e55)
    for(const y of [.132,h-.176]){
      b.pole('base',mid,start-.415,y,.563,.264,y<1?0xe1d4bc:0x4f4a43)
    }
    for(let j=0;j<12;j++){
      const t=j*Math.PI/6
      b.pole('steel',mid+.422*Math.cos(t),start-.415+.422*Math.sin(t),h/2,.037,h-.261,0x858277)
    }
  })
  state.blocks.push(box(base,start-.918,start+.082,-ramp-.337,-inner+.337))
  run(state,b,top,()=>{
    masonry(b,end,landing,-ramp,h,-1)
    const trains=plate(b,'turnpike-trains',1010,212,panel(p=>{
      arrow(p,6,center,4.92,-1)
      label(p,'Trains',13,center+.037,7.721,24,'#ffffff')
      bullets(p,'EF',44,center,4.829)
    }))
    b.box('base',landing-.107,-v,2.126,2.066,.456,.16,0x1f2122)
    b.face(trains,landing-.195,-v,2.126,2.032,.421,0)
    strip(b,end,landing,-v,h-.081,true)
  })
  run(state,b,avenue(eastFloor),()=>masonry(b,ramp,eastEnd,landing,h,-1))
  porch(state,b)
  // The platform side of the return opens directly across from the
  // east gate. On the lower leg there is a solid wall in this position.
  const q=box(top,outer,landing,-29.592,-eastEnd)
  lobby(state,b,main,q,3.098,{band:0,lights:[-27.717,-24.278,-21.43],
    open:[{k:-2,d:-(29.592+eastEnd)/2,w:29.592-eastEnd},
          {k:1,d:(end+landing)/2,w:landing-end}]})
  run(state,b,top,()=>{
    blade(b,22.024,-22.349,2.881,3.282,wayfinding(b,'Exit Union Tpke'),wayfinding(b,'Trains','EF'))
  })
}
