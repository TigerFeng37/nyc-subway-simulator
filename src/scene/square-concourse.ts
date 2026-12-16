// Public-facing features on the paid side. These shallow door and
// window assemblies leave the cross-platform passage completely clear.
import {HALF,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {label,arrow,accessibility,bullets} from './nyc-sign-graphics.ts'

const steel=0xb0b1a7,ink=0x1f2327,blue=0x37586c
export function washroom(b:Batch,d:number,x:number,k:number,f:number,women:boolean){
  const sign=plate(b,'602-rest-'+women,456,142,(p,w,h)=>{
    p.fillStyle='#17191b';p.fillRect(0,0,w,h)
    p.fillStyle='#f5f4ed';p.fillRect(0,7,w,3)
    p.beginPath();p.arc(59,40,12,0,6.29);p.fill()
    p.fillRect(46,54,26,40);p.fillRect(47,89,10,34);p.fillRect(62,89,10,34)
    p.fillRect(36,56,7,32);p.fillRect(75,56,7,32)
    if(women)p.fill(new Path2D('M46 62L35 99L83 99L73 62Z'))
    label(p,women?'Women':'Men',107,51,51,293)
    label(p,'Restroom',107,105,41,295)
  })
  b.box('column',d,x+k*.108,f+1.126,.132,2.249,1.194,ink)
  b.box('paint',d,x+k*.177,f+1.067,.038,2.131,1.064,blue)
  for(const j of [-1,1])b.box('steel',d+j*.523,x+k*.197,f+1.102,.034,2.164,.037,steel)
  b.box('steel',d,x+k*.207,f+.127,.023,.244,1.021,steel)
  b.box('steel',d-.424,x+k*.229,f+1.076,.086,.308,.051,steel)
  b.box('base',d,x+k*.113,f+2.372,.147,.322,1.134,ink)
  b.face(sign,d,x+k*.198,f+2.371,1.002,.306,k*HALF)
}

export function district(b:Batch,x:number){
  const sign=plate(b,'602-district',1216,123,(p,w,h)=>{
    p.fillStyle='#11283d';p.fillRect(0,0,w,h)
    p.fillStyle='#f7f5ee';p.fillRect(0,8,w,4)
    label(p,'NYPD',26,71,83,243)
    label(p,'Transit District 4',316,69,80,847)
    p.fillRect(294,32,3,73)
  })
  const mid=-44.116,w=6.048
  b.box('base',mid,x+.084,1.211,.154,2.422,w,0xddd7c6)
  b.box('column',mid,x+.158,.143,.169,.286,w,ink)
  for(const s of [-1,1])b.box('steel',mid+s*w/2,x+.136,1.246,.126,2.494,.146,steel)
  const door=mid-2.22
  b.box('column',door,x+.174,1.137,.143,2.285,1.22,ink)
  b.box('paint',door,x+.236,1.071,.047,2.121,1.093,blue)
  b.box('glass',door,x+.274,1.448,.034,.911,.623,0x517788)
  b.box('steel',door+.422,x+.312,1.102,.093,.371,.072,steel)
  for(let i=0;i<4;i++){
    const d=mid-1.02+i*1.087
    b.box('column',d,x+.157,1.522,.153,1.328,1.081,ink)
    b.box('steel',d,x+.211,1.511,.076,1.163,.995,steel)
    b.box('paint',d,x+.251,1.526,.013,1.099,.919,0x546779)
    for(let j=0;j<8;j++)b.box('column',d,x+.268,1.306+j*.086,.026,.041,.929,0x7d8580)
    b.box('glass',d,x+.282,1.509,.019,1.118,.924,0x919c9d)
  }
  b.box('steel',mid+.629,x+.221,.931,.199,.077,4.329,steel)
  b.box('column',mid,x+.184,2.318,.203,.462,w,ink)
  b.face(sign,mid,x+.291,2.317,4.33,.434,HALF)
}

// The street and L are accessible via the overpasses. The Lexington
// islands are reached by stairs only, so their bullets stay off this blade.
export function elevatorArrow(b:Batch,toL:boolean){
  return plate(b,'602-arrow-'+toL,1152,150,(p,w,h)=>{
    p.fillStyle='#131617';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,7,w,4)
    arrow(p,72,84,46)
    accessibility(p,207,84,49)
    label(p,toL?'14 St & 4 Av':'Elevators',289,84,72,398)
    bullets(p,toL?'L':'NQRW',toL?1052:754,84,46)
  })
}
