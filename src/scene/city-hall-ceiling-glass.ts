import {PI,random} from './geometry.ts'

// Coordinates on a single curved light, in units of the little panes.
// The long dimension follows the track. Based on the 1972 Museum of
// the City of New York detail in CultureNOW's IRT City Hall Station.
export const halfLength=14.5,halfWidth=9.5
type Point=[number,number]
type Came={points:Point[],width:number,depth:number,closed:boolean}
const signs=[-1,1]
const fine=.009

function leadDrawing(){
  const bars:Came[]=[],openings:Point[][]=[]
  function curve(n:number,at:(t:number)=>Point,width:number,depth:number,closed=false){
    const points=Array.from({length:n+1},(_,i)=>at(i/n))
    bars.push({points,width,depth,closed})
    return points
  }
  function line([x,y]:Point,[a,b]:Point,width:number,depth:number,step=1.8){
    const n=Math.ceil(Math.hypot(x-a,y-b)/step)
    if(n)curve(n,t=>[x+(a-x)*t,y+(b-y)*t],width,depth)
  }
  function boss(x:number,rx:number,ry:number,width:number){
    openings.push(curve(20,t=>[x+rx*Math.cos(2*PI*t),ry*Math.sin(2*PI*t)],width,.035,true))
  }
  boss(0,.67,.83,.052)
  for(const s of signs){
    boss(s*12.5,.99,1.14,.026)
    // Double cross rails, the full length side rails, and the narrow
    // rectangular panels at either end containing the two bull's-eyes.
    for(const x of [halfLength,10.5,7.5])
      line([s*x,-halfWidth],[s*x,halfWidth],x===halfLength?.07:.046,.043,1)
    line([-halfLength,s*halfWidth],[halfLength,s*halfWidth],.069,.047,1)
    line([-10.5,s*5.5],[10.5,s*5.5],.039,.036)
  }
  // A small concave diamond in each corner. The finer crossed joints
  // stop at the outside of the enclosing frame.
  for(const i of signs)for(const j of signs){
    const x=i*9,y=j*7.5
    openings.push([[x-1.5,y-2],[x+1.5,y-2],[x+1.5,y+2],[x-1.5,y+2],[x-1.5,y-2]])
    for(const a of signs){
      line([x-1.5,y-a*2],[x+1.5,y+a*2],fine,.009)
      for(const b of signs)
        curve(6,t=>[x+1.5*a*(1-t)*(1-.60*t),y+2*b*t*(1-.60*(1-t))],.023,.021)
    }
    // The four cusps frame the flower. Cross each cusp with a radial
    // bar and carry the arms out to the rails along the long edges.
    curve(12,t=>[i*(10.5-8*t),j*(1.7*t+3.8*t*t)],.046,.032)
    line([2.5*i,5.5*j],[0,halfWidth*j],.042,.035)
    line([.31*i,.73*j],[2.5*i,5.5*j],.043,.035)
    curve(8,t=>[i*(2.5+5*t),j*(5.5+7.2*t-3.2*t*t)],.042,.034)
  }
  // Two broad lobes, two short upright lobes and four diagonal leaves.
  // Intercept the square leads at the diagonal leaves and turn their own
  // subdivisions through 45 degrees, as on the original glazing.
  for(const i of signs)for(const j of [0,-1,1]){
    const length=j?5.53:7.03,spread=j?1.62:2.48
    const c=j?i*Math.SQRT1_2:i,s=j?j*Math.SQRT1_2:0
    const turn=(x:number,y:number):Point=>[x*c-y*s,x*s+y*c]
    const petal=curve(20,t=>{
      const q=Math.sin(PI*t)
      return turn(.65+(length-.65)*q,Math.cos(PI*t)*(.24+spread*q**1.65*1.64))
    },.025,.021)
    if(j){
      openings.push([...petal,petal[0]])
      line(turn(.78,0),turn(length,0),fine,.009)
      for(const k of [2,4,7])line(petal[k],petal[20-k],fine,.009)
    }
  }
  for(const j of signs)
    curve(18,t=>[Math.cos(PI*t)*(.18+2.19*Math.sin(PI*t)**1.8),j*(.78+4.46*Math.sin(PI*t))],.024,.02)

  // Intersect the thin glazing leads with each cut-out in the pattern.
  // The very same linework drives the fine putty bed and the 3D sweeps.
  for(const axis of [0,1]){
    const extent=axis?halfWidth:halfLength,reach=axis?halfLength:halfWidth
    for(let q=-extent+1;q<extent;q++){
      const gaps:number[][]=[]
      for(const polygon of openings){
        const hits:number[]=[]
        for(let k=1;k<polygon.length;k++){
          const a=polygon[k-1],b=polygon[k]
          if((a[axis]>q)===(b[axis]>q))continue
          const t=(q-a[axis])/(b[axis]-a[axis])
          hits.push(a[1-axis]*(1-t)+b[1-axis]*t)
        }
        if(hits.length>=2)gaps.push([Math.min(...hits),Math.max(...hits)])
      }
      const at=(u:number):Point=>axis?[u,q]:[q,u]
      let start=-reach
      for(const [lo,hi] of [...gaps.sort((a,b)=>a[0]-b[0]),[reach,reach]]){
        if(lo-start>.1)line(at(start),at(lo),fine,.008,1.85)
        start=Math.max(start,hi)
      }
    }
  }
  return bars
}
let design:Came[]|undefined
export function glazingBars(){return design??=leadDrawing()}

type Paint=CanvasRenderingContext2D
function glass(p:Paint,w:number,h:number,panel:number){
  const rng=random(1920+panel*29),track=panel===0
  const skylight=p.createRadialGradient(w*.45,h*.42,0,w*.45,h*.44,w*.53)
  for(const [q,t] of [[0,0],[.38,1],[.75,2],[1,3]]){
    skylight.addColorStop(q,[
      ['#dfd9cc','#b5b3a9','#767268','#39332f'],
      ['#fffdf6','#e6e3da','#c2c2ba','#79766f'],
      ['#fbfaf4','#dad9cf','#aaa99e','#696860']
    ][panel][t])
  }
  p.fillStyle=skylight;p.fillRect(0,0,w,h)
  const dx=w/(2*halfLength),dy=h/(2*halfWidth)
  for(let i=0;i<2*halfLength;i++)for(let j=0;j<2*halfWidth;j++){
    p.fillStyle=['#694e3b23','#fff6d926','#49544b26','#30282716','#f8f8ed22'][Math.floor(rng()*5)]
    p.fillRect(i*dx,j*dy,dx,dy)
  }
  // Light filtered through the pavement above, mineral blooms and
  // blackening concentrated on the side towards the inside of the loop.
  for(let i=0;i<(track?115:72);i++){
    const x=rng()*w,y=rng()*h,r=(.02+.28*rng()**2)*w
    const cloud=p.createRadialGradient(x,y,0,x,y,r)
    cloud.addColorStop(0,rng()<.42?'#fffae945':track?'#18181367':'#37382e41')
    cloud.addColorStop(1,'#403a3100')
    p.fillStyle=cloud;p.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<(track?410:175);i++){
    const x=rng()*w,y=rng()*h
    const edge=Math.max(Math.abs(x/w-.5),Math.abs(y/h-.5))*2
    if(!track&&rng()>edge**1.7)continue
    const r=3+(.19+edge)*rng()**2*(track?58:43)
    p.fillStyle=rng()<.09?'#e3d6ca33':track?'#1e161599':'#39271975'
    p.beginPath()
    for(let j=0;j<28;j++){
      const a=2*PI*rng(),d=r*rng(),b=.53+r*.33*rng()**2
      const px=x+d*Math.cos(a),py=y+d*Math.sin(a)
      p.moveTo(px+b,py)
      for(let k=1;k<8;k++){
        const c=k*PI/4,f=b*(.15+rng())
        p.lineTo(px+f*Math.cos(c),py+f*Math.sin(c))
      }
      p.closePath()
    }
    p.fill()
  }
  for(let i=0;i<12500;i++){
    p.fillStyle=i%2?'#24160e43':'#fff7e82d'
    p.fillRect(w*rng(),h*rng(),.4+rng()*1.45,.5+rng()*1.5)
  }
  p.save();p.translate(w/2,h/2);p.scale(dx,dy)
  for(const {points,width} of glazingBars()){
    p.lineWidth=width*5.95
    p.strokeStyle=track?'#a0876f9a':'#2b241ff0'
    p.beginPath()
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i]
      if(i)p.lineTo(x,y)
      else p.moveTo(x,y)
    }
    p.stroke()
  }
  p.restore()
}

export function paintPlatformGlass(p:Paint,w:number,h:number){
  for(let i=0;i<3;i++){
    p.save();p.translate(0,h*i/3)
    p.beginPath();p.rect(0,0,w,h/3);p.clip()
    glass(p,w,h/3,i)
    p.restore()
  }
}
