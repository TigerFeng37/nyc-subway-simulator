// The circular light well is visible from the Myrtle platform as well
// as from the transfer stairs. The drawing is an original canopy of
// leaves, birds and butterflies in the palette of the glass mosaic.
import {HALF,PI,type Batch,random} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {at,run,skin} from './hub-room.ts'
import {mosaic} from './bmt-ceramic.ts'
import {cornice,footprint,hall,ivory,lanternD,lanternX,metal,radius,street} from './wyckoff-plan.ts'

const circle=PI*2
export const lightHeight=10.134
function glassSky(b:Batch){
  return mosaic(b,'wyckoff-light',1280,1280,(p,w,h)=>{
    p.save()
    p.translate(w/2,h/2)
    const r=w/2-4
    p.beginPath();p.arc(0,0,r,0,circle);p.clip()
    const rnd=random(307)
    const sky=p.createRadialGradient(52,32,85,0,0,r)
    for(const [t,c] of ['#73b7d9','#a3d0e1','#cde5ea','#fbebcf','#f4c5ce'].entries())
      sky.addColorStop(t/4,c)
    p.fillStyle=sky;p.fillRect(-w/2,-h/2,w,h)
    for(let i=0;i<113;i++){
      p.fillStyle='rgba(255,251,230,'+(.034+rnd()*.085)+')'
      p.beginPath();p.ellipse((rnd()-.5)*w,(rnd()-.5)*h,23+rnd()*157,9+rnd()*44,-.17,0,circle);p.fill()
    }
    function oval(x:number,y:number,a:number,b:number,angle:number,color:string){
      p.fillStyle=color;p.beginPath();p.ellipse(x,y,a,b,angle,0,circle);p.fill()
    }
    const palette=['#215740','#33795a','#2d9265','#38905a','#79ad56','#9bb764','#75b87b','#b6cb59']
    for(let i=0;i<46;i++){
      p.save();p.rotate(i*circle/46)
      const len=54+rnd()*181,lean=(rnd()-.5)*165
      for(const k of [-1,1]){
        const y=k*len*.33+lean
        p.strokeStyle='#638c5e';p.lineWidth=3+rnd()*6
        p.beginPath();p.moveTo(r+9,0);p.lineTo(r-len*.57,lean*.5);p.lineTo(r-len*.9,y);p.stroke()
        for(let j=0;j<94;j++){
          const u=rnd(),q=u*len,a=r-q+(rnd()-.5)*37,c=u*y+(rnd()-.5)*(1.32-u)*106
          const color=palette[Math.min(7,Math.floor(rnd()*5+u*3))]
          const t=rnd()*circle,s=(19-u*10)*(.38+rnd()*.95)
          p.save();p.translate(a,c);p.rotate(t)
          p.fillStyle=color;p.beginPath();p.moveTo(-s,0)
          p.lineTo(-s*.2,s*.59);p.lineTo(s*.71,s*.25);p.lineTo(s,0)
          p.lineTo(.24*s,-.55*s);p.lineTo(-.31*s,-.41*s);p.closePath();p.fill()
          p.restore()
        }
      }
      p.restore()
    }
    const ink='#3a332e'
    // Individual insects use differently sized inset pieces for the
    // veins, dark margins, and pale spots on the forewings.
    for(const [x,y,theta,s,tone] of [[-208,-235,.49,1,0],[189,26,-.96,1.22,1],
      [-155,196,2.36,.65,1],[297,-166,-1.84,.63,0],[8,-69,.78,.55,0]]){
      const color=tone?'#eba034':'#e66623'
      p.save();p.translate(x,y);p.rotate(theta);p.scale(s,s)
      for(const k of [-1,1]){
        p.save();p.scale(k,1)
        oval(23,14,24,22,.73,ink);oval(25,-19,36,21,-.57,ink)
        for(let j=-2;j<=2;j++){
          oval(22+2*j,-16+5*j,19,3.58,-.67+j*.15,color)
          oval(24-3*j,14+3*j,15,3.26,.45+j*.178,color)
          oval(47-3*Math.abs(j),-33+6*j,1.95,2.54,.5,'#fff6df')
        }
        p.lineWidth=1.4;p.strokeStyle=ink;p.beginPath();p.moveTo(0,-9);p.lineTo(7,-26);p.stroke()
        p.restore()
      }
      oval(0,0,4,20,0,ink);p.restore()
    }
    for(let i=0;i<14;i++){
      p.save()
      p.translate(-278+i*32,-38+Math.sin(i*.54)*116)
      p.rotate(-.72+rnd()*.77)
      const s=.45+.88*rnd()
      p.scale(s,s)
      p.fillStyle=i%3?'#516a7f':'#f5fcf8'
      p.beginPath();p.moveTo(-27,-7);p.lineTo(-10,-6);p.lineTo(0,1)
      p.lineTo(13,-8);p.lineTo(30,-8);p.lineTo(16,-4)
      p.lineTo(0,8);p.lineTo(-11,-2);p.closePath();p.fill()
      p.restore()
    }
    for(const [j,c] of ['#384c54','#ddd6b0','#936875','#eadfcd'].entries()){
      p.strokeStyle=c;p.lineWidth=5.6
      p.beginPath();p.arc(0,0,r-2-j*5.4,0,circle);p.stroke()
    }
    p.restore()
  },5.2)
}

export function lantern(state:Layout,b:Batch){
  const n=60,height=lightHeight,top=height+.573,roof=cornice+.314
  const d=(a:number,r=radius)=>lanternD+r*Math.sin(a)
  const x=(a:number,r=radius)=>lanternX+r*Math.cos(a)
  const ring=Array.from({length:n},(_,i)=>at(hall,d(i*circle/n),x(i*circle/n)))
  skin(state,b,footprint,street+cornice,[],true,2.16,[ring])
  run(state,b,hall,()=>{
    const point=(i:number,h:number,r=radius)=>b.coord(d(i*circle/n,r),x(i*circle/n,r),h)
    const disk=glassSky(b)
    b.face(disk,lanternD,lanternX,height,radius*2.037,radius*2.037,0,0xffffff,HALF)
    b.pole('cement',lanternD,lanternX,height+.152,radius+.128,.267,0xaaaca2)
    for(let j=0;j<n;j++){
      const angle=circle*(j+.5)/n,len=2*radius*Math.sin(PI/n)+.017
      const u=d(angle),v=x(angle)
      b.box('glass',u,v,(height+roof)/2,.104,height-roof,len,0xb8d8dc,angle)
      for(const offset of [0,.333,.667]){
        const t=circle*(j+offset)/n
        b.box('column',d(t),x(t),(height+roof)/2,.081,height-roof,.038,0x9bb4ad,t)
      }
      b.box('column',u,v,(roof+cornice)/2,.273,roof-cornice+.064,len,ivory,angle)
      b.box('column',u,v,height-.047,.275,.241,len,metal,angle)
      for(const h of [height+.094,height+.208,height+.342])
        b.box('chrome',u,v,h,.341,.062,len,ivory,angle)
      for(const h of [top,top+.498,top+.973]){
        const r=radius-(h-top)*.908
        b.rod('steel',point(j,h,r),point(j+1,h,r),.022,metal)
      }
      if(j%3===0){
        b.rod('steel',point(j,height+.304),point(j,top+.973,radius-.88),.034,metal)
        b.rod('column',point(j,cornice),point(j,height),.071,ivory,.116)
      }
      if(j%5===0){
        const r=radius-.342
        b.rod('lamp',point(j,height-.278,r),point(j+3,height-.278,r),.055,0xfff7dd)
        b.rod('column',point(j,cornice-.068,r+1.458),point(j,cornice-.068,r),.153,ivory,.228)
      }
    }
    // Roof coping and the inclined maintenance ladder facing the el.
    for(const k of [-1,1]){
      const u=lanternX+k*.384
      b.rod('steel',b.coord(lanternD+radius+1.351,u,cornice+.28),
        b.coord(lanternD+radius-.255,u,top+.932),.045,metal,.085)
    }
    for(let i=0;i<13;i++){
      const t=i/13
      b.box('steel',lanternD+radius+1.351-1.606*t,lanternX,cornice+.28+t*(top+.652-cornice),
        .819,.062,.096,metal)
    }
  })
}
