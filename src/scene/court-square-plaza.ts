// The old moving walkway led past a circular fare canopy with two
// dissimilar banks. ES265X/266X bring riders here from 25-01 Jackson.
import {type Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {run,box,blade} from './hub-room.ts'
import {across,curb,lower,under,pass,sky,steel,black,white} from './court-square-plan.ts'
import {plate,label,controlEntry,exitSign} from './union-signs.ts'
import {booth} from './atlas-stack-gates.ts'
import {pickets,reader,turnstiles} from './verdi-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {glassBank,bankRun,panel} from './mixed-station.ts'
import {slab} from './willets-point-steel.ts'
import {lobby} from './paid-halls.ts'
import {vending} from './queens-fares.ts'

const bank=across(pass,0,0)
export const accessGate=5.874,exitWidth=3.918
export const jacksonCenter=5.489
const cap=2.999
export const jacksonLower={...pass,u:pass.u+pass.c*jacksonCenter,v:pass.v-pass.s*jacksonCenter}
export const jacksonUpper={...jacksonLower,h:curb.h}
export const jacksonStart=13.66,jacksonEnd=jacksonStart+bankRun(curb.h-lower)
const silver=0xaeb5b3

function turnstileBank(state:Layout,b:Batch){
  const d=.193
  const gate=accessGate
  for(const [a,z] of [[-13.66,-gate-.82],[-gate+.82,gate-.82],[gate+.82,13.66]])
    state.blocks.push(box(bank,d-.687,d+.687,a,z))
  run(state,b,bank,()=>{
    b.box('column',d,0,2.412,27.312,.113,.475,silver)
    for(const k of [-1,1]){
      const x=k*2.982,count=k<0?4:3,mid=count*.3915+.114
      turnstiles(b,d,1,count,x)
      pickets(b,d,Math.min(k*1.032,x-k*mid),Math.max(k*1.032,x-k*mid),0,2.34)
      pickets(b,d,Math.min(k*(gate-.82),x+k*mid),Math.max(k*(gate-.82),x+k*mid),0,2.34)
      pickets(b,d,Math.min(k*(gate+.82),k*13.66),Math.max(k*(gate+.82),k*13.66),0,2.34)
      for(const s of [-1,1]){
        const at=gate*k+s*.82
        b.box('steel',d,at,.615,.14,1.23,.552,steel)
        b.box('steel',d-.492,at,.807,.054,.942,.687,silver)
        b.box('rubber',d,at,.124,.17,.247,.563,black)
      }
      reader(b,d+.265,k*gate-.82,1)
      // The canopy strip crosses beneath the glazed drum. Hang the entry
      // panels above the turnstile loops, lower the metal at the ends.
      b.box('steel',d,x,2.568,3.832,.587,.429,silver)
      b.box('rubber',d,x,2.589,2.691,.402,.438,black)
      b.face(controlEntry(b,'EGF7'),d+.224,x,2.59,2.641,.378,Math.PI)
      b.face(exitSign(b,'Court Sq & 44 Dr'),d-.224,x,2.59,2.642,.378,0)
      for(const x of [k*1.166,k*4.837]){
        b.box('steel',d,x,1.13,.133,2.26,.435,silver)
        b.box('chrome',d-.202,x,1.151,.151,2.302,.041,white)
      }
    }
    b.box('steel',d,0,2.559,2.348,.489,.421,white)
    b.box('lamp',d,0,2.892,8.865,.066,.212,0xffecd8)
  })
  state.blocks.push(box(pass,-1.024,1.024,-.632,1.038))
  run(state,b,pass,()=>{
    booth({...state.lines.get('F09')!.ctx[0],b},0,.214,1,-.014,'Information')
    for(const k of [-1,1]){
      b.box('steel',0,.212+k*.768,.504,.047,.884,1.861,silver)
      b.box('steel',k*.936,.212,.521,1.541,.849,.065,silver)
    }
    b.box('steel',0,.231,2.575,1.719,.093,2.094,steel)
  })
}

// Revolving doors to the private tower lobby are visible beyond the
// public concourse. The centre doors face a second terrazzo vestibule.
function offices(state:Layout,b:Batch){
  const d=8.815
  const labelKey=plate(b,'one-court-square',1248,139,(p,w,h)=>{
    p.fillStyle='#15161a';p.fillRect(0,0,w,h)
    label(p,'O N E   C O U R T   S Q U A R E',w/2,h*.523,71,w*.89,'#ffefd4','center')
  })
  run(state,b,bank,()=>{
    for(const k of [-1,1]){
      const x=k*2.039
      b.pole('steel',d,x,1.128,.035,2.256,silver)
      b.pole('steel',d,x,2.157,.891,.153,silver)
      for(let i=0;i<3;i++){
        const u=(i+.124)*Math.PI*2/3
        const q=d+Math.sin(u)*.426,v=x+Math.cos(u)*.426
        b.box('glass',q,v,1.126,.846,2.094,.026,0x82959d,-u)
        for(const h of [.131,1.131,2.093])
          b.box('steel',q,v,h,.842,.058,.042,steel,-u)
      }
      b.box('glass',d-.102,k*.549,1.142,1.056,2.127,.039,sky)
      for(const x of [1.063,3.141,3.363])
        b.box('steel',d-.081,x*k,1.105,.088,2.211,.081,silver)
      b.box('paint',d+.394,k*3.538,1.191,.505,2.447,.865,white)
      for(let i=0;i<4;i++){
        const x=k*(4.377+i*1.687)
        b.box('column',d-.058,x,1.321,1.652,1.477,.286,black)
        b.box('glass',d-.214,x,1.321,1.599,1.424,.036,sky)
        b.box('steel',d-.226,x,.471,1.675,.291,.068,silver)
        b.box('paint',d-.003,x+.822,1.216,.091,2.415,.637,0xeee9dd)
      }
    }
    b.box('rubber',d-.288,0,2.231,6.663,.382,.237,black)
    b.face(labelKey,d-.419,0,2.232,4.147,.368,0)
    b.box('steel',d-.971,0,under-.053,7.213,.081,2.643,0x47575f)
    for(let x=-3;x<3.1;x+=1.5){
      b.pole('paint',d-1.831,x,2.355,.113,.048,0xd6d9ce)
      b.pole('lamp',d-1.831,x,2.323,.091,.034,0xfff9db)
    }
    b.box('column',d+1.523,0,1.407,7.647,2.946,.152,0x938f81)
    b.box('lamp',d+.502,0,2.313,5.467,.084,.318,0xffe3b3)
    slab(b,d-.066,d+1.617,-3.683,3.683,0,.137,0xa39885)
  })
  state.blocks.push(box(bank,d-.961,d+.517,-3.716,3.716))
}

export function courtPlaza(state:Layout,b:Batch){
  turnstileBank(state,b)
  offices(state,b)
  vending(state,b,pass,8.728,.961,1,2)
  const axis=jacksonLower,w=exitWidth
  state.rooms.push(box(axis,jacksonStart-.539,jacksonStart+.319,-w/2,w/2))
  glassBank(state,b,{axis,id:'G22',a:jacksonStart,width:w,to:curb.h,y:under,cap,
    paint:steel,glass:false,units:[[-.864,'ES265X',true],[.864,'ES266X',false]]})
  const a=jacksonEnd
  const q=box(jacksonUpper,a,a+5.894,-3.051,3.051)
  lobby(state,b,state.lines.get('G22')!,q,cap,{band:0,
    open:[{k:-2,d:0,w},{k:2,d:.279,w:3.23}]})
  run(state,b,pass,()=>{
    panel(b,jacksonStart-.987,jacksonCenter,under,2.629,exitSign(b,'44 Dr & Jackson Av'),wayfinding(b,'Subway','EFG7'))
  })
  run(state,b,jacksonUpper,()=>{
    for(let i=0;i<3;i++)for(const k of [-1,1]){
      b.pole('steel',a+1.492+i*1.552,k*1.682,cap-.036,.156,.051,silver)
      b.pole('lamp',a+1.492+i*1.552,k*1.682,cap-.071,.102,.028,0xfff9d9)
    }
    const d=q.z
    for(const x of [-1.431,1.991]){
      b.box('column',d,x,1.455,.128,2.91,.354,black)
      b.box('steel',d+.237,x,1.424,.085,2.847,.121,steel)
    }
    b.box('steel',d,.279,2.627,3.451,.611,.238,black)
    b.box('glass',d,.279,1.227,3.26,2.435,.029,sky)
    b.box('steel',d,.279,1.088,3.277,.075,.122,steel)
    blade(b,a+1.113,0,cap-.069,2.796,exitSign(b,'44 Dr'),wayfinding(b,'Court Square Station','EFG7'))
  })
  state.blocks.push(box(jacksonUpper,q.z-.301,q.z+.62,-1.391,1.951))
}
