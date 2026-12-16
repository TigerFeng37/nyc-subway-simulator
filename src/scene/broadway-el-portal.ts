import {type Batch,PI,random} from './geometry.ts'
import {tree} from './streetscape.ts'
import {plate} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'

// One stone opening spans both tracks of the Washington Heights Mine.
// A common centerline keeps the rondels and sign on the daylight side
// when the train is heading either into or out of the tunnel.
export function minePortal(b:Batch,d:number,x:number,k:number){
  const crown=2.287,r=4.464,stones=27,stone=0x978c7d,pale=0xb9ae98
  const stonework=exteriorSkin(b,'concrete')
  const face=d+.523*k,back=d-.55*k
  const stair=(u:number,y:number,w:number,h:number,c:number,s=.9,l=1.086)=>
    b.box('cement',d+k*(s-l/2),x+u,y,w,h,l,c)
  // Dark reveal at the transition from the concrete tunnel roof to
  // the arch intrados. Each separate wedge casts a narrow joint.
  for(let j=0;j<stones;j++){
    const a=PI*j/stones,z=a+PI/stones,mid=(a+z)/2
    const p=(angle:number,rad:number):[number,number]=>[x+rad*Math.cos(angle),crown+rad*Math.sin(angle)]
    const q=p(mid,r+.46),v=p(mid,r-.023)
    const h=8.109-q[1]
    stair(q[0]-x,q[1]+h/2,Math.abs(p(a,r+.46)[0]-p(z,r+.46)[0])+.228,h,stone,.307)
    const key=j===13
    b.box('cement',face,q[0],q[1],key?1.423:.924,(r+.47)*PI/stones-.022,
      key?1.19:.987,key?0xd2c4aa:[0xae9c89,0xa39785,0xb2a594,0x9f9280][j%4],0,0,mid)
    b.box('cement',face+.51*k,v[0],v[1],.108,r*PI/stones+.007,.111,pale,0,0,mid)
    b.sweep('cement',d-1.388,d+1.388,[p(a,r+.052),p(z,r+.052)],0x48463f,.914)
  }
  stair(0,6.495,9.134,3.718,0x292b29,-.44,.239)
  b.box('base',d-1.977*k,x,5.073,9.246,.627,3.209,0x272623,0,.057*k)
  const rng=random(17761906)
  for(let j=0;j<10;j++){
    const p=b.coord(d-k*(3.441+5*rng()),x-14.835+j*3.062,6.081)
    tree(b,p.x,p.y,p.z,5.388+3.827*rng(),rng,'mid',6.334)
  }
  for(const t of [-1,1]){
    const edge=x+t*r
    b.box('cement',back,edge+t*4.171,3.249,8.346,9.365,1.731,0x817567)
    for(let i=0;i<13;i++){
      const y=-.682+.687*i,inside=y<=crown?r:Math.sqrt(Math.max(0,(r+.642)**2-(y-crown)**2))
      const u=Math.max(2.77,inside)
      for(let j=0;j<5;j++){
        const left=Math.max(u,j*2.371+(i%2?1.171:0)),right=(j+1)*2.371+(i%2?1.171:0)
        if(right-left>.094)stair(t*(left+right)*.5,y,right-left-.027,.66,
          [0x978b7a,0x958778,0x918575,0xa39787][(i*7+j)%4],.397,.881)
      }
    }
    for(const y of [.377,2.226])stair(t*(r+.487),y,1.242,.195,pale,1.072,1.434)
    b.box('lamp',face+.048*k,edge-.091*t,2.154,.198,.124,.197,0xffe2b6)
    // Coping and stone scrolls below the projecting inscription.
    for(let j=0;j<9;j++){
      const a=j*.497,radius=.079+.03*j
      stair(t*(2.331+Math.cos(a)*radius),8.388+Math.sin(a)*radius,.142,.147,pale,1.189,.437)
    }
    stair(t*2.408,8.183,.994,.193,pale,1.064,.841)
    stair(t*2.047,8.567,.43,.813,pale,1.067,.7)
    // Extend the sides of the portal back into the hillside beyond
    // the roof of the tube so there is no sky through its shoulders.
    const left=Math.min(d,d-k*12.84),right=Math.max(d,d-k*12.84)
    b.sweep(stonework,left,right,[[edge+4*t,-1],[edge+4*t,8.296]],0x857c68,1.537)
  }
  stair(0,8.039,25.574,.417,0xafa18e,.995,2.08)
  stair(0,8.248,25.739,.131,pale,1.071,2.145)
  stair(0,8.588,4.037,1.163,pale,1.063,1.379)
  stair(0,9.218,4.316,.196,0xc6bda8,1.185,1.626)
  const title=plate(b,'dyckman-mine-date',824,212,(p,w,h)=>{
    p.fillStyle='#aea28e';p.fillRect(0,0,w,h)
    p.lineWidth=5;p.strokeStyle='#786e5d';p.strokeRect(7,7,w-14,h-14)
    for(const shade of ['#dcd2be','#534e42']){
      const dy=shade==='#dcd2be'?4:0
      for(const [t,y,size] of [['FORT  GEORGE',78,83],['1776  –  1906',156,56]] as const){
        p.fillStyle=shade;p.textAlign='center';p.textBaseline='middle'
        p.font='bold '+size+'px Georgia,serif';p.fillText(t,w/2,y+dy,w-71)
      }
    }
  })
  flushPanel(b,title,d,x,8.596,3.627,.925,k*1.069)
}
