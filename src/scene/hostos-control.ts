// Two separate street controls above the Jerome Avenue platforms, with
// three short risers at each end of the bridge over the middle track.
import {HALF,type Batch} from './geometry.ts'
import {street,type Layout,type Line} from './hub-plan.ts'
import {blade,box,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts} from './paid-wells.ts'
import {booth} from './atlas-stack-gates.ts'
import {fareControl} from './fare-control.ts'
import {ceramic} from './irt-surfaces.ts'
import {porcelain} from './bmt-ceramic.ts'
import {gateArrow,plate,transferFace,updateClock} from './union-signs.ts'
import {arrow} from './nyc-sign-graphics.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'
import {jeromeTrim,tablet} from './hostos-finish.ts'
import {cap,control,corner,fare,upperGrid} from './hostos-plan.ts'

const inner=2.34,ridge=1.435,rise=.462,center=-4.2
const l=-center-1.95,r=-center+1.95
const black=0x1d2425,iron=0x30383b,steel=0xc4c4ba

// Four lines of arrivals between the up and down stairways. Share
// each platform's live clock and the correct side of the 4 display.
// The 2/5 have a down arrow in place of the local sequence number.
const remoteBoards=new WeakMap<Batch,Line>()
function countdowns(state:Layout,b:Batch,line:Line){
  const lower=state.lines.get('222')!
  if(lower!==state.main)remoteBoards.set(b,lower)
  const arrows=plate(b,'hostos-down-led',72,228,(p,w,h)=>{
    p.fillStyle='#0c130d';p.fillRect(0,0,w,h)
    for(const y of [57,171])arrow(p,36,y,38,0,true,'#93ff73')
  })
  run(state,b,upperGrid,()=>{
    for(const {deck,north} of line.ctx){
      const up=deck.uptown
      const bottom=lower.ctx.find(c=>c.deck.uptown===up)!.deck.panels.clock
      // EL101 faces the exit stairs. Hang this side just north of
      // the transfer well to keep the elevator legend visible.
      const v=up?25.716:10.378,u=up?4.164:-4.124,h=2.769,w=1.874,rows=.371
      b.box('rubber',v,u,h,w+.14,rows*2+.136,.264,0x161b1b)
      for(const s of [-1,1]){
        const top=s===north?deck.panels.clockReverse:deck.panels.clock
        flushPanel(b,top,v,u,h+rows/2,w,rows,s*.137)
        flushPanel(b,bottom,v,u,h-rows/2,w,rows,s*.137)
        flushPanel(b,arrows,v,u+s*(w/2-.059),h-rows/2,.118,rows,s*.144)
        b.box('steel',v,u+s*(w/2+.038),h,.062,rows*2+.149,.291,iron)
        b.box('column',v,u+s*.517,3.397,.058,.426,.088,iron)
        b.box('steel',v,u+s*.517,3.577,.179,.061,.211,black)
      }
    }
  })
}

// A rider looking at this board from the 4 can be a full two levels
// away from the 2/5. Keep that clock live while its geometry is culled.
export function remoteClocks(b:Batch,elapsed:number){
  const lower=remoteBoards.get(b)
  if(!lower||lower.batch.group.visible)return
  for(const {deck} of lower.ctx){
    const arrivals=lower.calls?.trains[deck.uptown?'uptown':'downtown']
    updateClock(lower.batch,'222',deck.uptown,deck.panels.clock,false,false,elapsed,false,arrivals)
  }
}

function crossover(state:Layout,b:Batch,line:Line){
  const axis=street(control),top=street(control+rise)
  const stone=ceramic(b,'granite')
  state.rooms.push(box(top,-ridge,ridge,l,r))
  run(state,b,axis,()=>{
    b.sweep(stone,-ridge,ridge,[[l,rise],[r,rise]],0xbab29e,1.8288)
    b.box('cement',0,-center,cap+.051,r-l,.102,inner*2,0xc9c4b8)
    for(const k of [-1,1]){
      const x=k<0?l:r
      b.sweep(porcelain(b),-inner,inner,[[x,0,.61],[x,1.61,1.146],[x,cap,.849]],0xeee9de,1.8288)
      b.face(jeromeTrim(b),0,x-k*.014,2.266,2*inner,.194,-k*HALF)
      for(const shift of [.065,.178,.291])b.pipe('steel',-inner,inner,x-k*shift,cap-.075,.031,0x766f64)
      for(const s of [-1,1]){
        const title=s<0?'DOWN TOWN TRAINS':'UP TOWN TRAINS'
        b.face(tablet(b,title),1.177*s,x-k*.027,2.191,1.861,.332,-k*HALF)
        if(s<0){
          const key=plate(b,'hostos-agent-'+k,678,191,transferFace('24 hour|booth','',k))
          b.face(key,-1.638,x-k*.048,1.764,1.149,.321,-k*HALF)
        }
        const rail=x-k*.133
        const end=b.coord(s*inner,rail,1.035),head=b.coord(s*ridge,rail,rise+1.035)
        b.rod('chrome',end,head,.027,steel)
        for(const [d,h] of [[s*inner,1.035],[s*ridge,rise+1.035]])
          b.rod('steel',b.coord(d,x,h-.048),b.coord(d,rail,h),.023,steel)
      }
      b.box('base',0,x-k*.029,rise+.098,.067,.196,ridge*2,0x3c3734)
      b.box('lamp',k*.79,-center,cap-.057,2.397,.064,.184,0xfffcee)
      const a=Math.min(k*inner,k*ridge),z=Math.max(k*inner,k*ridge)
      const ctx=line.ctx.find(q=>q.deck.uptown===(k>0))!
      line.flights.push({ctx,from:control,to:control+rise,axis,
        o:{a,z,l,r,opening:'up',ascent:-k,ramp:true,rise}})
      state.rooms.push(box(axis,k*(inner+.68),k*(inner-.27),l,r),
        box(top,k*(ridge-.68),k*(ridge+.27),l,r))
      const stride=(inner-ridge)/3
      for(let i=0;i<3;i++){
        const d=k*(inner-stride*(i+.5)),h=(i+1)*rise/3
        b.box('cement',d,-center,h/2,r-l,h,stride+.003,0x8d8578)
        b.box('steel',d+k*.129,-center,h-.013,r-l,.026,.052,steel)
        b.box(i===1?'rubber':'paint',d+k*.066,-center,h+.006,r-l-.013,.011,.068,i===1?black:0xc99436)
        for(const edge of [l+.036,r-.036])b.box('base',d,edge,h+.076,.072,.152,stride,0x443b30)
      }
    }
  })
}

function streetStair(b:Batch,d:number,x:number,k:number){
  for(let i=0;i<15;i++){
    const u=x+k*(2.495+i*.251),h=.164*(i+1)
    b.box('base',d,u,h-.084,.269,.168,2.137,0x97958f)
    b.box('steel',d,u-k*.113,h-.014,.051,.031,2.134,steel)
    if(i===0||i===14)b.box('paint',d,u-k*.06,h+.004,.062,.009,2.121,0xd99a33)
  }
  for(const s of [-1,1]){
    const v=d+s*1.122
    b.box('base',v,x+k*4.148,cap/2,3.95,cap,.123,0xd4d2c6)
    b.rod('chrome',b.coord(v-s*.114,x+k*2.443,1.035),b.coord(v-s*.114,x+k*5.626,cap-.094),.03,steel)
  }
}

function westGate(b:Batch){
  const a=center-4.092,z=center+4.092,x=-13.315,gate=x-1.346
  b.sweep(ceramic(b,'granite'),a,z,[[x,0],[x-6.121,0]],0xafa899,1.8288)
  b.box('cement',center,x-3.06,cap+.043,6.12,.088,z-a,0xcac2ae)
  b.sweep(porcelain(b),a,z,[[x-6.121,0,.684],[x-6.121,cap]],0xe8e1d0,1.8288)
  for(const d of [a,z])b.box('base',d,x-3.06,cap/2,6.131,cap,.145,0xd1c7b8)
  for(const k of [-1,1]){
    streetStair(b,center+k*1.287,x,-1)
    const d=center+1.973*k
    b.box('column',d,gate,2.245,1.231,.197,1.262,iron)
    b.pole('steel',d,gate,1.133,.068,2.266,steel)
    b.box('steel',d-.714*k,gate+.339,1.024,.237,2.048,.184,0x999f9c)
    b.box('rubber',d-.714*k,gate+.493,1.391,.16,.319,.194,black)
    b.box('light',d-.714*k,gate+.583,1.496,.014,.041,.094,0x66d8a7)
    for(let i=0;i<12;i++){
      const h=.191+i*.166
      for(let j=0;j<3;j++){
        const t=Math.PI*j*2/3
        b.rod('chrome',b.coord(d,gate,h),b.coord(d+.532*Math.cos(t),gate+.532*Math.sin(t),h),.022,steel)
      }
      const t=Math.PI*i/11
      b.pole('column',d+k*.588*Math.sin(t),gate+.593*Math.cos(t),1.089,.023,2.179,iron)
    }
    b.box('lamp',d,x-.93,cap-.19,.186,.085,2.89,0xfff5df)
    b.box('lamp',d,x-3.814,cap-.19,.227,.085,2.19,0xfff5df)
  }
  // The barred emergency gate separates the two full-height rotors.
  for(const [first,last] of [[a,center-2.556],[center-1.255,center+1.255],[center+2.556,z]]){
    const n=Math.ceil((last-first)/.123)
    for(let i=0;i<=n;i++)b.box('column',first+(last-first)*i/n,gate,1.127,.045,2.254,.039,black)
    for(const h of [.081,1.127,2.227])b.box('column',(first+last)/2,gate,h,.089,.089,last-first+.047,black)
  }
  b.box('paint',center,gate+.071,.997,.091,.104,2.262,0xd8a149)
  b.box('column',center,x-.29,2.384,.128,.392,2.349,black)
  b.face(gateArrow(b,corner,0,false),center,x-.217,2.384,2.331,.374,HALF)
}

export function upperHall(state:Layout,b:Batch){
  const line=state.lines.get('415')!
  countdowns(state,b,line)
  for(const k of [-1,1]){
    const up=k>0,outer=up?9.349:-13.315
    const hall=box(fare,-16.278,8.118,k*inner,outer)
    const w=up?11.233:8.184
    const {holes}=cuts(state,control,(_,q)=>q.ctx.deck.uptown===up)
    lobby(state,b,line,hall,cap,{holes,open:[{k:-k,d:center,w:r-l},{k,d:center,w}],
      lights:(up?[5.957,8.187]:[-5.893,-8.599,-11.461]),band:0})
    state.blocks.push(box(fare,center-w/2,center+w/2,outer+k*.774,outer+k*1.913))
    run(state,b,fare,()=>{
      for(const [a,z] of [[hall.a,-r],[-l,hall.z]]){
        const x=k*(inner+.026),n=Math.ceil((z-a)/1.872)
        for(let j=0;j<n;j++)b.face(jeromeTrim(b),a+(j+.5)*(z-a)/n,x,2.266,(z-a)/n,.197,k*HALF)
        const title=up?'UP TOWN TRAINS':'DOWN TOWN TRAINS'
        b.face(tablet(b,(a===hall.a)===up?'← '+title:title+' →'),
          a===hall.a?z-1.795:a+1.795,x+k*.018,1.901,3.094,.442,k*HALF)
      }
      for(const d of [hall.a,hall.z]){
        const s=d===hall.a?1:-1
        b.face(tablet(b,'LEX. 4TH AVE. JEROME AVE.|← UP AND DOWNTOWN →'),
          d+s*.019,(hall.l+hall.r)/2,2.038,4.329,.918,s>0?Math.PI:0)
      }
      if(up){
        const ctx={...line.ctx[0],b,f:0,y:cap}
        const a=center-w/2,z=center+w/2
        fareControl(ctx,{a,z,x:outer,s:-1,street:corner,upper:true,lanes:5})
        streetStair(b,z-1.62,outer,1)
        booth(ctx,z+1.16,outer-.943,-1,0,'Station Agent')
        state.blocks.push(box(fare,z+.18,z+2.132,outer-1.756,outer-.093))
      }else westGate(b)
    })
  }
  crossover(state,b,line)
  run(state,b,street(control),()=>{
    blade(b,6.592,-center,cap,2.413,wayfinding(b,'24 hour booth'),wayfinding(b,'Manhattan','4'))
    blade(b,-7.016,-center,cap,2.418,wayfinding(b,'Woodlawn','4'),gateArrow(b,corner,0,false))
  })
  return [{axis:fare,a:-15,z:7,lanes:[-7.26,-9.95,6.676]}]
}
