import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {porcelain} from './bmt-ceramic.ts'
import {HALF} from './geometry.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {plate} from './union-signs.ts'
import {eggAndDart,hamiltonTablet,heightsNumeral,pinkCollege} from './broadway-local-heights-art.ts'
import {casts} from './broadway-local-fossils.ts'

const pitch=4.572
function collegeWall(w:Wall){
  const {ctx:{b,deck,north,y,f},a,z,x,s,line,bays,face,name}=w
  const tile=porcelain(b),core=Math.abs(((a+z)/2-deck.d)*north)<pitch*7
  line(-.315,.15,0x302a27,.03,'stone')
  line(.148,y-f+.026,0xfcf7ed,.021,tile,3.6576)
  const cap=eggAndDart(b,false)
  if(core){
    line(3.02,3.21,0xc7ab7b,.069,'stone')
    line(3.215,3.304,0xebd8be,.082,'stone')
  }
  for(let d=a;d<z;d+=pitch){
    const end=Math.min(z,d+pitch),v=(end+d)/2
    b.box('base',v,x+s*.177,y-.321,.206,.109,end-d,0x8f8884)
    b.box('light',v,x+s*.216,y-.399,.153,.068,end-d-.022,0xfff6df)
  }
  bays(pitch,(d,i,free,width)=>{
    if(core&&width>.19)face(cap,d,3.121,width-.005,.196,.081)
    if(!free||deck.uptown&&i>=16)return
    if(core&&[2,5,-3,-6].includes(i)){
      face(pinkCollege(b),d,2.258,3.832,1.446,.048)
    }else if((i+21)%6===0)name(d,1.864)
    else{
      casts(w,d-1.063*north,i)
      casts(w,d+1.064*north,i+3)
    }
  })
}

function direction(w:Wall,d:number,i:number,blue:boolean){
  const right=(i<0)===(w.s*w.ctx.north>0),n=blue?'145':'157'
  const arrow=plate(w.ctx.b,'broadway-extension-'+n+right,686,114,(p,width,height)=>{
    p.fillStyle='#151313';p.fillRect(0,0,width,height)
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff6de'
    const m=right?-49:49
    p.font='bold 91px "Helvetica Neue",Arial'
    p.fillText(n,m+236,62,194);p.fillText('ST',m+474,62,159)
    p.font='bold 45px Arial';p.fillText('TH',m+360,44,66)
    p.fillRect(m+327,64,66,5)
    p.save();p.translate(right?601:85,57);p.scale(right?1:-1,1)
    p.beginPath()
    for(const [u,v] of [[-58,-8],[10,-8],[10,-31],[54,0],[10,31],[10,8],[-58,8]])p.lineTo(u,v)
    p.fill();p.restore()
    p.fillStyle='#585349'
    for(let i=0;i<width;i+=97)p.fillRect(i,0,2,height)
  })
  w.face(arrow,d,blue?1.218:1.453,1.796,.301,.069)
}

function serviceBay(w:Wall,d:number){
  const {ctx:{b},box,face}=w
  const matte=0x211f21
  for(const u of [-1,1]){
    box('column',d+1.062*u,1.152,1.146,2.304,.083,0x423e39)
    box('base',d+1.062*u,1.122,.989,2.244,.098,matte)
    box('chrome',d+1.412*u,1.193,.047,.339,.113,0xbdbcb6,.098)
    for(let i=0;i<6;i++)box('column',d+1.062*u,1.936+i*.038,.685,.017,.124,0x3e3930)
  }
  const sign=plate(b,'145-room',683,100,(p,w,h)=>{
    p.fillStyle='#c4b69f';p.fillRect(0,0,w,h)
    p.fillStyle='#756e62';p.textAlign='center';p.font='bold 66px Georgia'
    p.fillText('145TH STREET',w/2,75,w-18)
  })
  face(sign,d,2.518,1.498,.218,.095)
  for(const k of [-1,1])box('steel',d+k*1.964,1.59,.047,3.18,.047,0x33312b,.144)
}

function oldWall(w:Wall){
  const {ctx:{b,id,deck,north,f,y},a,z,x,s,bays,box,line,face}=w
  const blue=id==='114',tile=porcelain(b,true),white=0xfffaf0
  const rel=((a+z)/2-deck.d)*north
  const extension=blue?(deck.uptown?rel< -3*pitch:rel>3*pitch):Math.abs(rel)>10*pitch
  const trim=blue?0x7b889c:0x987c4a,stone=blue?0xc5925e:0x947444
  line(-.305,.705,stone,.031,tile,1.829)
  line(.711,y-f+.02,white,.025,tile,1.829)
  line(.692,.768,trim,.043,tile)
  if(blue){
    line(2.556,2.654,trim,.041,tile)
    line(2.654,2.952,0xc3d3a9,.035,tile)
    line(2.952,3.084,trim,.051,tile)
  }else{
    line(2.824,2.965,trim,.048,tile)
    if(extension)line(2.712,2.825,0xb2a085,.041,tile)
  }
  const molding=blue?0xb69364:0x625d39
  for(const [h,t,v] of [[3.074,.059,.072],[3.127,.217,.089],[3.339,.055,.124],[3.391,.061,.169]])
    line(h,h+t,molding,v,'stone')
  for(let d=a;d<z;d+=pitch){
    const end=Math.min(z,d+pitch)
    b.pipe('column',d,end,x+s*.174,y-.182,.036,0x534e44)
    if(blue)b.pipe('column',d,end,x+s*.177,y-.252,.029,0x525559)
  }
  const cap=eggAndDart(b,!blue),name=hamiltonTablet(b,blue)
  const mark=heightsNumeral(b,blue,extension)
  bays(pitch,(d,i,free,width)=>{
    if(width>.41)face(cap,d,3.234,width-.006,.211,.096)
    if(!free)return
    if(blue&&!deck.uptown&&i===-5){serviceBay(w,d);return}
    const q=i+60
    if(q%4===1||!extension&&q%4===3){
      face(name,d,blue?2.044:2.284,3.419,blue?1.161:1.337,.061)
      if(extension||blue)direction(w,d,Math.round(i+(blue?(deck.uptown?-7:7):0)),blue)
    }else{
      const h=blue?2.801:2.918,l=extension?1.255:1.074
      box('stone',d,h,l+.057,.416,.082,extension?trim:molding,.063)
      face(mark,d,h,l,.406,.113)
      if(q%4===0&&extension)w.name(d,1.709)
      for(const k of [-1,1]){
        box(tile,d+k*.582,.773,.487,.081,.023,trim,.051)
        box(tile,d+k*.88,.838,.157,.069,.021,trim,.049)
      }
    }
  })
}

export function heightsWall(w:Wall){
  const {id}=w.ctx
  if(id==='115')collegeWall(w)
  else if(id==='113'||id==='114')oldWall(w)
  else return false
  return true
}

export function collegeTower(ctx:BayContext){
  const {b,blocks,deck,north,y,f}=ctx
  const center=deck.d+north*77.411,k=-deck.inward
  const back=k===1?deck.left:deck.right,x=back+k*1.973
  const a=center-3.641,z=center+3.641
  blocks.push({a,z,l:Math.min(x,back),r:Math.max(x,back)})
  b.box('cement',center,x,f+.563,.146,1.126,z-a,0x807a6f)
  b.box('column',center,x,(f+2.213+y)/2,.183,y-f-2.213,z-a,0x444846)
  b.box('glass',center,x,f+1.666,.061,1.122,z-a,0x3f565d)
  for(let i=0;i<8;i++){
    const d=a+i*1.036
    b.box('column',d,x,f+1.673,.131,1.135,.092,0x413934)
    if(i%2===0)b.box('base',d,x-k*.826,f+1.09,1.165,.458,.71,0x212526)
  }
  for(const s of [-1,1]){
    const d=center+s*3.641
    b.box('base',d,x-k*.955,(y+f)/2,2.026,y-f,.164,0x53554e)
    b.box('rubber',d+s*.095,x-k*.931,f+1.55,1.712,1.391,.082,0x2b3334)
    b.box('glass',d+s*.146,x-k*.931,f+1.55,1.604,1.201,.033,0x516870)
    b.box('column',d+s*.134,x-k*.924,f+1.55,.089,1.391,.086,0x4d504d)
    flushPanel(b,deck.panels.name,d,x-k*.924,f+2.591,1.791,.371,s*.092)
  }
  for(const h of [1.119,2.244])b.box('steel',center,x,f+h,.252,.068,z-a,0x514f43)
  b.face(deck.panels.name,center,x+k*.119,f+2.621,2.159,.455,k*HALF)
}
