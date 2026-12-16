import {PI,random,type Batch} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'
import {cap,light,steel} from './hudson-yard-plan.ts'

// Original radial designs for the three colored glass fields. The shifting
// concentric outlines refer to the crocheted forms of Funktional Vibrations.
function field(b:Batch,n:number){
  return mosaic(b,'hudson-stars-'+n,1200,916,(p,w,h)=>{
    const rng=random(6734+n),tau=PI*2
    const color=p.createRadialGradient(582,430,31,612,480,724)
    color.addColorStop(0,n===1?'#40227d':'#23409d')
    color.addColorStop(.51,'#26347c');color.addColorStop(.79,'#321357');color.addColorStop(1,'#160e3c')
    p.fillStyle=color;p.fillRect(0,0,w,h)
    const ring=(x:number,y:number,r:number,hue:string,width=0)=>{
      p.beginPath();p.arc(x,y,r,0,tau)
      if(width){p.strokeStyle=hue;p.lineWidth=width;p.stroke()}
      else{p.fillStyle=hue;p.fill()}
    }
    const gold=['#fff6ad','#f1be34','#d97626','#bd2949','#f69736','#fff6ee']
    const blue=['#cbe9ff','#688fd6','#9443c4','#dc4b9d','#3a196c','#fb8c44']
    const green=['#f7cc35','#edf593','#5dc7ab','#ef733b','#da2972','#ffca52']
    for(let i=0;i<320;i++){
      const x=w*rng(),y=h*rng(),r=1+rng()**3*13
      ring(x,y,r,i%2?blue[i%6]:green[i%6])
      if(r>6)ring(x,y,r+.17,1===i%3?'#f9b342':'#ddb8e0',1.3)
    }
    function wheel(x:number,y:number,r:number,palette:string[],count:number){
      p.save();p.translate(x,y);p.scale(r/100,r/100)
      p.rotate(n*.769+r*.536)
      for(let i=0;i<count;i++){
        p.rotate(tau/count)
        p.beginPath()
        p.moveTo(0,27);p.bezierCurveTo(-13,69,-12,99,0,104)
        p.bezierCurveTo(12,99,13,69,0,27)
        p.fillStyle=palette[(i+4)%6];p.fill()
        p.strokeStyle='#251c59';p.lineWidth=1.9;p.stroke()
        for(let j=0;j<3;j++){
          p.beginPath();p.ellipse(0,74,2+j*1.79,16+j*4,0,0,tau)
          p.lineWidth=1.32;p.strokeStyle=palette[(i+1+j)%6];p.stroke()
        }
        ring(0,94,1.7,'#fff9be')
      }
      ring(0,0,59,'#30196b')
      for(let j=0;j<15;j++)ring(0,0,57-j*3.58,palette[j%6],j%3===0?3.7:2.1)
      for(let i=0;i<47;i++){
        p.rotate(tau/47);ring(0,48,1.47,'#ffe996')
      }
      ring(0,0,9.5,palette[0]);ring(0,0,5.8,palette[3])
      p.restore()
    }
    wheel(122,97+n*57,245,green,23)
    wheel(1056,699,228,blue,26)
    wheel(231,802,297,blue,21)
    wheel(853,201,206,gold,27)
    wheel(1014,387,105,green,19)
    wheel(525+n*53,478,313,n===2?green:gold,31)
    wheel(166,499,113,gold,17)
    wheel(787,751,112,green,19)
  },5.5)
}
export const dome={d:93.344,x:52.873,a:4.439,r:6.362}
const tau=2*PI
export function domeLoop():[number,number][]{
  return Array.from({length:64},(_,i)=>
    [dome.d+dome.a*Math.cos(tau*i/64),-dome.x-dome.r*Math.sin(tau*i/64)])
}
export function lantern(b:Batch){
  const {d,x,a,r}=dome,key=field(b,0)
  const p=(t:number,s:number,y:number)=>b.coord(d+a*s*Math.cos(t*tau),x+r*s*Math.sin(t*tau),y)
  for(let i=0;i<11;i++)b.ribbon(key,0xffffff,64,(t,j)=>{
    const s=(i+j)/11
    return [p(t,s,cap+.461+1.372*(1-s*s)),.5+.5*s*Math.sin(t*tau),.5+.5*s*Math.cos(t*tau),1.31]
  })
  b.ribbon('steel',steel,64,(t,j)=>[p(t,1,cap+j*.483),t*14,j])
  b.ribbon('lamp',0xffe7ba,64,(t,j)=>[p(t,.993,cap+.267+j*.113),t*14,j])
  for(let i=0;i<42;i++){
    const t=i/42
    b.rod('steel',p(t,1.01,cap-.048),p(t+.024,1.01,cap-.048),.081,steel)
    const f=p(t,.749,cap+.461+1.372*(1-.749**2)-.08)
    b.block('lamp',f.x,f.y,f.z,.149,.049,.148,light)
  }
}

export function tympanum(b:Batch,a:number,z:number,x:number,r:number,
    y0:number,y1:number,n:number){
  const key=field(b,n),span=z-a
  const p=(t:number,u:number)=>b.coord(a+t*span,x+u*r,
    y0+(y1-y0)*t+.72*(1-u*u)*Math.sin(PI*t))
  for(let i=0;i<16;i++){
    b.ribbon(key,0xffffff,20,(t,j)=>{
      const s=(i+j)/16
      return [p(t,2*s-1),s,t,1.42]
    })
  }
  for(const k of [-1,1]){
    b.rod('lamp',p(0,k),p(1,k),.061,0xffecc8)
    const t=k<0?0:1
    b.rod('steel',p(t,-1),p(t,1),.163,steel)
    b.rod('lamp',p(t-.013,-1),p(t-.013,1),.104,0xffe0ac)
  }
}
