// The three 1948 locals have central crossovers and a short bank of
// three turnstiles. Their stairs are set behind the back of the platform,
// leaving the entire edge aisle open, even at the narrowest point.
import {avenue,street,mapped,position,type Layout,type Line} from './hub-plan.ts'
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {box,run,side,corners,skin,strip,blade,endPad} from './hub-room.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {wells,cuts} from './paid-wells.ts'
import {lobby} from './paid-halls.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {shell,roof,flight,controlRow} from './fulton-ticket.ts'
import {booth} from './atlas-stack-gates.ts'
import {localRibs} from './fulton-local.ts'

const level=4.419,lower=avenue(0),upper=avenue(level)
const blue=0x4e5e8a,cream=0xf1e5cb,yellow=0xd5b644
const spans:Record<string,{label:string;v:number;k:number;recess:number[];width:number}>={
  A52:{label:'Liberty Av & Pennsylvania Av',v:-16.992,k:1,recess:[1.423,3.706],width:1.93},
  A53:{label:'Van Siclen Av & Pitkin Av',v:4.416,k:-1,recess:[2.31],width:3.624},
  A54:{label:'Shepherd Av & Pitkin Av',v:-4.416,k:1,recess:[2.36],width:3.882}
}

function landing(ctx:BayContext,line:Line){
  const {deck,id,b,f}=ctx,s=deck.uptown?1:-1
  const {label,v,k,recess,width}=spans[id],depth=(deck.right-deck.left)/2
  ctx.fare(v-k*1.463,label,14.478,undefined,true)
  const bank=wells(ctx,line,level,roof,deck.uptown?'Manhattan':'Euclid Av','C',undefined,'Exit '+label)
  for(const offset of recess){
    const o=bank.stairs(v,k,width,s*(depth+offset))
    const x=(o.l+o.r)/2,dir=o.ascent!,lo=dir>0?o.a:o.z
    const run=(o.z-o.a-1.16)/2
    // The original ochre rails repeat the mid-landing on both sides.
    for(const j of id==='A53'?[-1,0,1]:[-1,1]){
      const u=x+j*(width/2-.108)
      const p=(t:number,h:number)=>b.coord(lo+dir*t,u,f+h+.893)
      b.rod('paint',p(0,0),p(run,level/2),.037,yellow)
      b.rod('paint',p(run,level/2),p(run+1.16,level/2),.037,yellow)
      b.rod('paint',p(run+1.16,level/2),p(2*run+1.16,level),.037,yellow)
      for(let i=0;i<=2;i++)for(const q of [0,1]){
        b.pole('paint',lo+dir*(q*(run+1.16)+run*i/2),u,f+level*(q+i/2)/2+.449,.024,.893,yellow)
      }
    }
  }
  localRibs(ctx)
}

function column(state:Layout,b:Batch,h:number,d:number,x:number,height:number){
  const axis=avenue(h)
  state.blocks.push(box(axis,d-.237,d+.237,x-.242,x+.242))
  for(const k of [-1,1]){
    b.sweep(porcelain(b),d-.228,d+.228,[[x+k*.222,0],[x+k*.222,height]],cream,1.829)
    b.ribbon(porcelain(b),cream,1,(u,v)=>[b.coord(d+k*.228,x-.222+u*.444,v*height),u*.244,v*height/1.829])
  }
  for(const [y,t] of [[.152,.162],[2.396,.338]])
    b.box('paint',d,x,y,.461,t,.476,blue)
}

function recess(state:Layout,b:Batch,ctx:BayContext){
  const {deck,id}=ctx,s=deck.uptown?1:-1,{v,k}=spans[id]
  const back=position(state.main.axis,deck.d,deck.inward>0?deck.right:deck.left).u
  const x=(u:number)=>back+s*u
  const a=v-k*1.463-7.239,z=a+14.478
  const depth=id==='A52'?5.627:4.984,h=ctx.y-ctx.f
  const room=box(lower,a,z,x(0),x(depth))
  const holes=[]
  for(const q of state.main.flights.filter(q=>q.ctx===ctx)){
    const cut={...mapped(state.main.axis,q.o,lower),axis:lower}
    holes.push(cut)
    state.blocks.push({...endPad(cut,-k),axis:lower})
  }
  skin(state,b,corners(room),0)
  skin(state,b,corners(room),h,holes,true)
  state.rooms.push(box(lower,a+.027,z-.027,x(-.842),x(depth)))
  for(const i of [-2,s,2])side(state,b,room,i,h,[],blue)
  run(state,b,lower,()=>{
    for(const d of [a+.243,(a+z)/2,z-.243])column(state,b,0,d,back,h)
    const first=k>0?a:z,foot=first+k*3.274
    strip(b,Math.min(first,foot),Math.max(first,foot),x(depth/2),h-.207)
    const title=wayfinding(b,'Exit '+spans[id].label)
    b.box('column',foot,back,2.582,.127,.402,2.732,0x252425)
    b.face(title,foot,back-s*.071,2.582,2.666,.381,-s*HALF)
    // The former open area under Liberty's two separate flights
    // is now a closet with a pressed steel door.
    if(id==='A52'){
      const d=v+1.812
      b.box('base',d,x(.398),h/2,.092,h,4.658,cream)
      b.box('steel',d,x(.321),1.163,.097,2.326,1.432,0x677179)
      b.box('steel',d+.561,x(.235),.996,.092,.062,.231,0xadad9e)
    }
  })
}

function historic(b:Batch,text:string){
  return plate(b,'pitkin-tile-'+text,904,112,(p,w,h)=>{
    p.fillStyle='#e8e0c7';p.fillRect(0,0,w,h)
    label(p,text,w/2,h/2,75,w-29,'#303654','center')
    for(let x=0;x<w;x+=113){
      p.fillStyle='#65533e94';p.fillRect(x,0,2,h)
    }
  })
}

function mezzanine(state:Layout,b:Batch){
  const {main}=state,{id}=main,{label,v,k}=spans[id]
  for(const ctx of main.ctx)recess(state,b,ctx)
  const half=18.418,gate=v-6.514*k,end=v+10.716*k,outer=gate-k*12.423
  const q=box(upper,gate,end,-half,half)
  const cut=cuts(state,level)
  lobby(state,b,main,q,roof,{...cut,open:[{k:-k*2,d:0,w:half*2}],
    lights:[-15.223,-10.944,-4.482,0,4.482,10.944,15.223],band:0})
  state.blocks.push(box(upper,gate-k*.264,gate+k*.959,-half,half))
  shell(state,b,upper,Math.min(gate,outer),Math.max(gate,outer),-half,half,
    2*k,-half,half,0,[-15.292,-10.265,-5.126,0,5.126,10.265,15.292])
  run(state,b,street(level),()=>{
    controlRow(main.ctx[0],b,-gate,k,{label,d:0,w:2*half,short:3,machine:true})
    booth({...main.ctx[0],b},.182,-gate+k*4.357,-k,0,'Agent')
    for(const s of [-1,1]){
      const text=id==='A52'?s>0?'TO BORO HALL AND MANHATTAN':'TO RICHMOND HILL AND LEFFERTS BLVD':
        s>0?'TO MANHATTAN':'TO LEFFERTS BLVD'
      b.face(historic(b,text),s*11.929,-end+k*.061,1.832,3.637,.437,k*HALF)
      b.face(historic(b,'PUBLIC TELEPHONE'),s*5.064,-end+k*.061,2.003,2.179,.276,k*HALF)
      b.face(historic(b,'← STREET →'),s*12.822,-outer-k*.048,1.818,1.946,.273,-k*HALF)
    }
    for(const x of [4.572,8.382]){
      const q=wayfinding(b,'Manhattan','C','',true),r=wayfinding(b,'Euclid Av','C','',true)
      blade(b,0,-v-k*x,roof-.158,2.834,q,r)
    }
  })
  run(state,b,upper,()=>{
    for(let d=q.a+.376;d<q.z;d+=2.286)b.box('base',d,0,roof-.108,2*half,.216,.304,cream)
    for(const s of [-1,1]){
      for(const y of [0,4.572,9.144])column(state,b,level,v+k*y,s*6.087,roof)
      for(const x of [8.24,15.871])flight(b,outer+k*.173,s*x,-k,label.split(' & ')[0])
    }
  })
  return [{axis:street(level),a:-17.315,z:17.315,lanes:[-v-k*6.224,-v-k*7.665],spacing:6.858}]
}

function pitkin(id:string):Crossing{
  return {tracks:{[id]:{service:'C',grid:lower}},access:landing,parts:[{name:spans[id].label,make:mezzanine}]}
}
export const pitkinLocals=['A52','A53','A54'].map(pitkin)
