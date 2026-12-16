// Low-floor single-section bus. The right-side doors face the curb
// when the destination sign points towards decreasing chainage.
import {CylinderGeometry} from 'three'
import type {Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'

const axle=new CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2)

export function cityBus(b:Batch,d:number,x:number,number:string,destination:string,blue:boolean){
  const color=blue?0x265486:0xe0e5df,accent=blue?0xe1bd35:0x1d4778
  const board=plate(b,'city-bus-'+number+destination,805,126,(p,w,h)=>{
    p.fillStyle='#131817';p.fillRect(0,0,w,h)
    label(p,number,105,61,102,183,'#ffbb57','center')
    label(p,destination,501,64,76,542,'#fbb94e','center')
    p.fillStyle='#151b1855'
    for(let i=0;i<805;i+=5)p.fillRect(i,0,1,h)
    for(let i=0;i<h;i+=5)p.fillRect(0,i,w,1)
  })
  b.box('rubber',d,x,.418,2.32,.41,11.822,0x343635)
  b.box('column',d,x,.978,2.499,.975,12.147,color)
  b.box('column',d,x,1.191,2.528,.305,12.182,accent)
  b.box('paint',d,x,2.047,2.513,1.331,12.157,0x22303b)
  b.box('column',d,x,2.815,2.541,.368,12.183,color)
  b.box('column',d+2.221,x,3.134,2.13,.351,6.288,0xaeb6b4)
  for(const u of [-3.392,3.576]){
    b.place(axle,'rubber',d+u,x,.522,2.594,1.049,1.049,0x212323)
    b.place(axle,'column',d+u,x,.522,2.606,.592,.592,0x959e9c)
  }
  for(let i=-5;i<=5;i++){
    b.box('base',d+i*1.064,x,2.064,2.542,1.242,.071,0x1a2025)
  }
  for(const k of [-1,1]){
    b.box('column',d-6.061,x+k*.989,.781,.386,.215,.168,0x4c545a)
    b.box('light',d-6.137,x+k*.989,.781,.288,.126,.047,0xf0dfb1)
    b.box('column',d-5.762,x+k*1.382,2.467,.383,.067,.067,0x262c2e)
    b.box('base',d-5.762,x+k*1.552,2.301,.096,.308,.208,0x212323)
    b.box('paint',d+6.113,x+k*.966,1.042,.176,.454,.087,0xaa4935)
  }
  for(const u of [-4.909,1.476]){
    b.box('base',d+u,x-1.272,1.538,.079,2.207,1.258,0x162027)
    for(const k of [-1,1])b.box('glass',d+u+.299*k,x-1.324,1.542,.044,1.906,.535,0x597071)
  }
  b.box('base',d-6.112,x,2.714,2.197,.35,.096,0x161b20)
  b.face(board,d-6.169,x,2.714,2.044,.298,0)
}
