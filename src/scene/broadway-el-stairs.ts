import {type Batch} from './geometry.ts'
import {box,run} from './hub-room.ts'
import {type Layout,position} from './hub-plan.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'
import {globe} from './broadway-96-entry.ts'
import {type Stair,ramp,cap,green,black,steel} from './broadway-el-plan.ts'

// Street stairs are supported only at the sidewalk, intermediate
// landing and house. A tread, riser and steel nosing form each step.
export function elStair(state:Layout,b:Batch,id:string,stair:Stair,title:string,destination:string,width=2.212){
  const {axis,length}=ramp(id,stair),rise=-axis.h,half=width/2,high={...axis,h:0}
  const {main}=state,steps=Math.round(rise/.33)*2,h=rise/steps
  const closed=!!stair[4],g=id==='101'?0x637b72:green
  const o={a:0,z:length,l:-half,r:half,opening:'up' as const,ascent:1,rise}
  main.flights.push({axis,o,ctx:main.ctx[0],from:axis.h,to:0})
  state.rooms.push(box(axis,-6.062,.317,-half-1.365,half+1.365),
    box(high,length-.327,length+2.174,-half,half))
  run(state,b,axis,()=>{
    b.box('cement',-1.943,0,-.143,width+2.73,.286,8.238,0xb8b3a7)
    for(let j=0;j<4;j++)b.box('base',-5.97+2.027*j,0,.001,width+2.715,.004,.018,0x7d7971)
    for(const k of [-1,1])b.box('base',-2.245,k*1.354,.001,.019,.004,7.502,0x7d7971)
    for(let i=0;i<steps;i++){
      const l=i===steps/2-1?1.444:.284
      const d=.284*i+(i>=steps/2?1.16:0),y=(i+1)*h
      b.box('granite',d+l/2,0,y-.045,width,.09,l+.002,0x969a90)
      b.box('column',d+.03,0,y-h/2,width,h,.054,0x575d5c)
      b.box('steel',d+.041,0,y+.002,width-.014,.009,.081,i===0||i===steps/2?0xf2c334:0xc7c4ba)
      b.box('base',d+.105,0,y+.002,width-.019,.007,.03,0x373f3c)
    }
    const a=(length-1.16)/2,z=a+1.16
    const old=id==='101'
    for(const [d,u,y,v] of [[0,a,0,rise/2],[a,z,rise/2,rise/2],[z,length,rise/2,rise]]){
      const angle=Math.atan2(v-y,u-d),L=Math.hypot(v-y,u-d)
      const strip=(key:string,x:number,h:number,w:number,t:number,color:number,plus=0)=>
        b.box(key,(u+d)/2,x,(v+y)/2+h,w,t,L+plus,color,0,angle)
      strip('column',0,-.153,width+.038,.132,0x505752,.089)
      if(old){
        for(const k of [-1,1]){
          b.box('column',(d+u)/2,k*(half+.228)/2,(y+v)/2+2.959,half+.361,.126,L+.214,cap(id),0,angle,-k*.279)
          b.box('paint',(d+u)/2,k*(half+.185)/2,(y+v)/2+2.878,half+.331,.041,L+.205,0xb08e76,0,angle,-k*.279)
          for(let j=0;j<5;j++)strip('column',k*(half+.237)*j/4,3.225-.101*j,.027,.048,0x9d4433,.071)
        }
      }else{
        strip('column',0,2.772,width+.414,.126,cap(id),.136)
        strip('cement',0,2.692,width+.297,.049,0xd3cdba,.11)
        for(let x=-half-.066;x<half+.155;x+=.411)strip('column',x,2.846,.028,.062,cap(id),.057)
      }
      for(const k of [-1,1]){
        strip('column',k*half,-.081,.111,.444,g,.145)
        strip('column',k*half,.148,.157,.068,g,.061)
        strip('column',k*half,1.062,.089,.084,g,.06)
        strip('column',k*(half+.076),2.621,.092,.306,g,.101)
        strip('column',k*(half+.073),2.546,.122,.031,0x436658,.102)
        b.rod('steel',b.coord(d,k*(half-.131),y+.939),b.coord(u,k*(half-.131),v+.939),.03,steel)
        const n=Math.ceil((u-d)/.146)
        for(let i=1;i<n;i++)b.box('column',d+(u-d)*i/n,k*half,y+(v-y)*i/n+.61,.027,.879,.029,g)
        const m=Math.ceil((u-d)/2.352)
        for(let j=0;j<m;j++){
          const p=d+(u-d)*j/m,t=y+(v-y)*j/m
          b.box('column',p,k*half,t+1.253,.086,2.717,.096,g)
          b.box('steel',p,k*(half-.062),t+.941,.154,.05,.051,steel)
          if(old){
            for(const c of [.149,2.212,2.346,2.429])b.box('column',p,k*half,t+c,.159,.056,.166,0x733128)
            b.box('column',p,k*half,t+1.241,.109,2.115,.118,0x8b3b30)
          }
          b.box('column',p+.16,k*half,t+2.365,.062,.061,.599,g,0,-.722)
          if(k===1)b.box('column',p,0,t+2.582,width,.095,.093,g)
        }
      }
      if(u-d>2)for(const k of [-1,1])b.box('lamp',(d+u)/2,k*(half-.247),(v+y)/2+2.544,.094,.06,1.7,0xfff2d2,0,angle)
    }
    for(const k of [-1,1]){
      const x=k*half
      for(const d of [a+.109,z-.109,length-.066]){
        const y=d>z?rise:rise/2
        b.box('column',d,x,y/2-.067,.161,y,.192,g)
        b.box('steel',d,x,.141,.292,.291,.341,0x666961)
        b.box('column',d,x,y-.241,.231,.118,.274,g)
      }
      b.box('column',-.386,x,1.306,.133,2.632,.147,g)
      b.box('column',-.189,x,.491,.092,.989,.396,g)
      globe(b,-.386,x,2.789,.181,closed)
    }
    b.box('column',length*.5,0,rise*.5-.297,width+.194,.281,1.219,g)
    b.box('paint',length+.079,0,rise+.003,width-.059,.009,.152,0xeeb938)
    if(old){
      for(const k of [-1,1]){
        b.box('column',-.364,k*(half+.25)*.5,2.934,half+.371,.172,1.147,cap(id),0,0,-k*.279)
        b.box('column',-.354,k*half,1.367,.153,2.766,.189,0x77332b)
        for(let j=0;j<9;j++){
          const y=.176+j*.249
          b.box('column',-.465,k*half,y,.084,.084,.047,0xa76c48,0,0,.785)
        }
      }
      for(let j=-10;j<=10;j++){
        const h=.143+(10-Math.abs(j))*.041
        b.box('column',-.793,j*.114,2.589+h*.5,.117,h,.111,0x853227)
      }
    }
    b.box('base',-.369,0,2.451,width-.056,.488,.124,black)
    const subtitle=closed?'No Entry':destination
    flushPanel(b,wayfinding(b,closed?'Exit Only':title,closed?'':'1'),-.369,0,2.553,width-.098,.248,-.068)
    flushPanel(b,wayfinding(b,subtitle),-.369,0,2.331,width-.098,.187,-.068)
    b.box('base',length-.293,0,rise+2.297,width-.062,.326,.127,black)
    flushPanel(b,wayfinding(b,'Exit '+title),length-.293,0,rise+2.297,width-.093,.306,.071)
  })
  return position(high,length,0)
}
