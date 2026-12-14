import type {Batch} from './geometry.ts'
import {line,wall} from './willets-citi-details.ts'

const steel=0x37373b,roof=0x353436,iron=0x28282d
const stands=0x817a72

// Four separated light standards. Coordinates locate the centers of
// the top chords in the 2014 NY_NewYorkCity point cloud.
const towers=[
  [12066.31,-2406.56,-1.2002,3],
  [12215.95,-2370.21,.7279,3],
  [12119.58,-2543.46,.3712+Math.PI,2],
  [12241.44,-2524.47,-1.1995+Math.PI,2]
]

function tower(b:Batch,bays:number){
  const pitch=12.29,width=pitch*bays
  b.box('base',0,0,60.86,width+1.67,.5,2.76,steel)
  b.box('base',0,0,58.82,width+1.63,.48,2.46,steel)
  for(let i=0;i<=bays;i++){
    const x=(i-bays/2)*pitch
    for(const side of [-1,1]){
      b.box('base',-.71,x+side*.583,47.5,.204,26.3,.23,steel)
      b.box('base',.79,x+side*.583,47.5,.21,26.3,.21,iron)
    }
    for(let j=0;j<12;j++){
      const y=39.73+1.658*j
      const v=j%2?1:-1
      line(b,-.71,x+.583*v,y,-.71,x-.583*v,y+1.658,.162,iron)
      line(b,-.71,x-.583,y,.79,x-.583,y+1.658,.147,steel)
    }
    if(!i)continue
    const mid=x-pitch*.5
    const ordinate=(u:number)=>58.06-1.44*(2*u/pitch)**2
    for(let j=0;j<8;j++){
      const l=(j/8-.5)*pitch,r=l+pitch/8
      line(b,-.71,mid+l,ordinate(l),-.71,mid+r,ordinate(r),.223,steel)
      line(b,-.71,mid+l,ordinate(l),-.71,mid+r,58.8,.121,steel)
      line(b,-.71,mid+l,58.8,-.71,mid+r,60.81,.161,iron)
      b.box('Citi Field bulbs',.02,mid+(l+r)/2,59.91,1.18,1.17,.56,0xd7e2ed)
    }
    if(bays===3){
      line(b,-.31,x-pitch,42.88,-.31,x,57.19,.069,0x646060)
      line(b,-.31,x,42.88,-.31,x-pitch,57.19,.069,0x646060)
    }
  }
  if(bays===3){
    b.box('base',-1.1,0,35.99,24.3,6.24,.91,0x292b31)
    for(let j=-4;j<=4;j++)b.box('base',-1.61,0,36+j*.688,24.97,.135,.143,steel)
    b.face('Citi Field letters',-1.88,0,36.27,23.94,5.4,0)
  }
}

// The press roof is a separate curve set back behind the rotunda. Keep
// the clerestory open so the sky shows between its radial trusses.
function eaves(b:Batch,w:number,flag:boolean){
  b.box('base',4.41,0,43.19,w+.68,.55,8.86,roof)
  b.box('base',.14,0,42.96,w+.81,1.07,.32,0x23272a)
  b.box('base',.05,0,43.5,w+.83,.11,.42,0x787672)
  b.box('base',1.25,0,39.87,w+.72,.32,.36,steel)
  b.box('base',5.04,0,34.51,w+.84,.93,12.31,stands,0,-.41)
  b.box('base',3.46,0,36.92,w+.36,.39,.66,iron)
  b.box('base',8.6,0,31.22,w+.83,4.62,12.84,0x474440)
  b.box('base',10.24,0,16.86,w+.82,27.58,8.16,0x24262e)
  const x=w*.5
  for(let j=0;j<4;j++){
    const u=-x+j*w/4
    line(b,.44,u,j%2?39.91:42.92,.44,u+w/4,j%2?42.92:39.91,.168,steel)
  }
  line(b,1.22,x,33,1.22,x,43,.34,iron)
  line(b,3.13,x,36.81,1.23,x-w*.45,39.93,.212,iron)
  line(b,-.06,x,42.84,6.68,x,32.57,.41,steel)
  line(b,-.02,x,39.44,7.92,x,34.96,.23,iron)
  if(flag){
    b.box('base',.24,x,45.22,.081,4.22,.084,0x8d9192)
    b.box('base',.26,x-.803,46.96,1.56,.724,.083,0xe6d7c6)
    b.box('base',.21,x-.803,46.81,1.56,.145,.083,0xa65c4d)
  }
}

export function grandstand(b:Batch){
  const points:[number,number][]=[
    [12147,-2551.6],[12076,-2524.4],[12055.8,-2503.2],[12057.5,-2427],
  ]
  for(let i=0;i<=20;i++){
    const a=-1.2+1.922*i/20
    points.push([12148.38+81.807*Math.sin(a),-2416.71+81.807*Math.cos(a)])
  }
  points.push([12233,-2386.1],[12253.77,-2423.2])
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    const dx=u-x,dz=v-z,w=Math.hypot(dx,dz),n=Math.round(w/8.54)
    for(let j=0;j<n;j++){
      const r=(j+.5)/n
      wall(b,x+dx*r,z+dz*r,Math.atan2(-dz,dx),()=>eaves(b,w/n,(i+j)%2===0))
    }
  }
  for(const [x,z,yaw,n] of towers)wall(b,x,z,yaw,()=>tower(b,n))
}
