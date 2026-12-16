// Original panel drawings for the West End stations. One material
// spans an entire composition. The windscreen uprights divide the
// image into the individual sheets of laminated glass.
import {DoubleSide,FrontSide,MeshStandardMaterial} from 'three'
import {HALF,PI,random,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import type {BayContext} from './nyc-bay.ts'
import {directions} from './outdoor-members.ts'

type Paint=CanvasRenderingContext2D
const tau=PI*2
function glass(b:Batch,key:string,w:number,h:number,paint:(c:Paint)=>void,single=false){
  b.ownSign(key)
  if(!b.kit.has(key)){
    const map=b.kit.keep(canvasMap(w,h,paint))
    b.kit.set(key,new MeshStandardMaterial({map,roughness:.21,metalness:.084,
      transparent:true,opacity:.886,depthWrite:false,side:single?FrontSide:DoubleSide,
      emissiveMap:map,emissive:0xffffff,emissiveIntensity:.192}))
  }
  return key
}
function disk(c:Paint,x:number,y:number,r:number,ink:string){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill()
}
function petal(c:Paint,x:number,y:number,r:number,a:number,color:string){
  c.save();c.translate(x,y);c.rotate(a)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.419*r,-r*.61,0,-r)
  c.quadraticCurveTo(.433*r,-r*.55,0,0);c.fillStyle=color;c.fill();c.restore()
}

// 25 Av. Four different night skies in concentric etched rosettes.
function cosmos(c:Paint,part:number){
  const randomDot=random(5630+part)
  const tint=['#b2534c','#425aad','#8da23f','#813760']
  const colors=['#f79c2b','#276181','#6ed5cf','#f8de7d','#a03d5a','#77bc82','#e4a1ab']
  const bg=c.createLinearGradient(0,0,924,259)
  bg.addColorStop(0,tint[part]);bg.addColorStop(.513,colors[part]);bg.addColorStop(1,tint[(part+1)%4])
  c.fillStyle=bg;c.fillRect(0,0,960,256)
  for(let j=0;j<345;j++)disk(c,randomDot()*960,randomDot()*256,randomDot()*1.91+.546,'#fcf9bc93')
  for(let i=0;i<5;i++){
    const n=12+2*part+2*i
    const x=58+213*i+16*Math.sin(i+part),y=124+68*Math.sin(i*3.46+part)
    const r=88+47*randomDot()
    for(let j=0;j<14;j++){
      const q=Math.pow(1-j/14,1.26),h=r*q
      disk(c,x,y,h,colors[(i+j+part)%7]+'cd')
      if(j%4===1||j===6)for(let v=0;v<n;v++){
        const a=tau*(v+j/7)/n
        petal(c,x+h*Math.sin(a)*.325,y-h*Math.cos(a)*.325,h*.66,a,colors[(i+j+part+4)%7])
      }
      if(j%4===2||j===4)for(let v=0;v<n;v++)
        disk(c,x+.956*h*Math.cos(tau*v/n),y+.956*h*Math.sin(tau*v/n),1.58,'#ffffdb')
    }
  }
}

// Bay 50 St. The rail fan, tidal channel and vein-like branches
// echo one another across six translucent sets of windscreens.
function network(c:Paint,part:number){
  const rng=random(5902+part*471)
  const shade=['#075258','#813c46','#a86112','#2a4974','#336a37','#584677']
  const glow=['#62d49d','#e39587','#fbc866','#76bdd1','#bdca56','#e084b2']
  const wash=c.createLinearGradient(0,0,824,250)
  wash.addColorStop(0,glow[part]);wash.addColorStop(.553,'#f5eeb3')
  wash.addColorStop(1,glow[(part+1)%6])
  c.fillStyle=wash;c.fillRect(0,0,960,256)
  const y=(x:number)=>123+35*Math.sin(x*.014+part*.822)+27*Math.sin(x*.023+part)
  c.lineCap='round'
  for(let j=-22;j<=22;j++){
    c.beginPath()
    for(let x=0;x<=962;x+=2){
      const push=4.84+2.26*Math.sin(.023*x+.25*part)+.251*Math.cos(x*.427)
      c.lineTo(x,y(x)+j*push)
    }
    c.strokeStyle=j%7?shade[part]+'96':shade[part];c.lineWidth=j%7?1.018:3.742;c.stroke()
  }
  const color=shade[(part+1)%6]
  for(let j=0;j<24;j++){
    const x=j*40+rng()*12,h=y(x)
    const sign=j%2?1:-1,x1=x+48+rng()*99,y1=h+sign*(69+rng()*93)
    for(let k=-2;k<=2;k++){
      c.beginPath();c.moveTo(x,h+k*2)
      c.bezierCurveTo(x1+k*3,h+2*k,x1+5*k,y1,x1+37,y1+3*k)
      c.lineWidth=k?1.3:3.16;c.strokeStyle=color;c.stroke()
    }
    for(let i=0;i<6;i++){
      const u=x1+26+rng()*31,v=y1+29*rng()
      disk(c,u,v,1.91+8*rng(),color+'8c');disk(c,u,v,1.4,'#fcfbd3')
    }
  }
  for(let j=0;j<2300;j++){
    const d=rng()*953
    disk(c,d,rng()*256,rng()*.993+.436,j%3?'#fffacd':shade[part])
  }
}

// 20 Av. Interlocking fields of color, staggered from bay to bay.
function facets(c:Paint,part:number){
  const colors=['#1e509f','#ed6421','#566336','#e8bd36','#bd3066','#87b1c9','#f4d0bf','#16705d','#741849','#a3b82a','#191c50']
  const rng=random(8300+part*107)
  const cuts=Array.from({length:14},(_,i)=>i*88-96+24*rng())
  for(let row=0;row<2;row++)for(let i=0;i<13;i++){
    const h=102+48*Math.sin(i+part),k=102+48*Math.sin(i+1+part)
    const x=cuts[i],z=cuts[i+1],y=row*256
    const w=(row?1:-1)*(36+8*part)
    for(const side of directions){
      c.beginPath()
      c.moveTo(side<0?x+w:z,side<0?y:k)
      c.lineTo(x,h);c.lineTo(z+w,y)
      c.closePath()
      const ink=colors[(row+3*i+side+part*2+11)%11]
      c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=1.4;c.fill();c.stroke()
    }
  }
}

// 79 St. Two impressions of the same crocheted loops in each round.
function lace(c:Paint,part:number){
  const ink=['#00738d','#d15428','#a84676','#669f34','#293e99','#e3b82e']
  c.fillStyle='#fdebbb42';c.fillRect(0,0,960,256)
  for(let j=0;j<4;j++)for(const s of directions){
    const x=124+240*j+s*5,y=121+47*Math.sin(4*j+part)+s*5
    c.strokeStyle=ink[(part+j+(s<0?0:1))%6]+'d6'
    for(let k=0;k<5;k++){
      const n=8+k*4,b=18+27*k
      c.beginPath()
      for(let i=0;i<=n*12;i++){
        const a=tau*i/(n*12),r=b-4+6*Math.cos(a*n)
        c.lineTo(x+r*Math.sin(a),y+r*Math.cos(a))
      }
      c.lineWidth=4.5;c.stroke()
      for(let i=0;i<n;i++){
        const a=tau*i/n
        c.beginPath();c.ellipse(x+b*Math.sin(a),y-b*Math.cos(a),b*2.7/n,17.6,a,0,tau)
        c.lineWidth=2.85;c.stroke()
      }
    }
  }
}

function blossom(c:Paint,x:number,y:number,r:number,n:number,color:string){
  for(let i=0;i<n;i++)petal(c,x,y,r,i*tau/n,color)
  disk(c,x,y,r*.31,'#e39227')
  disk(c,x,y,r*.155,'#743625')
}

// Fort Hamilton Pkwy. Seasons of a garden seen from above.
function seasonal(c:Paint,part:number){
  const petals=['#fcf4d8','#f29298','#d4492c','#e05f8f','#f49916','#b95588']
  c.fillStyle=['#315b42','#1c4129','#5b6531','#453b1b','#783c1a','#36483c'][part]
  c.fillRect(0,0,960,256)
  for(let j=0;j<4;j++){
    const x=236*j+114,y=115+33*Math.sin(part+j*5)
    for(let k=2;k>=0;k--){
      const n=k===0?1:6*k
      for(let i=0;i<n;i++){
        const a=tau*i/n+j+k*.4
        const u=x+50*k*Math.cos(a),v=y+50*k*Math.sin(a)
        petal(c,u,v,68,a+1.6,'#94a454')
        blossom(c,u,v,34-3*k,7+k*3,petals[(part+(i%3?0:k+1))%6])
      }
    }
  }
}

// 71 St and 18 Av. Fine pen strokes on weeds and wildflowers near
// the park, then a dense layered collage of roses and lilies at 18 Av.
function garden(c:Paint,part:number,dense=false){
  const rng=random(part*803+472)
  c.fillStyle=dense?'#bfdad0be':'#e5eacfb4';c.fillRect(0,0,960,256)
  const ink=dense?['#1c4738','#ad834a','#457455','#53602a']:['#2d4376','#632b40','#7a624b','#265447']
  const petals=dense?['#fee4b1','#df6b72','#efa8b9','#f9efd5']:['#f7dfad','#486187','#ac5153','#976890']
  const n=dense?50:30
  for(let j=0;j<n;j++){
    const x=rng()*975,h=rng()*197+15,v=rng()*144-72,k=Math.floor(rng()*4)
    c.beginPath();c.moveTo(x,257);c.quadraticCurveTo(x,h+33,x+v,h)
    c.lineWidth=dense?3.5:1.7;c.strokeStyle=ink[k];c.stroke()
    for(let i=1;i<10;i++){
      const t=i/10,u=1-t
      const a=(i%2?1:-1)*(.785+rng()*.752),l=dense?38+38*rng():16+26*rng()
      const px=x+v*t*t,py=u*u*257+2*t*u*(h+33)+t*t*h
      if(dense)petal(c,px,py,l,a,ink[k])
      else{
        c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+7*Math.sin(a),py-18,px+l*Math.sin(a),py-l*Math.cos(a))
        c.quadraticCurveTo(px+12*Math.sin(a),py-6,px,py);c.stroke()
      }
    }
    if(dense||j%3===0)blossom(c,x+v,h,dense?21+21*rng():8+8*rng(),k%2?13:6,petals[k])
  }
}

type Run={marks:number[];bays:number;paint:(c:Paint,i:number)=>void}
const rows:Record<string,Run>={
  B13:{marks:[-8,8.36,38],bays:4,paint:seasonal},
  B17:{marks:[-22,4.343,38],bays:4,paint:garden},
  B18:{marks:[-26,8.743,47],bays:4,paint:lace},
  B19:{marks:[-44,-32.29,27,46],bays:4,paint:(c,i)=>garden(c,i,true)},
  B20:{marks:[-47,-15,33.125,52],bays:5,paint:facets},
  B22:{marks:[-8.74,39.78],bays:4,paint:cosmos},
  B23:{marks:[-29.76,15.33,41.251],bays:3,paint:network}
}
export function westPanes(ctx:BayContext,a:number,z:number,count:number,x:number,s:number){
  const {id,deck,f,b,north}=ctx,row=rows[id]
  if(!row||count<18)return
  const at=new Map<number,number>()
  const step=(z-a)/count,mid=(ctx.plan.a+ctx.plan.z)/2
  for(const [i,d] of row.marks.entries()){
    const t=(mid+north*d-a)/step
    if(t<0||t>=count)continue
    const start=Math.max(0,Math.min(count-row.bays,Math.round(t-row.bays/2)))
    const center=a+step*(start+row.bays/2)
    const index=i+(deck.uptown?row.marks.length:0)
    const key=glass(b,'west-glass-'+id+'-'+index,960,256,c=>row.paint(c,index))
    b.face(key,center,x+s*.012,f+1.791,step*row.bays,1.831,s*HALF)
    for(let j=0;j<row.bays;j++)at.set(start+j,-1)
  }
  return at
}

// Bay Parkway. A bright, intricately cut tree faces the mezzanine.
// The reverse of the laminated sheet reads as black ironwork.
function flourish(c:Paint,reverse:boolean){
  const colors=['#c03a46','#e99132','#b43859','#347761','#286c8b','#e8c854','#664993']
  const ink=(i:number)=>reverse?'#122221':colors[i%7]
  c.fillStyle=reverse?'#c4c6ab39':'#fffcca67';c.fillRect(0,0,1232,256)
  const arc=(x:number,y:number,a:number,r:number,n:number,level:number)=>{
    const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)*.5,y-7,u,v)
    c.lineWidth=level*1.599+1.64;c.strokeStyle=ink(n);c.stroke()
    const s=5+2.63*level
    if(level<2){
      for(let k=0;k<6;k++)petal(c,u,v,s*1.367,PI*k/3,ink(n+k))
      disk(c,u,v,s*.52,ink(n+4))
    }else{
      arc(u,v,a+.377,r*.774,n+2,level-1)
      arc(u,v,a-.437,r*.84,n+3,level-1)
    }
  }
  for(const side of directions){
    c.save();c.translate(616,0);c.scale(side,1)
    for(let i=0;i<10;i++){
      const x=58*i
      const y=235-29*Math.sin(i)
      arc(x,y,1.172*PI+i*.146,43+i%3*12,i,5)
      if(i%2){
        disk(c,x,y-75,13,ink(i+3))
        disk(c,x+7,y-76,2.542,'#fff8df')
        petal(c,x-7,y-72,43,-1.951,ink(i))
      }
    }
    c.restore()
  }
}
export function bayWindow(b:Batch,d:number){
  for(const k of directions){
    const key=glass(b,'bay-parkway-glass-'+k,1232,256,c=>flourish(c,k>0),true)
    b.face(key,d+k*.016,0,1.438,11.382,1.778,k>0?PI:0)
  }
}
