// Original illustrations for the luminous glass-brick wall. Each
// 4:1 bay has a single drawing divided into roughly 8-inch blocks.
import {DoubleSide,MeshStandardMaterial} from 'three'
import {type Batch,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {pearl,blue,silver} from './stillwell-platform.ts'

type Paint=CanvasRenderingContext2D
const tau=PI*2
const dark='#202339',yellow='#ffcb26'
function circle(c:Paint,x:number,y:number,r:number,color:string){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
function line(c:Paint,ink:string,width:number,...points:number[]){
  c.strokeStyle=ink;c.lineWidth=width;c.beginPath()
  for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
  c.stroke()
}
function wheel(c:Paint,x:number,y:number,r:number){
  const at=(i:number,a:number)=>[x+a*Math.sin(i*tau/20),y-a*Math.cos(i*tau/20)]
  line(c,dark,27,x-r*.52,368,x,y,x+r*.52,368)
  for(let j=0;j<20;j++){
    const p=at(j,r),q=at(j+1,r)
    line(c,dark,4,...p,x,y,...q,...p)
    line(c,'#fff8c7',9,...p,...q)
    line(c,dark,3,...p,...at(j+2,r*.674),...q)
    c.fillStyle=j%2?'#d12738':'#1a5391';c.fillRect(p[0]-16,p[1],32,34)
    c.fillStyle='#ffe7bc';c.fillRect(p[0]-11,p[1]+6,22,12)
  }
  circle(c,x,y,r*.231,yellow);circle(c,x,y,r*.16,dark)
}
function coaster(c:Paint,offset:number){
  const y=(u:number)=>194+121*Math.sin((u+offset)*.013)+42*Math.cos((u+offset)*.023)
  for(let i=-10;i<=1200;i+=45){
    line(c,dark,9,i,341,i,y(i),i+45,y(i+45))
    line(c,'#fff8bc',6,i,341,i+45,y(i+45),i+45,341,i,y(i))
  }
  for(let i=-10;i<=1200;i+=13){
    line(c,'#fcba25',7,i,y(i)-10,i+13,y(i+13)-10)
    line(c,dark,8,i,y(i)-29,i+13,y(i+13)-29)
  }
}
function crowd(c:Paint,x:number,n:number){
  const rng=random(1588+x)
  for(let j=0;j<n;j++){
    const u=x+j*95,v=132+117*rng()
    const color=['#fff1bd','#f9b224','#1e2d5c','#d63d48'][j%4]
    circle(c,u,v-31,36,dark)
    line(c,color,61,u,v+2,u-9,342)
    for(const s of [-1,1]){
      const w=u+63*s,y=v+105*(rng()-.877)
      line(c,color,18,u+15*s,v+14,w,v+28,w+34*s,y)
      circle(c,w+34*s,y,12,dark)
    }
  }
}
function snack(c:Paint){
  c.save();c.translate(611,167);c.rotate(-.244);c.lineCap='round'
  line(c,dark,182,-290,6,290,6)
  line(c,'#f0862d',169,-288,6,286,6)
  line(c,'#f6c977',102,-272,-14,278,-14)
  line(c,'#bd2838',74,-348,-12,348,-12)
  for(let x=-291;x<298;x+=9)line(c,yellow,11,x,18*Math.cos(x*.117)-12,x+9,18*Math.cos((x+9)*.117)-12)
  c.restore()
}
function glass(c:Paint,part:number){
  const sky=['#117d92','#ad2344','#f7532c','#192f62']
  c.fillStyle=sky[part];c.fillRect(0,0,1200,300)
  circle(c,part%2?340:803,148,202,yellow)
  for(let j=0;j<54;j++){
    const a=j*tau/54
    line(c,'#fef1be56',6,600,124,600+703*Math.sin(a),124-703*Math.cos(a))
  }
  if(part===0){coaster(c,45);wheel(c,257,159,186)}
  if(part===1){crowd(c,17,5);wheel(c,890,151,207)}
  if(part===2){coaster(c,173);snack(c)}
  if(part===3){wheel(c,398,113,217);crowd(c,683,6)}
  const rng=random(4128+part)
  for(let j=0;j<25;j++)for(let i=0;i<100;i++){
    const x=i*12,y=j*12
    c.fillStyle=rng()>.5?'#94c0ff17':'#ffdf611f'
    c.fillRect(x,y,12,12)
    c.strokeStyle='#27384278';c.lineWidth=.889;c.strokeRect(x+.5,y+.5,11,11)
    line(c,'#ffffff4a',.76,x+1,y+10,x+1,y+1,x+10,y+1)
    if(rng()>.584)c.fillRect(x+3,y+4,5,4)
  }
}
export function glassArcade(b:Batch,a:number,z:number,x:number){
  const w=(z-a)/4,h=5.044
  for(let i=0;i<4;i++){
    const key='stillwell-arcade-blocks-'+i
    b.ownSign(key)
    if(!b.kit.has(key)){
      const map=b.kit.keep(canvasMap(1200,300,c=>glass(c,i)))
      b.kit.set(key,new MeshStandardMaterial({map,side:DoubleSide,metalness:.093,roughness:.219,
        transparent:true,opacity:.94,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.488}))
    }
    const d=a+w*(i+.5)
    b.face(key,d,x,h/2+.187,w,h,-PI/2)
    b.box('column',d,x,.11,.326,.261,w,blue)
    for(const y of [.205,h+.142])b.box('steel',d,x,y,.238,.087,w,silver)
    b.box('paint',d,x,h+.414,.294,.53,w,pearl)
    for(let j=0;j<4;j++){
      const u=a+(i+j/4)*w
      b.box('column',u,x,2.708,j?.196:.352,5.443,j?.096:.203,blue)
      b.box('steel',u,x-.105,2.751,.073,5.456,.081,silver)
    }
  }
}
