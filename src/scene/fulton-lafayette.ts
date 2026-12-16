// The middle aisle of Lafayette's gallery is *outside* fare control.
// Nine flights down to platforms, nine separate flights up to the street.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box,run,strip,corners,skin,side,blade} from './hub-room.ts'
import {HALF,type Batch} from './geometry.ts'
import {wells,cuts} from './paid-wells.ts'
import {controlRow,roof,hallPost,flight} from './fulton-ticket.ts'
import {fence,ticketMachine} from './bergen-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {localRibs,fultonTablet} from './fulton-local.ts'
import {wayfinding} from './union-stairs.ts'

const axis=avenue(4.218),mint=0x7baf92
const a=-89.916,z=70.215,end=12.395,gate=4.434
const portland='S Portland Av',hanson='S Oxford St & Hanson Pl'

function stairs(ctx:BayContext,line:Line){
  const {deck}=ctx,s=deck.uptown?1:-1
  const title=deck.uptown?'Manhattan':'Euclid Av'
  const climbs=deck.uptown?[-66.294,-32.004,-11.43,20.574,49.53]:[-63.246,-31.242,12.192,46.482]
  const width=1.943,offset=(deck.right-deck.left-width)/2-.134
  for(const d of climbs){
    const q=wells(ctx,line,axis.h,roof,title,'C',undefined,'Exit '+(d>0?portland:hanson))
    q.stairs(d,d<0?-1:1,width,s*offset)
  }
  localRibs(ctx)
}

// Each street stair begins with a short rise and a return. The long
// Greene Avenue walk points out beyond the end of the platform box.
function exits(state:Layout,b:Batch){
  for(const k of [-1,1]){
    const d=k<0?a:z
    const outer=k<0?-102.962:80.882
    const span=k<0?23.661:19.982
    const room=box(axis,d,outer,-span,span)
    skin(state,b,corners(room),axis.h)
    skin(state,b,corners(room),axis.h+roof,[],true)
    for(const s of [-1,1]){
      side(state,b,room,s,roof,[],0)
      side(state,b,room,s*2,roof,s===k?[]:[[-gate,gate]],0)
    }
    run(state,b,axis,()=>{
      for(let x=-span+1.471;x<span;x+=4.572)strip(b,room.a,room.z,x,roof-.138)
      for(const s of [-1,1]){
        for(const j of [0,1]){
          const v=j?outer-k*.164:d+k*.176
          const x=(span-1.336-j*4.572)*s
          const name=k>0?portland:s>0?j?'Greene Av':'S Oxford St':j?'S Oxford St':'Hanson Pl'
          flight(b,v,x,j?k:-k,name)
        }
      }
      if(k<0)flight(b,outer+.191,9.042,-1,'Greene Av & Fulton St')
    })
  }
}

function gallery(state:Layout,b:Batch){
  const room=box(axis,a,z,-end,end)
  skin(state,b,corners(room),axis.h,cuts(state,axis.h).holes)
  skin(state,b,corners(room),axis.h+roof,[],true)
  for(const s of [-1,1]){
    side(state,b,room,s,roof,[],0)
    side(state,b,room,s*2,roof,[[-gate,gate]],0)
    state.rooms.push(box(axis,a+.073,z-.073,s*(gate+.883),s*(end-.052)))
  }
  run(state,b,axis,()=>{
    for(const x of [-10.764,-6.238,-2.248,2.248,6.238,10.764])strip(b,a,z,x,roof-.221)
    for(let i=-19;i<16;i++){
      const d=i*4.572
      b.box('base',d,0,roof-.096,end*2,.192,.237,0xe4dcca)
      for(const s of [-1,1]){
        if(Math.abs(i)>1)hallPost(b,d,2.448*s,mint)
        if(Math.abs(d)<6||Math.abs(d+63)<6||Math.abs(d-48)<6)continue
        hallPost(b,d,gate*s,mint)
      }
    }
    booth({...state.main.ctx[0],b},.11,0,1,0,'Agent')
    ticketMachine(b,-2.334,.914,-1)
    for(const s of [-1,1]){
      let low=a
      for(const d of [-63.246,0,48.006]){
        const w=d===0?8.401:4.934
        fence(b,low,d-w/2,s*gate,-s)
        controlRow(state.main.ctx[0],b,s*gate,-s,{d,w,short:d===0?3:0,tall:d===0?0:1,
          label:d>0?portland:d<0?hanson:'Fulton St',inbound:s>0?'Manhattan':'Euclid Av',help:d===0})
        low=d+w/2
      }
      fence(b,low,z,s*gate,-s)
      for(const d of [-76.962,59.436]){
        const arrow=(d>0)===(s<0)?'→':'←'
        const title=(d>0?'SO. PORTLAND AVE.':'SO. OXFORD ST.')+' '+arrow
        b.face(fultonTablet(b,'A43',title),d,s*(end-.028),1.695,3.51,.619,-s*HALF)
      }
      // Gray flush service doors in the end returns, outside the
      // clear path from the stairs to each rotogate.
      for(const k of [-1,1]){
        const u=s*8.222,v=(k<0?a:z)-k*.054
        b.box('column',v,u,1.148,1.378,2.296,.072,0x393a38)
        b.box('steel',v-k*.042,u,1.115,1.232,2.23,.051,0x727673)
        b.box('steel',v-k*.123,u+.42,1.073,.182,.047,.072,0x959893)
        for(let i=0;i<5;i++)b.box('rubber',v-k*.074,u,.214+i*.057,.874,.035,.022,0x393d3b)
      }
      for(const v of [-45.72,32.004]){
        blade(b,v,s*6.924,roof-.158,2.537,wayfinding(b,'Exit '+portland),wayfinding(b,'Exit '+hanson))
      }
    }
  })
  exits(state,b)
  return [{axis,a:a+.859,z:z-.859,lanes:[-7.982,-6.312,6.312,7.982],spacing:18.98}]
}

export const lafayetteAvenue:Crossing={
  tracks:{A43:{service:'C',grid:avenue(0)}},
  access:stairs,parts:[{name:'South Portland, South Oxford, Greene and Hanson',make:gallery}]
}
