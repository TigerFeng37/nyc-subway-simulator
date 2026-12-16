import type {Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {blockGlass,endGlass} from './verdi-finish.ts'
import {type Shaft,direction,lifts,rise,patina} from './verdi-plan.ts'
import {accessibility,bullets,label,red} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'

const metal=0xb0b4ae,black=0x151a1a,door=1.055

function jamb(b:Batch,q:Shaft,h:number,ceiling:number){
  const {width,up,code}=q
  const cap=h+2.526,glass=width/2-.034
  for(const s of [-1,1]){
    const x=s*(door/2+.086),k=s*glass
    b.box('steel',.064,x,h+1.097,.151,2.194,.168,metal)
    endGlass(b,.018,Math.min(x,k),Math.max(x,k),h+.176,h+2.175)
    b.box('column',.055,s*(door+width)/4,h+.092,(width-door)/2,.184,.149,patina)
    b.box('rubber',-.034,x,h+1.48,.066,.138,.022,black)
  }
  b.box('steel',.057,0,h+2.345,width,.357,.167,metal)
  endGlass(b,.016,-glass,glass,cap,ceiling)
  const face=plate(b,'verdi-car-'+(h?code:'exit'),1080,149,(p,w,z)=>{
    p.fillStyle='#121719';p.fillRect(0,0,w,z)
    accessibility(p,74,74,61)
    if(!h){
      p.fillStyle=red;p.fillRect(154,0,282,z);label(p,'Exit',165,71,135,260)
      label(p,'Broadway',459,41,69,600);label(p,'72 St & 73 St',459,112,69,600)
    }else{
      label(p,direction(up),158,74,76,557);bullets(p,'123',891,73,52)
    }
  })
  b.box('rubber',-.036,0,h+2.393,width-.177,.279,.042,black)
  b.face(face,-.059,0,h+2.393,width-.202,.256,0)
  const id=plate(b,'verdi-'+code,198,49,(p,w,y)=>{
    p.fillStyle='#171919';p.fillRect(0,0,w,y);label(p,code,w/2,24,40,181,'#fff','center')
  })
  b.face(id,-.035,0,h+2.207,.31,.078,0)
  const panel=-width/4-door/4
  b.box('steel',-.026,panel,h+1.198,.245,1.821,.087,metal)
  b.box('rubber',-.073,panel,h+1.778,.147,.145,.024,black)
  for(const k of [-1,1])b.box('lamp',-.086,panel+k*.034,h+1.778,.023,.103,.017,
    h?0xff3b21:0x5afd4b,0,0,(h?1:-1)*.743*k)
  b.box('rubber',-.076,panel,h+1.013,.168,.185,.022,black)
  b.rod('chrome',b.coord(-.082,panel,h+1.013),b.coord(-.115,panel,h+1.013),.045,metal)
  b.box('steel',0,0,h+.004,door+.01,.01,.178,metal)
  for(const n of [-1,0,1])b.box('rubber',n*.054,0,h+.012,door,.007,.009,black)
}

export function elevators(state:Layout,b:Batch){
  for(const q of lifts){
    const {axis,code,depth,width}=q,cap=rise+3.489
    run(state,b,axis,()=>{
      for(const k of [-1,1]){
        const x=width*k/2
        b.sweep(blockGlass(b),.025,depth-.025,[[x,.134],[x,cap]],0xe7ece8,.774)
        for(const d of [.039,depth-.044])b.box('column',d,x,cap/2,.115,cap,.116,patina)
        for(const h of [.11,2.54,3.58,rise+.092,cap-.072]){
          b.box('steel',depth/2,x,h,.127,.149,depth,patina)
        }
        b.box('column',depth/2,x-k*.057,cap/2,.048,cap,.099,0x626d69)
      }
      endGlass(b,depth,-width/2,width/2,.157,cap)
      b.box('steel',depth/2,0,cap,width+.104,.122,depth+.063,patina)
      for(const d of [0,depth])for(const h of [3.603,rise])
        b.box('column',d,0,h,width,.133,.122,patina)
      for(const h of [.092,2.54,rise+.109,cap-.059])
        b.box('steel',depth,0,h,width,.137,.142,patina)
      endGlass(b,.016,-width/2,width/2,3.6,rise)
      jamb(b,q,0,3.604);jamb(b,q,rise,cap)
    })
    installLift(state,b,{axis,code,width,depth,door,rise})
  }
}
