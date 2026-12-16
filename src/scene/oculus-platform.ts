import {MeshStandardMaterial} from 'three'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {BayContext} from './nyc-bay.ts'
import {litterBin} from './nyc-furniture.ts'
import {wallHelpPoint} from './nyc-help-points.ts'
import {postPair,across} from './nyc-sign-placement.ts'
import {gateArrow,label,plate} from './union-signs.ts'
import {registerSeats} from './commuter-platform.ts'
import {eastBays,westBays,frontFace} from './oculus-plan.ts'

const dark=0x282a2d,steel=0xb5b7b6,alum=0x929594
// Make small relief tiles from public-domain text. The granular substrate
// and the letters are separate highlights in the same continuous field.
const words=[
  'WE HOLD THESE TRUTHS TO BE SELF EVIDENT THAT ALL PEOPLE ARE CREATED EQUAL',
  'LIFE LIBERTY AND THE PURSUIT OF HAPPINESS IN THE COURSE OF HUMAN EVENTS',
  'ALL HUMAN BEINGS ARE BORN FREE AND EQUAL IN DIGNITY AND RIGHTS',
  'THEY ARE ENDOWED WITH REASON AND CONSCIENCE AND SHOULD ACT TOWARDS ONE ANOTHER',
  'THE RIGHT TO LIFE LIBERTY AND SECURITY OF PERSON IN A SPIRIT OF BROTHERHOOD',
  'EVERYONE HAS THE RIGHT TO FREEDOM OF MOVEMENT AND RESIDENCE',
  'FREEDOM OF THOUGHT CONSCIENCE AND RELIGION FREEDOM OF OPINION AND EXPRESSION',
  'EVERYONE HAS THE RIGHT TO EDUCATION AND TO TAKE PART IN THE GOVERNMENT',
  'EVERYONE HAS THE RIGHT TO WORK TO FREE CHOICE OF EMPLOYMENT AND REST',
  'THE RIGHT FREELY TO PARTICIPATE IN THE CULTURAL LIFE OF THE COMMUNITY'
]
function relief(b:Batch){
  const key='cortlandt-relief'
  if(!b.kit.has(key)){
    const map=canvasMap(2048,892,(p,w,h)=>{
      const rng=random(138)
      p.fillStyle='#e8e5dc';p.fillRect(0,0,w,h)
      for(let j=0;j<h;j+=3){
        p.fillStyle=j%2?'#b9b5a731':'#f6f5ed68'
        p.fillRect(0,j,w,1.48)
      }
      p.font='500 53px "Arial Narrow",Arial,sans-serif'
      p.letterSpacing='1.4px'
      for(let j=0;j<words.length;j++){
        const x=11,d=70+87*j
        p.save();p.translate(x,d)
        p.scale((w-23)/p.measureText(words[j]).width,1)
        for(const [a,z,c] of [[2.8,4.4,'#969186'],[1.4,2.7,'#b0aba1'],
          [-1,-1.4,'#fffef9'],[0,0,'#f4f3ef']] as const){
          p.fillStyle=c;p.fillText(words[j],a,z)
        }
        p.restore()
      }
      for(let i=0;i<86000;i++){
        p.fillStyle=i%3?'#86877b29':'#fffffff3'
        p.fillRect(rng()*w,rng()*h,1+rng()*4,rng()*2)
      }
    })
    b.kit.keep(map)
    b.kit.set(key,new MeshStandardMaterial({map,roughness:.853,emissiveMap:map,emissive:0x86837b}))
  }
  b.ownSign(key)
  return key
}

export function cortlandtBoundary(ctx:BayContext,x:number,s:number){
  const {b,north,deck,f,y}=ctx
  const face=plate(b,'wtc-cortlandt-name',1640,238,(p,w,h)=>{
    p.fillStyle='#131517';p.fillRect(0,0,w,h)
    label(p,'World Trade Center',15,h/2,194,w-29)
  })
  const a=-79.5,z=79.5
  const field=(lo:number,hi:number)=>{
    const left=deck.d+north*lo,right=deck.d+north*hi
    const u=Math.min(left,right),v=Math.max(left,right)
    if(v-u<.038)return
    b.sweep('tile',u,v,[[x,f],[x,y]],0xfaf6e9)
    b.sweep('column',u,v,[[x+s*.036,f],[x+s*.036,f+.171]],0x4a4a49)
    const n=Math.max(1,Math.round((hi-lo)/5.783)),pitch=(hi-lo)/n
    const top=y-.416,bottom=f+.179
    if(pitch>3.4)for(let i=0;i<n;i++){
      const d=deck.d+north*(lo+(i+.5)*pitch)
      b.face(relief(b),d,x+s*.064,(bottom+top)/2,pitch+.031,top-bottom,s*HALF)
    }
    for(const d of [-65.417,-46.228,-28.241,-9.011,9.144,29.322,46.774,66.735]){
      if(d<lo+1.413||d>hi-1.413)continue
      const at=deck.d+north*d
      b.box('column',at,x+s*.068,f+1.735,.075,.393,2.591,dark)
      b.face(face,at,x+s*.111,f+1.735,2.56,.371,s*HALF)
    }
    b.sweep('lamp',u,v,[[x+s*.054,top+.048],[x+s*.254,top+.17]],0xfffbec)
    b.sweep('steel',u,v,[[x+s*.241,top+.17],[x+s*.424,y-.089]],steel)
  }
  let cursor=a
  for(const [start,end] of deck.uptown?eastBays:westBays){
    field(cursor,start);cursor=end
    for(const v of [start,end])b.box('steel',deck.d+north*v,x,(y+f)/2,.217,y-f,.277,steel)
  }
  field(cursor,z)
}

export function cortlandtRoof(ctx:BayContext){
  const {b,f,y,deck,plan:{a,z,left,right,rails},north}=ctx
  const mid=(rails[0]+rails[1])/2
  const row=3.415
  b.sweep('column',a,z,[[left,y],[right,y]],0x141516,2)
  b.sweep('column',a,z,[[mid-.237,y],[mid-.237,y-.491],[mid+.237,y-.491],[mid+.237,y]],dark)
  for(let i=-51;i<=51;i++){
    const v=i*1.524,d=deck.d+north*v
    const clear=frontFace(v)
    b.box('column',d,mid,y-.169,2*row,.327,.164,clear?0x27292a:dark)
    if(clear)continue
    b.box('steel',d,mid,(y-.88)/2,.196,y-.019,.047,0x2e3637)
    for(const s of [-1,1])b.box('column',d,mid+s*.107,(y-.882)/2,.041,y-.016,.271,0x222627)
    b.box('cement',d,mid,-.214,.379,.417,.389,0x5c574d)
    b.box('steel',d,mid,y-.583,.383,.128,.347,0x292c2e)
  }
  // Raised cable tray over the clear span beneath the principal arches.
  for(const s of [-1,1]){
    const x=mid+s*.049
    const height=(v:number)=>f+1.688+Math.min(1,Math.max(0,(v+32.15)/5.4),
      Math.max(0,(26.234-v)/5.723))*.993
    for(let i=-52;i<=52;i++){
      const v=1.514*i,p=(n:number,h:number)=>b.coord(deck.d+north*n,x,height(n)+h)
      if(i<52)b.rod('steel',p(v,0),p(v+1.514,0),.114,0x96958b,.21)
      if(i%2===0)b.rod('steel',p(v,.081),b.coord(deck.d+north*v,x,y-.113),.027,dark)
    }
  }
}

export function cortlandtFittings(ctx:BayContext){
  const {b,f,y,deck,north,blocks}=ctx
  const s=deck.inward,edge=s>0?deck.left:deck.right,back=s<0?deck.left:deck.right
  const at=(v:number)=>deck.d+north*v
  const lanes=deck.uptown?eastBays:westBays
  const near=(v:number,pad=0)=>lanes.some(([a,z])=>v>a-pad&&v<z+pad)
  for(let i=-52;i<=52;i++){
    const v=i*1.512,d=at(v),x=edge+s*1.911,wide=near(v,.7)
    if(!wide){
      b.box('steel',d,x,y-.119,3.549,.166,1.459,i%2?0xa9aaa6:0xb6b7b2)
      b.box('strip',d,x,y-.213,2.315,.029,.089,0xfcfcf5)
    }else{
      b.box('steel',d,x,y-.144,3.639,.133,.076,alum)
      if(!(i%2))b.box('strip',d,x,y-.35,2.14,.068,.143,0xfffced)
      for(let j=0;j<16;j++)b.box('column',d,edge+s*(.372+j*.196),y-.193,.043,.096,1.539,0x757b79)
    }
    if(wide&&i%3===0&&Math.abs(v)<76.5){
      const u=edge+s*1.427
      b.box('column',d,u,(y+f)/2,.31,y-f,.322,0x989c9e)
      for(const k of [-1,1])b.box('column',d,u+.149*k,(y+f)/2,.033,y-f,.359,0xafb2b4)
      blocks.push({a:d-.18,z:d+.18,l:u-.172,r:u+.172})
      if(i%2===0)postPair(b,deck.panels.pole,d,u,f+1.693,.364,.337)
    }
  }
  for(const v of deck.uptown?[-51.294,-18.786,7.41,60.411]:[-47.994,-23.774,2.785,15.114])
    wallHelpPoint(ctx,at(v),back-s*.064,s)
  for(const v of deck.uptown?[-53.532,57.665]:[-49.455,13.233]){
    const d=at(v),x=back-s*.464
    litterBin(b,d,x,f)
    blocks.push({a:d-.321,z:d+.321,l:x-.311,r:x+.311})
  }
  for(const v of deck.uptown?[-56.485,14.264,69.716]:[-34.839,-5.693]){
    const x=back-s*.531,d=at(v)
    for(let i=-8;i<=8;i++){
      b.box('steel',d+i*.147,x,f+.448,.619,.065,.126,steel)
      b.box('steel',d+i*.147,x+s*.267,f+.746,.053,.549,.126,steel,0,0,-s*.093)
    }
    for(let i=-2;i<=2;i++){
      const u=d+i*.613
      b.box('steel',u,x,f+.233,.057,.474,.049,alum)
      b.box('steel',u,x,f+.63,.523,.041,.039,steel)
    }
    registerSeats(b,d,x,-s)
    blocks.push({a:d-1.284,z:d+1.284,l:x-.356,r:x+.356})
  }
  for(const [v,title] of [[-60.023,'Greenwich St & Cortlandt Way'],
    [-28.752,'9/11 Memorial • World Trade Center'],[12.849,'World Trade Center • PATH'],
    [39.488,'Greenwich St & Vesey St']] as const){
    const w=v>0?1:-1
    const key=gateArrow(b,title,0,false)
    const other=gateArrow(b,w>0?'World Trade Center • PATH':'Greenwich St & Fulton St',0,false)
    across(b,{d:at(v),x:edge+s*1.887,roof:y,floor:f,width:2.447,height:.399,clearance:2.232},
      w*north===1?key:other,w*north===1?other:key)
  }
  const red=plate(b,'cortlandt-exit',365,142,(p,w,h)=>{
    p.fillStyle='#dd1a18';p.fillRect(0,0,w,h)
    label(p,'EXIT',w/2,h/2,131,w-28,'#ffefe0','center')
  })
  for(let v=-73.62;v<78;v+=11.624){
    const d=at(v),x=edge+s*.563
    b.box('column',d,x,y-.505,.287,.157,.109,0x4d4e50)
    b.box('column',d,x,y-.279,.057,.439,.057,steel)
    for(const k of [-1,1])b.face(red,d+k*.058,x,y-.509,.278,.116,k>0?PI:0)
  }
}
