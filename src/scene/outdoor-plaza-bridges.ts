// Two distinct routes off Queensboro Plaza. The north bridge enters
// the second floor of a building while the south stair turns along the
// sidewalk. Coordinates use the common platform midpoint, not a train.
import type {BayContext} from './nyc-bay.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {lowerDrop,plazaGround,plazaLayout} from './outdoor-plaza-access.ts'
import {stackLift,registerFlight,registerLevel} from './atlas-levels.ts'
import {roomFrame} from './hub-plan.ts'
import {tower} from './outdoor-plaza-tower.ts'
import {entryBoard,globePost,streetLift,streetStair} from './outdoor-vestibule.ts'
import {directions,center} from './outdoor-members.ts'
import {gateArrow} from './union-signs.ts'

const iron=0x4d675b,green=0x295746,muted=0x7b8981,stone=0xb3ad9c,white=0xe0ddd4,dark=0x242620
const roof=0x5e7063,glass=0x97b6bc

export const hallWidth=6.023
export const exits=[
  {u:14.586,v:28.014,end:13.728,w:2.79,side:1,name:'Queens Plaza South'},
  {u:40.373,v:-42.28,end:40.382,w:3.416,side:-1,name:'Queens Plaza North'}
]

function crossing(a:Axis,w:number,name:string,north:boolean){
  const arrival=axis(a.b,a.at(3.793,0,0),a.at(a.run,0,0))
  const {box,at,run,b}=arrival,t=run*.5,half=w*.5
  const high=north?2.646:2.54
  const crest=high+(north?.116:.487)
  const color=north?muted:green
  const steps=Math.round(run/2.24)
  box('cement',t,0,-.193,w+.337,.379,run+.073,stone)
  box('base',t,0,.004,w,.014,run+.113,0xa79889)
  for(const k of directions){
    const x=k*half
    box('column',t,x,-.32,.217,.562,run+.341,color)
    box('column',t,x,-.586,.31,.086,run+.343,color)
    box('cement',t,x,.539,.141,1.084,run+.263,white)
    box('paint',t,x,1.066,.198,.122,run+.269,color)
    box('paint',t,x,high-.042,.218,.174,run+.399,color)
    if(north)box('glass',t,x,center(1.083,high),.04,high-1.083,run,glass)
    for(let i=0;i<=steps;i++){
      const d=run*i/steps
      box('column',d,x,high*.5,.125,high,.146,color)
      box('column',d,x,.127,.194,.251,.212,color)
      b.rod('column',at(d,x,high-.397),at(d,x-k*.45,high+.042),.058,color,.072)
      if(north&&i<steps){
        b.rod('column',at(d,x,-.537),at(d+run/steps,x,1.079),.041,iron,.078)
        b.rod('column',at(d,x,1.079),at(d+run/steps,x,-.537),.041,iron,.078)
      }
    }
    const edge=half+.182
    // The sloping sides have a common ridge on the old south bridge.
    member(b,'paint',at(t,0,crest),at(t,k*edge,high),run+.304,.134,roof)
  }
  for(let i=0;i<=steps;i++){
    const d=run*i/steps
    for(const k of directions)member(b,'column',at(d,0,crest-.036),at(d,k*(half+.163),high-.048),.111,.136,color)
    if(i<steps){
      const t=d+run/(steps*2)
      box('steel',t,0,high-.052,.229,.139,run/steps,stone)
      box('lamp',t,0,high-.124,.144,.041,run/steps-.157,0xf8f6e4)
    }
  }
  // Glazed vestibule between the bridge and the shared fare-control room.
  const width=5.778
  a.box('cement',1.836,0,-.169,width+.271,.351,4.067,stone)
  for(const k of directions){
    a.box('paint',1.786,k*width*.5,1.296,.171,2.612,3.839,color)
    a.box('paint',3.711,k*(width+w)/4,1.303,(width-w)/2+.181,2.617,.182,color)
  }
  a.box('paint',1.871,0,2.748,width+.388,.205,4.281,iron)
  a.box('lamp',2.926,0,2.633,2.135,.073,.19,0xfff6e9)
  for(const k of directions){
    a.box('paint',.434,k*1.377,1.197,.163,2.512,.157,color)
    a.box('glass',.434,k*2.132,1.228,1.373,2.333,.072,glass)
    // Door leaves parked against the jambs.
    a.box('steel',1.074,k*1.359,.981,.124,.072,1.292,muted)
    a.box('steel',1.702,k*1.359,1.219,.082,2.312,.088,muted)
  }
  a.box('rubber',-.144,0,2.366,2.81,.498,.121,dark)
  for(const k of directions)a.box('paint',.136,k*1.364,2.456,.092,.103,.711,color)
  a.sign(gateArrow(b,name,0,true,'',[north?'Crescent St':'27 St',undefined]),-.213,0,2.366,2.189,.474,-1)
  a.sign(entryBoard(b,'Queensboro Plaza','NW7',true),-.075,0,2.366,2.297,.451,1)
}

// A separate double-pitched shelter over the first landing and canopy.
// The MTA sign is tucked directly beneath the entrance truss.
function stairRoof(a:Axis,length:number,rise:number){
  const {box,at,b,sign}=a,half=1.461,pitch=.612
  const toe=length+.543,end=.226
  const y=(d:number)=>2.757-rise*Math.max(0,Math.min(1,(d-end)/(length-end)))
  for(const k of directions){
    const x=k*half
    for(const d of [end,length*.5,length-.053]){
      box('column',d,x,y(d)-1.401,.121,2.862,.124,green)
      box('paint',d,x,y(d)-2.576,.223,.41,.198,green)
    }
    const eaves=at(toe,x,y(toe)),base=at(end,x,y(end))
    member(b,'column',base,eaves,.169,.213,green)
    for(let i=0;i<8;i++){
      const t=(i+.5)/8,u=k*t*(half+.174),p=pitch*(1-t)
      member(b,'paint',at(end,u,y(end)+p),at(toe,u,y(toe)+p),.218,.134,green)
    }
    for(const d of [end,length*.5,toe]){
      member(b,'column',at(d,0,y(d)+pitch-.042),at(d,x,y(d)-.093),.161,.195,green)
      b.rod('column',at(d,x,y(d)-.692),at(d,x-k*.57,y(d)+.069),.05,green)
    }
  }
  member(b,'lamp',at(end,0,y(end)+.109),at(toe,0,y(toe)+.109),.141,.071,0xfffce9)
  const y0=y(toe)-.273
  box('rubber',toe,0,y0,2.681,.557,.142,dark)
  sign(entryBoard(b,'Queensboro Plaza','NW7'),toe+.078,0,y0,2.632,.517,1)
  for(const s of directions)box('steel',toe,s*.928,y0+.309,.034,.842,.034,stone)
}

function southLanding(ctx:BayContext,a:Axis,u:number,v:number){
  const {h,rect,x,at}=plazaLayout(ctx),{north,f}=ctx
  const ground=plazaGround-h
  const {box}=a
  const center=-2.656,depth=2.49,door=center-depth/2,sill=center+depth/2
  box('cement',(sill+1.294)/2,0,-.197,3.16,.392,1.294-sill,stone)
  streetStair(a,1.24,11.175,0,2.704,0,ground,green)
  stairRoof(a,11.175,-ground)
  globePost(a,11.47,1.593,ground,iron)
  globePost(a,11.47,-1.598,ground,iron)
  const title=entryBoard(a.b,'Queensboro Plaza|Subway Station','NW7',true)
  streetLift(a,center,0,ground,0,'EL478',title,'Queens Plaza South',-1,true)
  const axis=roomFrame(x(v),at(u+door),plazaGround-f,north>0?0:Math.PI)
  stackLift(ctx,{axis,code:'EL478',rise:-ground,door:1.204,width:2.077,depth,
    glazed:true,through:true,startUp:true})
  const opening={...rect(u+1.24,u+11.175,v-1.352,v+1.352),ascent:-north,opening:'down' as const}
  const run=(11.175-1.24-1.354)/2
  registerFlight(ctx,opening,-lowerDrop,plazaGround-f,
    t=>.5*(Math.min(1,t/run)+Math.max(0,(t-run-1.354)/run)))
  registerLevel(ctx,-lowerDrop,[rect(u+sill+.29,u+1.254,v-1.56,v+1.171)])
  registerLevel(ctx,plazaGround-f,[rect(u-8.743,u+14.873,v-3.141,v+3.761)],
    [rect(u+door,u+sill,v-1.269,v+1.269),rect(u-.446,u+.091,v-1.686,v+1.686)])
  // West end lift tower and equipment box between the sidewalk and
  // the bridge. Ribbed cap visible from the street and lower platform.
  box('paint',center,0,3.121,2.977,.138,3.025,green)
  for(let j=0;j<6;j++)box('paint',center,0,3.217+.069*j,2.819-.319*j,.073,2.921-.34*j,iron)
  box('paint',center,1.954,.978,1.182,2.571,3.273,green)
  box('steel',center,2.038,2.241,1.362,.107,3.472,iron)
  for(let j=-2;j<=2;j++)box('paint',center+j*.636,2.557,.979,.042,2.512,.019,iron)
  for(let i=0;i<8;i++)box('steel',center+1.006,2.576,1.291+.052*i,.055,.026,.423,dark)
  box('glass',door-.719,0,ground+2.804,2.624,.063,1.459,glass)
  for(let i=-2;i<=2;i++)box('steel',door-.718,i*.623,ground+2.849,.072,.097,1.474,iron)
  box('steel',door-1.431,0,ground+2.856,2.691,.107,.086,iron)
  box('cement',2.938,0,ground-.106,7.976,.194,24.718,stone)
  box('granite',2.938,0,ground-.012,7.976,.033,24.718,0xbdb8a9)
  for(let u=-9;u<=15;u+=1.528)box('paint',u,0,ground+.006,7.954,.008,.015,0x767265)
  for(let v=-3;v<=3;v+=1.528)box('paint',2.94,v,ground+.007,.016,.009,24.724,0x7f756b)
  for(const y of [.178,.641,1.113])box('steel',0,-1.512,y,.067,.053,2.78,muted)
  for(let i=-10;i<=10;i++)box('steel',i*.136,-1.512,.549,.041,1.104,.034,muted)
  for(const k of directions){
    box('steel',-.2,k*1.443,ground/2,.298,-ground,.277,iron)
    box('cement',-.2,k*1.443,ground+.154,.648,.32,.669,stone)
  }
}

export function plazaBridges(ctx:BayContext){
  const {b}=ctx,{point,h,rect}=plazaLayout(ctx)
  for(const {u,v,end,w,side,name} of exits){
    const far=side>0?v-1.466:v
    const a=axis(b,point(u,side*hallWidth,h),point(end,far,h))
    crossing(a,w,name,side<0)
    const rooms=[rect(u-.912,u+.912,side>0?5.287:-hallWidth-3.598,side>0?hallWidth+3.598:-5.287)]
    // The older bridge is offset west by 86 cm at its far end.
    const start=side*(hallWidth+2.159),edge=w/2-.453
    for(let i=0;i<10;i++){
      const d=u+(end-u)*(i+.5)/10
      const p=start+(far-start)*i/10,q=start+(far-start)*(i+1)/10
      rooms.push(rect(d-edge,d+edge,Math.min(p,q)-.04,Math.max(p,q)+.04))
    }
    if(side>0)southLanding(ctx,axis(b,point(end,v,h),point(end+1,v,h)),end,v)
    else tower(ctx)
    registerLevel(ctx,-lowerDrop,rooms)
  }
}
