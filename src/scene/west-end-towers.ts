import {type Batch,HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {avenue} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {member} from './outdoor-frame.ts'
import {crewDoor} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {house,pavement,cream,pine,green,silver} from './west-end-plan.ts'

// Standing clear of the running roads, the old elevated cabin above
// the Manhattan canopy and its later neighbour watch both arms of the Y.
function cabin(b:Batch,d:number,x:number,y:number,w:number,len:number,old:boolean){
  const ink=old?0x65534a:green,trim=old?0xc0ac8a:0xc8cabe
  const glass=old?0x3b4445:0x648382,skirt=exteriorSkin(b,'siding')
  const fy=y+1.774,t=y+3.161,a=d-len/2,z=d+len/2
  b.box('column',d,x,y,w+.592,.237,len+.651,pine)
  b.box('paint',d,x,y+1.577,w,3.047,len,trim)
  b.box('column',d,x,t,w+.638,.216,len+.671,ink)
  for(const s of directions){
    const edge=x+s*w/2,side=d+s*len/2
    b.sweep(skirt,a,z,[[edge+.012*s,y+.104],[edge+.012*s,y+.944]],trim,1.152)
    b.box('column',d,edge,fy,.11,1.576,len,ink)
    b.box('column',side,x,fy,w,1.569,.099,ink)
    const n=Math.ceil(len/.862),m=Math.ceil(w/.91)
    for(let i=0;i<n;i++){
      const v=a+(i+.5)*len/n
      b.box('glass',v,edge+s*.069,fy,.045,1.491,len/n-.083,glass)
      if(old&&i===1)b.box('sleeper',v,edge+s*.121,fy,.042,1.546,len/n-.048,0x755e4f)
    }
    for(let i=0;i<m;i++){
      const u=x-w/2+(i+.5)*w/m
      b.box('glass',side+s*.067,u,fy,w/m-.085,1.464,.046,glass)
    }
    for(const h of [fy-.756,fy+.366,fy+.744,t-.199]){
      b.box('column',d,edge,h,.19,.069,len+.187,ink)
      b.box('column',side,x,h,w+.139,.069,.191,ink)
    }
    for(let i=0;i<2;i++)b.box('paint',d,edge+s*.136,t+i*.084,.305,.081,len+.771,trim)
    for(const v of [a+.056,z-.056]){
      b.box('column',v,edge,fy,.182,2.969,.174,ink)
      b.pipe('steel',v-.172,v+.172,edge,y-.125,.053,silver)
    }
  }
  if(old){
    b.sweep('paint',a-.347,z+.347,[[x-w/2-.414,t+.085],[x,t+.724],[x+w/2+.414,t+.085]],0x694a3a)
    for(const s of directions)for(let j=0;j<8;j++){
      const u=x+s*(w+.798)*(.5-j/16)
      b.box('paint',d,u,t+.108+j*.079,.423,.077,len+.487,0x76594d)
    }
  }else{
    b.box('cement',d,x,t+.128,w+.513,.124,len+.578,0xa49c85)
    b.box('steel',d+.774,x+.241,t+.426,1.475,.549,1.19,0x9b9788)
    for(let i=0;i<6;i++)b.box('rubber',d+.774,x-.498,t+.243+i*.066,.018,.046,.877,0x343631)
    b.pole('steel',d-.824,x-.791,t+1.619,.044,3.284,silver)
    for(let j=0;j<4;j++)b.box('steel',d-.824,x-.791,t+2.442+j*.213,.816,.036,.039,silver)
  }
}

function yardTowers(b:Batch){
  const low=4.051
  cabin(b,10.622,8.627,low,4.845,5.568,true)
  cabin(b,-1.812,8.854,low,5.237,7.114,false)
  for(const d of [-5.022,1.37,8.131,13.138]){
    b.box('column',d,8.615,low-.316,6.451,.413,.335,green)
    b.box('column',d,10.153,(low-2.361)/2,.217,low+2.361,.314,green)
    b.box('column',d,10.149,-1.626,2.891,.382,.249,green)
    member(b,'column',b.coord(d,10.111,-.684),b.coord(d,8.256,-1.664),.181,.284,green)
    member(b,'column',b.coord(d,10.143,1.771),b.coord(d,8.124,low-.312),.168,.221,pine)
  }
  b.box('column',4.102,11.652,low-.267,1.552,.257,21.99,pine)
  b.box('sleeper',4.102,11.651,low-.086,1.515,.108,21.966,0x917767)
  for(const h of [.074,.526,1.12])b.pipe('column',-6.9,15.1,12.333,low+h,.036,green)
  for(let i=0;i<=19;i++)b.box('column',-6.846+i*1.15,12.331,low+.563,.058,1.193,.066,pine)
  for(const s of directions){
    b.box('column',4.512,8.781+s*2.424,low-.292,.191,.228,6.411,green)
    b.box('base',4.512,8.781,low-.118,4.846,.167,6.439,0x7e7362)
    for(const y of [.113,.494,1.05])b.pipe('column',1.667,7.871,8.781+s*2.42,low+y,.037,green)
    for(let i=0;i<=5;i++)b.box('column',1.681+i*1.235,8.781+s*2.42,low+.571,.074,1.19,.071,pine)
  }
  // The door through the platform screen is for employees only.
  const d=53.891
  b.box('column',d,9.456,1.271,.11,2.542,1.613,green)
  b.box('paint',d,9.386,1.224,.051,2.402,1.482,0x517567)
  b.box('steel',d-.562,9.341,1.028,.067,.073,.337,silver)
  b.face(crewDoor(b),d,9.352,1.764,.971,.368,-HALF)
  b.box('sleeper',d,14.636,-.084,10.098,.18,1.73,0x89745c)
  for(const s of directions){
    for(const h of [.16,.58,1.067])b.box('column',d+s*.812,14.53,h,9.851,.063,.06,green)
    for(let i=0;i<7;i++)b.box('column',d+s*.812,9.78+i*1.583,.471,.079,1.208,.085,pine)
  }
}

function parkwayTower(b:Batch){
  // The tower is on the south extension of the northbound island.
  // The other end keeps the equipment room on the existing deck.
  const d=-97.247,x=4.277
  b.box('cement',d,x,-.157,4.315,.32,7.113,0xa09681)
  for(const s of directions){
    b.box('column',d,x+s*1.269,-1.137,.444,1.724,7.142,pine)
    b.box('sleeper',d,x+s*1.269,-.319,.76,.143,7.297,0x675247)
  }
  cabin(b,d-.444,x,.198,3.61,5.009,false)
  b.box('column',d+2.103,x,1.377,1.199,2.319,.166,green)
  b.face(crewDoor(b),d+2.196,x,1.679,1.091,.45,Math.PI)
}

// Cast geometric relief over the Bay Parkway intersection. The plates,
// the shallow diamond panels and the fascia are outside the gallery.
function parkwaySpan(b:Batch){
  const a=-4.944,z=25.328,n=12,pitch=(z-a)/n,mid=(a+z)/2
  const sand=0xbaab94,shadow=0x8c7a64
  for(const k of directions){
    const x=k*11.736,y=7.711
    b.box('cement',mid,x,y,.374,1.678,z-a+.073,sand)
    for(const h of [-.805,-.646,.684,.836])b.box('cement',mid,x,h+y,.539,.144,z-a+.141,cream)
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*pitch
      b.box('cement',u,x+k*.193,y,.096,.942,pitch-.241,shadow)
      b.box('cement',u,x+k*.247,y,.065,.851,pitch-.329,sand)
      b.box('cement',u,x+k*.31,y,.118,.479,.479,cream,0,.785)
      for(const s of directions){
        const h=u+s*.482
        member(b,'cement',b.coord(h,x+k*.324,y+.377),b.coord(h+s*.503,x+k*.324,y),.077,.071,cream)
        member(b,'cement',b.coord(h,x+k*.324,y-.377),b.coord(h+s*.503,x+k*.324,y),.077,.071,cream)
      }
      b.box('cement',a+j*pitch,x,y,.661,1.479,.225,cream)
    }
    for(const d of [a,z]){
      b.box('cement',d,x,y,.864,1.968,.926,cream)
      b.box('cement',d,x,y-.068,.915,1.112,.584,sand)
      b.box('cement',d,x,y+1.025,.959,.135,1.079,sand)
      b.box('cement',d,x,y-1.016,.661,.232,.781,sand)
      b.box('cement',d,(x+k*8.344)/2,y-.781,3.552,.262,.648,cream)
    }
  }
}

export function westTowers(state:Layout,b:Batch){
  const p=house(state)
  if(p.id==='B23')run(state,b,avenue(p.platform),()=>yardTowers(b))
  if(p.id==='B21'){
    run(state,b,avenue(p.platform),()=>parkwayTower(b))
    run(state,b,pavement(p),()=>parkwaySpan(b))
  }
}
