// College Hall at the former King's College site on Park Place. The
// setting is a stepped blue cartouche interrupting the yellow plait.
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {diamond,frame,mosaic,porcelain} from './bmt-ceramic.ts'

type Paint=CanvasRenderingContext2D
const lapis='#394b66',straw='#ceac68',ivory='#efdeb2'
function path(p:Paint,color:string,pts:number[]){
  p.beginPath()
  for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
  p.closePath()
  p.fillStyle=color
  p.fill()
}

function plait(b:Batch){
  return mosaic(b,'college-plait',816,188,(p,w,h)=>{
    p.fillStyle=lapis;p.fillRect(0,0,w,h)
    p.fillStyle=straw;p.fillRect(0,0,w,15)
    p.fillStyle='#919062';p.fillRect(0,18,w,31)
    p.fillStyle='#ad9e72';p.fillRect(0,67,w,105)
    for(let j=0;j<=8;j++){
      const x=102*j
      p.fillStyle=straw;p.fillRect(x-18,16,36,35)
      p.fillStyle=lapis;p.fillRect(x-9,23,18,21)
      diamond(p,x,119,29,51,'#d6b068')
      for(const k of [1,-1]){
        p.save();p.translate(x,119);p.scale(k,1)
        path(p,'#534a36',[4,0,34,-53,57,-53,25,0,57,53,34,53])
        path(p,k>0?ivory:'#cfb569',[7,0,36,-53,53,-53,22,0,53,53,36,53])
        p.restore()
      }
    }
  },8,'irt-')
}

function college(b:Batch){
  return mosaic(b,'college-hall',320,364,(p,w,h)=>{
    frame(p,w,h,[[0,'#78633f'],[7,straw],[18,lapis],[33,'#495d77']])
    const inset=[53,51,265,51,265,105,296,105,296,232,267,232,267,317,
      53,317,53,232,22,232,22,105,53,105]
    p.strokeStyle='#4e402d';p.lineWidth=23
    path(p,'#78929b',inset);p.stroke()
    p.strokeStyle=straw;p.lineWidth=11;p.stroke()
    p.clip()
    p.fillStyle='#d8c99e'
    for(const [x,y,r] of [[262,94,36],[210,83,25],[232,88,32],[65,49,38],[96,63,16]]){
      p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
    }
    p.fillStyle='#989164';p.fillRect(24,255,251,67)
    p.fillStyle='#d0ac7d';p.fillRect(67,148,192,111)
    for(let j=0;j<3;j++)for(let i=0;i<7;i++){
      const x=68+i*27,y=165+j*32
      p.fillStyle=i===0||i===6?'#a86446':'#b17754'
      p.fillRect(x,y,26,31)
      p.fillStyle='#373c57';p.fillRect(x+8,y+7,11,24)
    }
    path(p,'#4f5668',[52,160,75,127,230,128,273,161])
    path(p,'#e3c69b',[106,163,164,132,220,163])
    path(p,'#393b57',[106,162,163,132,220,162,205,162,163,142,119,162])
    p.fillStyle=ivory;p.fillRect(105,97,26,37)
    path(p,ivory,[103,94,119,70,134,94])
    p.fillStyle='#51494c'
    for(const x of [108,116,124])p.fillRect(x,98,4,16)
    p.beginPath();p.arc(118,125,4,0,Math.PI*2);p.fill()
    p.fillStyle=ivory;p.fillRect(149,225,29,37)
    p.fillStyle='#4a5268';p.fillRect(157,232,14,28)
    path(p,ivory,[156,261,172,261,212,316,122,316])
    p.fillStyle='#594537'
    for(const x of [48,272])p.fillRect(x,154,9,148)
    for(const [x,y,r] of [[64,112,22],[40,164,33],[52,192,25],[69,144,18],
      [276,129,25],[274,182,35],[255,215,23],[107,256,14],[216,258,12],[84,259,13]]){
      p.fillStyle=x>100?'#4f6047':'#697648'
      p.strokeStyle='#b5ad79';p.lineWidth=2
      p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill();p.stroke()
    }
    for(let i=0;i<3;i++){
      const x=91+i*16,y=283-5*(i%2)
      p.fillStyle=i===0?'#775143':'#414461';p.fillRect(x,y,11,21)
      p.fillStyle=ivory;p.fillRect(x+2,y-7,8,7)
    }
  },9,'irt-')
}

export function trains(b:Batch,up:boolean){
  return mosaic(b,up?'up-town-trains':'down-town-trains',922,167,(p,w,h)=>{
    frame(p,w,h,[[0,'#3b3731'],[8,'#b29558'],[16,ivory],[24,'#29263b']])
    const words=(up?'UP':'DOWN')+' TOWN TRAINS'
    const cream='#f0e5c7'
    p.font='bold 59px Arial';p.textBaseline='middle';p.textAlign='center'
    p.fillStyle=cream
    for(let i=0;i<words.length;i++)p.fillText(words[i],89+744*i/(words.length-1),66)
    if(up){p.translate(w,0);p.scale(-1,1)}
    path(p,cream,[67,115,167,97,142,112,813,112,813,120,142,120,167,137])
  },8,'irt-')
}

export function chambersWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,deck,north}=ctx
  const u=(n:number)=>x+n*s
  const dark=0x2e2c2a
  const tile=porcelain(b),band=plait(b),crest=college(b)
  b.sweep('liner',a,z,[[x,-.411],[x,y]],0x333030,2.4384)
  b.sweep(tile,a,z,[[u(.014),f-.262,.682],[u(.014),f+1.114,1.153],[u(.014),f+2.004,.747]],
    0xfff6ec,1.8288)
  b.sweep('column',a,z,[[u(.026),f-.289],[u(.026),f-.228]],dark)
  b.sweep('column',a,z,[[u(.021),f+2.414],[u(.021),y]],dark)
  const pitch=1.524
  for(let i=-52;i<52;i++){
    const d=deck.d+north*(i+.5)*pitch
    b.face(band,d,u(.029),f+2.198,pitch+.004,.456,s*HALF)
    if(i%3===0)b.face(crest,d,u(.042),f+2.101,.588,.667,s*HALF)
    const post=d+north*pitch/2
    b.box('column',post,u(.037),f+1.137,.093,3.092,.134,dark)
    b.box('column',post,u(.082),f+2.591,.178,.41,.216,dark)
    for(const k of [-1,1]){
      const point=(v:number,h:number)=>b.coord(post+k*.061,u(v),f+h)
      b.rod('column',point(.112,2.194),point(.713,3.179),.034,dark,.093)
      b.rivet(post+k*.039,u(.176),f+2.424,0x424343,s>0?0:Math.PI)
    }
  }
}
