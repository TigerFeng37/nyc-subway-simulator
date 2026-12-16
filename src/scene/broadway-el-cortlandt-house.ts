import {HALF,PI,type Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {localBank} from './broadway-el-house.ts'
import {agent} from './broadway-local-control.ts'
import {cross} from './broadway-local-plan.ts'
import {deck,steel,black} from './broadway-el-plan.ts'
import {ticketMachine} from './verdi-gates.ts'
import {wayfinding} from './union-stairs.ts'

export const vermilion=0x89382e,post=0x542f28,hip=0x7c332b,iron=0x63766a
const wood=0xad6550
export const south=85.731,north=94.396,side=7.314
const middle=(south+north)/2

function casement(b:Batch,d:number,x:number,width:number,inset=false){
  for(const s of [-1,1])b.box('column',d,x+s*(width/2-.031),1.839,.071,1.883,.169,post)
  b.box(inset?'paint':'glass',d,x,1.829,width-.109,1.677,.084,inset?vermilion:0x7aa29c)
  if(!inset){
    // Put the glass inside an open frame so light reaches the floor.
    for(const s of [-1,1]){
      b.box('column',d+s*.113,x,1.866,.035,1.727,.05,post)
      b.box('column',d+s*.113,x,2.328,width-.036,.044,.05,post)
    }
  }
  b.box('paint',d,x,.478,width,.889,.185,vermilion)
  b.box('paint',d,x,.478,width-.188,.637,.196,post)
  b.box('paint',d,x,.478,width-.243,.592,.213,wood)
  for(const y of [.143,.927,2.718,3.147])b.box('column',d,x,y,width,.091,.25,post)
  b.box('paint',d,x,2.931,width,.381,.164,vermilion)
  for(const k of [-1,1])b.box('column',d,x+k*width/2,1.632,.082,3.186,.241,vermilion)
}

function front(b:Batch){
  for(const k of [-1,1]){
    const dx=(side-1.609)/7
    for(let j=0;j<7;j++)
      casement(b,north,k*(1.609+(j+.5)*dx),dx,j===6||j===0)
    for(const x of [1.441,2.69,6.818]){
      b.box('column',north+.131,x*k,1.591,.184,3.349,.271,vermilion)
      for(const y of [.134,.839,2.616,3.17])
        b.box('column',north+.131,x*k,y,.268,.128,.333,post)
    }
    for(let j=0;j<5;j++){
      const a=j*PI/10,z=(j+1)*PI/10
      const v=(t:number)=>b.coord(north+1.151-1.09*Math.sin(t),k*1.087,-.242-1.168*Math.cos(t))
      b.rod('column',v(a),v(z),.086,vermilion,.149)
    }
    b.box('column',north+.491,k*1.116,-.175,.184,.202,1.391,post)
    b.box('column',north+.482,k*1.537,1.578,.18,3.146,1.068,vermilion)
    for(const h of [.433,1.269,2.148,2.919]){
      b.pole('column',north+.526,k*1.547,h,.158,.137,post)
      b.box('column',north+.523,k*1.565,h,.223,.643,.701,wood)
      b.box('column',north+.523,k*1.603,h,.178,.538,.618,vermilion)
    }
  }
  const d=north+1.066
  for(let j=-1;j<=1;j++){
    casement(b,d,j*.986,.966)
    b.pipe('column',d+.081,d+.184,j*.986,2.941,.126,post)
    b.pipe('column',d+.164,d+.213,j*.986,2.941,.078,wood)
  }
  b.box('column',north+.531,0,-.101,3.242,.216,1.301,post)
  b.box('column',d,0,3.237,3.584,.181,.658,post)
  for(const k of [-1,1]){
    b.box('column',d,k*.87,3.792,2.136,.174,.553,vermilion,0,0,-.532*k)
    for(let j=0;j<9;j++){
      const x=k*(j+.5)*.184,h=(9-j)*.111
      b.box('column',d,x,3.243+h/2,.189,h,.253,wood)
      b.rod('column',b.coord(d+.153,0,3.273),b.coord(d+.153,x,3.213+h),.037,post,.072)
    }
  }
}

function roof(b:Batch){
  const a=south-.547,z=north+.62,length=z-a,w=side+.587
  b.box('column',middle,0,3.236,w*2,.186,length,post)
  b.box('paint',middle,0,3.154,w*2-.053,.058,length-.145,0xc3ad87)
  const n=32
  for(let j=0;j<n;j++){
    const t=(j+.5)/n,h=1.68*t,step=length*.5/n,r=w-length*t/2
    for(const k of [-1,1]){
      b.box('column',k<0?a+t*length/2:z-t*length/2,0,3.374+h,r*2+.108,.092,step+.023,hip,0,-k*.327)
      b.box('column',(a+z)/2,k*r,3.376+h,step+.023,.092,length*(1-t)+.118,hip,0,0,-k*.327)
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<42;j++){
      const x=-w+.377*j,v=Math.min(w-Math.abs(x),length*.5)
      b.rod('column',b.coord(k<0?a:z,x,3.433),
        b.coord((k<0?a:z)-k*v,x,3.432+v*3.36/length),.018,0xb85c43,.033)
    }
    const d=middle
    b.box('column',d,k*6.188,4.173,1.773,1.097,1.619,vermilion)
    for(let j=0;j<6;j++)b.box('column',d,k*7.087,3.964+.122*j,.054,.076,1.299,post)
    for(const s of [-1,1])b.box('column',d+s*.441,k*6.311,4.861,1.999,.137,1.131,post,0,-s*.469)
  }
  for(const x of [-2.872,0,2.872]){
    b.pole('column',middle,x,5.411,.047,.898,post)
    b.pole('column',middle,x,5.151,.151,.249,vermilion)
    for(const k of [-1,1]){
      const p=(u:number,h:number)=>b.coord(middle,x+k*u,h)
      b.rod('column',p(0,5.386),p(.183,5.612),.037,post)
      b.rod('column',p(.183,5.612),p(.226,5.526),.039,post)
    }
    b.box('column',middle,x,5.777,.126,.126,.093,vermilion,0,0,.785)
  }
}

function arches(b:Batch,d:number){
  for(const k of [-1,1]){
    const v=k*(side-.217)
    b.box('column',d,v,1.533,.184,3.116,.174,iron)
    for(let i=0;i<11;i++){
      const a=i*PI/22,z=(i+1)*PI/22
      const u=(t:number)=>b.coord(d,v-k*1.162*(1-Math.cos(t)),1.846+1.162*Math.sin(t))
      b.rod('steel',u(a),u(z),.08,iron,.139)
      b.pipe('steel',d-.094,d+.096,v-k*1.162*(1-Math.cos(a)),1.846+1.162*Math.sin(a),.024,steel)
    }
  }
  b.box('column',d,0,3.012,side*2,.121,.138,iron)
}

export function cortlandtHouse(state:Layout,b:Batch){
  run(state,b,deck,()=>{
    front(b)
    roof(b)
    for(const d of [86.418,93.428])arches(b,d)
    for(const k of [-1,1]){
      for(let j=0;j<6;j++)casement(b,south,k*(2.286+.82*j),.834,j===4||j===5)
      b.box('column',south,k*7.03,1.575,.593,3.162,.219,vermilion)
      const span=k<0?[88.641,90.747]:[88.692,92.277]
      for(const [a,z] of [[south,span[0]],[span[1],north]]){
        b.box('paint',(a+z)/2,k*side,1.587,.137,3.18,z-a,wood)
        const n=Math.ceil((z-a)/.154)
        for(let i=0;i<n;i++)b.box('column',a+(z-a)*(i+.5)/n,k*side,1.591,.158,3.19,.027,post)
        state.blocks.push(box(deck,a,z,k*side-.067,k*side+.067))
      }
      b.box('column',(span[0]+span[1])/2,k*side,2.799,.169,.74,span[1]-span[0],vermilion)
      b.box('base',(span[0]+span[1])/2,k*side,2.651,.278,.423,2.164,black)
      b.face(wayfinding(b,k<0?'Exit W 242 St':'Exit Van Cortlandt Park'),(span[0]+span[1])/2,
        k*side-k*.144,2.654,2.118,.376,-k*HALF)
      b.face(wayfinding(b,'242 St','1'),(span[0]+span[1])/2,k*side+k*.144,2.654,2.118,.376,k*HALF)
      state.blocks.push(box(deck,south-.093,south+.094,k*1.858,k*side))
      for(const d of [86.566,90.604,93.132])
        b.box('lamp',d,3.017*k,2.934,2.071,.068,.147,0xffeed2)
    }
    b.box('base',south,0,2.523,3.878,.459,.234,black)
    b.face(wayfinding(b,'Exit Broadway | Van Cortlandt Park'),south-.124,0,2.523,3.832,.406,0)
    for(let d=south;d<north;d+=.176)b.box('paint',d,0,.002,side*2-.121,.007,.169,
      d%1<.3?0x846955:0x90745b)
    state.blocks.push(box(deck,north-.146,north+.111,-side,side))
  })
  localBank(state,b,{...deck,v:87.781},6,side,'Broadway & W 242 St','Downtown & Brooklyn')
  agent(state,b,deck,92.546,4.332,-1)
  const axis=cross(deck,92.669,-5.933,-1)
  run(state,b,axis,()=>{
    for(const s of [-1,1])ticketMachine(b,0,s*.448,-1)
  })
  state.blocks.push(box(axis,-.32,.322,-.946,.946))
}
