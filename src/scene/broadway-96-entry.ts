import {MeshBasicMaterial,SphereGeometry} from 'three'
import {drawBullet,drawMtaLogo} from '../nyc-brand.ts'
import {type Batch,PI,HALF} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {label,plate} from './union-signs.ts'
import {iron,steel,middle,plaza} from './broadway-96-plan.ts'
import {portal} from './broadway-96-vault.ts'

const top=new SphereGeometry(1,16,6,0,PI*2,0,HALF)
const lower=new SphereGeometry(1,16,6,0,PI*2,HALF,HALF)
export function globe(b:Batch,d:number,x:number,y:number,r=.216,exitOnly=false){
  b.pole('column',d,x,y-r-.071,r*.71,.162,iron)
  b.pole('steel',d,x,y-r+.018,r*.809,.057,0xcabfb0)
  b.place(lower,'lamp',d,x,y,r,r,r,0xffeed4)
  b.place(top,'light',d,x,y,r,r,r,exitOnly?0xff4545:0x4ec9a4)
  b.pole('steel',d,x,y,r+.008,.024,0x807e78)
}

// Red illuminated service discs and a high, separate station number
// mounted on the curved transom. Leave the glass between them clear.
function roundel(b:Batch,s:string){
  const key='broadway-96-glass-'+s
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(288,288,p=>{
      if(s==='96'){
        p.fillStyle='#1f3037'
        p.beginPath();p.arc(144,144,139,0,PI*2);p.fill()
        label(p,'96',144,148,173,218,'#fffffb','center')
      }else drawBullet(p,s,144,144,142)
    }))
    b.kit.set(key,new MeshBasicMaterial({map,alphaTest:.37}))
  }
  return key
}

function machine(state:Layout,b:Batch,axis:Axis,d:number,x:number,k:number){
  state.blocks.push(box(axis,d-.507,d+.507,x-.429,x+.429))
  const key=plate(b,'broadway-96-omny',618,134,(p,w,h)=>{
    p.fillStyle='#152135';p.fillRect(0,0,w,h)
    label(p,'OMNY',15,72,97,236)
    label(p,'Buy or reload',276,72,48,332)
  })
  b.box('steel',d,x,.919,.711,1.838,.937,steel)
  b.box('base',d,x+k*.369,.991,.114,1.319,.84,0x2d3947)
  b.box('column',d,x+k*.439,1.326,.043,.427,.632,iron)
  b.box('light',d,x+k*.466,1.326,.023,.354,.547,0x6395a3)
  b.box('steel',d,x+k*.408,.288,.085,.534,.848,steel)
  b.box('base',d,x+k*.468,.59,.055,.096,.487,iron)
  b.face(key,d,x+k*.36,1.742,.812,.175,k*HALF)
  for(const j of [-1,1]){
    b.box('steel',d+j*.19,x+k*.458,.904,.057,.178,.227,0x8d9498)
    b.box('rubber',d+j*.19,x+k*.501,.934,.035,.047,.194,iron)
    b.box('light',d+j*.19,x+k*.526,.844,.015,.026,.139,j<0?0x68c658:0xeca72c)
  }
}

function center(state:Layout,b:Batch){
  const d=middle-7.867,x=-3.332
  const key=plate(b,'broadway-96-assistance',1312,184,(p,w,h)=>{
    p.fillStyle='#144585';p.fillRect(0,0,w,h)
    drawMtaLogo(p,105,92,72)
    label(p,'Customer Service Center',212,95,95,w-249)
  })
  state.blocks.push(box(plaza,d-1.867,d+1.867,x-.87,x+.87))
  b.box('column',d,x,.557,1.566,1.114,3.522,0x18518f)
  b.box('base',d,x,2.422,1.672,.482,3.658,0x17478b)
  b.face(key,d,x+.847,2.428,3.52,.491,HALF)
  b.box('glass',d,x,1.622,1.561,1.213,3.524,0x8ca9ba)
  b.box('steel',d,x,1.077,1.733,.076,3.611,steel)
  b.box('lamp',d,x,2.146,1.299,.061,3.082,0xdcedf7)
  b.box('paint',d,x+.807,.832,.036,.118,3.516,0x5fbbda)
  for(let i=-2;i<=2;i++)b.box('steel',d+.879*i,x+.784,1.647,.076,1.136,.064,steel)
  for(const k of [-1,1]){
    const u=d+.668*k
    b.box('base',u,x+.537,1.352,.156,.414,.488,iron)
    b.box('steel',u,x+.828,1.46,.092,.222,.204,steel)
    b.box('steel',u,x+.952,1.073,.263,.05,.486,steel)
    for(const t of [-1,0,1])b.box('rubber',u,x+.885,1.457+t*.056,.027,.022,.148,iron)
  }
}

function doorway(state:Layout,b:Batch,k:number){
  const d=middle+12.924*k
  b.ribbon('glass',0x93b3c5,32,(t,s)=>{
    const x=(2*t-1)*4.271
    return [b.coord(d,x,s?portal(x)-.067:2.511),x,s]
  })
  b.box('steel',d,0,2.427,8.632,.177,.218,steel)
  for(const n of [-2,-1,1,2]){
    const x=n*1.074,h=portal(x)-2.529
    b.box('steel',d,x,2.509+h/2,.061,h,.097,steel)
  }
  for(const digit of ['1','2','3','96']){
    const address=digit==='96',x=address?0:(Number(digit)-2)*1.715
    const y=address?3.802:2.891,r=address?.689:.358
    for(const s of [-1,1])
      b.face(roundel(b,digit),d+s*.067,-s*x,y,r,r,s<0?0:PI)
  }
  for(const s of [-1,1]){
    const x=s*3.202
    // Taper the stone cheek from the inner door jamb to the outer arch.
    const angle=-Math.atan2(s*2.089,k*1.766)
    for(const [h,t,c] of [[1.872,1.681,0xc3bbb0],[.528,1.057,0x817b71]])
      b.box('base',d+k*.883,s*3.242,h,.284,t,2.758,c,angle)
    b.box('base',d,x,1.294,2.202,2.596,.296,0xaca69e)
    b.box('base',d,x,.531,2.204,1.062,.307,0x776e65)
    const post=middle+14.843*k
    b.box('base',post,s*4.267,1.414,.481,2.828,.47,0xbfb5a5)
    b.box('rubber',post+k*.261,s*4.267,1.568,.209,.587,.179,iron)
    b.pipe('steel',post+k*.281,post+k*.626,s*4.267,1.665,.046,iron)
    globe(b,post+k*.534,s*4.267,1.998)
    b.box('steel',d,s*2.12,1.137,.123,2.274,.155,steel)
    // Keep the two middle leaves swung open for a continuous step-free
    // approach. The adjacent pair show the horizontal safety strips.
    state.blocks.push(box(plaza,d-.11,d+.107,s*.989,s*4.27),
      box(plaza,d,d+k*1.104,s*.953,s*1.084))
    for(let i=0;i<4;i++)state.blocks.push(box(plaza,d+k*i*.44,d+k*(i+1)*.44,
      s*(2.178+i*.517),s*4.275))
    for(const opened of [false,true]){
      const u=opened?d+k*.499:d,v=opened?s*1.023:s*1.56
      function panel(key:string,x:number,h:number,w:number,t:number,size:number,shade:number){
        b.box(key,opened?u+x:u,opened?v:v+x,h,opened?size:w,t,opened?w:size,shade)
      }
      panel('glass',0,1.26,.974,1.99,.044,0x8ca49e)
      for(const side of [-1,1])panel('steel',side*.49,1.183,.081,2.349,.112,steel)
      for(const [h,t] of [[.209,.418],[.929,.088],[1.134,.079],[1.358,.079],[2.247,.172]])
        panel('steel',0,h,.936,t,.099,steel)
      panel('chrome',0,1.079,.801,.043,.218,0xe8e5d8)
    }
  }
}

export function entries(state:Layout,b:Batch){
  run(state,b,plaza,()=>{
    for(const k of [-1,1])doorway(state,b,k)
    center(state,b)
    for(const k of [-1,1])for(const t of [6.992,8.275,9.558])
      machine(state,b,plaza,middle+k*t,3.72,-1)
  })
}
