import {PI,HALF,type Batch} from './geometry.ts'
import {diamond,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import type {Wall} from './atlas-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {postNotices} from './nyc-sign-placement.ts'
import {cream,ochre,black,vernon,jackson} from './vernon-plan.ts'

type Ctx=CanvasRenderingContext2D
const inlay=['#444040','#97652b','#584429','#cf9c42','#292e54','#73603f','#2b2929','#ab7536']
const blue='#282239',pearl='#fff2d0',gold='#c29645',repeat=1.8288
function border(p:Ctx,w:number,h:number,n:number,rows:number){
  p.fillStyle='#302c29';p.fillRect(0,0,w,h)
  const span=w/n
  for(let i=0;i<n;i++){
    const x=span*i
    for(const k of [0,1]){
      p.fillStyle=inlay[(i+2*k)%8];p.fillRect(x+.5,(h-span)*k+.5,span-1,span-1)
    }
  }
  for(let j=1;j<rows-1;j++)for(const k of [0,1]){
    p.fillStyle=inlay[(j*3+k)%8]
    p.fillRect(.5+(w-span)*k,h*j/rows+.5,span-1,h/rows-1)
  }
  p.fillStyle='#ac8447';p.fillRect(span,span,w-2*span,h-2*span)
  p.fillStyle=blue;p.fillRect(span+4,span+4,w-2*span-8,h-2*span-8)
}

function band(b:Batch){
  return mosaic(b,'vernon-band',1152,148,(p,w,h)=>{
    border(p,w,h,36,5)
    p.fillStyle=blue;p.fillRect(0,32,w,h-64)
    for(let i=0;i<6;i++){
      const x=i*192
      p.fillStyle='#937647'
      p.fillRect(x+42,48,108,49)
      p.fillStyle='#312d30'
      p.fillRect(x+46,52,100,41)
      diamond(p,x+96,73,52,29,'#3a2f29')
      diamond(p,x+96,73,39,21,'#e8ab37')
      for(const u of [x,x+157])for(let j=0;j<4;j++){
        p.fillStyle=[gold,'#6d5439','#907944','#47372c'][j]
        p.fillRect(u,37+16*j,35,13)
      }
    }
  },5.3)
}

function tablet(b:Batch){
  return mosaic(b,'vernon-name',1740,278,(p,w,h)=>{
    border(p,w,h,44,7)
    serif(p,"VERNON-JACKSON AVE'S",w/2,h*.55,174,w-139,pearl)
  },6.13)
}

function toward(b:Batch,avenue:string,k:number){
  return mosaic(b,'vernon-'+avenue+k,1062,223,(p,w,h)=>{
    border(p,w,h,33,7)
    serif(p,'TO '+avenue+' AVE.',w/2,106,130,w-97,pearl)
    const tip=w*.5+k*162
    p.fillStyle=pearl;p.fillRect(w/2-152,168,304,8)
    p.beginPath();p.moveTo(tip,172);p.lineTo(tip-36*k,157);p.lineTo(tip-36*k,187);p.closePath();p.fill()
  },5.9)
}
export function vernonWall(w:Wall){
  const {a,z,x,s,ctx:{b,f,y,deck,north},illumination}=w
  const trim=band(b),name=tablet(b)
  b.sweep('cement',a,z,[[x,f-.122],[x,f+.213]],0x716757,2.34)
  b.sweep(porcelain(b),a,z,[[x,f+.203,.872],[x,f+1.59,1.108],[x,f+2.742,.94],[x,y,.716]],
    0xf4efdf,repeat,1.149,undefined,illumination)
  w.line(.173,.206,0x604e3f,.022)
  for(let i=Math.floor((a-deck.d)/repeat);deck.d+repeat*i<z;i++){
    const start=deck.d+repeat*i,lo=Math.max(a,start),hi=Math.min(z,start+repeat)
    if(hi-lo<.001)continue
    b.ribbon(trim,0xffffff,2,(t,k)=>{
      const d=lo+t*(hi-lo)
      return [b.coord(d,x+s*.014,f+2.609+k*.237),(d-start)/repeat,k,illumination(d)]
    })
  }
  const side=-s*north
  w.bays(4.572,(d,i,free)=>{
    if(!free)return
    const u=(d-deck.d)*north,bay=(i+48)%6
    const ad=(q:number)=>{
      w.box('steel',q,1.585,1.237,1.443,.04,black)
      w.face('ad'+((i+41+(q>d?2:0))%4),q,1.585,1.196,1.392,.044)
    }
    if(bay===1||bay===4){
      w.face(name,d,1.941,4.311,.696,.022)
    }else if(bay===0||bay===3){
      const west=u<22,delta=(west?vernon(side):jackson(side))-u
      // Looking towards the wall along -s*x, screen right is +s*d.
      w.face(toward(b,west?'VERNON':'JACKSON',Math.sign(delta)*north*s),d,2.167,1.802,.377,.022)
      for(const k of [-1,1])ad(d+1.613*k)
    }else if(bay===2)w.name(d,1.916,2.913)
    else ad(d)
    if(bay%3===2){
      w.box('column',d+1.744,.623,.482,.32,.037,0x302d2a)
      for(let i=0;i<7;i++)w.box('steel',d+1.744,.503+.039*i,.443,.014,.071,0x686057)
    }
  })
  for(const h of [.348,.469,.527])b.pipe('steel',a,z,x+.155*s,y-h,.029,0x4d463e)
}

// Around the old part of the station the ivory haunches start
// approximately four feet above the platform. Their curved soffits
// taper into shallow longitudinal ribs on the column line.
export function vernonColumn(ctx:BayContext,d:number,x:number,i:number){
  const {b,deck,blocks,f,y,north}=ctx
  const u=(d-deck.d)*north,arch=Math.abs(u)<16,height=y-f-.334
  const top=arch?1.276:height
  blocks.push({a:d-.174,z:d+.174,l:x-.171,r:x+.171})
  b.box('column',d,x,f+top/2,.054,top,.321,ochre)
  for(const k of [-1,1])b.box('column',d+.146*k,x,f+top/2,.318,top,.039,ochre)
  for(const h of [.042,top-.06])b.box('column',d,x,f+h,.362,.089,.345,ochre)
  if(!arch){
    if(i%2===0)postNotices(b,deck,d,x,f,i/2,.341)
    for(const k of [-1,1]){
      b.box('column',d,x+k*.081,y-.597,.039,.559,.291,ochre)
      for(let h=.21;h<top-.16;h+=.34)b.rivet(d,x+k*.034,f+h,0xd49b43,k*HALF,.021,.012)
    }
    if(i%7===2)b.pole('column',d,x+.11,f+top/2,.061,top,ochre)
    return true
  }
  const crown=height-.177
  b.box('base',d,x,f+(height+top)/2,.419,height-top,.417,cream)
  b.box('base',d,x,f+height-.093,.447,.193,4.572,cream)
  for(const k of [-1,1]){
    const coord=(t:number,s:number,h=false)=>{
      const theta=t*HALF,a=d+k*(.207+1.273*(1-Math.cos(theta)))
      const v=h?crown:top+.141+(crown-top-.141)*Math.sin(theta)
      return b.coord(a,x+s*.209,f+v)
    }
    for(const s of [-1,1])
      b.ribbon('base',cream,12,(t,j)=>[coord(t,s,!!j),t,j])
    b.ribbon('base',cream,12,(t,j)=>[coord(t,2*j-1),t,j,.83])
  }
  return true
}

// The dark curtain is pierced by rounded, narrow openings at regular
// intervals. The curve of each spandrel follows the top of the
// opening so the opposite road remains visible from low down.
export function vernonDivider(ctx:BayContext,x:number){
  const {b,y,plan:{a,z}}=ctx
  const r=.317,half=.154,ledge=1.618,mid=(a+z)/2,curtain=0x80776d
  let start=a
  const stem=(lo:number,hi:number)=>{
    b.sweep('cement',lo,hi,[[x-half,-.388],[x-half,y],[x+half,y],[x+half,-.388]],curtain,1.742)
  }
  for(let i=-18;i<=18;i++){
    const d=mid+i*4.572
    stem(start,d-r);start=d+r
    const crown=(t:number)=>ledge+r*Math.sin(t*PI)
    const at=(t:number)=>d-r*Math.cos(t*PI)
    for(const k of [-1,1]){
      const u=x+k*half,v=d+k*r
      b.ribbon('cement',curtain,10,(t,j)=>[b.coord(at(t),u,j?y:crown(t)),t,j*2])
      b.box('base',v,x,(ledge-.36)/2,half*2,ledge+.36,.023,0xefab23)
      b.box('paint',v,u+k*.009,.909,.019,1.23,.043,0xf1b727)
      for(let n=0;n<2;n++)b.box('rubber',v+.767*k,u+.045*k,1.183+n*.149,.068,.039,.123,0x1b1b18)
    }
    b.ribbon('base',0xc89636,10,(t,j)=>[b.coord(at(t),x+half*(j*2-1),crown(t)),t,j])
  }
  stem(start,z)
  for(const k of [-1,1]){
    const u=x+k*(half+.044)
    for(const h of [2.456,2.53,3.052,3.184,3.256,3.421])b.pipe('rubber',a,z,u,h,.03,0x1c1918)
    b.sweep('cement',a,z,[[u,y-.834],[u+.31*k,y-.256],[u+.588*k,y]],0x877c71,1.829)
    for(let d=a+.741;d<z;d+=2.286)b.box('steel',d,u,3.099,.126,.824,.045,0x2a2826)
  }
}
