import {SphereGeometry} from 'three'
import {HALF,PI,random,tint,type Batch} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {block,box} from './hub-room.ts'
import {plate,label} from './union-signs.ts'
import {tree} from './streetscape.ts'
import {treePit} from './understory.ts'
import {pavement} from './eastern-plan.ts'

const iron=0x202b28,stone=0xd2c9b5,cap=0xc1b49c,metal=0x918f87
const lens=new SphereGeometry(.5,12,8)

function castPost(b:Batch,d:number,x:number,h:number){
  const y=h-.44
  b.pole('column',d,x,y*.5,.063,y,iron)
  for(const [base,radius,height] of [[.113,.233,.224],[.46,.164,.678],[.872,.185,.126],[.992,.13,.117],[y-.154,.104,.338],[y,.163,.084]])
    b.pole('column',d,x,base,radius,height,iron)
  b.place(lens,'light',d,x,y+.277,.48,.549,.482,0xffefc7)
  b.pole('column',d,x,y+.521,.179,.083,iron)
  b.pole('column',d,x,y+.612,.033,.139,iron)
}

function planting(state:Layout,b:Batch,d:number,x:number,height:number,soil=true){
  const seed=Math.round(3967*d+33*x),rng=random(seed)
  const p=b.coord(d,x,0)
  if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,height,rng,true)
  if(soil){
    b.box('base',d,x,.021,1.732,.046,2.334,0x73614b)
    for(const k of [-1,1]){
      b.box('cement',d,x+k*.911,.055,.102,.132,2.537,0xa4a197)
      b.box('cement',d+k*1.216,x,.055,1.83,.132,.112,0xa4a197)
    }
    treePit(b,d,x,seed)
  }
  // Keep projected shade on the ground and out of the open stairwells.
  const span=Math.min(5.48,height*.454)
  b.face('shadow',d,x,.064,span,span,0,0xcccccc,-HALF)
  block(state,box(pavement,d-.631,d+.631,x-.541,x+.541))
}

function street(state:Layout,b:Batch,museum:boolean){
  const mid=museum?7.025:0,w=museum?24.81:15.05,a=museum?-68:-84,z=museum?-14:-22
  const count=museum?3:2
  b.box('base',(a+z)/2,mid,.007,w,.013,z-a,0x585754)
  for(const k of [-1,1]){
    b.box('paint',(a+z)/2,mid+k*.103,.022,.11,.013,z-a,0xf5cc56)
    const edge=mid+k*w/2
    b.box('cement',(a+z)/2,edge,.049,.254,.092,z-a,0xbab9b0)
    b.box('paint',(a+z)/2,edge-k*.77,.023,.168,.013,z-a-.324,0xf0eede)
    for(let i=1;i<count;i++)for(let d=a+5;d<z-12;d+=8.91)
      b.box('paint',d,mid+k*(w-1.54)*i/(2*count),.025,.145,.014,3.237,0xdbdbcf)
    for(const d of [a+6.54,z-11.94]){
      b.box('base',d,edge-.446*k,.023,.432,.023,1.058,0x242423)
      for(let j=0;j<9;j++)b.box('steel',d-.46+j*.114,edge-.446*k,.047,.406,.029,.044,0x797770)
    }
    const x=edge+k*.918,d=z-6.792
    b.pole('column',d,x,1.843,.034,3.677,0x6a6e63)
    b.box('column',d,x,3.398,.112,.312,1.978,0x266341)
    const sign=plate(b,'eastern-street-'+museum,744,112,(p,w,h)=>{
      p.fillStyle='#18593c';p.fillRect(0,0,w,h)
      label(p,museum?'Eastern Pkwy':'Flatbush Av',w/2,58,86,w-32,'#fdfefc','center')
    })
    for(const t of [-1,1])b.face(sign,d,x+t*.061,3.398,1.936,.289,t*HALF)
    block(state,box(pavement,d-.064,d+.064,x-.064,x+.064))
  }
  const limit=z-5.304
  for(let x=mid-w/2+.443;x<mid+w/2-.12;x+=.968)
    b.box('paint',limit,x,.027,.542,.012,3.074,0xf2f0da)
  for(const k of [-1,1])b.box('paint',limit+k*2.061,mid+k*w/4,.028,w/2-.481,.014,.383,0xebe9da)
}

// Black park railings and double rows of trees on Plaza Street.
function grove(state:Layout,b:Batch){
  for(const k of [-1,1]){
    const a=-86,z=-21,x=k*21.249,l=z-a
    b.box('base',(z+a)/2,k*31.021,.096,19.539,.182,l,0x758453)
    b.box('cement',(z+a)/2,x,.119,.269,.238,l,0x9e9c89)
    for(const y of [.342,1.107,1.32])b.pipe('column',a,z,x,y,.027,iron)
    for(let j=0;j<=416;j++){
      const d=a+l*j/416,post=j%16===0
      b.box('column',d,x,.852,post?.084:.029,post?1.462:1.244,post?.084:.029,iron)
      if(post)b.place(lens,'column',d,x,1.609,.142,.193,.142,iron)
    }
    block(state,box(pavement,a,z,k*21.23,k*33))
    for(let j=0;j<7;j++){
      const d=a+5.028+j*9.422
      planting(state,b,d,k*(23.396+j%2),13.289+(j%3),false)
      if(j%2===0)planting(state,b,d+3.169,k*29.82,16.599,false)
    }
    const u=k*14.76
    for(const d of [-79.176,-56.129,-29.413])planting(state,b,d,u,12.816)
    for(const d of [-72.17,-39.61]){
      castPost(b,d,k*8.763,4.614)
      block(state,box(pavement,d-.139,d+.139,k*8.763-.141,k*8.763+.141))
    }
  }
}

// The entrance pavilion is seen obliquely from the south sidewalk.
// Its convex front follows the footprint in the block survey. The
// exterior is a backdrop, terminating at the museum's public forecourt.
function museum(b:Batch){
  const d=-104.89,x=-61.604,wall=0xd5cab1,sky=0x42505a,shade=0x796653
  b.box('cement',d,x-14.765,14.16,29.53,28.32,144.76,wall)
  for(const h of [.731,5.752,7.133,19.421,21.528,24.131,27.981]){
    b.box('cement',d,x+.167,h,.803,.566,145.308,cap)
    b.box('base',d,x+.641,h-.312,.33,.079,145.193,shade)
    b.box('cement',d,x+.526,h+.223,.853,.126,145.728,stone)
  }
  for(let j=-13;j<=13;j++){
    const u=d+j*5.25
    for(const [h,height] of [[3.27,3.663],[10.332,4.043],[16.442,3.892],[22.823,1.535],[26.093,2.668]]){
      b.box('base',u,x+.068,h,.171,height+.321,2.684,shade)
      b.box('base',u,x+.159,h,.026,height,2.297,sky)
      b.box('column',u,x+.192,h,.048,height,.081,metal)
      b.box('column',u,x+.192,h+.228,.048,.063,2.295,metal)
      b.box('cement',u,x+.263,h-height/2,.498,.257,2.929,stone)
    }
    for(const h of [7.17,13.429,19.267])b.box('cement',u,x+.241,h,.662,.519,3.697,stone)
    if(Math.abs(j)>4){
      const edge=u-2.594
      b.box('base',edge,x+.304,13.284,.943,12.418,1.512,cap)
      b.box('cement',edge,x+.873,13.297,.476,12.613,1.253,wall)
    }
  }
  for(const k of [-1,1])for(let j=0;j<5;j++){
    const u=d+k*(2.625+j*5.25),v=x+3.412
    b.pole('cement',u,v,14.569,.909,12.261,stone)
    for(let i=0;i<9;i++){
      const theta=i*PI/8
      b.pole('cement',u+.852*Math.cos(theta),v+.852*Math.sin(theta),14.527,.109,11.437,cap)
    }
    for(const [h,r,t] of [[8.671,1.274,.467],[9.049,1.078,.218],[20.14,1.103,.394],[20.628,1.247,.492]]){
      b.pole('cement',u,v,h,r,t,stone)
    }
    b.box('cement',u,v,21.091,2.729,.473,2.747,cap)
  }
  for(const [h,height,w] of [[21.582,.418,5.49],[22.817,2.148,5],[24.025,.336,5.863]]){
    b.box('cement',d,x+w/2,h,w,height,54.538,stone)
  }
  for(let j=-24;j<=24;j++){
    const t=1-Math.abs(j)/25
    b.box('cement',d+j*1.084,x+2.48,24.23+2.463*t,5.326,4.929*t,1.09,cap)
  }
  for(const k of [-1,1])b.rod('cement',b.coord(d+k*27.63,x+5.467,24.164),
    b.coord(d,x+5.467,29.321),.448,stone,.525)
  const title=plate(b,'eastern-museum-front',1356,120,(p,w,h)=>{
    p.fillStyle='#d3c8af';p.fillRect(0,0,w,h)
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#796b4f';p.letterSpacing='15px'
    p.font='normal 89px Georgia,serif';p.fillText('BROOKLYN MUSEUM',w/2,h/2,w-74)
  })
  b.face(title,d,x+5.017,22.823,19.612,1.675,HALF)
  b.box('cement',d,-44.96,.031,42.512,.062,122.93,0xbdb7ab)
  b.sweep('cement',d-61.46,d+61.46,[[-66.215,.104],[-23.703,.104]],0xc6bfb2,5.196,2.598)
  // Shallow arcs of stone seating flank the pavilion doors. The
  // central entry is at forecourt grade.
  for(const k of [-1,1])for(let i=0;i<5;i++){
    const side=16.17-i*.93
    b.box('cement',d+k*side,-27.14-i*.461,.176+i*.139,6.083-i*.764,.262+i*.279,19.53-i*1.61,stone)
    b.box('base',d+k*side,-24.144-i*.861,.286+i*.278,.101,.081,19.433-i*1.61,cap)
  }
  const ribs=32,centre=-64.824
  const edge=(i:number,r:number,y:number)=>{
    const t=-1.103+i*2.206/ribs
    return b.coord(d+r*Math.sin(t),centre+r*Math.cos(t),y)
  }
  for(let i=0;i<=ribs;i++){
    const foot=edge(i,38.21,0),top=edge(i,38.21,5.939)
    b.rod('steel',foot,top,.073,metal)
    b.rod('steel',top,edge(i,20.688,9.733),.127,metal)
    if(i===ribs)break
    for(const h of [.431,2.945,5.937])b.rod('steel',edge(i,38.21,h),edge(i+1,38.21,h),.084,metal)
    const theta=-1.103+(i+.5)*2.206/ribs
    b.box('glass',d+38.21*Math.sin(theta),centre+38.21*Math.cos(theta),2.991,.092,5.948,2.648,0x7e9ba5,theta)
    b.box('base',d+34.367*Math.sin(theta),centre+34.367*Math.cos(theta),3.186,.095,6.333,2.395,0x405556,theta)
    b.box('steel',d+38.18*Math.sin(theta),centre+38.18*Math.cos(theta),1.382,.083,2.764,.055,metal,theta)
    for(let j=0;j<7;j++){
      const r=38.609-2.971*j,y=5.884+.642*j
      b.rod('steel',edge(i,r,y),edge(i+1,r,y),.063,metal)
    }
  }
  b.ribbon('glass',0xbcd3dd,ribs,(t,k)=>[edge(t*ribs,k?38.609:20.783,k?5.884:9.736),t,k])
  for(const k of [-1,1])for(let j=0;j<5;j++){
    const u=d+k*(.946+1.79*j)
    b.box('steel',u,-26.345,1.625,.213,3.172,1.791,metal)
    b.box('column',u,-26.204,1.608,.072,2.862,1.629,0x426066)
    b.box('chrome',u,-26.134,1.108,.081,.09,1.609,metal)
  }
  // Front apron and tree-lined space beyond the playable sidewalk.
  b.box('cement',-117.14,-14.563,.044,18.5,.092,98.449,0xbab6ac)
  for(const z of [-74.633,-86.132,-120.707,-132.684,-144.487]){
    const p=b.coord(z,-9.331,.047)
    if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,11.279,random(z*17),true)
    b.box('base',z,-9.331,.067,2.421,.16,3.347,0x6f7951)
  }
}

export function frontage(state:Layout,b:Batch,isMuseum:boolean){
  street(state,b,isMuseum)
  if(!isMuseum)return grove(state,b)
  museum(b)
  for(const [x,ds] of [[-21.387,[-37.918,-24.669]],
    [27.21,[-63.718,-52.399,-39.818,-28.516]],
    [-6.789,[-50.04,-22.64]],[20.792,[-56.691,-31.812]]] as const){
    for(const [i,d] of ds.entries())planting(state,b,d,x,11.11+i*.627)
  }
  for(const [d,x] of [[-43.705,-6.61],[-28.91,-20.036],[-51.933,20.932],[-28.329,20.642]]){
    castPost(b,d,x,4.83)
    block(state,box(pavement,d-.18,d+.18,x-.18,x+.18))
  }
  for(let i=0;i<13;i++){
    const d=-62.42+3.727*i,x=-24.968
    b.pole('steel',d,x,.493,.122,.986,tint(0x838888,.91+.101*Math.cos(i*7)))
    b.pole('chrome',d,x,.951,.134,.087,0xb1b5b6)
    block(state,box(pavement,d-.121,d+.121,x-.121,x+.121))
  }
}
