import type {BayContext,Rect} from './nyc-bay.ts'
import {concourse,enclosedHall,stationBooth,type Hall} from './outdoor-concourse.ts'
import {entryBoard,gateLine,streetLift} from './outdoor-vestibule.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {bents,bars,vendor,stairs} from './jerome-steel.ts'
import {surround} from './jerome-mosholu.ts'
import {controlEntry,gateArrow,plate,label} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import {moss,timber,metal,iron} from './pelham-el-plan.ts'
import {big,belowHoles,cars,circle,doubleStairs} from './pelham-access.ts'
import {sunrise,directions} from './pelham-glass.ts'
import {pelhamBay} from './pelham-terminal.ts'

const glass=0x9fc6c8
type Lift=ReturnType<typeof cars>[number]
function tower(ctx:BayContext,car:Lift){
  const {b,id}=ctx,{drop,exit}=big[id]
  const {code,base,cap,s,k,d,x,third}=car
  const a=concourse(ctx,0).along(d,x)
  if(cap){
    streetLift(a,0,0,-base,-cap,code,entryBoard(b,id==='601'?'Pelham Bay Park':'Westchester Square','6',true),exit,k,true)
    a.box('cement',3.52,0,-base-.112,4.154,.217,5.04,0xb6aca6)
    a.box('glass',2.657,0,-base+2.867,3.647,.124,2.761,glass)
    for(const u of [-1,1]){
      a.box('steel',2.691,u*1.788,-base+2.859,.09,.16,2.784,moss)
      a.box('steel',3.978,u*1.78,-base+1.403,.106,2.906,.142,moss)
    }
    return
  }
  const board=wayfinding(b,s>0?'Pelham Bay Park':'Manhattan','6',code)
  for(const j of [-1,1]){
    if(third)surround(a,j,-base,-drop,j===k?board:undefined)
    surround(a,j,-drop,0,j===(third?-k:k)?board:undefined)
    surround(a,j,0,2.922,j===-k?gateArrow(b,third?exit:'Mezzanine',0,true):undefined)
    a.box('glass',0,j*1.21,(2.944-base)/2,.094,base+2.944,2.47,glass)
    a.box('steel',0,j*1.218,(2.944-base)/2,.142,base+2.944,.114,metal)
    for(const t of [-1,1])a.box('column',t*1.21,j*1.212,(2.944-base)/2,.16,base+2.944,.129,moss)
    for(let h=.017;h<2.931+base;h+=1.234)a.box('steel',0,j*1.223,h-base,.099,.094,2.455,metal)
    a.box('rubber',0,j*1.286,3.055,.187,.384,2.663,iron)
    for(let i=0;i<5;i++)a.box('steel',0,j*1.371,2.891+i*.072,.063,.042,2.559,metal)
  }
  a.box('steel',0,0,3.103,2.576,.391,2.861,metal)
  a.box('column',0,0,3.298,2.813,.157,3.069,moss)
}

function doorPairs(ctx:BayContext,drop:number,d:number,x:number,k:number){
  const {b}=ctx,{along}=concourse(ctx,drop)
  const a=along(d,x,k)
  a.box('paint',0,0,1.293,5.635,2.643,2.719,0xc7c0ab)
  for(const s of [-1,1]){
    const u=1.372*s,name=s<0?'Women':'Men'
    const key=plate(b,'p-wc-'+name,388,111,(p,w,h)=>{
      p.fillStyle='#1a2420';p.fillRect(0,0,w,h)
      label(p,name,w/2,h/2,76,w-31,'#fff','center')
    })
    a.box('column',-1.385,u,1.116,1.361,2.229,.145,moss)
    a.box('steel',-1.457,u,1.101,1.217,2.187,.074,metal)
    a.box('steel',-1.552,u+.427,.934,.064,.457,.19,iron)
    a.sign(key,-1.47,u,2.391,1.351,.377,-1)
  }
}

function parkchester(ctx:BayContext){
  const {b,id}=ctx,{drop,gate,exit}=big[id]
  const {along,out}=concourse(ctx,circle)
  const brick=exteriorSkin(b,'brick'),ceramic=porcelain(b)
  const floor=along(-17.113,0)
  floor.box('granite',0,0,-.068,21.426,.279,66.564,0xbeb4a3)
  for(const k of [-1,1]){
    const x=k*10.173
    for(const [a,z] of [[-50.29,-18.633],[-10.113,15.911]]){
      const side=out((a+z)/2,x,k),w=z-a
      side.box(brick,0,0,1.953,w,3.944,.326,0x956044)
      side.box(ceramic,-.184,0,1.767,w,3.511,.092,0xe4dfcf)
      side.box('light',-.246,0,2.153,w-.331,1.931,.079,0xacc5c8)
      side.box('steel',-.273,0,2.178,w-.313,.071,.131,iron)
      const n=Math.ceil(w/1.456)
      for(let j=0;j<=n;j++)side.box('column',-.267,(j/n-.5)*(w-.282),2.147,.069,2.217,.168,iron)
    }
    const entry=out(-14.376,x,k)
    entry.box('paint',.192,0,3.205,9.258,.213,1.844,moss)
    entry.box('rubber',.221,0,2.729,8.612,.803,.311,iron)
    entry.sign(entryBoard(b,'Parkchester','6',true),.388,0,2.729,5.418,.722,1)
    for(let i=-3;i<=3;i++)entry.box('steel',0,i*1.393,1.194,.086,2.373,.122,metal)
    const row=out(-13.278,gate*k,k)
    gateLine(row,0,0,12.227,k>0?6:5,controlEntry(b,'6'),gateArrow(b,exit,0,true),2.319)
    for(const [a,z] of [[-50.231,-19.391],[-7.165,15.887]]){
      bars(out((a+z)/2,gate*k,k),z-a,3.131)
    }
    vendor(out(-8.912,8.963*k,-k),0,0)
    // Street vestibules project clear of the mezzanine on both sides.
    out(-17.232,k*9.005,k).box('paint',0,0,3.524,66.384,.17,2.538,timber)
    const end=along(k>0?15.803:-50.236,0,k)
    end.box(brick,0,0,1.837,20.863,3.815,.268,0xa86449)
    end.box(ceramic,-.162,0,1.83,20.83,3.766,.068,0xe9e6ce)
  }
  vendor(out(-10.223,-8.963),0,0)
  stationBooth(out(-21.778,4.867),0,0,moss)
  doorPairs(ctx,circle,-39.956,1.388,-1)
  bents(ctx,[-50.38,-29.716,-6.361,5.682,18.361,30.385],6.561,7.891,drop)
  // Cast-iron ceiling drops and opal pendant bowls. Keep the centre
  // clear where the four lower stairs rise through their own wells.
  for(let j=0;j<10;j++)for(const s of [-1,1]){
    const d=-47.123+6.493*j
    if(s<0&&d< -29)continue
    const a=along(d,s*4.341)
    a.box('column',0,0,3.167,.072,.929,.067,metal)
    a.box('steel',0,0,2.693,.487,.109,.487,metal)
    a.box('lamp',0,0,2.592,.418,.156,.418,0xfff6ce)
  }
  for(const d of doubleStairs){
    const k=d< -12?-1:1
    const wall=out(d,.006,1),h=circle-drop+.363
    const w=3.94
    wall.box(ceramic,0,0,h,w+.553,3.703,.078,0xe8e3d7)
    for(const s of [-1,1]){
      wall.box('steel',s*.059,0,h,w+.16,3.492,.075,iron)
      wall.sign(sunrise(b,k),s*.106,0,h,w,3.356,s)
      for(let j=0;j<=5;j++)wall.box('steel',s*.118,(j/5-.5)*w,h,.037,3.398,.061,iron)
      for(let j=-2;j<=2;j++)wall.box('steel',s*.123,0,h+j*.827,w,.033,.063,iron)
    }
  }
  const hall=concourse(ctx,drop)
  for(const s of [-1,1]){
    const wall=hall.out(-10.679,s*7.797,s)
    // Simulated twelve-light sash.
    for(const h of [1.351,1.847])wall.box('paint',0,0,h,84.248,.047,.068,timber)
    for(let i=0;i<118;i++)wall.box('paint',0,i*.713-41.67,1.607,.033,1.453,.051,timber)
  }
}

function westchester(ctx:BayContext){
  const {b}=ctx,{drop}=big['604']
  const {along,out}=concourse(ctx,drop)
  bents(ctx,[-20.15,-9.492,3.148,14.732,26.478],6.449,9.496,drop)
  const tile=porcelain(b)
  for(const k of [-1,1]){
    const dir=along(6.421+3.074*k,k*7.859,k)
    dir.box('rubber',-3.074,0,2.353,2.504,.462,.143,iron)
    dir.sign(directions(b,k),-3.156,0,2.353,2.437,.444,-1)
    const v=k<0?-5.311:5.131,w=12.173
    const a=out(v,k*9.231,k)
    a.box('glass',0,0,1.477,w,2.14,.089,0x8baeb0)
    for(let j=0;j<10;j++)a.box('steel',-.081,0,.471+.216*j,w,.022,.066,0xced5ce)
    for(let j=0;j<=57;j++)a.box('steel',-.076,(j/57-.5)*w,1.461,.019,2.084,.067,0xe4e7d8)
  }
  // Three separate recesses over the accessible street passage.
  const entry=out(16.072,-9.547,-1)
  entry.box('granite',1.904,0,-.157,10.353,.324,5.873,0xb6ac9c)
  entry.box('paint',1.908,0,2.884,10.571,.19,5.691,timber)
  entry.box('lamp',1.153,0,2.546,5.861,.079,.172,0xfff7d9)
  const alcove=out(14.75,-14.289,-1)
  alcove.box(tile,0,0,1.341,7.561,2.756,.139,0xf8f3ea)
  for(const j of [-1,0,1]){
    const w=j?1.251:2.743
    alcove.box('column',-.119,j*2.49,1.434,w+.156,1.979,.156,0xb4a88a)
    alcove.sign(sunrise(b,j,false),-.199,j*2.49,1.434,w,1.828,-1)
    for(const u of [-1,1])alcove.box('steel',-.208,j*2.49+u*w/2,1.434,.067,1.84,.083,iron)
  }
  const runway=along(11.176,-11.835)
  runway.box(tile,0,0,1.389,5.187,2.866,.128,0xe7e3da)
  for(const d of [12.717,15.438]){
    runway.box('column',d-11.176,0,2.611,.079,.371,.074,iron)
    runway.box('lamp',d-11.176,0,2.427,.237,.155,.238,0xfff4db)
  }
  // Stair approaches from the Lane Avenue corner. Its south-facing
  // head is on the street side of the turnstiles.
  const run=1.354+(big['604'].street-drop)*1.728
  const head=23.892+run
  const wing=along(head+1.186,-11.842)
  wing.box('granite',0,0,-.149,5.147,.323,2.397,0xb2a590)
  wing.box('column',0,0,2.77,5.348,.164,2.562,moss)
  wing.box('lamp',0,0,2.544,4.759,.149,.212,0xfff9ee)
  bars(along(head+2.375,-11.842),5.134,2.671)
  const passage=out((25.518+head)/2,-10.468,-1)
  passage.box('granite',0,0,-.149,head-25.471,.323,2.198,0xb2a590)
  passage.box('column',0,0,2.764,head-25.431,.167,2.238,moss)
  passage.box('lamp',0,0,2.549,head-25.678,.111,.166,0xfff7df)
  bars(out((25.518+head)/2,-11.596,-1),head-25.518,2.626)
  const road=along(head,-12.879,-1)
  stairs(ctx,road,run,2.318,true,'Westchester Square','6',drop)
}

export function largeHouse(ctx:BayContext){
  const {id,b}=ctx,publicHall=big[id],{drop,gate,exit,left,right}=publicHall
  const {along,rect}=concourse(ctx,drop)
  const lower:Rect[]=[...belowHoles(ctx)]
  for(const car of cars(id)){
    const {d,x}=car
    if(car.third||car.cap)lower.push(rect(d-1.302,d+1.302,x-1.273,x+1.273))
    tower(ctx,car)
  }
  const door:Hall['door']=[]
  if(id==='608')lower.push(...ctx.openings.filter(o=>o.motor))
  if(id==='604')door.push([-1,16.381,10.114],[-1,28.374,5.643])
  if(id==='601')door.push([1,87.441,8.114])
  const hall:Hall={...publicHall,door,color:moss,base:timber,pane:glass,openEnd:id==='601'?1:undefined}
  enclosedHall(ctx,drop,hall,lower)
  if(id==='608')return parkchester(ctx)
  const row=along(gate,(left+right)/2)
  gateLine(row,0,0,right-left,id==='601'?7:6,controlEntry(b,'6'),gateArrow(b,exit,0,true),2.086)
  stationBooth(id==='601'?along(78.176,-4.924):along(20.794,5.377),0,0,moss)
  vendor(row,3.145,5.719)
  if(id==='604')return westchester(ctx)
  doorPairs(ctx,drop,56.114,-7.232,-1)
  pelhamBay(ctx)
  bents(ctx,[24.316,34.492,45.243,56.082,68.298,76.208,88.174],6.123,9.212,drop)
}
