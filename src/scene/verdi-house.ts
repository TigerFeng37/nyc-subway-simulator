import {MeshStandardMaterial,SphereGeometry} from 'three'
import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout,roomFrame} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {canvasMap} from './materials.ts'
import {plate} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {bronze,patina,rise} from './verdi-plan.ts'

const orb=new SphereGeometry(.5,12,8)
export function globe(b:Batch,d:number,x:number,y:number,r:number,lit=true){
  b.place(orb,lit?'lamp':'base',d,x,y,2*r,(lit?1.71:2)*r,2*r,lit?0xffe5be:0xbfb195)
}

export function pendant(b:Batch,d:number,x:number,y:number){
  globe(b,d,x,y,.152)
  b.pole('steel',d,x,y+.047,.159,.054,0x4a5149)
  b.pole('column',d,x,y+.089,.121,.056,bronze)
  b.pole('column',d,x,y+.144,.065,.076,bronze)
  b.pole('steel',d,x,y-.137,.018,.018,bronze)
}

export function entryDoors(state:Layout,b:Batch,d:number,s:number,leaves:number,width:number,modern:boolean){
  const half=width/2,span=width/leaves,y=2.356
  const wood=modern?0xa27442:0xbc8c4b
  for(const k of [-1,1]){
    b.box('column',d,k*(half+.063),y/2,.131,y,.144,patina)
  }
  b.box('column',d,0,y,width+.252,.153,.163,patina)
  const legend=plate(b,'verdi-pushbar',290,41,(p,w,h)=>{
    p.fillStyle='#36443e';p.fillRect(0,0,w,h)
    label(p,'P U S H',145,20,26,247,'#ecd291','center')
  })
  for(let j=0;j<leaves;j++){
    const k=j<leaves/2?-1:1,t=(j+.5)*span-half
    const open=Math.abs(t)<span*(leaves%2===0?.99:1.25)
    const axis=open?roomFrame(t+k*(Math.abs(t)<.001?-.5:.5)*span,d+s*span/2,rise,HALF):roomFrame(t,d,rise)
    run(state,b,axis,()=>{
      b.box('base',0,0,.312,span-.009,.616,.068,wood)
      b.box('steel',0,0,.143,span-.029,.287,.073,0x968978)
      b.box('glass',0,0,1.42,span-.104,1.589,.026,0xb8d7cc)
      for(const k of [-1,1])b.box('paint',0,k*(span/2-.049),1.149,.095,2.298,.081,wood)
      for(const h of [.595,2.227])b.box('paint',0,0,h,span-.017,.127,.089,wood)
      b.box('steel',0,0,.905,span-.046,.141,.117,0x877560)
      b.box('steel',0,0,.913,span-.138,.055,.199,0xbdaf96)
      b.face(legend,-.104*s,0,.909,.351,.045,s>0?0:PI)
    })
  }
}

// Thin patterned iron or painted wood around a round opening. Use a
// continuous strip so the curved outline reads at grazing angles.
export function border(b:Batch,d:number,x:number,y:number,w:number,h:number,thick:number,
  color:number,start=0,finish=PI){
  b.ribbon('paint',color,30,(t,k)=>{
    const a=start+(finish-start)*t
    return [b.coord(d,x+(w+k*thick)*Math.cos(a),y+(h+k*thick)*Math.sin(a)),t,k]
  })
}

export function streetNumber(b:Batch,d:number,s:number,y:number,modern:boolean){
  const key=modern?'verdi-blue-disc':'verdi-faience'
  b.ownSign(key)
  if(!b.kit.has(key)){
    const m=canvasMap(296,296,(p,w,h)=>{
      const form=(inset:number,c:string)=>{
        p.fillStyle=c
        if(modern){p.beginPath();p.arc(148,148,148-inset,0,2*PI);p.fill()}
        else{
          p.fillRect(inset,42+inset,w-2*inset,h-84-2*inset)
          p.fillRect(42+inset,inset,w-84-2*inset,h-2*inset)
        }
      }
      form(0,modern?'#efeeda':'#806238')
      form(7,modern?'#274c82':'#e9d299')
      if(!modern)form(14,'#6480a2')
      p.textAlign='center';p.textBaseline='middle'
      p.font=modern?'164px Arial':'italic 151px Georgia'
      p.fillStyle='#584c45';p.fillText('72',151,163,224)
      p.fillStyle=modern?'#fff':'#f3dfaf';p.fillText('72',147,158,224)
    })
    b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(m),alphaTest:.42,roughness:.29,
      metalness:.06,emissiveMap:m,emissive:0xf9f4df,emissiveIntensity:.23}))
  }
  const w=modern?1.119:1.047
  b.face(key,d+s*.069,0,y,w,w,s>0?PI:0)
  if(modern)b.face(key,d-s*.032,0,y,w,w,s>0?0:PI)
}

// Mount a pair of the same live displays as the platform below. Each
// side of the hall shows the trains reached by its own stairs.
export function arrivalScreens(state:Layout,b:Batch){
  for(const {deck} of state.main.ctx){
    const k=deck.uptown?1:-1,x=2.961*k
    for(const d of [39.139,47.107]){
      b.box('rubber',d,x,2.839,.195,.515,2.077,0x181d1d)
      b.face(deck.panels.clock,d,x-.105*k,2.859,1.972,.375,-k*HALF)
      b.box('steel',d,x,2.602,.201,.032,2.109,0x515856)
      for(const j of [-1,1])b.box('column',d+j*.687,x,3.284,.041,.469,.043,patina)
    }
  }
}
