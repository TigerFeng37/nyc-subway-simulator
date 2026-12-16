// The two kinds of 96 are quite different. The renovated passage has
// a red name tablet with a little raised TH and green lozenges. The
// older buff relief is set up in the cornice of the original station.
import {type Batch,HALF} from './geometry.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
import {closedSections} from './nyc-remnants.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {iron} from './broadway-96-plan.ts'

const cream='#ddc59d',red='#854531',dark='#431719',green='#547159'
function name(b:Batch){
  return mosaic(b,'96th',864,352,p=>{
    p.fillStyle=cream;p.fillRect(0,0,864,352)
    p.fillStyle=dark;p.fillRect(66,64,732,184)
    p.strokeStyle=red;p.lineWidth=5;p.strokeRect(3,3,858,346)
    p.fillStyle=red
    for(let i=0;i<13;i++){
      const x=68+i*56
      p.save();p.translate(x,34);if(i%2)p.scale(1,-1)
      p.beginPath();p.moveTo(0,0);p.bezierCurveTo(17,19,36,19,56,0);p.stroke()
      p.beginPath();p.moveTo(8,1);p.quadraticCurveTo(24,-24,46,1);p.fill()
      p.restore()
      for(let j=0;j<4;j++)p.fillRect(x+14*j,260+6*(j%2),14,10)
    }
    for(const x of [38,826])for(let j=0;j<5;j++){
      const y=43+j*46
      p.beginPath();p.moveTo(x,y);p.lineTo(x-13,y+31);p.lineTo(x+13,y+31);p.fill()
      p.fillRect(x-3,y-14,6,15)
    }
    p.fillRect(24,287,816,48)
    for(let j=0;j<=6;j++){
      const x=48+j*128
      p.fillStyle=cream;p.fillRect(x-10,300,20,20)
      if(j===6)break
      p.fillRect(x+23,289,82,42)
      for(const k of [1,.51]){
        p.beginPath()
        for(const [u,v] of [[0,-19],[52,0],[0,19],[-52,0]])p.lineTo(x+64+u*k,310+v*k)
        p.fillStyle=k===1?green:cream;p.fill()
      }
    }
    p.textBaseline='middle';p.textAlign='center'
    for(const [txt,x,y,size] of [['96',259,166,184],['TH',425,119,61],['ST',604,166,184]] as const){
      p.font='500 '+size+'px "Helvetica Neue",Arial,sans-serif'
      p.strokeStyle='#2b1112';p.lineWidth=16;p.strokeText(txt,x,y)
      p.strokeStyle='#996b58';p.lineWidth=8;p.strokeText(txt,x,y)
      p.strokeStyle='#451719';p.lineWidth=5;p.strokeText(txt,x,y)
      p.fillStyle='#f8efda';p.fillText(txt,x,y)
    }
  },9,'broadway-')
}

function shield(b:Batch){
  return plate(b,'broadway-96-cornice',480,288,p=>{
    p.fillStyle='#9e8559';p.fillRect(0,0,480,288)
    for(const [t,x,y] of [['#e1c99b',6,6],['#745b40',27,23],['#c9af80',34,30],['#3b503e',45,40]] as const){
      p.fillStyle=t;p.fillRect(x,y,480-2*x,288-2*y)
    }
    for(const [tone,delta] of [['#241e13',6],['#dec796',-2],['#b99e6f',1]] as const){
      p.strokeStyle=p.fillStyle=tone;p.lineWidth=8
      p.font='bold 127px Georgia,serif';p.textAlign='center';p.fillText('96',240,185+delta)
      for(const k of [-1,1]){
        p.save();p.translate(240,delta);p.scale(k,1)
        p.beginPath();p.moveTo(0,233)
        p.bezierCurveTo(96,229,169,172,155,90)
        p.bezierCurveTo(138,42,74,85,124,104)
        p.stroke()
        p.beginPath();p.moveTo(73,218)
        p.quadraticCurveTo(112,176,98,142);p.quadraticCurveTo(144,168,73,218);p.fill()
        p.beginPath();p.moveTo(0,80);p.quadraticCurveTo(43,32,69,45);p.stroke()
        p.restore()
      }
    }
  })
}

function knot(b:Batch){
  return mosaic(b,'sprig',128,128,p=>{
    p.fillStyle='#f0e9d9';p.fillRect(0,0,128,128)
    p.strokeStyle='#734237';p.lineWidth=8;p.strokeRect(4,4,120,120)
    p.translate(64,64)
    for(let i=0;i<4;i++){
      p.rotate(HALF);p.fillStyle=green
      p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(45,0,48,48)
      p.quadraticCurveTo(0,45,0,0);p.fill()
    }
    p.fillStyle=red;p.fillRect(-12,-12,24,24)
  },11,'broadway-')
}

// The frame is deliberately continuous across a wall, right up to
// each service doorway. Cap a pair of hairlines with inset rosettes.
export function inlay(b:Batch,a:number,z:number,x:number,s:number,inscribed=false,h=0){
  if(z-a<.65)return
  const d=(a+z)/2,n=Math.max(1,Math.round((z-a)/4.8)),pitch=(z-a-.341)/n
  for(const y of [.762,2.244])for(const k of [-1,1]){
    const u=h+y+.047*k
    b.sweep('paint',a+.147,z-.147,[[x+s*.012,u-.014],[x+s*.012,u+.014]],0x984e43)
    b.sweep('paint',a+.147,z-.147,[[x+s*.009,u-.036],[x+s*.009,u+.036]],0xe3ccb0)
  }
  for(let i=0;i<=n;i++){
    const u=a+.17+pitch*i
    b.box('paint',u,x+s*.009,h+1.503,.018,1.491,.116,0xead4b7)
    for(const k of [-1,1]){
      b.box('paint',u+k*.046,x+s*.022,h+1.503,.014,1.513,.024,0x8f5145)
      b.face(knot(b),u,x+s*.036,h+1.503+.741*k,.183,.183,s*HALF)
    }
  }
  if(inscribed){
    const w=Math.min(2.193,z-a-.572)
    b.face(name(b),d,x+s*.045,h+1.661,w,w*.4074,s*HALF)
  }
}

export function broadwayWall(w:Wall){
  if(w.ctx.id!=='120')return false
  const {ctx:{b,y,f},line,bays,box,face}=w
  const brick=porcelain(b,true),ochre=0xc4ac78,rose=0xb67265
  line(-f-.53,y-f+.13,0x5b574f,0,'liner')
  line(-.423,.433,0x946951,.021,brick)
  line(.433,3.126,0xe9e7dd,.026,brick)
  for(const [h,t,bg] of [[.434,.068,0x876748],[.608,.095,rose],[2.575,.219,rose],
    [2.796,.051,0x925041],[2.854,.147,ochre],[3.001,.048,0xa58f61],[3.05,.124,ochre]])
    line(h,h+t,bg,.054,h<2.82?brick:'stone')
  bays(4.572,(d,i,free)=>{
    if(!free)return
    box(brick,d,1.623,.187,2.112,.086,rose)
    box(brick,d,2.618,1.236,.843,.131,rose)
    box('stone',d,2.678,1.168,.732,.157,ochre)
    face(shield(b),d,2.678,1.104,.676,.167)
    for(const s of [-1,1]){
      box(brick,d+s*.543,1.427,.114,1.557,.069,rose)
      box(brick,d+s*.829,2.117,.528,.102,.072,rose)
      box(brick,d+s*1.081,2.361,.109,.582,.069,rose)
      box(brick,d+s*.851,2.317,.107,.118,.082,0x78372e)
    }
    if(d+3.8>=w.z)return
    if(i%2===0)face(name(b),d+2.286,1.665,2.672,1.088,.125)
    else w.name(d+2.286,1.587,2.513)
  })
  return true
}

// Dress just the solid portions of the two short, closed platforms.
// Their exposed ends, gaps, columns, deck and coping stay visible.
export function sidePlatforms(ctx:BayContext){
  const {b,f,y,plan}=ctx
  const tile=porcelain(b,true)
  for(const {a,z,l,r} of closedSections(ctx)){
    const s=l+r>plan.left+plan.right?-1:1
    const front=(l+r)/2+s*.758,edge=(s>0?r:l)-s*.119
    for(const [lo,hi] of [[a,a+19.4],[a+30.48,z-16.31],[z-9.19,z]]){
      const n=Math.max(1,Math.round((hi-lo)/6.096)),w=(hi-lo)/n
      b.sweep(tile,lo,hi,[[front,f+.601,.74],[front,f+1.697,1.29],[front,y,.63]],0xf2f1eb,1.829)
      b.sweep(tile,lo,hi,[[front,f,.49],[front,f+.627]],0xc48760,1.829)
      b.sweep('column',lo,hi,[[front+s*.019,f+.613],[front+s*.019,f+.693]],0x756859)
      for(let j=0;j<n;j++){
        const u=lo+(j+.5)*w,door=j%3===1
        if(door){
          for(const k of [-1,1])b.box('column',u+k*.581,front+s*.047,f+1.119,.107,2.238,.09,0xb7af93)
          b.box('column',u,front+s*.054,f+1.147,.059,2.294,1.105,0xdbccae)
          b.box('steel',u,front+s*.087,f+.312,.021,.417,.954,0x75736d)
          b.box('steel',u+.405,front+s*.114,f+1.031,.064,.056,.156,0x837b65)
          b.box('base',u,front+s*.089,f+2.278,.027,.09,.821,iron)
          const t=(w-1.27)/2
          inlay(b,u-w/2,u-w/2+t,front,s,false,f)
          inlay(b,u+w/2-t,u+w/2,front,s,false,f)
        }else inlay(b,u-w/2,u+w/2,front,s,j%3===0,f)
        b.sweep('paint',u-w/2,u+w/2,[[front+s*.013,f+2.736],[front+s*.013,f+2.87]],0xb97868)
        b.box('stone',u,front+s*.033,f+2.929,.134,.132,w,0xceb47c)
        if(!door){
          b.box('tile',u,front+s*.058,f+2.742,.126,.699,1.117,0xceb680)
          b.face(shield(b),u,front+s*.139,f+2.742,1.071,.633,s*HALF)
        }
        const post=door?0xcba742:iron
        for(const h of [.617,1.045])b.pipe('column',u-w/2,u+w/2,edge,f+h,.023,post)
        for(let i=0;i<=4;i++)b.pole('column',u-w/2+w*i/4,edge,f+.547,.031,1.094,post)
        if(!door)for(let i=0;i<28;i++)b.pole('column',u-w/2+w*i/28,edge,f+.519,.012,1.039,post)
        b.box('lamp',u,front+s*.204,y-.54,.147,.047,2.638,0xf6f1e6)
      }
    }
  }
}
