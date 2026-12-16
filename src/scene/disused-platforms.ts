// Swept platform lips and masonry share the running rails' horizontal
// datum. Individual piers, lights and entrances belong to one batch only.
import {alongSite,atSite,platformSide,shortLocal,type Ruin} from '../nyc-disused.ts'
import {clamp,mod,smoothstep} from '../lines.ts'
import {HALF,PI,random,tint,type Batch} from './geometry.ts'
import {oldPlate,wallUV,wornWall} from './disused-finish.ts'
import {myrtleBox} from './disused-myrtle.ts'

const pitch=4.572,iron=0x433933
type Axis=(d:number)=>number
type Room={
  b:Batch;site:Ruin;a:number;z:number;s:number;roof:number;f:number
  rail:Axis;lip:Axis;wall:Axis
}
export function platformDepth(site:Ruin,s:number,u:number){
  if(!platformSide(site,s,u))return 0
  switch(site.kind){
    case 'worth':{
      const original=u-site.length+shortLocal
      // The wall follows Lafayette Street while the tracks turn into
      // Foley Square. The later extension has no entrance recess.
      return s*site.dir>0?3.97+2.75*smoothstep(9,59,original):3.84
    }
    case 'bleecker':return 3.32
    case 'myrtle':return 4.18
    case 'bergen':return 4.65
    default:return 4.29
  }
}
export function lipDistance(site:Ruin){
  return site.kind==='bergen'||site.kind==='myrtle'?1.719:site.kind==='worth'?1.597:1.544
}

function lining(q:Room){
  const {b,site,a,z,s,f,roof,wall}=q
  const kind=site.kind
  const material=wornWall(b,kind),reverse=s*site.dir>0
  const offset=kind==='worth'?site.length-shortLocal:0
  const grid=(d:number)=>(alongSite(site,d)-offset)/pitch
  const low=Math.floor(Math.min(grid(a),grid(z))+.000001)
  const high=Math.ceil(Math.max(grid(a),grid(z))-.000001)
  for(let i=low;i<high;i++){
    const start=atSite(site,i*pitch+offset)
    const l=Math.max(a,site.dir>0?start:start-pitch)
    const r=Math.min(z,site.dir>0?start+pitch:start)
    if(r<=l)continue
    const late=kind==='worth'&&i<0
    const index=late?6+mod(i,2):mod(i+(reverse?0:3),kind==='worth'?6:8)
    b.ribbon(material,0xffffff,Math.ceil((r-l)/.72),(t,k)=>{
      const d=l+(r-l)*t,v=clamp(grid(d)-i,0,1)
      const [x,y]=wallUV(index,reverse?1-v:v,k)
      return [b.coord(d,wall(d),k?roof:f),x,y,k?.86:.68]
    })
  }
  for(const [y,h,w] of [[f+.055,.11,.091],[roof-.251,.145,.109],[roof-.123,.076,.161]]){
    b.sweep('grime',a,z,[[0,y-h/2],[-s*w,y-h/2],[-s*w,y+h/2],[0,y+h/2]],
      kind==='91st'?0x806848:kind==='bergen'?0x514338:0x65513d,1.2,.8,wall)
  }
}

function pier(q:Room,d:number,i:number){
  const {b,site,lip,wall,s,f,roof}=q
  const kind=site.kind,h=roof-f-.275,x=lip(d)+s*(kind==='bergen'?1.33:1.04)
  const old=kind==='worth'&&alongSite(site,d)>site.length-shortLocal
  const paint=kind==='bergen'?0x6b6551:kind==='bleecker'?0x2c5248:kind==='91st'?0x564a3a:0x734e3b
  const color=tint(paint,.84+.19*Math.sin(i*12.67))
  if(old){
    b.box('cement',d,x,f+h/2,.435,h,.419,0xc4b79e)
    for(const y of [.17,.25,h-.18,h-.105]){
      b.box('paint',d,x,f+y,.468,.076,.467,y>1?0x5e766e:0x8b7050)
    }
    if(i%2===1)b.face(oldPlate(b,'WORTH',true),d,x-s*.222,f+1.61,.318,1.753,-s*HALF)
  }else if(kind==='18th'||kind==='91st'){
    b.pole('column',d,x,f+h/2,.157,h,color)
    for(const [y,r,t] of [[.069,.235,.137],[.173,.203,.072],[.243,.173,.063],
      [h-.264,.18,.074],[h-.182,.212,.102],[h-.086,.259,.114]])
      b.pole('column',d,x,f+y,r,t,iron)
    b.box('column',d,x,f+h-.037,.52,.081,.51,color)
  }else{
    b.box('column',d,x,f+h/2,.228,h,.062,color)
    for(const k of [-1,1])b.box('column',d,x+k*.132,f+h/2,.04,h,.287,color)
    b.box('column',d,x,f+.062,.423,.122,.482,iron)
    b.box('column',d,x,f+h-.054,.467,.11,.411,iron)
    if(i%3===1&&kind==='bergen'){
      b.box('column',d,x-s*.178,f+1.82,.048,.235,.431,iron)
      b.face(oldPlate(b,"BERG'N"),d,x-s*.205,f+1.82,.411,.185,-s*HALF)
    }
    if(kind==='bleecker'&&i%4===0)b.box('paint',d,x,f+.64,.306,.058,.289,0xad924b)
  }
  b.face('shadow',d,x,f+.009,1.52,1.33,0,0xece4d3,-HALF)
  if(kind!=='bergen'&&kind!=='bleecker'){
    const u=wall(d)-s*.058
    b.box('cement',d,u,f+h/2,.125,h,.255,0x908574)
    b.box('cement',d,u,f+h-.189,.266,.211,.369,0x96784f)
  }
}

function stairs(q:Room,d:number,k:number){
  const {b,f,s,wall,roof,site}=q
  const bergen=site.kind==='bergen'
  const w=bergen?1.78:1.57
  const base=wall(d)-s*(w/2+.175)
  const count=bergen?14:10,rise=.17,run=.275
  const last=d+k*run*count
  for(let i=0;i<count;i++){
    const at=d+k*run*i,h=(i+1)*rise
    b.box('cement',at,base,f+h/2,w,h,run+.008,0x776957)
    b.box('grime',at-k*.116,base,f+h,w,.028,.053,0xaba287)
  }
  for(const j of [-1,1]){
    const x=base+j*(w/2-.086),color=bergen?0xc69431:0x654331
    for(let i=0;i<count;i+=3)b.pole('column',d+k*run*i,x,f+rise*(i+1)+.413,.027,.83,color)
    b.rod('column',b.coord(d-k*.23,x,f+.838),b.coord(last,x,f+count*rise+.93),.038,color)
    b.box('cement',last-k*1.14,base+j*(w/2+.12),f+(roof-f)/2,.202,roof-f,2.42,0x736451)
  }
  b.box('liner',last,base,(f+roof)/2,w+.43,roof-f,.203,0x645e51)
  b.box('column',last-k*.124,base,(f+roof+count*rise)/2,w-.16,roof-f-count*rise,.083,iron)
  for(let j=-5;j<=5;j++)b.box('steel',last-k*.182,base+j*.116,(f+roof+count*rise)/2,.038,roof-f-count*rise,.048,0x5a5245)
}

function cupboard(q:Room,d:number){
  const {b,s,wall,f,roof}=q,x=wall(d)-s*.681
  b.box('liner',d,x,(f+roof)/2,1.425,roof-f,4.852,0x8a8274)
  for(const k of [-1,1]){
    b.box('column',d+k*.518,x-s*.731,f+1.109,.053,2.22,1.011,0x4e5855)
    b.box('steel',d+k*.143,x-s*.796,f+1.034,.064,.063,.201,0x988e70)
    for(let j=0;j<8;j++)b.box('column',d+k*.518,x-s*.77,f+.136+j*.036,.042,.019,.717,0x232626)
  }
  b.box('paint',d-.493,x-s*.77,f+1.567,.017,.229,.344,0x944137)
}

function workLight(q:Room,d:number){
  const {b,wall,roof,s,site}=q,x=wall(d)-s*1.51
  const color=site.kind==='bergen'?0xffbb69:site.kind==='bleecker'?0xbed9df:0xe6b681
  b.box('column',d,x,roof-.4,.315,.302,.213,iron)
  b.pole('lamp',d,x,roof-.695,.067,.279,color)
  for(const h of [.568,.744])b.pole('steel',d,x,roof-h,.091,.021,0x776a56)
  b.face('reflection',d,x-s*.103,roof-.69,1.86,1.79,-s*HALF,color)
  b.face('reflection',d,wall(d)-s*.06,roof-1.45,3.35,3.082,-s*HALF,color)
}

function scatter(q:Room,d:number,i:number){
  const {b,s,f,lip,site}=q
  const rng=random(23140+i*97+site.dir*s*19)
  for(let n=0;n<10;n++){
    const x=lip(d)+s*(.334+rng()*2.54),u=d+site.dir*(rng()-.5)*3.57
    const size=.045+rng()**3*.217
    b.box(n%3?'bed':'cement',u,x,f+.019,size,.015+size*.11,.071+rng()*.074,
      n%6?0x827766:0xcdc1ac,rng()*PI)
  }
  if(i%4===1){
    const x=lip(d)+s*.65
    b.face('shadow',d,x,f+.006,.718,2.9,0,0x9c9287,-HALF)
    for(let j=0;j<3;j++)b.box('grime',d+site.dir*j*.063,x+j*s*.109,f+.038,.084,.067,2.6-j*.224,0x634735,.02)
  }
}

export function oldPlatform(q:Room,side:number){
  const {b,a,z,s,f,roof,site,lip,wall,rail}=q
  const kind=site.kind,north=s*site.dir<0
  const level=kind==='bergen'?0x7e7160:kind==='myrtle'?0x716a61:0x948470
  // The invert is continuous behind a dark, undercut coping. Old slabs
  // have no contemporary warning strip, door targets or boarding signs.
  b.sweep('liner',a,z,[[s*.09,-.423,.28],[s*.09,f-.188,.58],[0,f-.188],[0,f],[s*.157,f]],level,1.55,.83,lip)
  b.sweep('grime',a,z,[[-s*.013,f-.154],[-s*.013,f-.039]],0x6c5740,.772,.83,lip)
  b.sweep('bed',a,z,[[0,f],[.32,f,.92],[1,f,.47]],level,1.46,.75,lip,
    d=>.823+.19*Math.cos(.293*d), (d,x)=>[x/1.46,d/1.46],d=>wall(d)-lip(d))
  lining(q)
  const n=kind==='worth'&&north?site.length-shortLocal:0
  const v0=atSite(site,n),v1=atSite(site,site.length)
  for(const d of [v0,v1]){
    if(Math.min(Math.abs(d-a),Math.abs(d-z))>.0001)continue
    const x=rail(d)+s*(side-.04),end=wall(d)
    if(kind!=='bleecker'||d!==v1)b.box('liner',d,(end+x)/2,(f+roof)/2,Math.abs(end-x)+.1,roof-f,.151,0x595247)
    const step=lip(d)
    b.box('cement',d,(end+step)/2,f/2-.2,Math.abs(end-step),f+.4,.152,0x584b3d)
    if(kind==='bleecker'&&d===v1){
      b.box('column',d,(end+step)/2,f+.681,Math.abs(end-step)-.32,.064,.085,iron)
      for(let j=0;j<13;j++)b.box('column',d,step+s*(.224+j*.242),f+.604,.036,1.208,.045,0x46584e)
    }
  }
  const at=(u:number,build:(d:number)=>void)=>{
    const d=atSite(site,u)
    if(d>=a&&d<z)build(d)
  }
  const base=kind==='worth'?site.length-shortLocal:0
  const count=Math.ceil(site.length/pitch)
  for(let i=-Math.floor(base/pitch);i<=count;i++){
    const u=base+i*pitch+1.43
    if(u<=n+.22||u>=site.length-.421)continue
    at(u,d=>{
      if(kind!=='myrtle')pier(q,d,i)
      if(kind!=='myrtle'||i%5===0)scatter(q,d,i)
    })
    if(u+2.286<site.length&&mod(i+(north?1:0),kind==='bergen'?4:kind==='myrtle'?12:6)===2)
      at(u+2.286,d=>workLight(q,d))
  }
  if(kind==='myrtle'){
    myrtleBox(b,site,a,z,s,f,lip,wall)
  }else if(kind==='bergen'){
    for(const u of [15.35,80.25,104.06,173.3])at(u,d=>stairs(q,d,(u<92?1:-1)*site.dir))
    for(const u of [52.87,145.13])at(u,d=>cupboard(q,d))
  }else if(kind==='bleecker'){
    for(const u of [11,35,40,45])at(u,d=>cupboard(q,d))
  }else{
    if(kind==='worth'&&north)at(site.length-3.98,d=>cupboard(q,d))
    for(const u of [base+21,base+46])at(u,d=>stairs(q,d,(u<base+36?-1:1)*site.dir))
  }
  for(const h of [roof-.395,roof-.486,roof-.569])
    b.sweep('rubber',a,z,[[-s*.143,h-.046],[-s*.226,h],[-s*.143,h+.047]],0x2c2825,1,.95,wall)
}
