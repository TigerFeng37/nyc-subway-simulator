// Original panels for the tiled runs and stair cheeks. Each picture
// combines a radial field of glass, a second layer of crossing arcs
// and either a brass section, a dancer or a pair of silhouettes.
import {PI,HALF,type Batch} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'
import type {BayContext,Rect} from './nyc-bay.ts'
import {postNotices} from './nyc-sign-placement.ts'

type Paint=CanvasRenderingContext2D
const plum='#553144',rust='#bd5028',brass='#e4a128',jade='#448677',violet='#796080'
const glass=[jade,'#558caa',brass,'#e5b858',violet,rust,'#9b5447','#6077a9','#8b9f82']

function point(p:Paint,x:number,y:number,r:number,fill:string){
  p.beginPath();p.arc(x,y,r,0,2*PI);p.fillStyle=fill;p.fill()
  p.lineWidth=2;p.strokeStyle='#5b392b';p.stroke()
}

function figure(p:Paint,n:number){
  p.strokeStyle=plum;p.lineCap='round'
  const color=n===1?plum:n===2?'#334775':rust
  point(p,0,-127,29,color)
  // A curved spine, bent knees and reaching arms.
  function stroke(w:number,c:string,...path:number[]){
    p.strokeStyle=c;p.lineWidth=w;p.beginPath();p.moveTo(path[0],path[1])
    for(let i=2;i<path.length;i+=4)p.quadraticCurveTo(path[i],path[i+1],path[i+2],path[i+3])
    p.stroke()
  }
  stroke(47,color,-6,-82,-46,-27,-29,33)
  stroke(18,color,-32,33,16,65,27,76,18,132,-18,162)
  stroke(22,color,-35,25,-63,103,-101,108,-127,114,-152,156)
  if(n===1){
    stroke(17,color,-8,-82,-1,-35,14,-31,68,-61,91,-110)
    stroke(15,color,-25,-76,-128,-164,-180,-143)
  }else{
    stroke(17,color,-8,-81,32,-28,79,-83)
    stroke(19,color,-9,-75,27,-17,103,-88)
    stroke(16,'#82562d',23,-113,110,-94,173,-84)
    stroke(9,brass,25,-117,110,-98,173,-88)
    p.beginPath();p.moveTo(128,-98);p.lineTo(193,-129)
    p.lineTo(182,-36);p.lineTo(123,-89);p.closePath()
    p.fillStyle=brass;p.fill();p.lineWidth=3;p.strokeStyle=plum;p.stroke()
    stroke(6,brass,64,-109,63,-60,92,-71,110,-72,116,-95)
    for(let j=0;j<3;j++)stroke(6,brass,75+j*13,-112,75+j*13,-88,66+j*13,-63)
  }
  stroke(7,'#ffd565',-23,-79,-37,-26,-39,17)
}

function panel(b:Batch,n:number){
  return mosaic(b,'621-music-'+n,1152,454,(p,w,h)=>{
    p.fillStyle='#f4e7ce';p.fillRect(0,0,w,h)
    p.save();p.translate(w/2,h/2)
    const ring=n%2===0
    p.strokeStyle='#54322b';p.lineWidth=3
    for(const k of [-1,0,1]){
      p.save();p.translate(k*328,0);p.scale(1.21,.961)
      for(let j=0;j<18;j++){
        const i=j+Math.abs(k)*n
        p.beginPath();p.moveTo(k*-60,0);p.arc(0,0,186,j*PI/9,(j+1)*PI/9)
        p.closePath();p.fillStyle=glass[(i*5+n)%9];p.fill();p.stroke()
      }
      point(p,0,0,68,k?brass:rust)
      p.restore()
      p.save();p.translate(k*286,0)
      p.strokeStyle=n%2?brass:'#f6a563';p.lineWidth=13
      p.beginPath();p.ellipse(0,0,269,143,k*.377,0,2*PI);p.stroke()
      p.strokeStyle=plum;p.lineWidth=2;p.stroke()
      p.restore()
    }
    p.save();p.globalAlpha=.51
    for(let i=0;i<9;i++){
      p.beginPath();p.moveTo(i*119-531,177);p.lineTo(528-i*118,-186)
      p.lineTo(528-i*118-116,-186);p.closePath()
      p.fillStyle=glass[(i+n)%9];p.fill();p.stroke()
    }
    p.restore()
    if(n===2){
      for(const k of [-1,1]){
        p.save();p.translate(k*225,0);p.scale(-k,1)
        p.beginPath()
        p.moveTo(-184,149);p.quadraticCurveTo(-171,106,-93,72)
        p.bezierCurveTo(-243,-185,102,-206,92,-64)
        p.lineTo(144,17);p.lineTo(89,16);p.lineTo(71,73)
        p.quadraticCurveTo(23,88,54,154);p.closePath()
        p.fillStyle=k>0?plum:'#334775';p.fill()
        point(p,66,-41,12,brass)
        p.restore()
      }
    }else for(const k of [-1,1]){
      p.save();p.translate(k*247,0);p.scale(ring?1:-k,1.08)
      figure(p,(n+Number(k>0))%3)
      p.restore()
    }
    p.restore()
  },6,'atlas-')
}

// Two triangular bronzes. Use solid raised ribs and rows of small
// recessed viewing ports so the profile is visible at grazing angles.
function bronze(b:Batch,d:number,x:number,s:number){
  for(const k of [-1,1]){
    const a=d+k*.718
    for(let i=0;i<26;i++){
      const w=1.266*(1-i/26)
      b.box('steel',a,x,1.019+i*.042,.14,.044,w,0x845133)
      for(const e of [-1,1])b.box('steel',a+e*w/2,x+s*.071,1.019+i*.042,.02,.044,.038,0xb48756)
    }
    for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
      const u=a+(j-i/2)*.224,h=1.77-i*.19
      const q=b.coord(u,x+s*.071,h),p=b.coord(u,x+s*.102,h)
      b.rod('steel',q,p,.074,0xb78653)
      b.rod('rubber',p,b.coord(u,x+s*.106,h),.051,0x251d19)
      b.rod('glass',p,b.coord(u,x+s*.109,h),.032,0x566866)
    }
  }
}

export function mezzanineArt(b:Batch,south:number,sw:number,nw:number){
  for(const k of [-1,1]){
    b.face(panel(b,k<0?0:1),south+.077,k*3.695,1.407,4.691,1.853,PI)
    b.face(panel(b,k<0?3:2),11.319,k*(nw-.022),1.364,5.039,1.935,-k*HALF)
  }
  b.face(panel(b,1),-21.663,-sw+.022,1.363,4.944,1.948,HALF)
  bronze(b,-16.713,-sw+.044,1)
}

export function stairPanels(ctx:BayContext,o:Rect,rise:number){
  const {b,f,north}=ctx
  for(const k of [-1,1]){
    const x=k>0?o.r:o.l
    for(const i of [-1,1]){
      // Short level panels at either side of the intermediate landing
      // keep the mosaic above the handrail across its whole width.
      const at=(o.a+o.z)/2+i*.917
      b.face(panel(b,Number(i>0)+2*Number(k*north>0)),at,x-k*.103,
        f+rise/2+1.856,1.669,.672,-k*HALF)
    }
  }
}

export function wellSteel(ctx:BayContext,o:Rect,open:boolean){
  const {deck,b,y,f}=ctx
  const post=0x405968
  for(const k of [-1,1]){
    const edge=k>0?o.r:o.l
    if(open){
      const n=Math.ceil((o.z-o.a)/.142)
      for(let j=1;j<n;j++)
        b.box('steel',o.a+(o.z-o.a)*j/n,edge-k*.071,f+.574,.019,.948,.026,0xb8b9ac)
    }
    for(const d of [o.a+1.919,o.z-1.919]){
      const x=edge+k*.199
      b.box('column',d,x,(f+y)/2,.067,y-f,.283,post)
      for(const u of [-1,1]){
        b.box('column',d+.139*u,x,(f+y)/2,.311,y-f,.039,post)
        for(const v of [-1,1])for(let j=0;j<10;j++)
          b.rivet(d+.163*u,x+.117*v,f+.442+j*.292,0x63777e,u*HALF,.017,.017)
      }
      b.box('column',d,x,y-.143,.374,.304,.441,post)
      b.box('base',d,x,f+.132,.364,.266,.376,0x656057)
      postNotices(b,deck,d,x,f,0,.333)
      ctx.blocks.push({a:d-.181,z:d+.181,l:x-.174,r:x+.174})
    }
  }
}
