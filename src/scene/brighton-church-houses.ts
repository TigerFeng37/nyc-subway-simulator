// The two end buildings precede the accessible crossover. The southwest
// corner of the station follows the diagonal north curb of Church Avenue.
// The Caton side has a stucco parapet and a small shop on the corner.
import {SphereGeometry} from 'three'
import type {Batch} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,run,strip} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {axis,member} from './outdoor-frame.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {porcelain} from './bmt-ceramic.ts'
import {plate} from './union-signs.ts'
import {leaves} from './sheepshead-facade.ts'
import {main,facing,navy,silver} from './sheepshead-plan.ts'
import {catonD,catonW,catonX,northHall,southHall,churchD,churchX,doorway,
  buff,maroon,top,front,church,alloy} from './brighton-church-plan.ts'

const smoke=0x536766,red=0x9a3338,glass=0x8c9d98,cream=0xf1e6ca,dark=0x2a2827
const bulb=new SphereGeometry(.5,10,8)

function glassDoors(state:Layout,b:Batch){
  const d=0,w=doorway
  for(const k of directions){
    const x=k*w,v=k*1.248
    b.pole('column',.046,x,1.51,.119,3.037,red)
    b.pole('column',.147,v,1.519,.113,3.059,red)
    b.box('paint',.004,k*2.201,.339,1.704,.678,.146,cream)
    b.box('paint',.004,k*2.201,2.343,1.704,.221,.146,cream)
    for(const du of [-.381,.381]){
      const u=k*(2.212+du)
      b.box('glass',-.041,u,1.464,.576,1.527,.081,smoke)
      for(const s of directions)b.box('paint',-.037,u+s*.339,1.46,.109,1.589,.167,cream)
      b.box('steel',-.189,u,1.046,.701,.077,.102,silver)
      for(const s of directions)b.box('column',-.091,u+s*.306,1.491,.046,1.553,.049,alloy)
    }
    b.box('column',-.124,k*2.191,.143,1.674,.289,.057,alloy)
    b.box('paint',-.442,v,.398,.117,.798,1.037,cream)
    b.box('paint',-.442,v,2.321,.117,.162,1.037,cream)
    for(const d of [-.926,.017])b.box('paint',d,v,1.533,.148,1.573,.086,cream)
    b.box('glass',-.446,v-k*.059,1.54,.034,1.348,.774,glass)
    b.box('steel',-.462,v-k*.093,1.12,.089,.096,.937,silver)
    state.blocks.push(box(front,-1.069,.278,v-k*.078,x))
  }
  b.box('column',d,0,2.47,w*2,.132,.278,maroon)
  b.box('glass',d,0,2.827,w*2,.604,.142,smoke)
  b.box('paint',d,0,3.438,w*2,.686,.228,cream)
  for(let i=-4;i<=4;i++)
    b.box('column',.051,w*i/4,2.846,.057,.661,.234,maroon)
}

function churchDoor(state:Layout,b:Batch){
  const {l,r}=southHall
  const p=facing(b,0,0,-1)
  const left=(l-churchX)/front.c,right=(r-churchX)/front.c
  glassDoors(state,b)
  for(const k of directions){
    const start=k<0?left:doorway,end=k<0?-doorway:right
    const x=(start+end)/2,w=end-start
    p.box('cement',.089,x,2.131,w,4.273,.151,cream)
    b.ribbon(porcelain(b),0xfbf5e6,3,(t,h)=>{
      const x=start+t*w
      return [p.at(.171,x,.407+h*3.611),x/1.889,h*1.855]
    })
    p.box('paint',.109,x,.245,w,.489,.277,alloy)
    p.box('paint',.169,x,3.953,w,.175,.191,0xbfb39a)
    const v=k*3.434
    globePost(p,1.746,v,0,red)
    state.blocks.push(box(front,-1.899,-1.593,v-.151,v+.151))
    for(const y of [.157,2.718])p.box('paint',1.746,v,y,.384,.138,.379,maroon)
  }
  p.box('column',.679,0,3.003,7.679,.343,1.649,maroon)
  p.box('paint',.713,0,2.791,7.553,.076,1.565,0xffebc5)
  for(const x of [-2.571,-.991,.991,2.571])p.box('lamp',1.031,x,2.744,.677,.026,.172,0xfff7de)
  p.box('paint',1.368,0,3.224,7.857,.117,.318,red)
  p.box('rubber',1.516,0,3.002,5.814,.761,.194,navy)
  p.sign(entryBoard(b,'Church Av','BQ'),1.629,0,3.009,5.695,.724,1)
  p.box('paint',.076,(left+right)/2,4.218,right-left+.212,.428,.365,0xd9c8ab)
  p.box('column',.062,(left+right)/2,4.466,right-left+.337,.168,.551,0x9c8d78)
}

function churchShell(b:Batch){
  const {a,z,l,r}=southHall
  const edge=(x:number)=>churchD+x*church.slope
  for(const [id,y,c] of [['base',3.749,dark],['cement',-.433,0xa0988a]] as const)
    b.ribbon(id,c,4,(t,j)=>{
      const x=l+t*(r-l),d=j?edge(x):id==='base'?z:a
      return [b.coord(d,x,y),x/2.278,d/2.278]
    })
  for(const x of [l,r]){
    b.box('paint',(z+edge(x))/2,x+Math.sign(x)*.106,2.052,.193,4.112,z-edge(x),cream)
    b.box('paint',(z+edge(x))/2,x,4.156,.39,.173,z-edge(x),0xa2967f)
    b.box('column',(z+edge(x))/2,x,-.331,.245,.749,z-edge(x),alloy)
  }
  b.box('paint',z+.122,(l+r)/2,1.934,r-l,3.887,.197,buff)
  b.box('column',z+.146,(l+r)/2,3.868,r-l+.12,.188,.354,maroon)
  b.box('column',z+.042,(l+r)/2,-.338,r-l,.743,.291,iron)
  for(let d=l+.474;d<r;d+=1.831){
    b.box('paint',z+.194,d,2.346,1.564,.904,.103,smoke)
    b.box('glass',z+.266,d,2.346,1.565,.907,.055,glass)
    for(const t of [-.79,0,.79])b.box('paint',z+.304,d+t,2.348,.067,.951,.081,cream)
    b.box('paint',z+.302,d,2.823,1.646,.071,.083,cream)
  }
  for(const x of [-8.28,-4.22,-.452,4.117,8.217])
    strip(b,edge(x)+.823,z-.714,x,3.623)
}

const iron=0x654b43
function shop(state:Layout,b:Batch){
  const corner=-13.297,east=-7.927,start=99.531
  const w=east-corner,v=catonD-start,d=(catonD+start)/2,x=(corner+east)/2
  state.blocks.push(box(top,start,catonD+.057,corner,east))
  b.box('cement',d,x,1.967,w,3.991,v,0xc4b8a2)
  b.box('rubber',d,x,4.025,w+.189,.127,v+.191,dark)
  const board=plate(b,'caton-letters',1024,233,(p,w,h)=>{
    p.fillStyle='#9c9889';p.fillRect(0,0,w,h)
    p.textAlign='center';p.font='bold 133px Georgia,serif'
    p.fillStyle='#3d3229';p.fillText('D E L I',626,151)
    p.fillStyle='#a11e26';p.fillText('D E L I',619,143)
    p.font='italic bold 74px Georgia,serif';p.fillStyle='#114e42';p.fillText('Caton',179,123)
    p.fillStyle='#deb448';p.fillRect(326,163,573,61)
    p.fillStyle='#67241e';p.font='bold 39px Arial';p.fillText('LUNCHEONETTE',609,207)
  })
  const banner=plate(b,'caton-awning',801,112,(p,w,h)=>{
    p.fillStyle='#234c3a';p.fillRect(0,0,w,h)
    p.textAlign='center';p.font='bold 54px Arial';p.fillStyle='#ffda76'
    p.fillText('COFFEE  •  GRILL  •  JUICE',401,78,712)
  })
  const paint=0x214434
  for(const [p,r] of [[facing(b,catonD,x,1),w],[axis(b,b.coord(d,corner,0),b.coord(d,corner-1,0)),v]] as const){
    p.box('paint',.048,0,1.368,r-.386,2.371,.116,dark)
    p.box('glass',.129,0,1.422,r-.591,2.081,.121,0x6b9488)
    for(let j=-2;j<=2;j++)p.box('column',.224,r*j/5,1.427,.077,2.214,.131,0x644e3a)
    for(let j=0;j<7;j++)p.box('lamp',.229,(j-3)*.594,2.324,.296,.084,.092,j%2?0xda7657:0xecd69d)
    p.box('paint',.154,0,3.564,r+.137,1.163,.304,0xb0a994)
    p.sign(board,.312,0,3.561,r,.984,1)
    member(b,'paint',p.at(.238,0,3.112),p.at(1.131,0,2.669),r+.111,.126,paint)
    p.box('paint',1.146,0,2.593,r+.091,.258,.134,paint)
    p.sign(banner,1.222,0,2.574,r-.158,.242,1)
    p.box('lamp',.634,0,2.541,r-.391,.064,.122,0xfff8da)
  }
  const pt=(x:number,d:number,y:number)=>b.coord(catonD+d,corner-x,y)
  for(const k of directions)b.ribbon('paint',paint,1,(t,j)=>{
    const a=t*.881+.22,l=j?a:0
    return [pt(k<0?a:l,k<0?l:a,3.121-.447*t),t,j]
  })
}

function catonShell(state:Layout,b:Batch){
  const {l,r,a}=northHall,d=catonD,x=catonX,H=4.443
  const p=facing(b,d,x,1)
  leaves(b,{...main,front:d},x,catonW)
  const name=entryBoard(b,'Church Av','BQ')
  for(const [u,v] of [[-7.931,x-catonW],[x+catonW,r]]){
    const mid=(u+v)/2
    b.box('cement',d+.084,mid,H/2,v-u,H,.151,0xc7beaa)
    for(const h of [.185,3.377,4.341])
      b.box('cement',d+.182,mid,h,v-u+.13,h<1?.396:.168,.338,buff)
    for(let w=u+.117;w<v;w+=3.431)b.box('cement',d+.194,w,1.653,.279,3.336,.264,0xccc1ab)
  }
  b.box('paint',d+.091,x,3.666,2*catonW,1.572,.283,0xd5c9b5)
  b.box('cement',d+.257,(r+l)/2,4.335,r-l,.211,.466,buff)
  p.box('rubber',.309,0,3.039,3.131,.571,.138,navy)
  p.sign(name,.387,0,3.037,3.099,.526,1)
  const lamp=0xe9b953
  for(const u of [x-1.579,x+1.579]){
    b.box('paint',d+.338,u,2.972,.322,.204,.441,iron)
    b.place(bulb,'lamp',d+.414,u,2.736,.257,.336,.263,lamp)
  }
  for(const u of [1.081,2.016]){
    b.box('paint',d+.189,u,1.249,.933,2.437,.111,0xcebea9)
    b.box('paint',d+.271,u,1.708,.296,1.157,.075,dark)
    b.box('steel',d+.324,u+.35,1.062,.092,.297,.053,silver)
  }
  b.box('rubber',(a+d)/2,(l+r)/2,3.674,r-l+.151,.312,d-a+.127,0x45403c)
  for(const u of [l,r])b.box('cement',(a+d)/2,u+Math.sign(u)*.118,1.873,.228,3.817,d-a,buff)
  b.box('cement',a-.119,(l+r)/2,1.947,r-l,3.976,.216,0xd9cbaf)
  b.box('paint',a-.183,(l+r)/2,3.864,r-l+.186,.201,.359,alloy)
  for(const u of [-8.587,-4.219,-.553,3.864,7.622])strip(b,a+.216,d-.147,u,3.466)
  for(const k of directions){
    const s=facing(b,a+.23,k*2.101,1)
    const info=plate(b,'church-brighton-map-'+k,480,644,(p,w,h)=>{
      p.fillStyle='#efe9da';p.fillRect(0,0,w,h)
      p.fillStyle='#222725';p.fillRect(0,0,w,96)
      p.font='bold 43px Arial';p.fillStyle='white';p.fillText(k>0?'Q   Brighton Local':'B   Brighton Express',28,63,w-44)
      const stops=k>0?['Prospect Park','Parkside Av','Church Av','Beverley Rd','Cortelyou Rd','Newkirk Plaza','Avenue H','Avenue J']:
        ['Atlantic Av','7 Av','Prospect Park','Church Av','Newkirk Plaza','Kings Hwy','Sheepshead Bay','Brighton Beach']
      p.fillStyle=k>0?'#dba721':'#e57125';p.fillRect(48,106,14,h-121)
      for(const [i,name] of stops.entries()){
        const y=i*63+151
        p.fillStyle='#111715';p.beginPath();p.arc(55,y-10,13,0,Math.PI*2);p.fill()
        if(name==='Church Av'){
          p.fillStyle='#bc2b19';p.fillRect(94,y-36,243,51);p.fillStyle='#fefefe'
        }
        p.font='bold 35px Arial';p.fillText(name,107,y+1,w-124)
      }
    })
    s.box('column',0,0,1.619,1.551,2.01,.194,alloy)
    s.sign(info,.111,0,1.622,1.416,1.899,1)
  }
  for(const u of [-3.86,3.497]){
    b.box('cement',87.216,u,1.699,.349,3.426,.37,buff)
    b.box('column',87.216,u,2.418,.365,.181,.391,alloy)
    b.box('paint',87.216,u,.174,.414,.362,.437,0x74583b)
    state.blocks.push(box(top,87.021,87.416,u-.197,u+.197))
  }
  shop(state,b)
}

export function churchHouses(state:Layout,b:Batch){
  run(state,b,top,()=>{
    churchShell(b)
    catonShell(state,b)
  })
  run(state,b,front,()=>churchDoor(state,b))
}
