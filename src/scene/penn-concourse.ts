// Wall returns in the paid area. Dimensions are fitted to the available
// stair landings. The two station maps describe only the three subway
// platforms at this entrance, with connections outside fare control.
import {drawBullet,routeColor} from '../nyc-brand.ts'
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {type Layout,type Room} from './hub-plan.ts'
import {box,line,wall,type XY} from './hub-room.ts'
import {label,plate} from './union-signs.ts'
import {accessibility,dot} from './nyc-sign-graphics.ts'
import {porcelain} from './bmt-ceramic.ts'
import {pennGarden} from './penn-mosaics.ts'

const trim=0x575954,brushed=0xa3a094

function guide(b:Batch,seventh:boolean){
  const service=seventh?'123':'ACE'
  return plate(b,'penn-guide-'+service,1050,720,(p,w,h)=>{
    const ink='#21252c',paper='#fbf8f0',color=routeColor(service[0])
    const bar=(x:number,y:number,a:number,z:number,c:string)=>{
      p.fillStyle=c;p.fillRect(x,y,a,z)
    }
    const text=(s:string,x:number,y:number,size:number,width:number,c=ink)=>
      label(p,s,x,y,size,width,c)
    bar(0,0,w,h,paper)
    bar(0,0,w,102,ink)
    text('34 St–Penn Station',28,49,61,719,'#fff')
    for(const [i,s] of [...service].entries())drawBullet(p,s,809+79*i,51,34)
    text(seventh?'7 Avenue':'8 Avenue',31,146,36,411)
    text('Station connections',615,146,36,421)
    bar(32,174,986,4,ink)
    // North is up. The through corridor to the 33 St A control
    // reaches the island without a paid entrance from C or E.
    const streets=seventh?['34 St','33 St','32 St']:['35 St','34 St','33 St']
    const local=seventh?'1':'CE',fast=seventh?'23':'A'
    for(const x of [145,472,253,364])bar(x,222,10,336,'#776e64')
    for(const x of [106,309,519]){
      bar(x-26,224,52,333,'#c7c6bc')
      for(const [i,s] of [...(x===309?fast:local)].entries())drawBullet(p,s,x,242+i*46,20)
      accessibility(p,x,375,19)
    }
    for(const [i,name] of streets.entries()){
      const y=307+i*93
      const x=!seventh&&i===2?309:106
      bar(x,y,519-x,10,color)
      for(const u of x===106?[106,309,519]:[309]){
        dot(p,u,y+5,11,ink);dot(p,u,y+5,6,paper)
      }
      text(name,619,y+3,31,96)
    }
    if(!seventh)bar(465,400,10,100,color)
    for(const [i,s] of (seventh?['All platforms','All platforms','All platforms']:
      ['All platforms','All platforms','Express only']).entries())text(s,748,312+i*93,29,265)
    text('Downtown',24,590,29,155)
    text('Express',252,590,29,125)
    text('Uptown',461,590,29,111)
    bar(32,624,986,2,ink)
    accessibility(p,55,671,23)
    text('Elevators via '+streets[1],96,674,33,426)
    text('Exit for LIRR, NJ Transit & Amtrak',540,674,28,478)
  })
}

function casework(b:Batch,d:number,x:number,s:number,seventh:boolean){
  b.box('column',d,x+s*.051,1.381,.09,1.464,2.094,0x303334)
  b.box('steel',d,x+s*.098,1.381,.035,1.415,2.032,brushed)
  b.face(guide(b,seventh),d,x+s*.12,1.381,1.948,1.335,s*HALF)
  for(const k of [-1,1])for(const y of [.735,2.036])
    b.box('steel',d+k*.999,x+s*.125,y,.019,.054,.028,trim)
  b.box('column',d,x+s*.114,2.162,.176,.064,2.051,trim)
  b.box('light',d,x+s*.156,2.12,.075,.023,1.975,0xf2eedc)
}

function door(b:Batch,d:number,x:number,s:number){
  const u=x+s*.053
  b.box('column',d,u,1.093,.107,2.186,1.216,0x474640)
  b.box('steel',d,u+s*.064,1.061,.046,2.122,1.098,0x7c827f)
  for(const h of [.293,.411,.529,.647,.765])
    b.box('column',d,u+s*.089,h,.03,.042,.719,trim)
  b.box('steel',d,u+s*.119,1.068,.072,.461,.088,brushed)
  b.box('chrome',d+.337,u+s*.119,1.067,.094,.044,.177,0xa6a49f)
  for(const h of [.228,1.034,1.974])
    b.box('steel',d-.562,u+s*.111,h,.061,.104,.038,brushed)
  const key=plate(b,'penn-staff',480,160,(p,w,h)=>{
    p.fillStyle='#17191d';p.fillRect(0,0,w,h)
    p.fillStyle='#c32a30';p.fillRect(0,0,w,77)
    label(p,'No Entry',w/2,41,62,w-25,'#fff','center')
    label(p,'Employees Only',w/2,120,52,w-34,'#fff','center')
  })
  b.face(key,d,u+s*.096,1.633,.644,.215,s*HALF)
}

// The glazed corner meets the perpendicular wall without a full bay
// of wasted floor. Use the very same diagonal for the walker's limit.
function bevel(state:Layout,b:Batch,q:Room,y:number,west:number,south:number,band:number){
  const {r,z,axis}=q
  const len=Math.hypot(r-west,z-south)
  const u=(z-south)/len,v=(r-west)/len
  state.blocks.push({...box(axis,south,z,west,r),boundary:[[u,v,u*west+v*z]]})
  const a:XY=[west,z],end:XY=[r,south]
  wall(state,b,a,end,axis.h,y,band)
  line(state,b,a,end,axis.h,w=>{
    // Sightline to the express platform through the bend. Small black
    // plaques remain level rather than following a world-space curve.
    casework(b,w*.45,0,1,state.main.id==='128')
    if(w>11)door(b,w*.791,0,1)
    for(let d=.169;d<w;d+=3.048){
      b.box('column',d,.051,y*.5,.085,y,.094,trim)
      b.box('steel',d,.064,.124,.117,.248,.169,0x5e5851)
    }
  })
}

function serviceRoom(state:Layout,b:Batch,q:Room,y:number,band:number,side:number,
                     end:number,width:number,depth:number,info=false){
  const {l,r,a,z,axis}=q
  const u=side<0?l:r,v=end<0?a:z
  const x=u-side*width,d=v-end*depth
  const block=box(axis,d,v,u,x)
  state.blocks.push(block)
  b.box('cement',(v+d)/2,(u+x)/2,y/2,width-.025,y-.016,depth-.025,0x716f68)
  wall(state,b,[x,v],[x,d],axis.h,y,band)
  wall(state,b,[x,d],[u,d],axis.h,y,band)
  const sign=-side
  if(info)casework(b,(v+d)/2,x,sign,state.main.id==='128')
  else door(b,v-end*2.122,x,sign)
  b.box('steel',d,x,y/2,.088,y,.086,brushed)
  b.box('base',d,x,.133,.138,.266,.138,trim)
  // Inset ventilation bank with metal sill.
  const span=Math.min(2.071,width-1.149)
  b.box('column',d-end*.031,(u+x)/2,1.637,span,1.025,.096,0x444747)
  for(let i=0;i<9;i++)
    b.box('steel',d-end*.092,(u+x)/2,1.194+.111*i,span-.115,.046,.084,0x817d75)
}

export function hallReturns(state:Layout,b:Batch,q:Room,y:number,seventh:boolean){
  const {l,r,a,z}=q
  const band=seventh?0x57766a:0x87262e
  const core=(s:number,t:number,w:number,d:number,map=false)=>serviceRoom(state,b,q,y,band,s,t,w,d,map)
  if(r-l>30){
    if(seventh){
      core(-1,-1,8.464,6.738,true)
      bevel(state,b,q,y,2.436,14.485,band)
      // Glazed screen south of the foot of the express stair.
      const x=2.855,d=-3.74,len=10.212
      state.blocks.push(box(q.axis,d-len/2,d+len/2,x-.088,x+.088))
      b.box('glass',d,x,1.478,.056,2.292,len,0xa4b9b6)
      for(const h of [.16,2.59])b.box('steel',d,x,h,.117,.315,len,trim)
      for(let i=-3;i<=3;i++)b.box('steel',d+i*1.692,x,y/2,.121,y,.061,brushed)
      for(const h of [.967,1.436])b.box('paint',d,x,h,.063,.044,len,0xeae5cd)
    }else{
      core(-1,-1,10.318,8.347)
      core(-1,1,8.755,5.928,true)
      pennGarden(state,b,q,y)
      const v=a+6.319
      line(state,b,[16.437,v],[r,v],q.axis.h,w=>casework(b,w/2,0,-1,false))
    }
  }else if(!seventh&&a< -77){
    // South control N067. The north arm on the east is the only paid
    // corridor toward 34 St, clear of the two opposite-facing wells.
    core(-1,1,6.069,11.628,true)
    core(1,-1,2.509,8.119)
    casework(b,-67.414,r,-1,seventh)
  }else if(z-a<6&&r-l<6){
    for(const side of [-1,1]){
      const d=side<0?a:z
      // Tiled framing at the short end of each 32/34/35 St crossing.
      for(const x of [l+.075,r-.075]){
        b.sweep(porcelain(b),d-.079,d+.079,[[x-.058,0],[x-.058,y],[x+.058,y],[x+.058,0]],0xf1eee1,1.8288)
        b.box('steel',d,x,.135,.167,.27,.197,trim)
      }
    }
  }
}

// Local entrance pockets. Put wayfinding inside the room as well as on
// the running platform so the signs can be read from the landing.
export function localCabinets(b:Batch,a:number,z:number,x:number,k:number,y:number,seventh:boolean){
  const d=seventh?z-2.439:a+2.739
  casework(b,d,x,-k,seventh)
  if(z-a>23)door(b,seventh?a+1.889:z-1.913,x,-k)
  for(const h of [y-.182,y-.287])b.pipe('steel',a,z,x-k*.179,h,.046,0x7d776d)
}
