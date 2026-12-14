// The upper paid area has ceramic end walls, a dark stone base, and
// a glazed connection to One Vanderbilt above the passage to Lexington.
import {HALF,PI} from './geometry.ts'
import {ceramic} from './irt-surfaces.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {exitSign,gateArrow,plate} from './union-signs.ts'
import {arrow,center,lines,panel as enamel} from './nyc-sign-graphics.ts'
import {poster} from './shuttle-arcade.ts'
import {charcoal,ivory,panel,screen,steel,wall} from './shuttle-finish.ts'
import type {Hall} from './shuttle-plan.ts'

// Repeat the square field at the same scale as the return walls.
function upperFinish(h:Hall,u:number,s:number,l:number,r:number,top:number,roof:number){
  const {b,d,x,dir}=h
  const n=Math.round((r-l)/1.2192),step=(r-l)/n,ht=(roof-top-.192)/2
  const key=ceramic(b,'square'),mid=x((l+r)/2)
  b.box('column',d(u+s*.079),mid,top+.102,r-l,.204,.041,charcoal)
  for(let i=0;i<n;i++)for(let k=0;k<2;k++){
    b.face(key,d(u+s*.07),x(l+(i+.5)*step),top+.192+(k+.5)*ht,step,ht,
      dir*s<0?0:PI,k?0xd4cebe:ivory)
  }
}

function cableRun(h:Hall,from:number,to:number,v:number,roof:number){
  const {b,d,x,span}=h
  for(let j=0;j<4;j++){
    const axis=x(v+(j-1.5)*.075)
    b.pipe('column',...span(from,to),axis,roof-.113,.032,j===0?0x746d64:0xaeaba5)
    for(let u=from+.23;u<to;u+=3.048){
      b.pipe('steel',...span(u-.038,u+.038),axis,roof-.113,.039,steel)
    }
  }
  for(let u=from+.691;u<to;u+=1.524){
    b.box('steel',d(u),x(v),roof-.153,.389,.033,.056,steel)
    for(const s of [-1,1])b.box('column',d(u),x(v+s*.174),roof-.08,.025,.154,.043,charcoal)
  }
}

function gateLintel(h:Hall,from:number,to:number,v:number,roof:number){
  const {b,d,x}=h
  // Trim the joint between the two ceiling finishes.
  b.box('column',d((from+to)/2),x(v),roof-.049,.362,.105,to-from,0x878376)
  b.box('steel',d((from+to)/2),x(v),roof-.104,.381,.019,to-from,steel)
}

export function madisonLobby(h:Hall,stop:number,top:number,roof:number){
  const {b,d,x}=h
  upperFinish(h,stop,1,-4.053,4.075,top,roof)
  gateLintel(h,stop,-40.133,-4.102,roof)
  cableRun(h,stop,-31.58,3.516,roof)
  // Sales and equipment housings face the fare line. Keep their handles
  // and kick plates inside the wall setback at the end of the landing.
  b.box('column',d(-45.11),x(4.048),top+.114,.059,.228,9.88,charcoal)
  b.box('paint',d(stop+.095),x(1.843),top+1.115,2.065,2.228,.046,charcoal)
  for(const i of [-1,1]){
    const edge=1.843+i*.486
    b.box('steel',d(stop+.125),x(edge),top+1.105,.957,2.16,.057,0x98988e)
    b.box('rubber',d(stop+.156),x(1.843+i*.114),top+1.122,.122,.329,.019,charcoal)
    b.box('chrome',d(stop+.195),x(1.843+i*.126),top+1.12,.039,.238,.063,steel)
    for(let j=0;j<8;j++)b.box('rubber',d(stop+.158),x(edge),top+.173+j*.028,.653,.013,.012,0x383732)
    panel(h,-44.796+i*.886,3.995,-1,screen(b,i<0?0:3),.96,1.704,top-h.f+1.335)
  }
  b.box('steel',d(stop+.112),x(-1.499),top+1.334,2.702,1.608,.066,steel)
  flushPanel(b,poster(b,1),d(stop+.112),x(-1.499),top+1.334,2.633,1.536,h.dir*.038)
}

export function vanderbiltLobby(h:Hall,head:number,top:number,roof:number){
  const {b,d,x,dir,span}=h
  upperFinish(h,70.162,-1,-8.252,8.233,top,roof)
  gateLintel(h,head,69.98,8.258,roof)
  const door=65.946,side=-8.251
  const jamb=1.219
  for(const [a,z] of [[head,door-jamb],[door+jamb,70.162]]){
    wall(h,a,z,side,top,roof)
    b.box('column',d((a+z)/2),x(side+.018),top+.102,.044,.204,z-a,charcoal)
  }
  wall(h,door-jamb,door+jamb,side,top+2.168,roof)
  // A lit recess behind the pair of bronze doors remains visible through
  // their upper and lower glass. The two door leaves have separate closers.
  const bronze=0x46372a
  // From the landing, the tiled corridor turns east behind the glass.
  // The unmodeled remainder of the passage is out of view around the turn.
  const [a,z]=span(door-jamb,69.88),rear=side-3.47
  wall(h,door-jamb,69.88,rear,top,roof)
  for(const k of [roof,top]){
    b.sweep('cement',a,z,[[x(side),k],[x(rear),k]],k===top?0x968772:ivory)
  }
  b.box('lamp',d(67.22),x(rear+1.06),roof-.141,.247,.054,4.881,0xffefce)
  b.box('column',d(67.22),x(rear+.036),top+.119,.081,.238,5.346,bronze)
  b.box('base',d(69.863),x((rear+side)*.5),top+1.453,3.48,2.924,.107,0xbca88c)
  const connection=plate(b,'shuttle-vanderbilt-terminal',1664,218,enamel((p,w)=>{
    lines(p,['Grand Central Terminal','Metro-North, LIRR'],.5,w-12)
    arrow(p,w-5.43,center,5,1)
  }))
  panel(h,door+.175,rear+.069,1,connection,2.641,.346,top-h.f+1.908)
  for(const i of [-1,1]){
    const edge=d(door+i*jamb)
    const length=i<0?3.475:.821
    b.box('base',edge,x(side-length/2),top+1.453,length,2.924,.057,0xbca88c)
    b.box('paint',edge,x(side+.051),top+1.104,.143,2.208,.133,bronze)
    const leaf=d(door+i*.584)
    b.box('glass',leaf,x(side+.047),top+1.173,.022,1.949,1.069,0xb6d7e3)
    for(const [height,thickness] of [[.143,.271],[.982,.139],[2.087,.174]]){
      b.box('paint',leaf,x(side+.065),top+height,.13,thickness,1.171,bronze)
    }
    b.box('paint',d(door+i*.058),x(side+.066),top+1.083,.129,2.163,.106,bronze)
    b.box('steel',leaf,x(side+.135),top+.102,.019,.175,1.065,steel)
    b.box('steel',d(door+i*.836),x(side+.147),top+2.062,.096,.075,.503,steel)
    for(const k of [-1,1])b.box('steel',d(door+i*.577+k*.415),x(side+.162),top+.978,.092,.087,.071,steel)
    b.box('chrome',leaf,x(side+.212),top+.978,.042,.066,.913,steel)
  }
  const key=exitSign(b,'One Vanderbilt',8)
  b.box('column',d(door),x(side+.055),top+2.361,.132,.362,2.57,charcoal)
  b.face(key,d(door),x(side+.126),top+2.361,2.438,.346,dir*HALF)
  cableRun(h,head,70.041,-6.664,roof)
  cableRun(h,head,70.041,1.051,roof)
  for(const s of [-1,1]){
    const post=x(s*4.85)
    b.box('stone',d(61.054),post,top+.137,.632,.274,.599,0x5b554f)
    for(const k of [-1,1]){
      const plane=post+k*.291
      b.sweep(ceramic(b,'square'),...span(60.779,61.329),[[plane,top+.241],[plane,roof]],ivory,1.2192)
      b.box('steel',d(61.054+k*.278),post,top+1.506,.586,2.451,.018,0xada79b)
      for(let i=0;i<4;i++)b.face(ceramic(b,'square'),d(61.054+k*.29),post,
        top+.269+(i+.5)*.62,.541,.622,k*dir>0?PI:0,ivory)
    }
    const service=gateArrow(b,s<0?'One Vanderbilt|Grand Central Terminal':'42 Street & Vanderbilt Av',s,false)
    const v=x(s*1.266)
    b.box('rubber',d(70.058),v,top+2.297,2.464,.374,.071,charcoal)
    flushPanel(b,service,d(70.058),v,top+2.297,2.438,.346,-dir*.041)
    const print=x(s*4.539)
    b.box('steel',d(70.043),print,top+1.411,2.447,1.458,.097,steel)
    flushPanel(b,poster(b,s>0?0:2),d(70.043),print,top+1.411,2.359,1.376,-dir*.054)
  }
}
