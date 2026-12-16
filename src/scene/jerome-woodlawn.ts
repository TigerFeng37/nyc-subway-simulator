import type {BayContext} from './nyc-bay.ts'
import {atlasGround} from '../nyc-atlas.ts'
import {concourse,enclosedHall,paidGate,stationBooth} from './outdoor-concourse.ts'
import {entryBoard,streetStair} from './outdoor-vestibule.ts'
import {member,type Axis} from './outdoor-frame.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {gateArrow,label,plate} from './union-signs.ts'
import {green,red,iron} from './jerome-plan.ts'
import {bars,bents,vendor} from './jerome-steel.ts'
import {bainbridge,northPlans,woodlawnDrop} from './jerome-north-plan.ts'
import {playgroundGlass} from './jerome-north-art.ts'

const stone=0xc3b69e,pearl=0xe0d5bb,cap=0x51746f,casing=0x2a3939
function lettering({b}:Axis,name:string){
  return plate(b,'woodlawn-word-'+name,526,106,(p,w,h)=>{
    p.fillStyle='#111517';p.fillRect(0,0,w,h)
    label(p,name,w/2,61,72,w-37,'#fff','center')
  })
}
function frieze({b}:Axis){
  return plate(b,'woodlawn-portico-frieze',553,96,(p,w,h)=>{
    p.fillStyle='#46645b';p.fillRect(0,0,w,h)
    p.lineWidth=4;p.strokeStyle='#d39956';p.strokeRect(5,5,w-10,h-10)
    for(let i=0;i<7;i++)for(let k=0;k<4;k++){
      p.fillStyle=['#e1c284','#755740','#82a590','#d8b657'][k]
      const x=(i+.5)*w/7,y=h/2,r=33-8*k
      p.beginPath();p.moveTo(x,y-r);p.lineTo(x+r,y);p.lineTo(x,y+r);p.lineTo(x-r,y);p.fill()
    }
  })
}

function casement(a:Axis,w:number,h:number,count:number,opaque=false){
  const {box}=a
  box('column',0,0,0,w+.163,h+.17,.136,casing)
  box(opaque?'column':'glass',.094,0,0,w,h,.077,opaque?0x455056:0x657983)
  for(let i=0;i<=count;i++)box('paint',.132,w*(i/count-.5),0,.058,h,.058,casing)
  for(let i=0;i<=3;i++)box('paint',.131,0,h*(i/3-.5),w,.058,.061,casing)
  box('cement',.039,0,-h*.5-.125,w+.424,.159,.391,pearl)
}

function tower(ctx:BayContext,s:number){
  const {along,h}=concourse(ctx,woodlawnDrop)
  const ground=atlasGround('401')-h
  const foot=s>0?93.83:91.17,top=foot-7.427
  const width=4.624,center=(8.917+width/2)*s
  const back=78.523,front=foot+1.24,length=front-back
  const head=8.644
  const axis=along(back,center),{box,at,b}=axis
  const landing=top-back
  box('cement',landing/2,0,-.178,width,.361,landing+.094,stone)
  streetStair(along(top,center),0,foot-top,0,2.647,0,ground,green)
  for(const k of [-1,1]){
    const wall=k*width/2
    if(k===s){
      box('cement',length/2,wall,(head+ground)/2,.347,head-ground,length,stone)
    }else{
      box('cement',length/2,wall,ground/2,.335,-ground-.321,length,stone)
      box('cement',length/2,wall,(head+2.68)/2,.329,head-2.68,length,stone)
      box('cement',(length+landing)/2,wall,1.322,.327,2.721,length-landing,stone)
    }
    for(const d of [0,length])box('cement',d,wall,(head+ground)/2,.551,head-ground+.042,.605,pearl)
    for(let d=.43;d<length;d+=3.01)box('cement',d,wall-s*.101,3.944,.353,8.002,.171,pearl)
    member(b,'paint',at(length+.361,0,head+.429),at(length+.361,wall,head+.133),.492,.19,red)
    member(b,'paint',at(length/2,0,head+.391),at(length/2,wall,head+.081),length+.359,.163,red)
    for(let j=0;j<6;j++)box('column',length/2,wall*j/6,head+.482-j*.051,.038,.064,length+.569,red)
  }
  const span=width/2-1.061
  for(const face of [1,-1]){
    const end=face>0?front:back
    const q=along(end,center,face)
    const base=ground+2.833
    q.box('cement',0,0,(head+base)/2,width,head-base,.281,stone)
    q.box('column',0,0,head+.007,width+.319,.113,.512,cap)
    for(const k of [-1,1]){
      const x=k*(width/2-span/2)
      q.box('cement',0,x,(ground+base)/2,span,base-ground,.442,stone)
      q.box('cement',.037,x,ground+.411,span+.106,.817,.553,pearl)
      q.box('cement',.189,x,3.946,.188,6.993,.122,pearl)
      q.box('column',.374,k*1.397,base-.569,.115,1.618,.194,cap)
      member(b,'column',q.at(.392,k*1.387,base-1.309),q.at(1.335,k*1.387,base-.103),.116,.122,cap)
    }
    q.box('column',.933,0,base-.032,3.017,.105,1.389,cap)
    q.box('column',1.607,0,base-.097,3.075,.265,.112,cap)
    q.box('lamp',.772,0,base-.144,1.469,.077,.267,0xffe6b4)
    q.box('rubber',.028,0,ground+2.311,2.031,.462,.131,iron)
    q.sign(entryBoard(b,'Woodlawn','4'),.106,0,ground+2.311,2.012,.415,1)
    const high=along(end+face*.175,center,face)
    high.origin.y+=5.86
    casement(high,face>0?.711:.543,1.212,face>0?3:1,s>0)
    q.sign(frieze(q),.155,0,7.671,1.863,.336,1)
    for(let j=0;j<7;j++)q.box('steel',.19,0,1.066+.074*j,.523,.041,.121,0x514f46)
    const globe=q.at(.561,1.852,ground+2.899)
    q.box('column',.372,1.852,ground+2.684,.126,.129,.559,green)
    b.rod('lamp',globe,q.at(.561,1.852,ground+3.066),.146,0xeaeede)
    b.rod('column',q.at(.561,1.852,ground+3.066),q.at(.561,1.852,ground+3.146),.145,green)
  }
}

function windowWall(ctx:BayContext){
  const {along}=concourse(ctx,woodlawnDrop)
  const back=northPlans['401'].houses[0].end
  const wall=along(back,0)
  wall.box('cement',0,0,1.281,18.255,2.941,.374,stone)
  wall.box('cement',0,0,3.078,18.332,.828,.496,stone)
  wall.box('column',0,0,3.503,18.59,.122,.673,cap)
  wall.box('paint',-.233,0,5.332,18.155,3.641,.281,pearl)
  wall.box('column',-.233,0,7.195,18.421,.17,.92,red)
  for(let i=-23;i<=23;i++)wall.box('paint',-.076,i*.377,5.331,.026,3.561,.053,0xbeb59e)
  for(const [i,x] of [-6.576,-3.173,0,3.173,6.576].entries()){
    const w=Math.abs(x)>1&&Math.abs(x)<5?2.223:2.544
    for(const y of [1.614,5.46]){
      const q=along(back+(y>2?-.013:.237),x)
      q.origin.y+=y
      casement(q,w,1.016,w===2.544?3:2)
    }
    const window=along(back-.266,x,-1)
    window.box('column',0,0,1.558,w+.106,1.143,.219,casing)
    window.sign(playgroundGlass(ctx.b,i),.126,0,1.558,w,1.032,1)
    for(const v of [-.5,-1/6,1/6,.5])window.box('column',.133,w*v,1.557,.052,1.111,.065,casing)
    window.box('cement',.138,0,.948,w+.226,.127,.453,pearl)
  }
  for(const x of [-8.697,-4.893,4.893,8.697]){
    wall.box('cement',.162,x,1.381,.478,3.426,.316,pearl)
    wall.sign(frieze(wall),.352,x,2.777,.417,.215,1)
  }
}

function arch(a:Axis,ground:number){
  const {box,at,b}=a
  const reach=8.476,ink=0x364743
  box('column',0,0,-.409,reach*2,.238,.609,ink)
  for(const sign of [-1,1]){
    box('column',0,sign*reach,(ground-.339)/2,.346,-ground-.339,.651,ink)
    box('cement',0,sign*reach,ground+.347,.737,.699,.91,stone)
    const y=(x:number)=>-.588-1.286*x*x
    for(let i=0;i<9;i++){
      const u=i/9,v=(i+1)/9,x=sign*reach*u
      member(b,'column',at(0,x,y(u)),at(0,sign*reach*v,y(v)),.438,.199,ink)
      if(i>0)box('column',0,x,(y(u)-.447)/2,.084,-.447-y(u),.157,ink)
    }
  }
}

function newsstand(ctx:BayContext){
  const {along,out}=concourse(ctx,woodlawnDrop)
  const a=out(71.611,-6.284)
  const covers=['THE BRONX','Home','DAY GAME','North','City Lights','GARDENS','MUSIC','PARKS']
  const inks=['#174874','#9d503d','#951f2a','#18717a','#324668','#20583e','#89343f','#857841']
  const print=covers.map((title,i)=>plate(ctx.b,'woodlawn-rack-'+i,144,204,(p,w,h)=>{
    const ink=inks[i]
    p.fillStyle='#f2e5cc';p.fillRect(0,0,w,h)
    p.fillStyle=ink;p.fillRect(0,0,w,45)
    label(p,title,w/2,25,29,w-9,'#fff','center')
    p.fillStyle=['#cfbc7e','#aca491','#83b4c9','#6da5b9'][i%4];p.fillRect(8,52,w-16,99)
    p.fillStyle='#f9d56c';p.beginPath();p.arc(36+11*i,82,21,0,2*Math.PI);p.fill()
    for(let j=0;j<8;j++){
      const tower=18+(j*37+17*i)%59
      p.fillStyle=ink;p.fillRect(8+j*16,151-tower,17,tower)
      p.fillStyle='#fbda9f';for(let y=144;y>157-tower;y-=8)p.fillRect(13+j*16,y,6,4)
    }
    p.fillStyle='#59504b'
    for(let j=0;j<5;j++)p.fillRect(9,159+8*j,w-16-(j%2)*30,4)
  }))
  a.box('paint',-1.154,0,1.246,4.674,2.522,2.603,0x715f4b)
  a.box('column',.131,0,1.379,4.262,1.781,.196,iron)
  for(let j=0;j<3;j++){
    const h=.884+.419*j
    for(let i=0;i<13;i++){
      const c=[0xe5c07b,0x97372a,0xd9dedc,0x286391,0xf49741,0xbfc1ad][(i+3*j)%6]
      const x=.305*(i-6)
      a.box('paint',.261,x,h,.267,.361,.066,c)
      a.sign(print[(i*3+j)%print.length],.303,x,h,.249,.343,1)
    }
    a.box('steel',.322,0,h-.191,4.213,.041,.231,0x938979)
  }
  a.box('rubber',.207,0,2.299,4.679,.428,.336,iron)
  a.sign(lettering(a,'Newsstand'),.401,0,2.298,1.874,.345,1)
  a.box('lamp',.439,0,2.072,4.293,.052,.096,0xffe6b8)
  const rooms=out(69.318,6.852,-1)
  rooms.box('paint',-.922,0,1.273,8.215,2.688,2.263,pearl)
  for(const k of [-1,1]){
    rooms.box('column',.251,k*1.72,1.044,1.179,2.083,.145,green)
    rooms.box('steel',.337,k*1.72,1.043,1.029,2.017,.04,0xa1a196)
    rooms.box('steel',.362,k*1.72+.426,1.016,.046,.291,.049,iron)
    rooms.sign(lettering(a,k>0?'Men':'Women'),.277,k*1.72,2.304,1.457,.303,1)
  }
  vendor(along(84.117,6.98),0,0)
}

function signalTower(ctx:BayContext){
  const q=concourse(ctx,0).along(-90.213,0)
  const {at,box,b}=q
  box('cement',0,0,-.986,3.38,1.91,4.967,0x827969)
  box('column',0,0,1.329,3.172,2.677,4.686,green)
  // Narrow courses telescope toward the peak of the old hipped roof.
  for(let j=0;j<11;j++){
    const t=1-j/11
    box('paint',0,0,2.734+j*.091,3.619*t,.126,5.168*t,red)
  }
  for(const s of [-1,1]){
    box('glass',2.362*s,0,1.651,2.928,1.208,.052,0x89a0a2)
    box('glass',0,1.604*s,1.651,.052,1.208,4.283,0x89a0a2)
    for(let i=-2;i<=2;i++){
      box('paint',2.397*s,i*.689,1.638,.069,1.245,.073,pearl)
      box('paint',i*.937,1.635*s,1.644,.059,1.276,.07,pearl)
    }
    for(const k of [-1,1])member(b,'column',at(s*2.582,k*1.809,2.747),at(0,0,3.79),.066,.069,red)
  }
}

export function woodlawn(ctx:BayContext){
  const {b}=ctx,{along,out,h}=concourse(ctx,woodlawnDrop)
  const house=northPlans['401'].houses[0]
  enclosedHall(ctx,woodlawnDrop,{...house,color:green,base:pearl,pane:0x9aaeb3,
    door:[[-1,81.479,5.912],[1,81.479,5.912]],openEnd:1})
  const brick=exteriorSkin(b,'brick')
  for(const s of [-1,1]){
    const inner=out(39.224,s*4.327,s)
    inner.box(brick,0,0,1.352,45.834,2.692,.176,0xded3b8)
    for(let i=0;i<12;i++){
      const d=18.726+i*3.667
      const q=out(d,s*4.206,-s)
      q.box('column',0,0,1.682,2.634,1.239,.078,casing)
      q.box('glass',.059,0,1.682,2.446,1.065,.048,0x657f84)
      for(const k of [-1,0,1])q.box('steel',.117,k*.792,1.664,.056,1.11,.064,pearl)
      q.box('cement',.134,0,1.051,2.709,.122,.398,stone)
      if(i%4===2)q.sign(gateArrow(b,bainbridge,s,false),.182,0,1.67,2.428,.454,1)
    }
    const trim=out(70.285,s*8.776,s)
    trim.box(brick,0,0,.397,16.171,.781,.178,0xe1d5b7)
    tower(ctx,s)
    bars(along(79.088,s*6.906),3.889)
  }
  bents(ctx,[18.851,33.462,46.379,59.216],6.263,8.962)
  for(const d of [71.336,78.882,86.136])arch(along(d,0),atlasGround(ctx.id)-h)
  paidGate(along(79.091,0),9.837,5,bainbridge,'4',gateArrow(b,bainbridge,0,false))
  stationBooth(along(77.783,-5.644),0,0,green)
  newsstand(ctx)
  windowWall(ctx)
  signalTower(ctx)
}
