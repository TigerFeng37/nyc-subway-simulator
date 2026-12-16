// Hunters Point opens directly onto the scissors. The cable bench,
// reflecting hazard plank and light-gray barrier are visible from inside.
import {clamp} from '../lines.ts'
import {huntersBridge,huntersMouth} from '../nyc-hunters-point.ts'
import {type Batch,HALF,tint} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {openSignal} from './open-signal.ts'

type Rows=(d:number)=>number[]
const black=0x292c2e,oxide=0x895f50,red=0xa54630,concrete=0x86786d,steel=0x5e5851

function controlRoom(b:Batch,d:number,x:number,n:number){
  // White panels, blue transoms and the offset, taller west return of
  // the signal building above the north half of the tunnel mouth.
  for(const [side,width,height,setback] of [[-1.58,7.49,6.738,1.76],[-9.41,8.17,8.318,.19]]){
    const u=d-n*(setback+4.458),v=x+side*n,face=u+n*4.459
    b.box('cement',u,v,height*.5,width,height,8.915,0xaca898)
    b.box('steel',u,v,height,width+.235,.098,9.11,0x3c5056)
    const back=u-n*4.457
    b.box('column',back-n*.041,v,height*.5,width,1.579,.109,0x486480)
    for(let k=-1;k<=1;k++){
      b.box('base',back-n*.114,v+1.427*k,height*.5,1.447,1.591,.04,0xe9e4dc)
      b.box('column',back-n*.141,v+1.427*k,height*.5,1.322,1.481,.034,0x3a4e58)
      b.box('paint',back-n*.165,v+1.427*k,height*.5-.279,1.375,.056,.024,0xdddccc)
    }
    for(const k of [-1,1]){
      b.box('column',back-n*.093,v+1.792*k,1.183,1.618,2.396,.234,0x47534e)
      b.box('steel',back-n*.204,v+1.792*k,1.631,1.393,.941,.095,0x69706a)
      for(let i=-3;i<=3;i++)b.box('base',back-n*.272,v+1.792*k,1.617+i*.121,1.306,.049,.044,0x343838)
    }
    for(let i=0;i<5;i++){
      const w=width/5,h=height/5
      for(let j=0;j<5;j++){
        const h0=(j+.5)*h,l=v+(i-2)*w
        b.box('base',face+n*.017,l,h0,w-.027,h-.032,.045,j===2?0x466088:0xcecdc6)
        if(j===2&&i>0&&i<4){
          b.box('paint',face+n*.051,l,h0,w-.038,h-.027,.026,0xe1e0d8)
          b.box('column',face+n*.073,l,h0,w-.121,h-.122,.025,0x384e61)
          b.box('paint',face+n*.094,l,h0-.227,w,.054,.022,0xdddccc)
        }
      }
    }
    b.box('column',face+n*.143,v,1.115,1.53,.816,.173,0x827d72)
    for(let i=-3;i<=3;i++)b.box('steel',face+n*.247,v,1.114+i*.103,1.427,.052,.047,0x413e3b)
    if(height>7)b.box('cement',u,v,height+.371,2.804,.731,1.807,0x968d80)
  }
}

export function huntersPortal(b:Batch,d:number,x:number,roof:number){
  const n=-b.course.dir
  // The cover runs out underneath the 49th Avenue forecourt.
  const cap=8.406
  b.grade(()=>cap,()=>controlRoom(b,d,x,n))
  b.box('cement',d-n*.321,x,(cap+roof)*.5,22.4,cap-roof,.842,concrete)
  b.box('column',d+n*.036,x,roof-.039,9.884,.112,.401,black)
  for(const y of [roof+.05,cap-.089])
    b.box('base',d+n*.113,x,y,23.13,.172,.484,0xb3a897)
  for(const k of [-1,1]){
    const edge=x+k*4.459
    b.box('cement',d-n*.17,x+k*7.791,(roof-.9)/2,6.711,roof+.9,.872,0x716966)
    b.box('column',d-n*.066,edge,roof/2,.313,roof+.29,.37,black)
    b.rod('steel',b.coord(d,edge,roof-.9),b.coord(d,edge-k*.776,roof),.094,black,.174)
    b.rod('steel',b.coord(d,x,roof-1.11),b.coord(d,x+k*.701,roof),.081,black,.211)
    b.box('lamp',d+n*.233,edge-k*.407,roof-.35,.342,.129,.203,0xffe4bf)
    // Equipment recesses under the retaining wall coping.
    for(let i=0;i<3;i++){
      const u=d+n*(3.26+i*.981),v=edge-k*.528
      b.box('steel',u,v,.619,.64,1.679,.909,0x7d7a6d)
      b.box('steel',u,v,.899,.678,.889,.812,0xb7af9b)
      b.box('rubber',u+.284,v,.74,.694,.142,.048,black)
      b.box('steel',u,v,1.48,.693,.075,.966,0xb1a288)
    }
    b.box('column',d+n*.239,x+k*.128,roof*.445,.093,roof*.941,.474,0x343331)
  }
  b.box('steel',d+n*.079,x,roof*.48,.26,roof+.371,.136,black)
  b.box('paint',d+n*.241,x,2.38,.317,.449,.068,0xc79431)
  b.box('cement',d+n*.493,x,-.205,.571,.396,1.366,concrete)
  openSignal(b,d+n*.773,x,false)
  for(let i=1;i<=6;i++){
    b.pole('steel',d,x+i*1.829,cap+.914,.036,1.88,0x46544f)
    if(i<6)b.box(exteriorSkin(b,'wire'),d,x+(i+.5)*1.829,cap+.905,1.829,1.812,.015,0x797875)
  }
  b.box('column',d,x+6.392*n,cap+1.812,9.165,.057,.068,0x4b5251)
}

export function huntersCut(b:Batch,a:number,z:number,rails:Rows){
  const c=b.course,n=-c.dir,st=c.nearestScenery((a+z)*.5)
  const at=(u:number)=>st.d+n*u
  const start=n*(a-st.d),end=n*(z-st.d),lo=Math.min(start,end),hi=Math.max(start,end)
  const axis=(d:number)=>(rails(d)[0]+rails(d)[1])/2
  const face=exteriorSkin(b,'concrete')
  b.sweep('stone',a,z,[[-4.729,-.395],[4.729,-.395]],0x998071,1.829,2.266,axis)
  for(const k of [-1,1]){
    const s=k*n
    const edge=(d:number)=>axis(d)+s*4.489
    const crest=(d:number)=>3.75-2.898*clamp((n*(d-st.d)-175)/(huntersBridge-175),0,1)
    const top=(d:number)=>crest(d)+1.827
    const parts=Math.max(1,Math.ceil((z-a)/1.05))
    b.ribbon(face,0x9f9185,parts,(t,j)=>{
      const d=a+t*(z-a),h=j?crest(d):-.418
      return [b.coord(d,edge(d),h),d/2.91,h/2.91,j?.954:.492]
    })
    b.ribbon('cement',0x71645d,parts,(t,j)=>{
      const d=a+t*(z-a),h=j?crest(d): -6.47-c.frame(d).y
      return [b.coord(d,edge(d)+s*.52,h),d/2.78,h/2.78,j?.82:.544]
    })
    b.grade(crest,()=>{
      b.sweep('cement',a,z,[[-s*.085,-.133],[-s*.085,.066],[s*.57,.066],[s*.57,-.108]],0x928477,1.829,1.12,edge)
      b.sweep('steel',a,z,[[s*.132,.04],[s*.132,1.826],[s*.24,1.826],[s*.24,.04]],0xa9adaf,3.2,1.12,edge)
      b.sweep(exteriorSkin(b,'wire'),a,z,[[s*.121,.053],[s*.121,1.81]],0x959797,2.123,1.112,edge)
      b.sweep('column',a,z,[[s*.096,1.81],[s*.092,1.87],[s*.24,1.87]],0x696766,1,1.112,edge)
    })
    for(const h of [.373,.49,.641,.773]){
      b.sweep('rubber',a,z,[[-s*.028,h-.055],[-s*.144,h-.044],[-s*.144,h+.038],[-s*.028,h+.05]],0x242428,1,1.436,edge)
    }
    b.sweep('cement',a,z,[[0,.971],[-s*.356,.971],[-s*.356,.837],[0,.837]],0x897769,1.831,1.213,edge)
    if(k>0)b.sweep('paint',a,z,[[-s*.37,1.028],[-s*.37,.801]],0xe4d6b9,1,1.15,edge)
    else b.sweep('cement',a,z,[[-s*.37,.965],[-s*.37,-.402]],0x998779,2.141,1.15,edge)
    const pitch=.4572
    for(let i=Math.ceil((lo-huntersMouth)/pitch);huntersMouth+i*pitch<hi-.001;i++){
      const d=at(huntersMouth+i*pitch),x=edge(d)
      if(k>0)b.box('paint',d,x-s*.377,.915,.014,.219,.193,tint(red,1-.08*(i%3)),0,n*.481)
      if(i%5)continue
      const head=top(d)
      b.box('column',d,x+s*.117,head-.89,.152,1.887,.091,steel)
      b.box('column',d,x-s*.036,.294,.158,1.268,.076,black)
      if(i%10===0){
        b.box('column',d,x-s*.013,head*.5-.906,.061,head-1.933,.073,oxide)
        b.box('steel',d,x+s*.112,head-1.631,.262,.299,.181,0x706453)
      }
      if(i%25===0&&head>4.113){
        const h=head-2.194
        b.box('base',d,x-s*.031,h,.084,.458,.553,0x777674)
        for(const t of [-1,1])
          b.box('paint',d+t*.139,x-s*.075,h,.01,.186,.068,0xeee7be,0,t*.685)
      }
    }
    for(let i=Math.floor((lo-huntersMouth)/6.858);huntersMouth+i*6.858<hi;i++){
      const u=huntersMouth+i*6.858
      for(let j=0;j<3;j++){
        const a0=Math.max(lo,u),z0=Math.min(hi,u+6.858)
        const p=(v:number)=>{
          const d=at(v),h=Math.min(1.26+.084*j,crest(d)-.169)-.193*Math.sin((v-u)*Math.PI/6.858)
          return b.coord(d,edge(d)-s*.145,h)
        }
        const count=Math.ceil((z0-a0)/1.72)
        for(let q=0;q<count;q++)b.rod('rubber',p(a0+q*(z0-a0)/count),p(a0+(q+1)*(z0-a0)/count),.025,black)
      }
    }
    if(lo<151&&hi>=151){
      const d=at(151),x=edge(d)
      b.box('steel',d,x-s*.217,1.067,.279,2.773,.759,0x7d7b71)
      b.box('steel',d,x-s*.302,1.462,.151,1.761,.718,0x99968a)
      b.face('steel',d,x-s*.39,2.202,.573,.137,-s*HALF,0x766555)
    }
  }
  if(hi>=huntersBridge-.001){
    b.box('cement',at(huntersBridge-.39),axis(at(huntersBridge)), -3.418,9.94,6.142,.853,concrete)
    b.box('cement',at(huntersBridge+.097),axis(at(huntersBridge)),-1.383,9.943,.323,1.423,0xa08e7b)
  }
}
