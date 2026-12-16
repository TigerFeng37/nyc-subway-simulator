// Fulton St, one level with the local platforms. Neither a mezzanine
// bridge nor the old department-store tunnel connects the paid areas.
import {type Batch,HALF} from './geometry.ts'
import {type Crossing} from './paid-station.ts'
import {type BayContext} from './nyc-bay.ts'
import {avenue,position,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {type FareHall,fareControl} from './fare-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {label,plate} from './union-signs.ts'
import {fultonField} from './hoyt-irt-tiles.ts'

type Control=Pick<FareHall,'street'|'lift'|'lanes'|'highExit'|'modern'|'gateBank'>&{
  at:number;width:number;staff?:boolean;second?:number
}
const bridge:Control[]=[
  {at:55.97,width:19.14,street:'Bridge St & Fulton St',lanes:5,staff:true,second:63.92},
  {at:-44.256,width:5.892,street:'Duffield St & Fulton St',lanes:0,highExit:'paired'}
]
const hoyt:Control[]=[
  {at:56.8,width:7.8,street:'Fulton St & Hoyt St',lanes:2,lift:'EL744X',modern:true},
  {at:29.64,width:12.094,street:'Hoyt St & Fulton St',lanes:5,staff:true,modern:true,gateBank:pilot},
  {at:-72.9,width:5.61,street:'Elm Pl & Fulton St',lanes:0,highExit:true}
]
const platform=avenue(0)

function access(ctx:BayContext){
  const {deck,b,f,y,plan}=ctx
  for(const q of deck.uptown?bridge:hoyt)ctx.fare(q.at,q.street,q.width,q.lift,true)
  // Surviving metal plates on the row between the local and express
  // tracks. Pick the closest two tracks to this platform in either run.
  const {inward}=deck,edge=inward>0?deck.left:deck.right
  const [local,express]=plan.rails.toSorted((a,z)=>Math.abs(a-edge)-Math.abs(z-edge))
  const x=(local+express)/2+inward*.152
  const key=plate(b,'hoyt-center-plates',680,208,(p,w,h)=>{
    p.fillStyle='#24313c';p.fillRect(0,0,w,h)
    p.strokeStyle='#eee8cb';p.lineWidth=4;p.strokeRect(8,8,w-16,h-16)
    label(p,'HOYT STREET',w/2,66,96,603,'#eee8cb','center')
    label(p,'BRIDGE STREET',w/2,156,72,603,'#eee8cb','center')
  })
  for(let d=plan.a+.43+4*1.524;d<plan.z-1.53;d+=13.716){
    b.box('steel',d,x,f+1.436,.036,.549,1.778,0x41382f)
    b.face(key,d,x+inward*.021,f+1.436,1.755,.535,inward*HALF)
    for(const k of [-1,1])b.rivet(d,x+inward*.025,f+1.436+.216*k,0x8e8279,inward*HALF,.017,.015)
  }
  // Painted slab returns, shallow crossbeams and an inner strip of
  // fluorescent tubes along the rear of the south platform.
  const back=inward>0?deck.right:deck.left,width=deck.right-deck.left
  const mid=(edge+back)/2
  b.sweep('cement',deck.a,deck.z,[[edge,y-.04],[back,y-.04]],0xd9cbb4,1.829,.914)
  for(let d=plan.a+.65;d<plan.z;d+=4.572){
    b.box('cement',d,mid,y-.169,width,.268,.319,0xc0b39b)
    b.box('base',d,mid,y-.302,width,.052,.378,0xb1a78e)
    if(!deck.uptown){
      const v=back-inward*.879
      b.box('steel',d,v,y-.395,.237,.147,.071,0x706a5c)
      b.rod('column',b.coord(d,v,y-.418),b.coord(d,edge+inward*1.374,y-.371),.036,0xd1be9e,.053)
    }
  }
  if(!deck.uptown){
    const v=back-inward*.879
    b.sweep('column',deck.a,deck.z,[[v-.084,y-.431],[v-.084,y-.502],[v+.084,y-.502],[v+.084,y-.431]],0x59534b)
    for(let d=deck.a;d<deck.z-.128;d+=2.286){
      const z=Math.min(deck.z-.015,d+2.253)
      b.box('lamp',(d+z)/2,v,y-.522,.133,.035,z-d,0xfff7eb)
      b.pipe('steel',d,z,v-inward*.168,y-.381,.033,0x9e917d)
    }
  }
}

function pier(b:Batch,d:number,x:number,y:number){
  b.ribbon(fultonField(b,true),0xffffff,28,(t,j)=>{
    const a=t*Math.PI*2,h=j?y:0
    return [b.coord(d+.226*Math.cos(a),x+.226*Math.sin(a),h),h/2.844,t/2,j?.942:1.102]
  })
  for(const v of [.023,y-.039])b.pole('steel',d,x,v,.233,.052,0x79766d)
}

// The 2026 pilot has three narrow portals, a wide portal, and a round
// burgundy tiled column between the two groups. Lit lintels bridge
// the paired swing paddles above the contactless readers.
function pilot({b,y}:BayContext,low:number,hi:number,hall:number,s:number,panel:string){
  const steel=0xb9bcb8
  for(const [start,end,n] of [[low,low+1.286,1],[hi-2.805,hi,3]]){
    const pitch=(end-start)/n
    for(let i=0;i<=n;i++){
      const d=start+i*pitch
      b.box('steel',d,hall,.539,1.356,1.053,.214,steel)
      b.box('column',d,hall,1.069,1.363,.061,.216,0x393839)
      b.box('steel',d,hall,1.579,.543,1.169,.177,steel)
      b.box('paint',d,hall,1.714,.553,.472,.18,0x20232a)
      for(const k of [-1,1]){
        const x=hall+s*k*.611
        b.box('rubber',d,x,1.131,.166,.214,.175,0x28292a)
        b.face(panel,d,x+s*k*.084,1.131,.144,.188,s*k*HALF)
        b.box('lamp',d,x+s*k*.084,1.231,.011,.011,.141,0x3cbdf4)
        b.box('chrome',d,hall+s*k*.234,1.546,.042,1.202,.197,steel)
      }
      if(!i)continue
      const mid=d-pitch/2
      for(const k of [-1,1]){
        b.box('glass',mid+k*pitch*.211,hall,1.047,.043,1.831,pitch*.409,0xa6b5bb)
        for(const v of [.287,1.488,1.581])
          b.box('paint',mid+k*pitch*.211,hall+s*.024,v,.011,.009,pitch*.398,0xe5ede7)
      }
      b.box('steel',mid,hall,2.167,.438,.147,pitch,steel)
      b.box('rubber',mid,hall,2.092,.464,.068,pitch-.187,0x202022)
      b.box('lamp',mid,hall+s*.238,2.093,.018,.035,pitch-.209,0x4aacfe)
    }
  }
  const pivot=(low+1.286+hi-2.805)/2
  pier(b,pivot,hall,y)
  for(const k of [-1,1]){
    const d=pivot+k*.316
    b.box('steel',d,hall,1.115,.231,2.228,.167,steel)
    b.box('column',d,hall,2.293,.106,.127,.143,0x252629)
  }
  for(const d of [low-2.211,hi+1.19])pier(b,d,hall,y)
}

function bridgeStair(b:Batch,d:number,x:number,y:number){
  for(let i=0;i<15;i++){
    const h=(i+1)*.164,u=x+2.495+i*.251
    b.box('base',d,u,h-.083,.277,.166,2.014,0x908f88)
    b.box('steel',d,u-.116,h-.01,.051,.033,2.014,0xc7c1b9)
  }
  for(const k of [-1,1]){
    const at=d+k*1.061
    b.box('base',at,x+4.118,y/2,3.939,y,.117,0xcec6af)
    b.rod('chrome',b.coord(at-k*.082,x+2.322,.982),
      b.coord(at-k*.082,x+5.732,y-.128),.025,0xc4c8c2)
  }
}

function gates(state:Layout,b:Batch){
  const {main}=state
  run(state,b,platform,()=>{
    for(const ctx of main.ctx){
      const {deck}=ctx
      const y=ctx.y-ctx.f,k=deck.uptown?1:-1
      const x=position(main.axis,deck.d,deck.inward>0?deck.right:deck.left).u
      const lobby={...ctx,b,y,f:0}
      for(const q of deck.uptown?bridge:hoyt){
        const {at,width,staff,second}=q
        const a=at-width/2,z=at+width/2
        state.rooms.push(box(platform,a+.14,z-.14,x-k*.787,x+k*.915))
        state.blocks.push(box(platform,a,z,x+k*.87,x+k*1.86))
        fareControl(lobby,{...q,a,z,x,s:-k,upper:true})
        if(second)bridgeStair(b,second,x,y)
        if(staff)booth(lobby,at+.433,x+k*(deck.uptown?3.396:3.941),-k,0,deck.uptown?'R605':'R606')
      }
    }
  })
}

export const hoytIRT:Crossing={
  tracks:{'233':{service:'2',grid:platform}},
  access,
  parts:[{name:'Fulton Street controls',make:gates}]
}
