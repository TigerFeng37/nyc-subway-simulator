// The turn to 60 Wall Street is outside the paid zone. Keep the view
// through the nickel gate heads open, right up to the curving end wall.
import {type Batch,HALF} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {plate} from './union-signs.ts'
import {roof} from './wall-street-plan.ts'

export function pinePassage(b:Batch,w:number){
  const a=6.372,z=27.56,r=1.779
  const tile=porcelain(b)
  for(const k of [-1,1]){
    for(const d of [3.251,5.611]){
      b.pole('steel',d,k*1.949,roof/2,.215,roof,0xbcbcb5)
      b.pole('chrome',d,k*1.949,.124,.228,.242,0xb2b3b2)
    }
    b.box(tile,a,k*(r+w)/2,roof/2,w-r,roof,.141,0xf2ebda)
    b.sweep(tile,a,z,[[k*r,0],[k*r,2.276]],0xf8efdc,1.829)
    b.pipe('chrome',a,z,k*(r-.126),.921,.029,0xbcb9ac)
    b.pipe('column',a,z,k*(r-.125),2.151,.132,0xbcb9ac)
    for(let d=a+.031;d<z-.051;d+=1.829){
      b.pipe('lamp',d,Math.min(z,d+1.743),k*(r-.239),2.118,.064,0xffefd0)
      b.box('steel',d,k*(r-.062),.893,.127,.045,.064,0x969489)
    }
  }
  b.sweep(ceramic(b,'granite'),a,z,[[-r,0],[r,0]],0xaaa293,1.2192)
  b.sweep('cement',a,z,[[-r,2.276],[r,2.276]],0xc4b599)
  b.box('cement',a,0,(2.276+roof)/2,r*2,roof-2.276,.114,0xb3a993)
  const depth=7.58
  const p=(t:number,u:number,h:number)=>{
    const theta=t*HALF
    return b.coord(z+(depth-u)*Math.sin(theta),depth-(depth-u)*Math.cos(theta),h)
  }
  // Bronze-tone relief, with a low ridge and rock-like facets at the
  // approach. A painted approximation occupies the curved far surface.
  const relief=plate(b,'william-pine-relief',1440,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#87a397');grad.addColorStop(.48,'#59583c');grad.addColorStop(1,'#191718')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    for(let i=0;i<28;i++){
      const x=i*53
      const y=114-39*Math.sin(.781*i)-42*Math.cos(.421*i)
      g.beginPath();g.moveTo(x,y);g.lineTo(x+33,y-21);g.lineTo(x+59,y+3);g.lineTo(x+79,h);g.lineTo(x+4,h)
      g.closePath();g.fillStyle=i%3?'#4a4330':'#594d35';g.fill()
      g.beginPath();g.moveTo(x,y);g.lineTo(x+33,y-21);g.lineTo(x+59,y+3);g.lineTo(x+36,y+25)
      g.closePath();g.fillStyle=i%3?'#897850':'#8f8166';g.fill()
      g.beginPath();g.moveTo(x,y);g.lineTo(x+36,y+25);g.lineTo(x+18,h)
      g.closePath();g.fillStyle='#2b2820';g.fill()
    }
  })
  for(const h of [0,2.276])b.ribbon('cement',0xada38c,20,(t,k)=>[p(t,k?r:-r,h),t*9,k*2])
  b.ribbon(relief,0xb5a679,20,(t,k)=>[p(t,-r,k*2.276),t,k])
  b.ribbon(tile,0xeae4d2,20,(t,k)=>[p(t,r,k*2.276),t*4,k*1.25])
  for(let i=0;i<11;i++)b.rod('lamp',p(i/11,-r+.164,2.152),p((i+.963)/11,-r+.164,2.152),.057,0xffedc7)
  b.box('glass',z+depth,depth,1.138,.123,2.276,r*2,0x262c31)
}
