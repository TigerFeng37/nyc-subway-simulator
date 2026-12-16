// Nevins has two independent ticket halls over the islands. The only
// connection between them is below the tracks.
import type {Crossing} from './paid-station.ts'
import {type Batch,HALF} from './geometry.ts'
import {avenue,position,type Line,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {wells} from './paid-wells.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {booth} from './atlas-stack-gates.ts'
import {type BayContext} from './nyc-bay.ts'
import {porcelain} from './bmt-ceramic.ts'
import {crossunder,underpassEntry} from './nevins-underpass.ts'
import {workFrieze} from './nevins-tiles.ts'
import {fultonPosts} from './nevins-posts.ts'

const height=3.557,roof=2.637,length=25.2984,radius=2.287
const hall=avenue(height),middle=11.137,span=1.824
const start=middle-length/2,end=middle+length/2
const exit='Flatbush Av & Nevins St'
const stairs=stairRun(height)

function access(ctx:BayContext,line:Line){
  const {deck,north,b,f,openings}=ctx
  const choice=deck.uptown?'Manhattan & The Bronx':'Flatbush Av & New Lots Av'
  const up=wells(ctx,line,height,roof,choice,'2345',undefined,'Exit '+exit)
  for(const k of [-1,1])up.stairs(middle+k*(length+stairs)/2,-k,span)
  const center=(deck.left+deck.right)/2
  const mid=deck.d+north*middle
  // Keep the slab intact below the ticket halls. Only the overhead
  // structure is cut away from the room between the two stair heads.
  openings.push({a:mid-length/2,z:mid+length/2,l:center-radius,r:center+radius,opening:'up',entry:false})
  b.box('cement',mid,center,f+height-.088,radius*2,.168,length,0xaca48d)
  // The hall replaces the station roof over this run of columns. The
  // two rows continue independently below the slab supporting the gates.
  const ceiling=f+height-.172
  for(let i=0;i<=5;i++){
    const d=deck.d+north*4.572*i
    b.box('column',d,center,ceiling-.088,2*radius,.169,.109,0x485447)
    b.box('steel',d,center,ceiling-.181,2*radius,.036,.293,0x594e47)
    for(const s of [-1,1]){
      const x=(s>0?deck.left:deck.right)+s*ctx.plan.site.inset
      fultonPosts({...ctx,y:ceiling+.092},d,x,s,i)
    }
  }
  // Transverse diffusers alternate with the through girders over the
  // open aisle. Stop before both the stair boxes and the old railings.
  for(let i=-16;i<=16;i++){
    const d=deck.d+north*4.572*i
    if(openings.some(o=>o.rise&&o.l<deck.right&&o.r>deck.left&&o.a-.55<d&&o.z+.55>d))continue
    if(i>=-6&&i<=-5)continue
    const y=ceiling-.269
    b.box('steel',d,center,y,2.126,.131,.298,0x545246)
    for(const k of [-1,1])b.box('lamp',d+k*.065,center,y-.082,1.949,.033,.092,0xfff5dd)
  }
  underpassEntry(ctx,line)
  // A closed metal hatch survives at the north end of each island.
  const u=deck.d+69.494*north
  b.box('steel',u,center,f+.005,1.131,.011,1.824,0x75756d)
  for(const s of [-1,1]){
    const x=center+s*.28
    b.box('steel',u,x,f+.013,.541,.009,1.793,0x95958f)
    b.box('column',u,x-s*.183,f+.019,.036,.006,.102,0x393938)
    for(let i=0;i<3;i++)b.box('column',u+.674*(i-1),x+s*.258,f+.02,.043,.011,.084,0x505048)
  }
}

function upper(state:Layout,b:Batch){
  const {main}=state
  for(const ctx of main.ctx){
    const {deck}=ctx
    const k=deck.uptown?1:-1
    const x=position(main.axis,deck.d,(deck.left+deck.right)/2).u
    const q=box(hall,start,end,x-radius,x+radius)
    lobby(state,b,main,q,roof,{band:0,lights:[x-.91,x+.915],tone:.81,open:[
      {k:-2,d:x,w:span},{k:2,d:x,w:span},
      {k,d:middle+1.044,w:11.664,exit,lanes:5,highExit:false}]})
    run(state,b,hall,()=>{
      for(const j of [-1,1]){
        const d=middle+j*length/2,a=Math.min(d,d+j*stairs),z=Math.max(d,d+j*stairs)
        b.sweep('cement',a,z,[[x-span/2,roof],[x+span/2,roof]],0x9c917f)
        b.box('cement',d+j*stairs,x,roof/2,span,roof,.152,0x9b9589)
        for(const side of [-1,1]){
          const edge=x+side*span/2
          b.sweep(porcelain(b,true),a,z,[[edge,0],[edge,roof]],0xfff9ef,1.8288)
        }
        for(let u=1;u<stairs;u+=2.285){
          b.box('steel',d+j*u,x,roof-.09,1.027,.156,.217,0x797873)
          b.box('lamp',d+j*u,x,roof-.186,.966,.036,.171,0xfff5db)
        }
      }
      // Two upward views from street stairs, with one of them drawn
      // in the fare alcove by the common gate assembly.
      const u=middle+4.531,v=x+k*radius
      for(let i=0;i<15;i++){
        const h=(i+1)*.164,w=v+k*(2.495+i*.251)
        b.box('base',u,w,h-.083,.277,.166,1.914,0x908f88)
        b.box('steel',u,w-k*.116,h-.01,.051,.033,1.914,0xc7c1b9)
      }
      for(const side of [-1,1]){
        const d=u+side*1.013
        b.box('base',d,v+k*4.118,roof/2,3.939,roof,.117,0xcec6af)
        b.rod('chrome',b.coord(d-side*.082,v+k*2.322,.982),
          b.coord(d-side*.082,v+k*5.732,roof-.128),.025,0xc4c8c2)
      }
      booth({...ctx,b},middle+.411,v+4.37*k,-k,0,'Nevins St')
      const edge=x-k*(radius-.034)
      for(let i=0;i<8;i++){
        const width=length/8,d=start+width*(i+.5)
        b.face(workFrieze(b,i),d,edge,2.143,width-.015,.3556,k*HALF)
      }
      const gate=middle+1.044
      for(const [a,z] of [[start,gate-6.018],[gate+6.018,end]]){
        const width=(z-a)/2
        for(const i of [0,1])b.face(workFrieze(b,i+3),a+width*(i+.5),
          x+k*(radius-.036),2.143,width-.015,.3556,-k*HALF)
      }
      for(const side of [-1,1]){
        const lane=x+side*1.56
        for(const offset of [-.061,.041])b.pipe('steel',start,end,lane+offset,roof-.065,.036,0x6f675b)
        for(let d=start+1.364;d<end;d+=3.048)b.box('column',d,lane,roof-.084,.252,.082,.049,0x534d45)
      }
    })
  }
}

export const nevinsStreet:Crossing={
  tracks:{'234':{service:'2',grid:avenue(0)}},
  access,
  parts:[
    {name:'Nevins Street ticket halls',make:upper},
    {name:'Nevins Street lower passage',make:crossunder}
  ]
}
