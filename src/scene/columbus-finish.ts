// The former express platform is still open as a transfer path. The
// continuous vertical-picket rails, ordinary floor edge and crew rooms
// distinguish it from either of the accessible boarding islands.
import {HALF,PI,type Batch} from './geometry.ts'
import {blade,box,run,strip} from './hub-room.ts'
import type {Axis,Layout,Line} from './hub-plan.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
import {postPair} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'

const nickel=0xaaa9a2,blue=0x24456a
export function barricade(state:Layout,b:Batch,axis:Axis,line:Line){
  const {f,y}=line.ctx[0],roof=y-f
  const start=-66.67,end=26.217
  const tile=porcelain(b),{name,pole,alternatePole}=line.ctx[0].deck.panels
  run(state,b,axis,()=>{
    // The last 1.64 m to each running rail must remain clear. Neither
    // edge has yellow tactile paving and neither receives boarding offers.
    b.box('cement',0,0,-(f+.308)/2,5.981,f+.272,193.99,0x635f5b)
    b.sweep(tile,-96.996,96.996,[[-2.989,0],[0,0],[2.989,0]],0xc3bda5,3.6576)
    for(const s of [-1,1]){
      const x=s*2.738,n=74,span=(end-start)/n
      for(const h of [.152,.839,1.198,1.581])b.pipe('steel',start,end,x,h,.031,nickel)
      for(let i=0;i<n;i++){
        const d=start+span*i
        b.box('steel',d,x,.787,.067,1.574,.067,nickel)
        b.box('steel',d,x,.076,.117,.152,.114,0x777777)
        for(let j=1;j<10;j++)b.box('steel',d+span*j/10,x,.674,.025,1.042,.027,nickel)
      }
      for(let i=-14;i<=5;i++){
        const d=i*4.572
        if(d<start+.3||d>end-.3)continue
        const u=x-s*.162
        state.blocks.push(box(axis,d-.164,d+.164,u-.132,u+.132))
        b.box('column',d,u,roof/2,.072,roof,.324,blue)
        for(const k of [-1,1])b.box('column',d+k*.141,u,roof/2,.262,roof,.041,blue)
        if(i%2===0)postPair(b,i%4===0?pole:alternatePole??pole,d,u,1.735,.35,.273)
        b.box('base',d,u,.09,.327,.18,.369,0x777475)
        b.box('column',d,u,roof-.089,.38,.178,.386,blue)
      }
      b.box('column',(start+end)*.5,x-s*.162,roof-.072,.328,.143,end-start,blue)
      strip(b,start,end,s*1.579,roof-.095)
      for(const [a,z] of [[-96.71,start],[end,96.71]]){
        const span=z-a
        b.box('cement',(a+z)/2,s*2.344,roof/2,.122,roof,span,0x8b887f)
        b.sweep(tile,a,z,[[s*2.413,0],[s*2.413,roof]],0xd8d3be,1.8288)
        for(let d=a+3.47;d<z-3;d+=12.192){
          b.face(name,d,s*2.449,2.443,2.211,.459,s*HALF)
          b.box('steel',d+1.639,s*2.445,1.027,.068,2.054,.946,0x635f56)
        }
      }
    }
    for(const [d,k] of [[start,1],[end,-1]]){
      b.box('cement',d,0,roof/2,4.825,roof,.222,0xa6a293)
      b.box('steel',d+k*.129,.733,1.127,1.143,2.254,.059,0x454541)
      b.box('steel',d+k*.175,.733,1.089,.962,2.178,.051,0x847f70)
      b.box('steel',d+k*.238,1.041,1.016,.18,.042,.091,nickel)
      b.face(wayfinding(b,'No Entry'),d+k*.208,.733,1.606,.69,.19,k>0?PI:0)
    }
    const up=wayfinding(b,'Uptown & The Bronx','1'),down=wayfinding(b,'Downtown','1')
    for(const d of [-42.527,-20.78,1.523])blade(b,d,0,roof,2.437,up,down)
  })
}

export function compass(b:Batch,d:number,x:number){
  const key=plate(b,'atlas-circle-compass',608,608,(p,w,h)=>{
    p.fillStyle='#d5cdb7';p.fillRect(0,0,w,h)
    p.translate(w/2,h/2)
    for(const r of [207,244,259,269,283]){
      p.lineWidth=r===269?13:3;p.strokeStyle='#444947'
      p.beginPath();p.arc(0,0,r,0,PI*2);p.stroke()
    }
    for(let i=0;i<64;i++){
      p.fillStyle=i%4?'#666b68':'#484c49'
      p.fillRect(-1.4,-243,2.8,i%4?8:19)
      p.rotate(PI/32)
    }
    for(let k=0;k<16;k++){
      const r=k%4===0?251:k%2===0?199:137
      const arc=PI/16
      for(const s of [-1,1]){
        p.fillStyle=s>0?'#848680':'#4d5251'
        p.beginPath();p.moveTo(0,0);p.lineTo(0,-r)
        p.lineTo(75*Math.sin(arc*s),-75*Math.cos(arc*s));p.closePath();p.fill()
      }
      p.rotate(PI/8)
    }
  })
  b.face(key,d,x,.009,3.914,3.914,0,0xffffff,-HALF)
}

// An original six-colour composition matches the size of the broad tile
// installation alongside the uptown stair, without copying its pattern.
export function frieze(b:Batch,x:number,d:number){
  const key=mosaic(b,'circle-frieze',1920,408,(p,w,h)=>{
    const colors=['#c23d32','#ec9c24','#ebd23c','#3d9c57','#294fa7','#5f3377']
    p.fillStyle='#f1eee1';p.fillRect(0,0,w,h)
    // Keep the colour order across tangencies between alternate bends.
    // A second moving curve threads behind the larger loops.
    for(const [offset,r,t] of [[82,94,18],[0,127,24]])for(let i=-1;i<12;i++){
      const top=i%2===0,x=offset+2*i*r
      for(let j=0;j<6;j++){
        p.lineWidth=t+.38;p.strokeStyle=colors[(j+(offset?3:0))%6]
        p.beginPath();p.arc(x,h/2,r+(j-2.5)*t*(top?1:-1),PI,top?PI*2:0,!top);p.stroke()
      }
    }
  },9,'atlas-')
  b.box('steel',d,x-.054,1.769,.079,3.397,16.23,nickel)
  b.face(key,d,x-.106,1.769,16.154,3.329,-HALF)
}
