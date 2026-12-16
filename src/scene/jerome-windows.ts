// The 167 Street glazing forms a continuous frieze above a cream dado.
// At 170 Street the over-platform lights are instead grouped in threes
// beneath the original wide station boards. Shorter pairs flank the hall.
import type {BayContext} from './nyc-bay.ts'
import type {Axis} from './outdoor-frame.ts'
import {concourse} from './outdoor-concourse.ts'
import {galleryStart,galleryEnd,cream,drop,iron,green,panels,frame} from './jerome-plan.ts'
import {plate,label} from './union-signs.ts'
import {artGlass} from './jerome-glass.ts'

function windowFrame(a:Axis,y:number,w:number,h:number,index:number,river=false,color=iron){
  const {b,box,sign}=a
  const key=artGlass(b,index,river)
  box('column',0,0,y,w+.042,h+.036,.108,color)
  for(const k of [-1,1]){
    box('column',0,k*(w/2-.021),y,.045,h+.072,.157,color)
    box('column',0,0,y+k*(h/2-.022),w,.049,.152,color)
    sign(key,k*.062,0,y,w-.072,h-.08,k)
  }
}

export function gallery(ctx:BayContext){
  const {out,along}=concourse(ctx,drop)
  const span=galleryEnd-galleryStart,step=span/12
  const x=11.236
  const mid=(galleryEnd+galleryStart)/2,a=out(mid,x)
  a.box('paint',0,0,.414,span,.852,.132,cream)
  for(const y of [.102,.796,2.238,2.556])a.box('column',0,0,y,span+.052,.08,.174,iron)
  for(let i=0;i<=12;i++){
    const d=galleryStart+i*step
    const s=out(d,x)
    s.box('column',0,0,1.309,i%2?.079:.124,2.68,.214,iron)
    if(i===12)break
    windowFrame(out(d+step/2,x),1.524,step-.068,1.414,11-i,true)
    const q=out(d+step/2,x)
    for(let j=-7;j<=7;j++)q.box('steel',0,j*step/16,2.412,.016,.307,.033,iron)
    for(let j=-2;j<=2;j++)q.box('steel',0,0,2.417+j*.049,step,.012,.031,iron)
    if(i%2===0)q.box('column',-1.523,-step/2,2.581,.14,.155,3.044,iron)
  }
  const beam=along(mid,9.321)
  beam.box('column',0,0,2.656,3.81,.069,span,0x273431)
  for(let i=-2;i<=2;i++){
    const d=i*2.068
    beam.box('steel',d,0,2.548,.329,.121,2.028,0x657069)
    beam.box('lamp',d,0,2.476,.232,.045,1.946,0xfff4df)
  }
}

export function pairedWindows(ctx:BayContext){
  const {along}=concourse(ctx,drop)
  for(let i=0;i<3;i++){
    const x=(i-1)*3.599
    const a=along(11.336,x)
    a.box('paint',0,0,1.314,3.614,2.641,.144,cream)
    a.box('column',-.072,0,.15,3.608,.156,.044,green)
    for(let j=0;j<2;j++){
      windowFrame(along(11.224,x+(j-.5)*1.177),1.439,1.06,1.684,6+i*2+j)
    }
  }
}

export function triptych(ctx:BayContext,x:number){
  const side=ctx.deck.uptown?1:-1
  const {out,mid}=concourse(ctx,0)
  const a=out(panels,ctx.north*(x-mid),side)
  a.box('paint',0,0,1.381,3*frame,2.79,.082,cream)
  for(const k of [-1.5,-.5,.5,1.5]){
    const h=Math.abs(k)>1?2.775:1.952
    a.box('column',0,k*frame,h/2,.077,h,.197,green)
  }
  for(const h of [.122,.816,1.942,2.698])a.box('column',0,0,h,3*frame,.077,.186,green)
  for(let i=0;i<3;i++){
    const q=out(panels+side*(1-i)*frame,ctx.north*(x-mid),side)
    windowFrame(q,1.394,frame-.067,1.06,i+(side<0?3:0),false,green)
  }
  const key=plate(ctx.b,'jerome-full-width-name',1024,142,(p,w,h)=>{
    p.fillStyle='#15171d';p.fillRect(0,0,w,h)
    label(p,'170 Street',25,80,109,w-58,'#fff','left')
  })
  a.box('rubber',-.042,0,2.321,3*frame-.082,.491,.084,0x151d20)
  a.sign(key,-.089,0,2.321,3*frame-.144,.433,-1)
}
