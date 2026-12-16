import {wallHelpPoint} from './nyc-help-points.ts'
import {transferArcade} from './shuttle-arcade.ts'
import {madisonLobby,vanderbiltLobby} from './shuttle-mezzanine.ts'
import {fareControl} from './fare-control.ts'
import {exitSign,label,plate,gateArrow} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {cross,legend,ticker} from './shuttle-signs.ts'
import {charcoal,faceWall,ivory,iron,lightRun,panel,pavement,screen,steel,wall} from './shuttle-finish.ts'
import {eastHall,landingHeight,madison,vanderbilt,pitch,type Hall} from './shuttle-plan.ts'
import {steps} from './shuttle-access.ts'

function storage(h:Hall){
  const {b,d,x,f,y,span}=h
  // The extension of track 4 runs alongside a bank of gray lockers
  // and the lower wall of the new Madison Avenue staircase.
  wall(h,-58.19,-39.61,-.021)
  b.sweep('column',...span(-58.19,-39.61),[[x(-.047),f],[x(-.047),f+.265]],0x50483f)
  for(let i=0;i<9;i++){
    const u=-56.81+1.831*i,height=i%3===1?1.449:2.162
    b.box('column',d(u),x(-.671),f+height/2,1.22,height,1.802,i%3===1?0x746454:0x736e65)
    for(const s of [-1,1]){
      const p=d(u+s*.426)
      b.box('paint',p,x(-1.302),f+height/2,.064,height-.064,.827,0x918b80)
      b.box('steel',d(u+s*.092),x(-1.356),f+.96,.064,.189,.052,steel)
      for(let j=0;j<4;j++)b.box('rubber',p,x(-1.336),f+height-.127-j*.047,.028,.014,.492,0x483e34)
    }
  }
  b.box('column',d(-48.9),x(4.134),(f+y)/2,8.4,y-f,18.73,0x8a7c69)
  faceWall(h,-39.563,-.02,8.437)
  for(const off of [-.15,0,.15])b.pipe('rubber',d(-58.17),d(-39.53),x(-1.784+off),y-.463,.056,0x453832)
  b.box('rubber',d(-58.162),x(-4.231),f+1.576,8.235,3.236,.145,0x332f2b)
  faceWall(h,-58.16,.01,8.42,.029,y,0x5c5046)
  b.box('paint',d(-58.027),x(-4.443),f+1.093,1.01,2.191,.093,0x5f5951)
  b.box('steel',d(-57.963),x(-4.044),f+1.08,.07,.188,.071,steel)
}

export function madisonHall(h:Hall){
  const {b,d,x,f,y,dir,span}=h
  const top=f+landingHeight,roof=top+2.819
  storage(h)
  steps(h,madison,landingHeight)
  const stop=-50.083
  for(const s of [-1,1]){
    const v=s*3.076
    wall(h,-39.423,-31.665,v,f,top+.467)
    b.box('base',d(-35.52),x(v),f+1.862,.086,3.73,7.76,ivory)
    b.box('paint',d(-35.52),x(v+s*.051),f+.135,.03,.256,7.718,charcoal)
    wallHelpPoint(h,d(-35.52),x(v+s*.043),-s*dir)
    wall(h,-40.351,-31.47,v,top+.413,roof)
    b.box('column',d(-35.38),x(v),top+.484,.196,.207,7.755,iron)
    wall(h,-40.133,-39.347,s*4.079,top,roof)
  }
  pavement(h,stop,madison.head,-4.11,4.11,0xb5ac9e,top)
  b.sweep('base',...span(stop,-31.344),[[x(-4.203),roof,1.28],[x(0),roof,1.79],[x(4.203),roof,1.28]],0xede8e0)
  faceWall(h,stop,-4.102,4.108,top,roof)
  madisonLobby(h,stop,top,roof)
  wall(h,stop,-40.133,4.073,top,roof)
  faceWall(h,-31.477,-3.136,3.136,top,roof)
  const [a,z]=span(stop,-40.133)
  fareControl({...h,f:top,y:roof},{a,z,x:x(-4.061),s:dir,street:'42 St & Madison Av',upper:true})
  for(const s of [-1,1])lightRun(h,stop,-31.54,s*1.785,roof-.13,0xfff8df)
  cross(h,-30.714,0,3.338,legend(b,'east'),legend(b,'madison'),y-.161)
  cross(h,-40.581,0,3.126,legend(b,'shuttle'),exitSign(b,'42 St & Madison Av'),roof-.14,top)
}

function staffOffice(h:Hall){
  const {b,d,x,f,y,dir}=h
  const v=6.815,foot=10.445,count=13
  for(let i=0;i<count;i++){
    const u=foot+.266*(i+.5),level=f+(i+1)*.175
    b.box('cement',d(u),x(v),level-.116,1.631,.236,.273,0x615c55)
    b.box('paint',d(u-.118),x(v),level-.015,1.613,.037,.046,i===0?0xf3b842:steel)
  }
  for(const s of [-1,1]){
    const edge=x(v+.741*s)
    for(const k of [0,6,12])b.pole('steel',d(foot+.14+.266*k),edge,f+.615+k*.175,.028,1.071,steel)
    for(const high of [.524,.968])b.rod('chrome',b.coord(d(foot+.06),edge,f+high+.15),
      b.coord(d(foot+3.409),edge,f+2.316+high),.029,steel)
  }
  b.box('cement',d(foot+4.732),x(v),f+2.196,1.86,.205,2.613,0x7c756e)
  b.box('base',d(foot+5.914),x(v),f+2.946,1.793,1.376,.11,ivory)
  b.box('column',d(foot+5.893),x(v),f+1.306,.365,2.614,.383,0xd3cabb)
  b.box('paint',d(foot+5.893),x(v),f+.18,.391,.36,.41,0x9e3f33)
  const key=plate(b,'shuttle-t2-office',559,203,(p,w,h)=>{
    p.fillStyle='#e3dcca';p.fillRect(0,0,w,h)
    label(p,'T–2',282,53,72,407,'#302929','center')
    label(p,'FIELD OFFICE',282,149,57,512,'#292723','center')
  })
  flushPanel(b,key,d(foot+5.914),x(v),y-.523,1.297,.481,-dir*.063)
  h.block(foot,foot+6.149,v-.933,v+.933)
  const caution=gateArrow(b,'Vanderbilt Av',0,true,'4567')
  cross(h,8.476,5.115,2.369,caution,legend(b,'shuttle'),y-.264,f,.503)
}

export function grandSigns(h:Hall){
  const {b}=h
  const east=legend(b,'east'),west=legend(b,'madison')
  for(const u of [6.341,31.741])cross(h,u,0,2.1336,east,west)
  for(const [u,v] of [[-48.066,-4.53],[-12.087,-4.527],[15.993,0],[39.917,0]])ticker(h,u,v)
  staffOffice(h)
}

function glass(h:Hall,u:number,l:number,t:number,top:number){
  const {b,d,x}=h
  const v=x((l+t)/2),w=t-l
  b.box('glass',d(u),v,top+.56,w,1.112,.031,0xb4c6c9)
  for(const k of [.051,.218,1.089])b.box('chrome',d(u),v,top+k,w,.052,.067,0x979c9c)
  const n=Math.ceil(w/1.19)
  for(let i=0;i<=n;i++)b.box('steel',d(u),x(l+i*w/n),top+.541,.054,1.091,.061,steel)
}

export function vanderbiltHall(h:Hall){
  const {b,d,x,f,y,dir,span,end}=h
  const top=f+landingHeight,roof=top+2.932
  const head=vanderbilt[0].head
  pavement(h,end,60.54,-8.426,8.426,0xc6b5a0)
  pavement(h,60.54,74.311,-11.799,8.426,0xbfae98)
  pavement(h,head,70.21,-8.279,8.279,0xc6b8a7,top)
  b.sweep('base',...span(head,70.21),[[x(-8.281),top-.234],[x(8.281),top-.234]],0xcac2b2)
  b.sweep('base',...span(45.52,70.21),[[x(-8.33),roof,1.25],[x(0),roof,1.84],[x(8.33),roof,1.25]],0xe9e4d6)
  for(const flight of vanderbilt){
    steps(h,flight,landingHeight,true)
    const v=flight.v
    const sign=Math.sign(v)
    for(const [k,z] of [[.111,.211],[1.031,.046]]){
      b.box('paint',d(52.009),x(v+sign*2.014),f+1.819+k,.076,z,8.662,iron,0,dir*.438)
    }
    b.box('column',d(61.054),x(v),f+3.157,.574,6.323,.536,0xddd3c3)
    b.box('base',d(61.054),x(v),f+.158,.633,.316,.588,0x863a34)
    h.box(61.054,v,.56,.58)
    wall(h,45.562,head,sign*8.21,top,roof)
    lightRun(h,45.792,70.116,sign*7.137,roof-.242)
    for(let u=46.814;u<70;u+=pitch){
      b.box('column',d(u),x(sign*3.929),roof-.101,8.45,.164,.185,0x857d72)
      const lamp=u+(Math.abs(u-61.054)<.65?-.205:.205)
      b.box('lamp',d(lamp),x(sign*3.929),roof-.242,3.169,.081,.168,0xffefd2)
    }
    cross(h,46.903,v,3.158,exitSign(b,'Vanderbilt Av & Park Av'),legend(b,'shuttle'),roof-.262,f+.311)
  }
  glass(h,head,-2.843,2.843,top)
  for(const s of [-1,1])glass(h,head,s<0?-8.211:6.824,s<0?-6.824:8.211,top)
  faceWall(h,45.697,-8.218,8.218,top,roof,0xb9ae9f)
  faceWall(h,70.162,-8.277,8.277,top,roof)
  const [a,z]=span(head,69.98)
  fareControl({...h,f:top,y:roof},{a,z,x:x(8.236),s:-dir,street:'42 St & Vanderbilt Av',upper:true})
  vanderbiltLobby(h,head,top,roof)
  for(const v of [-4.796,4.796]){
    cross(h,57.281,v,3.419,legend(b,'vanderbilt'),legend(b,'shuttle'),roof-.162,top)
  }
  const routes=legend(b,'transfer')
  cross(h,54.873,0,4.011,routes,legend(b,'shuttle'),roof-.159,f+.492)
  for(const v of [-7.54,0,7.54])lightRun(h,head,70.096,v,top-.33)
  const [m,n]=span(61.029,73.585)
  fareControl(h,{a:m,z:n,x:x(-11.776),s:dir,street:'One Vanderbilt',lift:'EL607X'})
  wall(h,60.513,74.251,8.377)
  faceWall(h,74.175,4.96,8.396)
  faceWall(h,74.175,-11.808,-4.96)
  faceWall(h,60.569,-11.806,-8.412)
  b.sweep('cement',...span(60.519,74.312),[[x(-11.825),y-.173],[x(-8.268),y-.173]],0xc1baae)
}

export function lexPassage(h:Hall){
  const {b,d,x,f,y,span}=h
  pavement(h,74.31,eastHall,-5.101,5.101,0xc8b8a1)
  b.sweep('liner',...span(70.165,eastHall),[[x(-8.406),y-.195],[x(8.406),y-.195]],0x9f9480)
  for(const s of [-1,1]){
    wall(h,74.113,eastHall,s*5.044,f,y-.176)
    lightRun(h,70.215,eastHall,s*2.424,y-.482)
    for(let j=0;j<6;j++){
      const u=75.31+j*2.34
      panel(h,u,4.938*s,-s,screen(b,(j+2)%4),1.029,1.818)
    }
  }
  for(let j=0;j<4;j++){
    const u=74.465+j*pitch
    b.box('column',d(u),x(0),y-.294,10.108,.183,.143,ivory)
    if(j===3)continue  // next support is the tiled pier at the transfer
    b.box('paint',d(u),x(0),f+1.593,.356,3.207,.354,0x756952)
    b.box('steel',d(u),x(0),f+.184,.414,.364,.408,steel)
    h.box(u,0,.412)
  }
  cross(h,70.84,0,4.213,legend(b,'transfer'),legend(b,'shuttle'),y-.4)
  transferArcade(h)
}
