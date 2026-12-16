// FEIS 14-9, 14-10a and 14-10b. Distances run north from the centre
// of each station box, including the stagger between island and locals.
// Each avenue has its own turnstiles. Penn's concourses are outside them.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {avenue,position,type Layout,type Line} from './hub-plan.ts'
import {box,run,endPad,blade} from './hub-room.ts'
import {wells,cuts,stationLifts} from './paid-wells.ts'
import {lobby,type Mouth} from './paid-halls.ts'
import {wayfinding} from './union-stairs.ts'
import {localCabinets} from './penn-concourse.ts'
import {pennFinish,passageSigns} from './penn-finish.ts'

const irt=-4.68,ind=-4.86,roof=2.865
const express='Uptown & Downtown'
const east='Uptown',west='Downtown'
const control='Penn Station • 33 St'
const avenue7='34 St & 7 Av',avenue8='34 St & 8 Av'
const green=0x57766a,red=0x87262e

// On the locals the wells sit in side rooms behind the wall. Keep the
// measured track and platform widths, including the thin strip of wall
// between entrances. No stairs in the actual boarding lane.
type Pocket={a:number;z:number;reach:number;mouth?:Mouth}
const wings=new WeakMap<BayContext,Pocket[]>()
function sideRoom(ctx:BayContext,line:Line,a:number,z:number,reach:number,gate?:[number,number,string,number?]){
  const {deck,north}=ctx
  const k=deck.inward*north
  const offset=(line.axis.d-deck.d)*north
  ctx.fare((a+z)/2+offset,'',z-a,undefined,true)
  const list=wings.get(ctx)??[]
  const mouth=gate&&{k,d:gate[0],w:gate[1],exit:gate[2],lanes:gate[3]??(gate[1]>12?6:4),
    levelExit:gate[2].startsWith('33 St • Penn')}
  list.push({a,z,reach,mouth})
  wings.set(ctx,list)
}

function access(ctx:BayContext,line:Line){
  const {id,deck,north}=ctx
  const seventh=id==='128',side=deck.inward*north
  const height=seventh?irt:ind
  const local=seventh?'1':'CE',fast=seventh?'23':'A'
  const routes=deck.island?fast:local,title=deck.island?express:side>0?east:west
  const at=(exit:string)=>wells(ctx,line,height,roof,title,routes,undefined,exit)
  if(deck.island){
    if(seventh){
      at('Exit 32 St • Penn Station').stairs(-47.62,1,2.16)
      const main=at('Exit '+control)
      main.stairs(4.34,-1,2.213)
      main.ride(14.45,1,'EL215',0,2.27,2.52)
      main.stairs(24.459,1,2.174)
      at('To 1 trains • 34 St').stairs(54.36,-1,2.17)
    }else{
      // M22/M23 are back to back on the central strip. M24 is set
      // against the uptown side. The rooms at the north end project
      // beyond the effective boarding area on the opposite track.
      const south=at('Exit 33 St • Penn Station')
      south.stairs(-77.196,1,2.092,1.763)
      south.stairs(-71.914,1,2.183,-1.019)
      south.stairs(-59.043,-1,2.183,-1.019)
      const main=at('Exit '+avenue8)
      main.stairs(-23.64,-1,2.361)
      main.ride(-9.257,-1,'EL227',0,2.49,2.745)
      main.stairs(2.675,1,2.342)
      at('To C E trains • 35 St').stairs(75.09,1,2.294)
    }
    return
  }
  const outside=(depth:number)=>side*((deck.right-deck.left)/2+depth)
  const shaft=outside(1.739)
  if(seventh){
    sideRoom(ctx,line,-62.45,-40.631,side>0?7.81:4.67,side>0?[-51,11.46,'32 St & 7 Av']:undefined)
    at('Exit 32 St • Penn Station').stairs(-56.44,-1,2.115,shaft)
    const main=at('Exit '+control)
    if(side<0){
      // R140 is a single high rotor with an adjacent escape gate.
      sideRoom(ctx,line,-3.98,32.96,5.338,[5.631,3.64,'33 St & 7 Av',0])
      main.stairs(4.146,-1,2.17,shaft)
      main.ride(14.843,1,'EL216',shaft,2.42,2.63)
      main.stairs(24.984,1,2.12,shaft)
    }else{
      sideRoom(ctx,line,-12.97,15.275,8.74,[-4.78,11.04,'33 St & 7 Av'])
      // ML2/4 is the broad flight alongside ML6/8. Both reach the paid side.
      main.stairs(-2.09,-1,2.875,shaft)
      main.stairs(-1.724,-1,1.826,outside(4.572))
      main.ride(9.641,-1,'EL214',shaft,2.423,2.64)
    }
    sideRoom(ctx,line,61.574,92.13,7.424,[81.09,14.823,avenue7])
    at('To express trains • 34 St').stairs(71.41,1,2.16,shaft)
  }else{
    sideRoom(ctx,line,-104.383,-83.762,4.648,[-94.1,15.817,'33 St • Penn Station'])
    sideRoom(ctx,line,-32.177,6.821,7.906,[-10.213,18.229,avenue8])
    const main=at('To A trains • 34 St')
    const ride=side>0?-19.8:-15.3
    main.ride(ride,1,side>0?'EL226':'EL228',shaft,2.451,2.709)
    main.stairs(side>0?-8.629:-4.043,1,2.148,shaft)
    sideRoom(ctx,line,57.161,84.613,7.717,[73.57,13.632,'35 St & 8 Av'])
    at('To A trains • 35 St').stairs(66.241,-1,2.24,shaft)
  }
}

function locals(state:Layout,b:Batch){
  const {main:line}=state
  const grid=avenue(0),seventh=line.id==='128'
  for(const ctx of line.ctx){
    const {deck,north,y,f}=ctx
    if(deck.island)continue
    const k=north*deck.inward,edge=deck.inward>0?deck.right:deck.left
    const rear=position(line.axis,deck.d,edge).u
    for(const {a,z,reach,mouth} of wings.get(ctx)??[]){
      const q=box(grid,a,z,rear,rear+k*reach)
      const holes=[]
      for(const flight of line.flights)if(flight.ctx===ctx){
        const {o}=flight
        const v=position(line.axis,(o.a+o.z)/2,0).v
        if(v<a||v>z)continue
        holes.push({...o,axis:line.axis})
        state.blocks.push({...flight.lift?o:endPad(o,o.ascent!),axis:line.axis})
      }
      const open:Mouth[]=[{k:-k,d:(a+z)/2,w:z-a}]
      if(mouth)open.push(mouth)
      lobby(state,b,line,q,y-f,{holes,band:seventh?green:red,open,
        lights:[rear+k*1.16,rear+k*(reach-1.12)]})
      // The deck walker stops 405 mm before the wall. The room must
      // project across that line even with its own edge margin applied.
      state.rooms.push(box(grid,a+.15,z-.15,rear-k*.914,rear+k*.862))
      run(state,b,grid,()=>{
        if(seventh||a> -70)localCabinets(b,a,z,rear+k*reach,k,y-f,seventh)
        for(const v of [a+.15,z-.15]){
          b.box('column',v,rear+k*.129,(y-f)/2,.244,y-f,.205,ctx.plan.site.post)
          b.box('steel',v,rear+k*.129,.123,.291,.246,.263,0x59544c)
          state.blocks.push(box(grid,v-.106,v+.106,rear,rear+k*.263))
        }
        b.box('column',(a+z)/2,rear+k*.112,y-f-.148,.247,.296,z-a,ctx.plan.site.post)
        if(mouth)blade(b,mouth.d,rear+k*(reach-1.8),y-f,2.74,
          wayfinding(b,'Exit '+mouth.exit),wayfinding(b,deck.uptown?east:west,seventh?'1':'CE'))
      })
    }
  }
  stationLifts(state,b)
}

type Section={a:number;z:number;l:number;r:number;open?:Mouth[];lights:number[]}
function hall(state:Layout,b:Batch,s:Section){
  const {main}=state,seventh=main.id==='128',h=seventh?irt:ind,grid=avenue(h)
  const q=box(grid,s.a,s.z,s.l,s.r)
  const top=cuts(state,h,(line,{o})=>{
    const {u,v}=position(line.axis,(o.a+o.z)/2,(o.l+o.r)/2)
    return u>q.l&&u<q.r&&v>q.a&&v<q.z
  })
  lobby(state,b,main,q,roof,{...top,band:seventh?green:red,open:s.open,lights:s.lights})
  pennFinish(state,b,q,top.above,roof,seventh)
  return grid
}

function subway(state:Layout,b:Batch,north:boolean){
  // At the ends, the local stairs land in pockets at the two ends of
  // a short transverse passage. The express well faces the other way.
  const seventh=state.main.id==='128'
  const centerSouth=seventh&&north
  const [v,a,e,u,l,r]=!seventh?[70.855,58.342,83.19,12.71,8.529,19.97]:
    north?[63.153,46.655,80.766,10.943,5.972,18.11]:
      [-52.10,-62.138,-40.434,10.652,5.513,18.11]
  const w=seventh?5.08:4.52
  const open=(k:number,d:number)=>({k,d,w})
  const grid=hall(state,b,{a:centerSouth?a:v-w/2,z:centerSouth?v+w/2:e,l:-l,r:l,
    lights:[-3.32,3.32],open:[open(-1,v),open(1,v)]})
  for(const k of [-1,1]){
    const gap=open(-k,v)
    hall(state,b,{a:v-w/2,z:v+w/2,l:k*l,r:k*u,lights:[],open:[gap,open(k,v)]})
    const exits:Mouth[]=[gap]
    if(!north&&k<0)exits.push({k,d:-52.324,w:11.432,exit:'Penn Station • 32 St',lanes:6,levelExit:true})
    hall(state,b,{a:centerSouth?v-w/2:a,z:centerSouth?e:v+w/2,l:k*u,r:k*r,
      lights:[k*(u+1.463),k*(r-1.7)],open:exits})
  }
  passageSigns(state,b,grid,v,roof,seventh)
}

function mainIRT(state:Layout,b:Batch){
  const grid=hall(state,b,{a:-9.324,z:32.624,l:-20.63,r:19.74,
    open:[{k:-1,d:8.184,w:18.344,exit:'Penn Station • LIRR',lanes:12,highExit:false,levelExit:true},
      {k:-2,d:-8.278,w:6.368,exit:'Penn Station',lanes:3,highExit:false,levelExit:true}],
    lights:[-18.72,-11.072,-6.631,-2.921,2.921,6.631,11.072,16.74,19.191]})
  passageSigns(state,b,grid,11.678,roof,true)
  passageSigns(state,b,grid,17.819,roof,true)
  return [{axis:grid,a:-7.932,z:30.69,lanes:[-10.076,-4.054,4.054,10.06],spacing:15.2}]
}

function mainIND(state:Layout,b:Batch){
  // The paid strip on the east connects the A control to the broad
  // crossover. There is no direct paid access from either local at 33 St.
  const strip=[6.276,10.813],d=(strip[0]+strip[1])/2,w=strip[1]-strip[0]
  const grid=hall(state,b,{a:-87.12,z:-53.174,l:-11.246,r:11.987,
    open:[{k:-2,d:0,w:14.728,exit:'Penn Station • LIRR & Amtrak',lanes:13,levelExit:true},{k:2,d,w}],
    lights:[-8.623,-4.157,4.687,d]})
  hall(state,b,{a:-53.174,z:-30.42,l:strip[0],r:strip[1],open:[{k:-2,d,w},{k:2,d,w}],
    lights:[d-.906,d+.906]})
  hall(state,b,{a:-30.42,z:10.613,l:-19.936,r:19.936,
    open:[{k:-2,d,w}],lights:[-18.867,-13.33,-8.946,-3.232,3.232,8.946,13.33,18.867]})
  passageSigns(state,b,grid,-16.686,roof,false)
  return [{axis:grid,a:-83.736,z:8.633,lanes:[d-.703,d+.703],spacing:16.43},
    {axis:grid,a:-28.11,z:8.633,lanes:[-10.94,-5.009,5.009],spacing:12.6}]
}

export const pennSeventh:Crossing={
  tracks:{'128':{service:'1',grid:avenue(0)}},access,
  parts:[
    {name:'Seventh Avenue local entrances',make:locals},
    {name:'32nd Street subpassage',make:(s,b)=>subway(s,b,false),show:p=>p.v< -25},
    {name:'33rd Street and LIRR',make:mainIRT,show:p=>p.v> -25&&p.v<44},
    {name:'34th Street subpassage',make:(s,b)=>subway(s,b,true),show:p=>p.v>39}
  ]
}
export const pennEighth:Crossing={
  tracks:{A28:{service:'A',grid:avenue(0)}},access,
  parts:[
    {name:'Eighth Avenue local entrances',make:locals},
    {name:'Penn Station and 34th Street',make:mainIND,show:p=>p.v<48},
    {name:'35th Street crossover',make:(s,b)=>subway(s,b,true),show:p=>p.v>39}
  ]
}
