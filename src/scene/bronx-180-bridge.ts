// The overhead walk leads only to the maintenance shop. A second
// structure spans both island ends beyond the north canopy.
import type {Batch} from './geometry.ts'
import {HALF,PI} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {label,plate} from './union-signs.ts'
import {irt} from './bronx-180-plan.ts'

const frame=0x345446,rust=0x7c5440,cream=0xe0dcc9,black=0x1c2629
const top=3.939,mid=-67.378,first=-76.033,head=mid-1.157

// These are upward reservations only. They suppress the random platform
// furniture, but cannot become public stair or elevator destinations.
export function staffClearance(ctx:BayContext){
  const x=(ctx.deck.left+ctx.deck.right)/2
  const at=(d:number)=>ctx.deck.d+d*ctx.north
  const reserve=(a:number,z:number,w:number)=>{
    const q:Opening={a:Math.min(at(a),at(z)),z:Math.max(at(a),at(z)),l:x-w,r:x+w,opening:'up'}
    ctx.openings.push(q);ctx.blocks.push({...q})
  }
  reserve(first-.096,mid+1.1,.904)
  for(const d of [51.275,58.713,66.154,73.595])reserve(d-.185,d+.185,.181)
}

function bridge(b:Batch){
  const wire=exteriorSkin(b,'wire')
  const sign=plate(b,'east-180-staff',540,192,(p,w,h)=>{
    p.fillStyle='#a31e26';p.fillRect(0,0,w,h)
    label(p,'No Entry',w/2,47,72,503,'white','center')
    p.fillStyle='#111317';p.fillRect(0,99,w,93)
    label(p,'Employees Only',w/2,145,53,506,'white','center')
  })
  b.box('column',mid,-6.796,top-.159,23.727,.326,2.304,frame)
  for(const k of [-1,1]){
    const d=mid+k*1.114
    for(const y of [top+.12,top+.891,top+1.145,top+2.454])
      b.box('column',d,-6.796,y,23.724,.084,.079,frame)
    b.box('column',d,-6.796,top-.121,23.724,.472,.159,frame)
    for(let j=0;j<13;j++){
      const x=5.022-j*1.966
      if(k<0&&Math.abs(Math.abs(x)-4.014)<1.123)continue
      b.box('column',d,x,top+1.187,.082,2.608,.082,frame)
    }
    for(const [l,r] of k>0?[[-18.554,5.01]]:[[-18.554,-4.921],[-3.109,3.109]]){
      b.ribbon(wire,0x827d72,1,(t,s)=>{
        const x=l+t*(r-l)
        return [b.coord(d,x,top+.108+2.348*s),x/1.182,s*2]
      })
      const n=Math.ceil((r-l)/4.241)
      for(let j=0;j<n;j++){
        const x=l+j*(r-l)/n,u=x+(r-l)/n
        b.rod('column',b.coord(d,x,top+.124),b.coord(d,u,top+1.122),.041,frame,.06)
      }
    }
    const x=k*4.014
    for(const s of [-1,1]){
      const u=x+.827*s
      b.box('column',mid,u,top*.5,.13,top,.156,frame)
      b.box('column',head,u,top*.5,.115,top,.116,frame)
      b.rod('column',b.coord(first,u,.112),b.coord(head,u,top-.085),.139,frame,.187)
      b.rod('column',b.coord(first,u,1.18),b.coord(head,u,top+1.18),.06,frame)
      b.ribbon(wire,0x73786e,1,(t,j)=>{
        return [b.coord(first+(head-first)*t,u,top*t+.09+1.083*j),t*6.116,j]
      })
      for(let j=0;j<=7;j++){
        const t=j/7
        b.box('column',first+(head-first)*t,u,top*t+.586,.075,1.254,.066,frame)
      }
    }
    const n=24,going=(head-first)/n
    for(let j=0;j<n;j++)b.box('steel',first+(j+.5)*going,x,top*(j+1)/n-.051,1.683,.1,going+.018,0x66645d)
    for(const y of [.131,2.131])b.box('column',first,x,y,1.717,.078,.082,frame)
    for(let j=0;j<=14;j++)b.box('column',first,x-.813+j*.116,1.152,.031,2.26,.037,frame)
    b.face(sign,first-.048,x,1.541,.918,.325,0)
    b.face(sign,mid+1.177,x,top+.713,.918,.325,PI)
  }
  b.box('column',mid,-6.796,top+2.556,23.727,.119,2.629,frame)
  b.box('steel',mid,-6.796,top+2.638,23.762,.071,2.637,0x96998d)
}

function tower(b:Batch){
  const roof=exteriorSkin(b,'roof'),d=62.435,y=top+.282
  const len=23.46,w=12.327
  b.box('column',d,0,y-.147,w,.343,len,frame)
  for(const k of [-1,1]){
    const x=k*4.014
    for(const u of [51.275,58.713,66.154,73.595]){
      b.box('column',u,x,y/2,.154,y,.33,frame)
      for(const j of [-1,1]){
        b.box('column',u+.159*j,x,y/2,.328,y,.056,frame)
        b.rod('column',b.coord(u,x,2.991),b.coord(u,x+j*.863,y-.233),.073,frame,.092)
      }
      b.box('steel',u,x,.136,.405,.28,.392,0x777365)
      if(k>0){
        b.box('column',u,0,y-.33,w,.304,.358,frame)
        b.box('lamp',u,0,y-.532,2.641,.063,.159,0xffe9ca)
      }
    }
  }
  b.box('base',d,0,y+1.708,w,3.417,len,cream)
  for(const k of [-1,1]){
    const x=k*(w/2+.047),v=d+k*(len/2+.049)
    for(const i of [-2,-1,0,1,2]){
      const u=d+i*4.023
      b.box('base',u,x,y+1.731,.11,1.466,2.191,black)
      b.box('paint',u,x+k*.067,y+1.731,.044,1.349,2.08,0x516a6e)
      b.box('steel',u,x+k*.112,y+1.731,.046,1.417,.062,0xaaaea6)
      if(Math.abs(i)>1)continue
      b.box('base',v,3.021*i,y+1.731,2.186,1.471,.102,black)
      b.box('paint',v+k*.061,3.021*i,y+1.731,2.043,1.358,.039,0x53696b)
      b.box('steel',v+k*.086,3.021*i,y+1.731,.056,1.417,.043,0xa7b0aa)
    }
    const hx=w/2+.725,hz=len/2+.662
    b.box('base',d,k*hx,y+3.482,.126,.207,hz*2,0x5d402e)
    b.box('base',d+k*hz,0,y+3.482,hx*2,.207,.136,0x5d402e)
    b.ribbon(roof,0xb55839,1,(t,j)=>{
      const u=(2*t-1)*(hz-j*hx)
      return [b.coord(d+u,k*(1-j)*hx,y+3.546+j*1.371),u*.646,4.482*j]
    })
    b.ribbon(roof,0xb65738,1,(t,j)=>{
      const u=(2*t-1)*hx*(1-j)
      return [b.coord(d+k*(hz-j*hx),u,y+3.546+j*1.371),u*.646,4.482*j]
    })
    for(const s of [-1,1])b.rod('base',b.coord(d+k*hz,s*hx,y+3.546),
      b.coord(d+k*(hz-hx),0,y+4.917),.082,rust)
  }
  b.pipe('base',d-5.752,d+5.752,0,y+4.927,.092,rust)
  for(const d of [56.21,68.813]){
    b.pole('steel',d,0,y+5.445,.043,2.674,0xb8bcb8)
    b.box('column',d,0,y+6.17,.872,.046,.054,black,HALF)
  }
}

export function overhead(state:Layout,b:Batch){
  run(state,b,irt.grid,()=>{
    bridge(b)
    tower(b)
  })
}
