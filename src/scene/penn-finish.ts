// Penn's paid underpasses. Frames continue above the transverse aisles,
// with trimmed openings for each shaft or flight rather than a solid lid.
import {type Batch,HALF,PI,random} from './geometry.ts'
import {hallReturns} from './penn-concourse.ts'
import {type Axis,type Layout,type Room,inside,position,mapped,street} from './hub-plan.ts'
import {blade,box,run,strip} from './hub-room.ts'
import {booth} from './atlas-stack-gates.ts'
import {wayfinding} from './union-stairs.ts'
import {label,plate} from './union-signs.ts'
import {mosaic} from './bmt-ceramic.ts'
import {act} from './penn-mosaics.ts'

function arch(b:Batch){
  // An original architectural study for the glass mosaic at the LIRR
  // approach. Straight lines follow an off-centre vanishing point.
  return mosaic(b,'glass-vaults',1536,420,(p,w,h)=>{
    const grad=p.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#4e6368');grad.addColorStop(.54,'#aab4a6');grad.addColorStop(1,'#497a87')
    p.fillStyle=grad;p.fillRect(0,0,w,h)
    const rng=random(873)
    for(let j=0;j<4;j++){
      const x=202+j*378,y=238
      for(const [r,c,t] of [[176,'#294856',21],[162,'#edecd2',11],[147,'#e3c989',8],[131,'#cde2dd',10]] as const){
        p.beginPath();p.moveTo(x-r,h);p.lineTo(x-r,y);p.arc(x,y,r,PI,2*PI);p.lineTo(x+r,h)
        p.strokeStyle=c;p.lineWidth=t;p.stroke()
      }
      for(let i=0;i<15;i++){
        const a=PI*i/14
        p.beginPath();p.moveTo(x-122*Math.cos(a),y-122*Math.sin(a))
        p.lineTo(x-185*Math.cos(a),y-185*Math.sin(a))
        p.strokeStyle='#fffcde';p.lineWidth=4;p.stroke()
      }
      for(let i=-4;i<=4;i++){
        p.fillStyle='#e1f3f0';p.fillRect(x+i*27,y-Math.sqrt(113**2-(i*27)**2),6,232)
        p.fillStyle='#647777';p.fillRect(x-171,y+i*36,342,4)
      }
    }
    for(let i=0;i<300;i++){
      p.fillStyle=['#edebd750','#0e47584b','#f1cd853a'][i%3]
      p.fillRect(rng()*w,rng()*h,1+rng()*13,8+rng()*179)
    }
  },6,'penn-')
}

function assistance(state:Layout,b:Batch,axis:Axis,d:number,x:number,code:string,y:number){
  booth({...state.main.ctx[0],b},d,x,1,0,code)
  state.blocks.push(box(axis,d-1.06,d+1.06,x-.975,x+.975))
  if(code!=='R138')return
  const title=plate(b,'penn-service-center',1000,136,(p,w,h)=>{
    p.fillStyle='#134e93';p.fillRect(0,0,w,h)
    p.fillStyle='#e3c050';p.fillRect(0,h-12,w,12)
    label(p,'Customer Service Center',w/2,h*.49,76,w-31,'#fff','center')
  })
  for(const k of [-1,1]){
    b.box('steel',d,x+k*.852,y-.263,.087,.465,2.49,0xa5a89b)
    b.face(title,d,x+k*.902,y-.24,2.423,.327,k*HALF)
  }
}

function support(state:Layout,b:Batch,q:Room,d:number,x:number,y:number,paint:number){
  state.blocks.push(box(q.axis,d-.191,d+.191,x-.181,x+.181))
  b.box('column',d,x,y/2,.054,y,.347,paint)
  for(const k of [-1,1]){
    b.box('column',d+k*.149,x,y/2,.341,y,.051,paint)
    for(const u of [-1,1])for(const v of [.397,.504,y-.377]){
      b.rivet(d+k*.182,x+u*.117,v,paint,k*HALF,.018)
    }
  }
  b.box('steel',d,x,.138,.407,.276,.393,0x46433d)
  b.box('column',d,x,y-.22,.572,.078,.428,paint)
  b.box('column',d,x,y-.127,.741,.141,.444,paint)
}

export function pennFinish(state:Layout,b:Batch,q:Room,above:Room[],y:number,seventh:boolean){
  const {a,z,l,r,axis}=q
  const holes=above.map(o=>mapped(o.axis,o,axis))
  const paint=seventh?0x293d3e:0x973031
  const main=r-l>30,control=!seventh&&a< -77
  run(state,b,axis,()=>{
    hallReturns(state,b,q,y,seventh)
    if(main&&seventh){
      assistance(state,b,axis,18.854,-19.17,'R138',y)
      b.face(arch(b),24.92,l+.048,1.391,8.724,2.32,HALF)
    }
    if(control)assistance(state,b,axis,-84.62,-8.588,'N067',y)
    if(!seventh&&l>0&&a< -45){
      // A narrower, paid east passage leaves the 33rd Street gates.
      for(const k of [-1,1]){
        const x=k>0?l:r
        const d=a+(z-a)*(k>0?.337:.663)
        b.box('steel',d,x+k*.041,1.381,.069,1.899,3.692,0x5c5552)
        b.face(act(b,k>0),d,x+k*.079,1.381,3.638,1.845,k*HALF)
        b.pipe('steel',a,z,x+k*.215,y-.148,.052,0x6f6962)
      }
      const to=wayfinding(b,'34 St • All trains','ACE')
      const back=wayfinding(b,'Exit 33 St • Penn Station','A')
      for(const d of [a+2.43,z-2.43])blade(b,d,(l+r)/2,y,3.176,to,back)
    }
    if(r-l<5.3){
      // Between two stair wells the lights run across the tracks.
      if(z-a<6)for(const d of [a+.963,z-.963]){
        b.box('column',d,(l+r)/2,y-.073,r-l,.146,.237,0x656362)
        b.box('lamp',d,(l+r)/2,y-.164,r-l-.16,.052,.185,0xfff4e8)
      }
      return
    }
    for(let d=a+1.473;d<z-.239;d+=4.572){
      const cuts=holes.filter(o=>o.a<d+.227&&o.z>d-.227).sort((p,q)=>p.l-q.l)
      let start=l
      const beam=(x:number)=>{
        if(x-start<.1)return
        const m=(x+start)/2
        b.box('column',d,m,y-.061,x-start,.101,.058,0x514f4b)
        b.box('steel',d,m,y-.128,x-start,.032,.232,0x4a4843)
      }
      for(const o of cuts){beam(o.l-.087);start=Math.max(start,o.r+.087)}
      beam(r)
      if(!(main||control))continue
      for(const x of main?[-12.329,-5.366,5.366,12.329]:[-6.306,6.306]){
        if(holes.some(o=>o.a<d+1.55&&o.z>d-1.55&&o.l<x+1.03&&o.r>x-1.03))continue
        if(!state.blocks.some(o=>inside(o,position(axis,d,x),.402)))support(state,b,q,d,x,y,paint)
      }
    }
    if(control){
      const to=wayfinding(b,'34 St','CE'),back=wayfinding(b,'Exit Penn Station')
      blade(b,-56.98,8.506,y,3.816,to,back)
    }
    if(!seventh&&main)blade(b,-28.438,8.563,y,3.232,
      wayfinding(b,'Uptown & Downtown','ACE'),wayfinding(b,'Exit 33 St • Penn Station'))
  })
}

// In the cross passages a rider is going east or west. Face the signs
// across the railway. Carry the local direction beyond the express stair.
export function passageSigns(state:Layout,b:Batch,axis:Axis,v:number,y:number,seventh:boolean){
  const local=seventh?'1':'CE',express=seventh?'23':'A',grid=street(axis.h)
  run(state,b,grid,()=>{
    const west=wayfinding(b,'Downtown',local),east=wayfinding(b,'Uptown',local)
    const fast=wayfinding(b,'Express',express)
    for(const k of [-1,1]){
      const d=k*(seventh?7.614:10.795)
      blade(b,d,-v,y,3.367,k<0?fast:east,k<0?west:fast)
      if(Math.abs(v)>40)strip(b,d-1.348,d+1.348,-v+1.827,y-.153)
    }
  })
}
