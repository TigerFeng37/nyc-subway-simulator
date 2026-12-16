// In the Woodhaven station grid v follows Queens Boulevard to 92 St.
// The shopping centre folds back along 59 Av. First and second panels
// are the same corner seen from opposite subway entrances.
import {regoStreet as street} from '../nyc-rego-site.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {avenue,roomFrame,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {cityBus} from './city-bus.ts'
import {label,plate} from './union-signs.ts'

const stone=0xc4b6a0,limestone=0xe1d8c4,metal=0x464749,windowBlue=0x3d5667
function lettering(b:Batch,name:string,bg:string,color:string,thin=false){
  return plate(b,'woodhaven-street-'+name,616,120,(p,w,h)=>{
    p.fillStyle=bg;p.fillRect(0,0,w,h)
    label(p,name,w/2+2,64,102,w-23,'#363839','center',thin?500:700)
    label(p,name,w/2,60,102,w-23,color,'center',thin?500:700)
  })
}

function shops(state:Layout,b:Batch){
  // The station mouth immediately east of the mall is separated from
  // the low shops by just a strip of sidewalk, not by a street.
  run(state,b,roomFrame(-39.763,-10.51,street,-HALF-.031),()=>{
    const fronts:[number,number,number,string,string][]=[
      [-21.19,8.802,9.142,'Bakery','#684637'],
      [-13.182,6.94,9.142,'Jollibee','#b93932'],
      [-7.718,3.957,7.12,'Coffee','#a44632'],
      [-1.262,8.801,8.214,'Dental','#314572'],
      [10.922,15.48,12.853,'Dermatology','#987851']
    ]
    for(const [x,w,y,title,bg] of fronts){
      b.box('base',3.988,x,y/2-.123,w,y+.41,8.045,title==='Dental'?0xa48672:0xbcbab5)
      b.box('cement',-.138,x,y-.159,w+.113,.316,.453,0xccccbf)
      b.box('base',-.098,x,1.397,w-.234,3.027,.227,metal)
      b.box('paint',-.235,x,1.715,w-.603,2.408,.09,windowBlue)
      const panes=Math.max(3,Math.round(w/1.719))
      for(let i=0;i<panes;i++){
        const j=x+(i+.5-panes/2)*(w-.406)/panes
        b.box('steel',-.321,j,1.597,.087,2.92,.092,0x7a8183)
        if(i%2===0)b.box('lamp',-.3,j+.312,2.776,.609,.044,.036,0xffe092)
      }
      b.box('base',-.332,x,3.906,w-.121,1.83,.678,0x77716a)
      b.face(lettering(b,title,bg,'#fffaf1'),-.684,x,3.904,w-.194,1.74,0)
      if(y>8.9)for(let i=-1;i<=1;i++){
        const j=x+i*w*.282
        b.box('base',-.117,j,6.424,w*.261,2.242,.278,metal)
        b.box('paint',-.274,j,6.424,w*.228,2.03,.114,windowBlue)
        b.box('steel',-.394,j,6.463,w*.256,.138,.201,0x979c9d)
      }
    }
    for(const x of [-16.191,-4.688]){
      b.pole('steel',-.587,x,9.745,.074,4.285,0x818789)
      b.pole('steel',-.587,x+3.73,9.745,.074,4.285,0x818789)
      b.box('column',-.591,x+1.865,10.504,4.899,2.498,.14,metal)
      b.face(lettering(b,x< -9?'Queens':'Office space','#e2d6c6','#29415c'),-.679,x+1.865,10.503,4.76,2.37,0)
    }
  })
}

export function queensCenter(state:Layout,b:Batch){
  const jc=lettering(b,'JCPenney','#bcb09e','#fdf9f5',true)
  const ribbon=plate(b,'queens-neighborhoods',1460,68,(p,w,h)=>{
    p.fillStyle='#373639';p.fillRect(0,0,w,h)
    label(p,'E L M H U R S T    •    J A C K S O N   H E I G H T S    •    M A S P E T H    •    K E W   G A R D E N S    •    C O R O N A',
      w/2,36,31,w-18,'#e5ded4','center',500)
  })
  function face(v:number,u:number,d:number,x:number,front:boolean){
    const axis=roomFrame((u+x)/2,(v+d)/2,street,Math.atan2(v-d,x-u))
    const width=Math.hypot(u-x,v-d)
    run(state,b,axis,()=>{
      b.box('base',16.45,0,10.481,width,21.477,32.9,stone)
      b.box('base',-.24,0,2.834,width,6.421,.51,0xb1a592)
      b.box('base',-.513,0,.497,width,1.292,.189,0x544f4a)
      for(let y=1.331;y<5.869;y+=.773)b.box('base',-.523,0,y,width,.047,.026,0x695f54)
      const spans=Math.round(width/5.36)
      for(let i=1;i<spans;i++){
        const sx=-width/2+width*i/spans
        b.box('base',-.021,sx,13.862,.058,14.559,.062,0x9f917c)
        if(i%3===1)b.box('column',-.572,sx,3.311,2.195,.949,.18,0x514e46)
      }
      for(const y of [6.841,17.768,21.211])b.box('cement',-.219,0,y,width,.287,.621,limestone)
      for(let k=0;k<2;k++)b.face(ribbon,-.246,(k-.5)*width/2,6.274,width/2,1.22,0)
      const j=front?width/2-18.776:20.182-width/2
      b.face(jc,-.118,j,13.345,22.461,4.372,0)
      if(!front)return
      b.box('base',-.693,-32.45,11.916,6.53,22.045,1.499,0xb2a18a)
      for(const x of [-6.604,6.604]){
        b.box('base',-.644,x,11.918,6.582,22.845,1.573,0xb2a18a)
        b.box('base',-1.497,x,16.392,3.771,13.43,.182,limestone)
        for(let i=0;i<8;i++)b.box('base',-1.627,x,10.09+i*1.682,3.773,.398,.069,0xcdbfad)
        for(const s of [-1,1])for(const k of [-1,1])
          b.box('column',1.168+s*2.362,x+k*2.382,24.175,.429,2.972,.429,metal)
        b.box('base',1.168,x,25.747,7.17,.53,6.961,metal)
      }
      b.box('column',-.44,0,12.106,7.08,11.661,.924,metal)
      const poster=plate(b,'queens-center-banner',299,594,(p,w,h)=>{
        p.fillStyle='#512b41';p.fillRect(0,0,w,h)
        const colors=['#3e9eaf','#ee7851','#a3c775','#c8455a','#efbe66','#486484']
        for(let n=0;n<6;n++){
          p.fillStyle=colors[n];p.beginPath();p.arc(n%2?w:0,88+Math.floor(n/2)*192,126,0,2*PI);p.fill()
          p.fillStyle=colors[(n+3)%6];p.beginPath();p.arc(n%2?w:0,88+Math.floor(n/2)*192,78,0,2*PI);p.fill()
        }
        p.fillStyle='#201a22';p.fillRect(43,238,w-86,118)
        label(p,'QUEENS',w/2,277,41,w-105,'#ffffff','center',500)
        label(p,'CENTER',w/2,324,41,w-105,'#ffffff','center',500)
      })
      b.face(poster,-.918,0,12.164,6.823,11.518,0)
      b.box('base',-1.104,0,2.366,10.72,5.071,1.942,0x303133)
      for(let i=-3;i<=3;i++){
        b.box('paint',-2.143,i*1.468,2.148,1.353,4.199,.227,windowBlue)
        b.box('steel',-2.3,i*1.468+.438,1.193,.067,.851,.09,0xc1c4bd)
      }
      b.box('steel',-3.091,0,4.91,19.032,.652,6.498,0x8d9496)
      b.face(lettering(b,'QUEENS CENTER','#535253','#f3e7d2',true),-6.387,0,5.17,10.22,1.128,0)
    })
  }
  face(-148.4,-30.7,-72.2,-36.9,true)
  face(-72.2,-36.9,-9.4,-104.3,false)
  run(state,b,roomFrame(-28.13,-180.75,street,-1.651),()=>{
    b.box('base',21,0,10.603,65.337,21.822,42,0xd5d2cd)
    b.box('base',-.195,0,2.528,65.357,5.456,.458,metal)
    b.face(lettering(b,'macy’s','#d2cfca','#232224',true),-.333,10.2,13.646,18.08,4.398,0)
  })
  // A westbound Q60 on the mall side of Queens Boulevard.
  run(state,b,roomFrame(-25.01,-131.81,street-.135,-.083),()=>cityBus(b,0,0,'Q60','E Midtown 2 Av',false))
  const island=avenue(street)
  state.blocks.push(box(island,-101.15,-100.07,47.26,48.17),box(island,-97.362,-96.49,47.113,47.945))
  run(state,b,island,()=>{
    b.box('base',-100.612,47.721,1.419,.422,3.143,.966,metal)
    b.box('paint',-100.612,47.459,1.513,.183,2.165,.887,0x303842)
    for(let i=0;i<3;i++)b.box('lamp',-100.612,47.349,2.159+i*.113,.046,.051,.223+.102*i,limestone)
    b.box('base',-96.932,47.528,.623,.716,1.553,.718,0xb44430)
    for(const v of [-106.352,-92.448,-81.729]){
      state.blocks.push(box(island,v-1.385,v+1.385,48.618,49.436))
      for(let i=0;i<8;i++)b.box('steel',v,48.735+i*.074,.438,.041,.067,2.631,0xadb1b0)
      for(let i=0;i<5;i++)b.box('steel',v,49.283,.577+i*.087,.06,.049,2.631,0xadb1b0)
      for(const k of [-1,1])b.box('column',v+k*.918,49.025,.164,.358,.526,.12,metal)
    }
  })
  shops(state,b)
}
