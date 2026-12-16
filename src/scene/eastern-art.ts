import {CylinderGeometry,SphereGeometry,TorusGeometry} from 'three'
import {HALF,PI,tint,type Batch} from './geometry.ts'
import type {Room} from './hub-plan.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {plate,label} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {mosaic,frame,serif} from './bmt-ceramic.ts'
import {ochre,bronze} from './eastern-plan.ts'

const rim=new TorusGeometry(.5,.047,6,24)
const coin=new CylinderGeometry(.5,.5,1,24).rotateX(HALF)
const boss=new SphereGeometry(.5,12,8)

// The centre of the wide stair really is divided around a structural
// column. Keep the post and both fixed rail returns within that strip.
export function stairPost(ctx:BayContext,o:Opening){
  const {b,f,y}=ctx,x=(o.l+o.r)/2,k=o.ascent!,d=k>0?o.a:o.z
  b.box('column',d,x,(y+f)/2,.231,y-f,.236,ochre)
  for(const t of [-1,1]){
    b.box('column',d,x+t*.111,(y+f)/2,.03,y-f,.326,ochre)
    b.box('base',d,x+t*.123,f+.226,.043,.452,.345,0x443b30)
    for(const h of [1.253,1.423,1.593])b.rivet(d+t*.103,x+t*.139,f+h,0x88682c,t===1?0:PI)
  }
  const warning=plate(b,'plaza-bicycles',414,438,(p,w,h)=>{
    p.fillStyle='#191c1f';p.fillRect(0,0,w,h)
    p.fillStyle='#ca3123';p.fillRect(0,0,w,87)
    for(const [i,copy] of ['Bicycles','& strollers','use next','exit stairway'].entries())
      label(p,copy,207,45+i*108,i===3?52:65,388,'#fffdf0','center')
  })
  b.box('rubber',d-k*.185,x,f+1.795,.412,.436,.062,0x171819)
  flushPanel(b,warning,d,x,f+1.795,.397,.418,-k*.22)
}

const clay=0x629382,bright=0x93b19b,patina=0x386355

// Small doorway reliefs and square bronze plaques. Each figure is an
// original silhouette of a winged messenger in low-relief modelling.
export function medallion(b:Batch,d:number,x:number,k:number){
  const plateX=x+.714
  b.box('column',d+k*.035,x,1.477,1.011,1.389,.069,patina)
  for(let i=0;i<12;i++){
    const t=i/11
    const p=b.coord(d+k*.076,x-.132,1.2+t*.57)
    const e=b.coord(d+k*.076,x+.435-.183*t,1.488+.604*t)
    b.rod('base',p,e,.019,i%2?clay:bright,.057)
  }
  b.place(boss,'base',d+k*.094,x-.17,1.885,.182,.202,.103,bright)
  b.rod('base',b.coord(d+k*.084,x-.158,1.791),b.coord(d+k*.084,x+.101,.951),.056,clay,.187)
  for(let i=0;i<6;i++){
    b.rod('base',b.coord(d+k*.109,x-.103,1.524),
      b.coord(d+k*.105,x-.343+.134*i,.892+.064*Math.sin(i)),.019,i%2?clay:bright,.067)
  }
  b.rod('base',b.coord(d+k*.1,x-.155,1.695),b.coord(d+k*.1,x-.395,1.9),.033,bright,.066)
  b.box('steel',d+k*.04,plateX,1.487,.324,.324,.056,bronze)
  b.place(rim,'chrome',d+k*.074,plateX,1.487,.273,.273,.122,0xb78d47)
  b.place(coin,'steel',d+k*.071,plateX,1.487,.237,.237,.026,0x81643b)
  const roundel=plate(b,'eastern-plaza-irt',320,188,(p,w,h)=>{
    p.fillStyle='#7d6439';p.fillRect(0,0,w,h)
    serif(p,'IRT',w/2,97,111,284,'#e2c495')
  })
  flushPanel(b,roundel,d,plateX,1.489,.178,.099,k*.086)
}

// 55 by 110 inches. A raised motor car, arch and splayed terracotta
// feathers on an original staggered green field. The motif refers to
// the old winged IRT emblem and the arch above the station.
export function plazaRelief(b:Batch,q:Room){
  const d=-42.481,x=q.l,h=1.469,w=2.794
  const base=mosaic(b,'plaza-relief',816,408,(p,w,h)=>{
    frame(p,w,h,[[0,'#254639'],[12,'#96b7a8'],[20,'#527264']])
    for(let i=0;i<8;i++){
      for(let j=0;j<4;j++){
        p.fillStyle=['#426359','#658071','#5c7a6b','#3b6054'][(5*i+3*j)%4]
        p.fillRect(23+i*96,23+j*91,93,87)
      }
    }
  },17)
  b.box('column',d,x+.028,h,.047,w/2+.052,w+.052,patina)
  b.face(base,d,x+.056,h,w,w/2,HALF)
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const t=i/10
      const start=b.coord(d+side*.239,x+.092,h+.046-t*.317)
      const edge=b.coord(d+side*(1.307-.592*t*t),x+.079,h+.514-.722*t)
      b.rod('base',start,edge,.031,tint(bright,.59+.37*(1-t)),.092)
    }
    b.box('column',d+side*.327,x+.09,h-.117,.066,.842,.092,clay)
    b.place(rim,'column',d+side*.169,x+.153,h-.418,.169,.169,.113,bright,HALF)
  }
  for(let i=0;i<12;i++){
    const p=(j:number)=>b.coord(d+.328*Math.cos(PI*j/12),x+.112,h+.251+.312*Math.sin(PI*j/12))
    b.rod('base',p(i),p(i+1),.033,i%2?clay:bright,.088)
  }
  b.box('base',d,x+.113,h-.033,.076,.677,.528,bright)
  b.box('base',d,x+.155,h-.273,.053,.125,.588,patina)
  for(let i=-1;i<=1;i++){
    b.box('base',d+i*.162,x+.159,h+.074,.029,.281,.129,patina)
    b.place(coin,'base',d+i*.211,x+.192,h-.274,.063,.063,.039,0xc6b583,HALF)
  }
  b.box('column',d,x+.113,h+.297,.102,.068,.601,clay)
  for(const edge of [-.517,.527])b.box('base',d,x+.109,h+edge,.042,.032,1.31,bright)
}

// A ceramic panel with three different casts. These are newly modeled
// ornaments rather than photos of the individual New York fragments.
export function fragments(b:Batch,d:number,x:number,k:number,index:number,f=0){
  const h=f+1.395,w=2.676
  const field=mosaic(b,'eastern-fragment-niche',720,336,(p,w,h)=>{
    frame(p,w,h,[[0,'#454643'],[10,'#988152'],[17,'#23486e'],[34,'#ceb678'],[39,'#456887']])
    for(const u of [254,466]){
      p.fillStyle='#264263';p.fillRect(u,38,6,260)
    }
  },9,'atlas-')
  b.box('base',d,x+k*.026,h,.057,1.256,w+.024,0x856f4d)
  b.face(field,d,x+k*.058,h,w,1.249,k*HALF)
  for(let j=0;j<3;j++){
    const a=d+.778*(j-1),style=(index+j)%5
    const stone=[0xdec7a1,0xaaa89e,0xc89465,0xc3b29c,0xe1dbbd][style]
    const dark=tint(stone,.684),u=x+k*.089
    // Rings, fluted keystones, shells, volutes and glazed rosettes.
    if(style===0||style===4){
      b.place(coin,'cement',a,u,h,.624,.624,.063,dark,HALF)
      b.place(rim,'base',a,x+k*.121,h,.539,.539,.532,stone,HALF)
      const n=style?7:12
      for(let t=0;t<n;t++){
        const theta=t*2*PI/n
        b.place(boss,'base',a+.138*Math.sin(theta),x+k*.125,h+.138*Math.cos(theta),
          .071,style?.252:.202,style?.099:.06,stone,0,theta)
      }
      b.place(boss,'base',a,x+k*.151,h,.177,.177,.109,stone)
    }else if(style===1){
      for(let i=-2;i<=2;i++)b.pole('cement',a+i*.087,u,h-.049,.042,.512,stone)
      for(const [w,y] of [[.504,-.308],[.488,.174],[.587,.227],[.638,.314]])
        b.box('base',a,u,h+y,.102,.059,w,stone)
      b.box('base',a,u,h+.272,.062,.046,.599,dark)
    }else if(style===2){
      for(let i=-4;i<=4;i++){
        const t=i/4
        b.rod('base',b.coord(a+t*.084,u,h-.213),b.coord(a+t*.313,u,h+.311-t*t*.159),
          .052,i%2?dark:stone,.071)
      }
      b.box('base',a,u,h-.244,.146,.061,.388,stone)
      b.place(boss,'cement',a,x+k*.138,h-.167,.193,.253,.099,stone)
    }else{
      for(const s of [-1,1]){
        b.place(rim,'cement',a+s*.149,u,h+s*.159,.241,.241,.797,stone,HALF)
        b.place(boss,'base',a+s*.149,x+k*.096,h+s*.159,.121,.139,.091,stone)
      }
      b.rod('base',b.coord(a-.283,u,h-.134),b.coord(a+.282,u,h+.148),.047,stone,.092)
      b.place(boss,'cement',a,x+k*.119,h,.181,.199,.121,dark)
    }
  }
}
