// The two southern controls have no common paid hall upstairs. Pine and
// Cedar face opposite sides of the long gallery farther north.
import {type Batch,PI,HALF} from './geometry.ts'
import {avenue,street,roomFrame,type Layout,type Room,type Axis} from './hub-plan.ts'
import {box,room,run,side,strip} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {ticketMachine,pickets,turnstiles} from './verdi-gates.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {controlEntry,label,plate} from './union-signs.ts'
import {panel,exitModule,lines,top} from './nyc-sign-graphics.ts'
import {helpPoint} from './nyc-furniture.ts'
import {height,axis,roof,first,east,west,pine,pineWidth,cedar,cedarWidth,wall,liberty,side as pineExit} from './wall-street-plan.ts'
import {pinePassage} from './wall-street-pine.ts'

function grille(b:Batch,d:number,x:number,w:number){
  pickets(b,d,x-w/2,x+w/2,0,2.029)
  for(const h of [.944,1.794])b.box('column',d,x,h,w,.101,.053,0x191f21)
  b.box('paint',d-.077,x,.998,w-.067,.071,.106,0xe2ab39)
  const exit=plate(b,'william-emergency',384,106,(p,w,h)=>{
    p.fillStyle='#c2351f';p.fillRect(0,0,w,h)
    label(p,'Emergency Exit',w/2,h/2,48,w-17,'#fff','center')
  })
  b.face(exit,d-.034,x,1.769,.777,.199,0)
}

// Each gate bank is expressed looking out from the paid side. The gate
// centres and number of heads follow the R110, R111, R112 and R112A
// turnstile channels. The columns between paired banks are structural.
function bank(state:Layout,b:Batch,q:Axis,w:number,name:string,n:number,m=0){
  const pitch=.783,spacer=m?.623:0,x0=-((n+m)*pitch+spacer)/2-.173
  const first=x0+n*pitch,last=first+m*pitch+spacer
  run(state,b,q,()=>{
    const d=.945,back=6.372
    b.sweep(ceramic(b,'granite'),0,back,[[-w,0],[w,0]],0xb3afa5,1.2192)
    b.sweep('cement',0,back,[[-w,roof],[w,roof]],0xb6b6ad)
    for(let v=.859;v<back;v+=1.829){
      b.box('column',v,0,roof-.074,2*w,.146,.152,0xc2b9a9)
    }
    for(const k of [-1,1]){
      b.pipe('steel',0,back,k*(w-.126),roof-.235,.047,0xaaa293)
      b.sweep(porcelain(b),0,back,[[k*w,0],[k*w,roof]],0xf3f0e6,1.829)
      b.box('column',0,k*(w-.067),roof/2,.183,roof,.248,0x343331)
      strip(b,.1,back-.11,k*w*.544,roof,true)
    }
    turnstiles(b,d,1,n,x0+n*pitch/2)
    pickets(b,d,-w,x0-.098,0,roof)
    if(m){
      const x=first+spacer/2
      b.box('column',d,x,roof/2,.387,roof,.322,0x222426)
      b.box('column',d,x,roof-.131,.466,.227,.37,0x343633)
      turnstiles(b,d,1,m,last-m*pitch/2)
    }
    grille(b,d,last+.691,1.164)
    pickets(b,d,last+1.273,w,0,roof)
    const exit=plate(b,'william-gates-'+name,1920,218,panel((p,w)=>{
      exitModule(p,0,24)
      lines(p,[name],26,w-28,5.72,top+1.277)
    }))
    b.box('rubber',.414,0,roof-.309,3.079,.351,.076,0x17181a)
    b.face(exit,.374,0,roof-.309,3.048,.346,0)
    b.face(controlEntry(b,'23','',10),.456,0,roof-.309,3.048,.346,PI)
    for(const k of [-1,1])b.box('column',.414,k*.826,roof-.083,.034,.166,.039,0x25272b)
  })
}

function streetFlight(b:Batch,x:number){
  for(let j=0;j<13;j++){
    const d=2.574+.279*j,h=(j+1)*.17
    b.box('base',d,x,h/2,1.976,h,.28,0xb1aa9b)
    b.box('steel',d-.109,x,h-.007,1.983,.02,.065,0x75716a)
    if(!j)b.box('paint',d-.02,x,h+.003,1.983,.01,.061,0xe8b230)
  }
  for(const k of [-1,1]){
    const u=x+k*1.032
    b.box(porcelain(b),4.398,u,roof/2,.126,roof,3.959,0xeeeadd)
    b.rod('steel',b.coord(2.464,u-.121*k,.983),b.coord(4.979,u-.121*k,2.528),.031,0xc4c2b7)
  }
  b.box('lamp',6.333,x,2.365,2.023,.441,.112,0xfffce8)
}

export function streetControls(state:Layout,b:Batch,hole:Room){
  for(const [v,z,w,lanes] of [[-76.7,-63.626,5.129,4],[-55.65,first,4.954,2]]){
    const full=z===first
    const vestibule=box(axis,v,z,-w,w)
    room(state,b,vestibule,roof,full?[]:[hole])
    side(state,b,vestibule,1,roof,[],0)
    side(state,b,vestibule,-1,roof,[],0)
    side(state,b,vestibule,2,roof,full?[[west,east]]:[],0)
    if(full)state.rooms.push(box(axis,first-.522,first+.517,west,east))
    run(state,b,axis,()=>{
      if(full){
        helpPoint(b,v+3.539,-w+.198,0,1)
        state.blocks.push(box(axis,v+3.375,v+3.703,-w,-w+.322))
      }
      b.pipe('steel',v,z,w*.788,roof-.207,.037,0xc5bbaf)
      for(let d=v+.953;d<z;d+=1.829){
        b.box('paint',d,0,roof-.071,w*2,.143,.174,0xe1dbce)
      }
      for(const k of [-1,1]){
        const x=k*w*.593
        strip(b,v,z,x,roof,true)
        for(let d=v+1.835;d<z-1;d+=4.572){
          b.box('column',d,x,roof/2,.239,roof,.27,0x232b32)
          for(const h of [.086,roof-.086])b.box('column',d,x,h,.303,.172,.331,0x35393c)
          state.blocks.push(box(axis,d-.162,d+.162,x-.153,x+.153))
        }
      }
    })
    const out=roomFrame(0,v,height,PI)
    bank(state,b,out,w,wall,lanes,4)
    run(state,b,out,()=>{
      b.box(porcelain(b),6.381,0,roof/2,2*w,roof,.136,0xf1ede1)
      for(const k of [-1,1])streetFlight(b,k*(w-1.33))
      if(full)ticketMachine(b,6.023,1.625,1)
    })
    if(full)run(state,b,street(height),()=>booth({...state.main.ctx[0],b},.27,-v+4.568,-1,0,'R111'))
  }
}

export function pineControl(state:Layout,b:Batch){
  const q=roomFrame(east,pine,height,HALF)
  bank(state,b,q,pineWidth/2,pineExit,5)
  run(state,b,q,()=>pinePassage(b,pineWidth/2))
}

export function cedarSteps(state:Layout,b:Batch){
  const a=cedar-cedarWidth/2,z=cedar+cedarWidth/2
  const rise=.495,top=avenue(height+rise),end=-2.571,entrance=-3.895
  const o={a:end,z:west,l:-z,r:-a,ascent:-1,opening:'up' as const,rise}
  state.main.flights.push({ctx:state.main.ctx[0],o,axis:street(height),from:height,to:height+rise,profile:t=>t})
  state.rooms.push(box(axis,a,z,west-.211,west+.521),box(top,a,z,end-.511,end+.211))
  room(state,b,box(top,a,z,entrance,end),roof)
  run(state,b,axis,()=>{
    for(let i=0;i<3;i++){
      const x=west+(end-west)*(i+.5)/3,h=rise*(i+1)/3
      b.box('cement',cedar,x,h/2,.411,h,cedarWidth,0xb1a693)
      b.box('steel',cedar,x+.174,h-.019,.064,.042,cedarWidth,0x655d54)
      b.box('paint',cedar,x+.11,h+.003,.069,.006,cedarWidth,0xf6bb37)
    }
    for(const k of [-1,1]){
      const d=cedar+k*cedarWidth/2
      b.box(porcelain(b),d,(entrance+west)/2,(roof+rise)/2,west-entrance,roof+rise,.095,0xfbf6ed)
      b.rod('chrome',b.coord(d-.125*k,west,.981),b.coord(d-.125*k,end,.981+rise),.026,0xc1bfb2)
      for(let j=0;j<8;j++)b.box('column',d-k*.082,west-.147-j*.088,1.299,.037,2.455,.034,0x222427)
      for(const h of [.582,1.217,2.29])b.box('column',d-k*.082,west-.426,h,.807,.084,.047,0x222427)
    }
    b.sweep('cement',a,z,[[west,roof],[west,roof+rise],[end,roof+rise]],0xb2a995)
    b.box('lamp',cedar,west-.61,roof+.322,.178,.05,3.195,0xfbf9ed)
  })
  const out=roomFrame(entrance,cedar,height+rise,-HALF)
  bank(state,b,out,cedarWidth/2,liberty,3)
  run(state,b,out,()=>{
    b.box('cement',6.373,0,roof/2,cedarWidth,roof,.156,0xf1f0e7)
    for(const k of [-1,1]){
      const x=k*.53
      b.box('steel',5.943,x,.877,.513,1.754,.64,0xb4b3af)
      b.box('rubber',5.607,x,1.301,.444,.325,.043,0x26252c)
      b.box('lamp',5.579,x,1.296,.343,.227,.022,0x385a78)
      b.box('paint',5.613,x+.073,.901,.268,.151,.045,0xe69c33)
    }
    ticketMachine(b,5.993,1.593,1)
  })
  run(state,b,top,()=>booth({...state.main.ctx[0],b},cedar-1.714,-8.541,1,0,'R112A'))
}
