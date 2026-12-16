// Both pairs of gates sit directly on the sidewalk level, with an open
// crossover between the banks. The doors beyond them are scenery.
import {type Batch,PI} from './geometry.ts'
import {type Layout,type Room} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {plate,exitBoard} from './union-signs.ts'
import {accessibility,bullets,label} from './nyc-sign-graphics.ts'
import {kiosk,north,patina,plaza} from './verdi-plan.ts'

const dark=0x171d1d,steel=0xb4b8b5,alloy=0x797e79

export function pickets(b:Batch,d:number,l:number,r:number,bottom=0,top=2.76){
  const n=Math.ceil((r-l)/.135)
  for(let i=0;i<=n;i++){
    const w=i===0||i===n?.069:.023
    b.box('column',d,l+i*(r-l)/n,(top+bottom)/2,w,top-bottom,w,patina)
  }
  for(const h of [bottom+.049,top-.041])b.box('column',d,(r+l)/2,h,r-l,.071,.079,patina)
}

export function reader(b:Batch,d:number,x:number,s:number){
  const tap=plate(b,'verdi-tap',142,189,(p,w,h)=>{
    p.fillStyle='#10181c';p.fillRect(0,0,w,h);label(p,'OMNY',71,23,31,w-8,'#fff','center')
    p.strokeStyle='#85ddbd';p.lineWidth=5
    for(let i=0;i<4;i++){p.beginPath();p.arc(44,88,i*12+22,-.62,.62);p.stroke()}
    label(p,'Tap here',71,163,24,119,'#fff','center')
  })
  b.box('rubber',d,x,1.183,.198,.258,.146,dark)
  b.face(tap,d+s*.074,x,1.183,.156,.213,s===1?PI:0)
  b.box('lamp',d,x,1.313,.094,.011,.048,0x65e3ba)
}

// The W 71 St end has three full-height rotors, each inside its own
// fixed semicircular cage and horizontal comb.
export function rotors(b:Batch,d:number,centers=[-1.233,0,1.233],exitOnly=false){
  for(const x of centers){
    b.pole('steel',d,x,1.109,.072,2.218,steel)
    b.pole('steel',d,x,2.194,.612,.212,alloy)
    b.box('steel',d,x,2.239,1.211,.167,.939,steel)
    for(let j=0;j<12;j++){
      const h=.147+j*.164,u=PI*j/11
      for(let i=0;i<3;i++){
        const a=i*PI*2/3
        b.rod('chrome',b.coord(d,x,h),b.coord(d+.53*Math.sin(a),x+.53*Math.cos(a),h),.024,steel)
      }
      b.pole('column',d+.575*Math.cos(u),x+.58*Math.sin(u),1.116,.017,2.234,alloy)
      b.rod('steel',b.coord(d,x+.089,h+.081),b.coord(d,x+.57,h+.081),.019,steel)
    }
    b.box('steel',d,x-.572,1.074,.118,2.149,.612,alloy)
    if(!exitOnly)reader(b,d-.34,x-.57,-1)
    const tag=plate(b,'verdi-rotor',168,75,(p,w,h)=>{
      p.fillStyle='#d13928';p.fillRect(0,0,w,h);label(p,'Exit',84,36,69,152,'#fff','center')
    })
    b.face(tag,d+.614,x,2.198,.314,.139,PI)
  }
}

export function turnstiles(b:Batch,d:number,s:number,n:number,center=0){
  const spacing=.783
  for(let i=0;i<=n;i++){
    const x=center+(i-n/2)*spacing
    b.box('steel',d,x,.526,.185,1.052,1.266,steel)
    b.box('steel',d,x,1.017,.204,.12,1.395,alloy)
    b.box('rubber',d,x,.063,.201,.127,1.281,0x4b514c)
    if(i<n){
      reader(b,d+s*.591,x,s)
      b.box('steel',d,x+.091,.815,.166,.342,.354,alloy)
      const base=b.coord(d,x+.128,.817)
      for(let j=0;j<3;j++){
        const t=PI*2*j/3
        b.rod('chrome',base,b.coord(d+.377*Math.sin(t),x+.554,.525+.308*Math.cos(t)),.024,steel)
      }
    }
    b.box('rubber',d-s*.637,x,.917,.112,.079,.016,dark)
    b.box('lamp',d-s*.65,x,.916,.069,.019,.009,i===0?0xf44727:0xaffc7e)
    b.box('steel',d,x,1.542,.157,.962,.31,steel)
    for(let j=0;j<3;j++)b.rod('rubber',b.coord(d-s*.159,x,1.586+j*.13),
      b.coord(d-s*.174,x,1.586+j*.13),.041,dark)
    b.box('rubber',d-s*.164,x,1.931,.114,.044,.019,dark)
    b.pole('steel',d,x,2.078,.041,.152,alloy)
    if(i===n)continue
    const at=(u:number)=>b.coord(d,x+.3915-.3915*Math.cos(u),2.06+.196*Math.sin(u))
    for(let j=0;j<8;j++)b.rod('steel',at(PI*j/8),at(PI*(j+1)/8),.036,alloy)
  }
}

export function ticketFace(b:Batch){
  return plate(b,'verdi-vendor',286,476,(p,w,h)=>{
    p.fillStyle='#303632';p.fillRect(0,0,w,h)
    p.fillStyle='#10131c';p.fillRect(0,0,w,89)
    label(p,'OMNY',143,43,61,219,'#fff','center')
    p.fillStyle='#eef3fa';p.fillRect(43,111,199,151)
    label(p,'Buy a card',143,141,26,175,'#21323c','center')
    for(const j of [0,1,2]){p.fillStyle='#24749f';p.fillRect(66,169+27*j,152,21)}
    p.fillStyle='#e1c044';p.fillRect(32,323,111,13)
    p.fillStyle='#0e161a';p.fillRect(33,388,211,45);p.fillRect(167,289,77,68)
  })
}
export function ticketMachine(b:Batch,d:number,x:number,s:number){
  const face=ticketFace(b)
  b.box('steel',d,x,.943,.743,1.886,.482,alloy)
  b.box('rubber',d,x,.27,.756,.54,.498,dark)
  b.face(face,d-s*.253,x,1.222,.728,1.291,s>0?0:PI)
}

function bank(state:Layout,b:Batch,q:Room,s:number,d:number,lanes:number,name:string){
  const modern=q===north,half=lanes?lanes*.3915+.097:1.889
  const wing=modern?4.069:4.122
  if(lanes)turnstiles(b,d,s,lanes)
  else rotors(b,d)
  pickets(b,d,-half,half,2.298)
  const emergency=plate(b,'verdi-egress',492,192,(p,w,h)=>{
    p.fillStyle='#ad2417';p.fillRect(0,0,w,h);p.fillStyle='#ffffef';p.fillRect(4,83,w-8,4)
    label(p,'Emergency Exit',246,42,52,w-39,'#fff','center')
    label(p,'Push bar to open',246,135,43,w-47,'#fff','center')
  })
  for(const k of [-1,1]){
    const x=k*(half+.692)
    pickets(b,d,Math.min(k*half,k*wing),Math.max(k*half,k*wing))
    // A transverse array closes against a short return fence. Its ends
    // leave room for the stairwells against the outside walls.
    const end=s<0?q.a:q.z
    const m=Math.ceil(Math.abs(end-d)/.14)
    for(let j=0;j<=m;j++)b.box('column',d+(end-d)*j/m,k*wing,1.314,.033,2.628,.033,patina)
    for(const h of [.122,1.091,2.604])b.box('column',(d+end)/2,k*wing,h,.073,.069,Math.abs(end-d),patina)
    if(k===s&&modern){
      b.box('steel',d,x,.634,1.108,1.268,.043,alloy)
      const ada=plate(b,'verdi-autogate',376,116,(p,w,h)=>{
        p.fillStyle='#153484';p.fillRect(0,0,w,h);accessibility(p,51,58,38)
        label(p,'AutoGate',109,55,51,249)
      })
      b.face(ada,d-s*.051,x,1.589,.783,.243,s>0?0:PI)
      reader(b,d+s*.072,x,s)
    }else if((modern||s>0)&&k!==s){
      b.face(emergency,d-s*.067,x,1.51,.698,.273,s>0?0:PI)
      b.box('paint',d-s*.076,x,.967,1.113,.091,.067,0xe2aa33)
    }
    if(modern)ticketMachine(b,end-s*.422,k*3.101,s)
  }
  const sign=plate(b,'verdi-exit-'+name,1680,218,exitBoard(name,'',0,false,false,undefined,'door'))
  const entry=plate(b,'verdi-entry',1080,150,(p,w,h)=>{
    p.fillStyle='#0c1419';p.fillRect(0,0,w,h);label(p,'Entry',38,71,118,416);bullets(p,'123',763,75,68)
  })
  b.box('rubber',d,0,2.541,3.033,.406,.182,dark)
  b.face(sign,d-s*.099,0,2.541,3.01,.387,s>0?0:PI)
  b.face(entry,d+s*.099,0,2.541,3.01,.387,s>0?PI:0)
  state.blocks.push(box(plaza,d-s*.744,s<0?q.a:q.z,-wing,wing))
  if(modern&&s===-1||!modern&&s===1){
    const x=modern?3.226:2.949
    booth({...state.main.ctx[0],b},d+s*1.091,x,-1,0,modern?'R161B':'R161A')
  }
}

export function gates(state:Layout,b:Batch,q:Room){
  if(q===kiosk){
    bank(state,b,q,-1,-15.968,0,'71 Street|Broadway & Amsterdam Av')
    bank(state,b,q,1,-3.301,5,'72 Street|Broadway & Amsterdam Av')
  }else{
    bank(state,b,q,-1,35.798,6,'72 Street|Broadway & Amsterdam Av')
    bank(state,b,q,1,55.693,4,'73 Street|Broadway & Amsterdam Av')
  }
}
