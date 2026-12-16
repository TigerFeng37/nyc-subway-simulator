import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {PI,tint} from './geometry.ts'
import {frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {enamel,label,plate} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {gateAt} from './nostrand-plan.ts'
import {deckLighting} from './eastern-light.ts'

const navy='#182944',gold='#f1d798',olive='#596649',dark=0x2d2e2d
const panel=1.524

function tablet(b:Batch){
  return mosaic(b,'nostrand-bergen',1278,324,(p,w,h)=>{
    frame(p,w,h,[[0,navy],[9,olive],[18,'#7ca273'],[44,'#394536'],[51,'#b2b974'],[56,navy]])
    p.letterSpacing='5px'
    serif(p,'BERGEN',478,175,194,727,gold)
    serif(p,'ST.',1044,175,194,267,gold)
    p.fillStyle=gold
    p.beginPath();p.moveTo(856,158);p.lineTo(895,172);p.lineTo(856,186);p.fill()
    p.letterSpacing='0px'
  },9,'atlas-')
}

function band(b:Batch,president:boolean,initial:boolean){
  const letter=president?'P':'B'
  return mosaic(b,'nostrand-'+letter+(initial?'-insert':'-repeat'),720,252,(p,w,h)=>{
    const n=president?115:151
    for(const [i,color] of [[0,olive],[11,'#b3bc72'],[23,navy],[33,'#819e77']] as const){
      p.fillStyle=color;p.fillRect(0,i,w,n-2*i)
    }
    if(!president){
      p.fillStyle='#a2c9c9'
      for(let x=16;x<w;x+=72)p.fillRect(x,41,41,16)
      p.fillStyle='#6d8658'
      for(const x of [12,694])p.fillRect(x,35,13,82)
    }
    if(!initial)return
    for(const [i,color] of [[0,olive],[12,'#94a171'],[28,'#425a40'],[38,gold],[45,navy]] as const){
      p.fillStyle=color;p.fillRect(240+i,i,240-2*i,h-2*i)
    }
    serif(p,letter,361,142,154,138,gold)
  },8,'atlas-')
}

function extension(b:Batch,president:boolean){
  return mosaic(b,'nostrand-extension-'+(president?'president':'bergen'),1120,126,(p,w,h)=>{
    p.fillStyle=president?'#224b78':'#814039';p.fillRect(0,0,w,h)
    p.letterSpacing='13px'
    label(p,president?'PRESIDENT ST':'BERGEN ST',w/2,66,98,w-45,'#fcf8e9','center')
    p.letterSpacing='0px'
  },38,'atlas-')
}

function bracket(b:Batch,d:number,x:number,s:number,f:number,y:number){
  b.box('column',d,x+s*.086,(y+f)/2,.161,y-f,.113,dark)
  b.box('column',d,x+s*.172,(y+f)/2,.046,y-f,.166,0x353533)
  b.box('column',d,x+s*.118,y-.752,.206,.417,.219,0x393836)
  b.rod('column',b.coord(d,x+s*.192,y-.894),b.coord(d,x+s*.584,y-.244),.048,dark,.105)
}

export function nostrandWall(w:Wall){
  const {ctx:{id,b,north,deck,f,y},line,bays,face,box,a,z,x,s}=w
  const president=id==='241',edge=president?2.553:2.489
  const cut=(d:number)=>d< -54.864||!president&&d>59.436
  line(.052,.148,president?0x483d37:0x918f81,.022)
  line(2.776,2.844,president?0x7d8055:0x627754,.029)
  bays(panel,(d,i,free,width)=>{
    const end=cut((d-deck.d)*north)
    if(end){
      const u=x+s*.015
      b.sweep(porcelain(b,true),d-width/2,d+width/2,
        [[u,f+.1524,.78],[u,f+1.481,1.181],[u,f+2.755,.877]],0xfaf8f3,4.8768)
      box('paint',d,2.224,width,.373,.022,president?0x254d7a:0x7c4438,.026)
    }else{
      face(band(b,president,free&&i%3===0),d,edge,width+.002,.523,.036,tint(0xffffff,.954+.079*Math.sin(i*21)))
      if(president)for(const k of [-1,1])box('paint',d+k*(width/2-.137),1.396,.036,2.39,.023,0x889561)
    }
    if(president&&!end&&d-width/2>a+.072)bracket(b,d-width/2,x,s,f+.105,y)
  })
  const clear=(d:number,w:number)=>d-w/2>a+.19&&d+w/2<z-.19
  const station=(p:number)=>deck.d+north*p
  for(const v of president?[-71.628,-60.96]:[-71.628,-60.96,64.008,73.152]){
    const d=station(v)
    if(clear(d,3.169))face(extension(b,president),d,2.224,3.167,.357,.043)
  }
  if(president)return
  for(const v of [-48.768,-27.432,-6.096,15.24,36.576,54.864]){
    const d=station(v)
    if(!clear(d,3.124))continue
    box('column',d,1.889,3.1,.802,.036,0x394333)
    face(tablet(b),d,1.889,3.071,.778,.042)
  }
  for(const [i,v] of [-67.056,-38.1,-16.764,4.572,25.908,46.482,68.58].entries()){
    const d=station(v)
    if(!clear(d,4.582))continue
    for(const j of [-1,0,1]){
      const u=d+j*panel
      box('column',u,1.338,1.445,1.497,.086,0x262627)
      box('steel',u,1.338,1.397,1.458,.024,0x888379,.081)
      face('ad'+((i+j+4)%4),u,1.338,1.368,1.429,.096)
    }
  }
  for(const v of [-53.47,-32.212,-11.079,10.019,31.288,51.44]){
    const d=station(v)
    if(clear(d,2.363))w.name(d,1.518,2.338)
  }
}

// The outer curtain stops short at the Manhattan end, opening a view
// from the local to the adjacent IRT express road. The Brighton pair
// remain behind a second, solid wall.
export function bergenCurtain(ctx:BayContext){
  const {b,deck,plan:{rails},f,y,north}=ctx
  deckLighting(ctx)
  const {a,z,inward:s}=deck
  const rail=(i:number)=>rails[s>0?i:rails.length-1-i]
  const x=(rail(0)+rail(1))/2,inner=(rail(1)+rail(2))/2
  const lo=a+(north<0?13.716:0),hi=z-(north>0?13.716:0)
  b.sweep('liner',a,z,[[inner,-.45,.36],[inner,f+1.42,.9],[inner,y,.44]],0x584e43,2.4384)
  b.sweep('liner',lo,hi,[[x,-.45,.34],[x,f+.166,.66]],0x484441,1.8288)
  for(const v of [.176,.36,.528,.759]){
    const u=x+s*.185
    b.sweep('rubber',lo,hi,[[u,v-.047],[u+s*.065,v-.044],[u+s*.065,v+.043],[u,v+.046]],0x272725)
  }
  const tile=porcelain(b),back=x-s*.067
  b.sweep('liner',lo,hi,[[back,f],[back,y]],0x605846,1.524)
  b.sweep(tile,lo,hi,[[x,f+.146,.661],[x,f+1.494,1.155],[x,y,.713]],0xf3f0e7,1.8288)
  for(let i=0,d=a+.444;d<z-.31;d+=panel,i++){
    const u=d+panel/2
    if(d<=lo||d>=hi){
      b.box('column',d,x,y/2,.158,y+.02,.172,dark)
      continue
    }
    bracket(b,d,x,s,-.073,y)
    if(i%2===0||u+.592>hi)continue
    const w=.919,h=1.853
    for(const k of [-1,1]){
      b.box('cement',u+k*w/2,x+s*.052,f+.143+h/2,.086,h,.076,0x8b8779)
    }
    b.box('cement',u,x+s*.049,f+.151+h,.095,.073,w+.041,0x8e8d82)
    b.box('cement',u,x+s*.092,f+.142,.179,.102,w+.05,0x716c61)
  }
}

function name(b:Batch,college:boolean){
  return plate(b,'nostrand-'+(college?'college':'president'),352,391,(p,w,h)=>{
    enamel(p,w,h)
    const names=college?['Medgar','Evers','College']:['President','Street']
    names.forEach((word,i)=>label(p,word,14,(college?105:151)+i*86,73,w-25))
  })
}

// A flanged post with pairs of web stiffeners, alternating the street
// and college plates from the same physical datum in both directions.
export function nostrandColumn(ctx:BayContext,d:number,x:number,s:number,i:number){
  const {b,id,f,y,deck,blocks,plan}=ctx,bergen=id==='236'
  if(bergen&&Math.abs((d-deck.d)*ctx.north-gateAt(deck.uptown))>5.674)return true
  const color=plan.site.post,top=y-.299,width=bergen?.264:.338,len=.348
  b.box('column',d,x,(f+top)/2,.094,top-f,len,color)
  for(const k of [-1,1]){
    b.box('column',d+len*k/2,x,(f+top)/2,width,top-f,.047,color)
    b.box('column',d,x+k*.062,(f+top)/2,.044,top-f,.144,tint(color,.92))
    for(let h=.454;h<top-f-.159;h+=.341)
      b.rivet(d,x+k*.093,f+h,tint(color,1.274),k>0?0:PI,.019,.016)
  }
  b.box('column',d,x,top-.162,width+.011,.306,len+.109,color)
  b.box('column',d,x,f+.156,width+.025,.312,len+.062,tint(color,.818))
  if(!bergen&&i%2===0){
    for(const k of [-1,1])flushPanel(b,name(b,i%4===2),d,x,f+1.691,.321,.356,k*.205)
    if(i%4===0){
      b.box('steel',d,x-s*.089,f+1.179,.091,.129,.223,0x7a8584)
      for(let j=0;j<7;j++)b.box('base',d+j*.022-.067,x-s*.139,f+1.193,.015,.012,.011,0xd5d0b7)
    }
  }
  blocks.push({a:d-.216,z:d+.216,l:x-width/2-.021,r:x+width/2+.021})
  return true
}
