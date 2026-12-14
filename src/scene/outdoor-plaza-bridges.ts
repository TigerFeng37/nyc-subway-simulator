// Two distinct routes off Queensboro Plaza. The north bridge enters
// the second floor of a building while the south stair turns along the
// sidewalk. Coordinates use the common platform midpoint, not a train.
import type {BayContext} from './nyc-bay.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {plazaGround,plazaLayout} from './outdoor-plaza-access.ts'
import {entryBoard,globePost,streetLift,streetStair} from './outdoor-vestibule.ts'
import {directions,center} from './outdoor-members.ts'
import {gateArrow} from './union-signs.ts'

const iron=0x4d675b,green=0x295746,muted=0x7b8981,stone=0xb3ad9c,white=0xe0ddd4,dark=0x242620
const roof=0x5e7063,glass=0x97b6bc

export const hallWidth=6.023
export const exits=[
  {u:14.586,v:28.014,end:13.728,w:2.79,side:1,name:'Queens Plaza South'},
  {u:40.373,v:-44.891,end:40.382,w:3.416,side:-1,name:'Queens Plaza North'}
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
    a.box('steel',.434,k*.676,.981,1.292,.072,.128,muted)
    a.box('steel',.434,k*.058,1.219,.082,2.312,.088,muted)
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

function southLanding(a:Axis,h:number){
  const ground=plazaGround-h
  const {box}=a
  box('cement',0,0,-.197,3.16,.392,2.71,stone)
  streetStair(a,1.24,11.175,0,2.704,0,ground,green)
  stairRoof(a,11.175,-ground)
  globePost(a,11.47,1.593,ground,iron)
  globePost(a,11.47,-1.598,ground,iron)
  const title=entryBoard(a.b,'Queensboro Plaza','NW7',true)
  streetLift(a,-2.422,0,ground,0,'EL478',title,'Queens Plaza South',-1)
  for(const k of directions){
    box('steel',-.2,k*1.443,ground/2,.298,-ground,.277,iron)
    box('cement',-.2,k*1.443,ground+.154,.648,.32,.669,stone)
  }
}

function northLanding(a:Axis,h:number){
  const {box,b,sign}=a,ground=plazaGround-h
  const title=entryBoard(b,'Queensboro Plaza','NW7',true)
  // New tower entrance occupies an easement at the ground floor. Its
  // glazing and door header sit in front of the mapped commercial facade.
  box('cement',.361,-1.89,ground+.051,10.724,.164,4.931,stone)
  box('paint',.679,-3.712,-.147,6.923,.286,4.617,muted)
  box('paint',-1.016,.598,-.147,3.674,.286,1.517,muted)
  box('steel',1.802,-1.863,2.961,10.767,.416,6.043,muted)
  for(const x of [-6.924,-2.496,1.408,3.143]){
    box('paint',.048,x,center(ground,2.967),.393,2.967-ground,3.88,0x605d57)
    box('steel',-1.862,x,center(ground,2.967),.443,2.967-ground,.129,0x979692)
  }
  box('paint',3.801,0,center(ground,0),5.289,-ground,.122,muted)
  box('glass',-1.918,0,center(0,ground+3.333),4.027,-ground-3.333,.109,glass)
  box('steel',-1.996,0,ground+3.171,4.066,.108,.218,muted)
  box('steel',-1.876,0,ground+2.742,4.35,.669,.32,dark)
  sign(title,-2.063,0,ground+2.742,3.239,.625,-1)
  streetLift(a,-.268,-4.685,ground,0,'EL791X',title,'Queens Plaza North',-1)
  // Ground flight, intermediate return and enclosed upper flight.
  streetStair(a,2.714,-1.948,-1.216,1.934,ground*.5,ground,iron,1)
  box('cement',3.384,-.204,ground*.5-.112,4.121,.224,1.422,stone)
  streetStair(a,-1.209,2.714,.804,1.946,0,ground*.5,iron,1)
  box('paint',-1.931,.761,ground+1.465,1.764,2.911,.161,muted)
  box('glass',-2.027,.761,ground+1.665,1.589,1.902,.052,glass)
  for(const k of directions)box('paint',-2.092,.761+.415*k,ground+1.664,.069,1.947,.058,dark)
  box('steel',-1.97,-.217,ground+1.416,.11,2.832,.211,dark)
  for(let i=0;i<2;i++)box('lamp',-1.284,i*4.105-4.39,ground+3.397,.238,.077,1.77,0xfaf8ed)
}

export function plazaBridges(ctx:BayContext){
  const {b}=ctx,{point,h}=plazaLayout(ctx)
  for(const {u,v,end,w,side,name} of exits){
    const a=axis(b,point(u,side*hallWidth,h),point(end,v,h))
    crossing(a,w,name,side<0)
    if(side>0)southLanding(axis(b,point(end,v,h),point(end+1,v,h)),h)
    else northLanding(axis(b,point(end,v,h),point(end,v-1,h)),h)
  }
}
