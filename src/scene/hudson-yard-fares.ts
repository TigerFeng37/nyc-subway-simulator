import {PI,type Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {label,plate} from './union-signs.ts'
import {ticketFace} from './verdi-gates.ts'
import {porcelain} from './bmt-ceramic.ts'
import {inox} from './hudson-yard-finish.ts'
import {destination,blade} from './hudson-yard-signs.ts'
import {cap,dark,steel,shine,light,upper} from './hudson-yard-plan.ts'

export function column(state:Layout,b:Batch,d:number,x:number,r=.526){
  state.blocks.push(box(upper,d-r,d+r,x-r,x+r))
  const panel=porcelain(b)
  b.ribbon(panel,0xf2f0ec,22,(t,j)=>{
    const s=t*2*PI
    return [b.coord(d+r*Math.cos(s),x+r*Math.sin(s),j*cap),2*PI*r*t/1.83,j*cap/1.83]
  })
  for(const h of [.129,cap-.06])
    b.pole('chrome',d,x,h,r+.024,h<1?.259:.12,steel)
}

export function turnstiles(state:Layout,b:Batch,d:number,x:number,count:number,
  title:string,l:number,r:number){
  const pitch=.947,start=x-count*pitch/2
  const pad=1.451,finish=start+count*pitch+pad
  for(const [a,z] of [[l,start],[finish,r]]){
    state.blocks.push(box(upper,d-.067,d+.067,a,z))
    const n=Math.ceil((z-a)/1.217)
    for(let i=0;i<=n;i++){
      const u=a+(z-a)*i/n
      b.pole('steel',d,u,1.271,.043,2.542,steel)
      b.pole('chrome',d,u,.061,.117,.122,shine)
    }
    b.box('glass',d,(a+z)/2,1.316,z-a,2.43,.037,0xbad0d2)
    for(const h of [.176,1.06,2.542])
      b.box('steel',d,(a+z)/2,h,z-a,.078,.112,steel)
  }
  const reader=plate(b,'hudson-omny',178,227,(p,w,h)=>{
    p.fillStyle='#132c40';p.fillRect(0,0,w,h)
    p.fillStyle='#38c9e4';p.fillRect(6,11,w-12,56)
    label(p,'OMNY',w*.5,43,42,144,'#112737','center')
    label(p,'Tap here',w*.5,101,37,159,'white','center')
    for(let i=0;i<4;i++){
      p.beginPath();p.arc(74,165,14+i*11,-.86,.86);p.lineWidth=5;p.strokeStyle='white';p.stroke()
    }
  })
  for(let i=0;i<=count+1;i++){
    const u=i>count?finish:start+i*pitch
    state.blocks.push(box(upper,d-.675,d+.675,u-.131,u+.131))
    b.box(inox(b),d,u,.512,.256,1.024,1.332,steel)
    b.box('chrome',d,u,.999,.265,.097,1.365,shine)
    b.box('rubber',d,u,.063,.254,.126,1.364,dark)
    b.box('column',d+.512,u,1.146,.231,.306,.176,dark)
    b.face(reader,d+.605,u,1.147,.199,.257,PI)
    b.box('rubber',d-.681,u,.784,.184,.224,.057,dark)
    b.box('lamp',d-.715,u,.813,.126,.048,.024,0x48e98f)
    if(!i||i===count+1)continue
    // A free passage through the fare array. The tripod is in its
    // released position, clear of the lane between adjacent pedestals.
    for(let j=-1;j<=1;j++)
      b.rod('chrome',b.coord(d,u-.127,.787),b.coord(d+j*.398,u-.239,j?.526:.322),.021,shine)
  }
  const n=Math.max(1,Math.round(count/6))
  for(let i=0;i<n;i++)blade(b,d-.121,start+count*pitch*(i+.5)/n,2.589,cap,
    3.927,1,destination(b,title,true),destination(b,'',true))
}

// Curved stainless-and-glass Station Service Center in the main fare hall.
export function center(state:Layout,b:Batch,d:number,x:number){
  const r=2.044
  state.blocks.push(box(upper,d-r,d+r,x-r,x+r))
  const surface=inox(b)
  b.pole('base',d,x,.083,r,.167,dark)
  b.pole(surface,d,x,.473,r-.026,.761,steel)
  b.pole('chrome',d,x,.887,r+.167,.079,shine)
  b.pole(surface,d,x,2.582,r,.79,steel)
  b.pole('steel',d,x,2.998,r+.086,.074,steel)
  b.pole('lamp',d,x,2.129,r-.032,.077,light)
  b.pole('glass',d,x,1.522,r-.078,1.25,0x8eb9c4)
  b.pole('column',d,x,1.521,r-.733,1.287,dark)
  for(let i=0;i<16;i++){
    const a=2*PI*i/16,u=d+(r-.077)*Math.cos(a),v=x+(r-.077)*Math.sin(a)
    b.pole('steel',u,v,1.515,.061,1.223,shine)
    if(i%4===0){
      b.box('rubber',d+(r-.404)*Math.cos(a),x+(r-.404)*Math.sin(a),1.162,.463,.358,.136,dark,-a)
      b.box('light',d+(r-.477)*Math.cos(a),x+(r-.477)*Math.sin(a),1.162,.396,.279,.013,0x849ca6,-a)
    }
  }
  const key=plate(b,'hudson-help',661,130,(p,w,h)=>{
    p.fillStyle='#222432';p.fillRect(0,0,w,h)
    p.fillStyle='white';p.fillRect(0,3,w,3)
    label(p,'Station Service Center',w/2,67,61,w-34,'white','center')
  })
  for(const k of [-1,1])b.face(key,d+k*(r+.046),x,2.573,2.321,.427,k<0?0:PI)
}

export function machines(state:Layout,b:Batch,d:number,x:number,n:number){
  state.blocks.push(box(upper,d-.594,d+.594,x-n*.561,x+n*.561))
  const key=ticketFace(b)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*1.122
    b.box('base',d,u,.941,1.071,1.882,.993,0x313638)
    b.box('steel',d-.456,u,1.027,1.064,1.843,.177,steel)
    b.face(key,d-.559,u,1.382,.676,1.009,0)
    for(let j=0;j<3;j++){
      b.box('rubber',d-.569,u+(j-1)*.264,.922,.188,.107,.069,dark)
      b.box('light',d-.612,u+(j-1)*.264,.922,.134,.014,.031,j===2?0x8be372:0x8d9d99)
    }
    b.box('rubber',d-.564,u,.431,.541,.135,.081,dark)
    b.box('steel',d-.667,u,.364,.631,.043,.177,shine)
  }
}
