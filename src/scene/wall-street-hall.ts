import {type Batch,HALF,PI} from './geometry.ts'
import {mapped,type Layout} from './hub-plan.ts'
import type {Rect} from './nyc-bay.ts'
import {box,run,room} from './hub-room.ts'
import {landingCut} from './hub-paid.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {panel,arrow,bullets,lines,exitModule,center} from './nyc-sign-graphics.ts'
import {across} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'
import {litterBin,helpPoint} from './nyc-furniture.ts'
import {williamBand,williamDirection} from './wall-street-tiles.ts'
import {axis,first,last,east,west,roof,cedar,pine,cedarWidth,pineWidth,wall,liberty,stairWidth,stairX} from './wall-street-plan.ts'
import {streetControls,cedarSteps,pineControl} from './wall-street-gates.ts'

function gallerySign(b:Batch,s:number,d:number){
  if(s>0&&d>cedar-6){
    if(d>cedar)return plate(b,'william-down',661,218,panel((p,w)=>{
      arrow(p,5,center,4.6,0,true)
      bullets(p,'23',w*.653,center,4.88)
    }))
    return gateArrow(b,liberty,0,false,'',['Weekdays'])
  }
  const towardWall=s===-1
  const copy=towardWall?d>pine?['Wall St, William St, Pine St','9/11 Memorial']:
    ['Wall St & William St','9/11 Memorial']:d<pine?['Pine St, William St','& Cedar St']:['Cedar St & William St']
  return plate(b,'william-exit-'+copy.join('-'),1752,218,panel((p,w)=>{
    const x=towardWall?0:31.5
    const desc=towardWall?w-29:0
    arrow(p,desc+4.7,center,4.2,0,true)
    bullets(p,'23',desc+19.5,center,4.1)
    arrow(p,x+5,center,4.5)
    exitModule(p,x+10.7,21)
    lines(p,copy,x+33.5,w-65.5)
  }))
}

// White-glazed side walls wrap the stair openings. The original bronze
// and gold arrow tablets reappear above the poster frames.
function side(b:Batch,a:number,z:number,x:number,s:number){
  b.sweep(porcelain(b),a,z,[[x,0],[x,roof]],0xfcf8ee,1.829)
  b.sweep('column',a,z,[[x+s*.01,0],[x+s*.01,.09]],0x615e56)
  const n=Math.max(1,Math.round((z-a)/2.286))
  for(let i=0;i<n;i++)b.face(williamBand(b),a+(i+.5)*(z-a)/n,x+s*.014,2.164,(z-a)/n+.003,.239,s*HALF)
  b.sweep('column',a,z,[[x+s*.162,2.341],[x+s*.162,roof],[x,roof]],0xb3a794)
  for(const h of [2.308,2.37])b.pipe('column',a,z,x+s*.081,h,.035,0x8d8171)
  for(let i=0,d=first+3.368;d<cedar+2.971;d+=4.572,i++){
    if(d<a+1.327||d>z-1.327)continue
    if(i%3!==1||s>0){
      const v=s<0&&i%2===0?1.15:1.688
      b.box('column',d,x+s*.024,1.217,.038,1.104,v,0x2e2c2d)
      b.face('ad'+((i+(s>0?1:0))%4),d,x+s*.046,1.217,v-.069,1.052,s*HALF)
    }else{
      b.box('steel',d,x+s*.052,1.095,.112,2.19,1.038,0x908e86)
      for(let j=0;j<9;j++)b.box('column',d,x+s*.116,1.654+j*.033,.011,.024,.709,0x424443)
      b.box('chrome',d+.353,x+s*.124,1.061,.061,.124,.052,0xb0b5af)
    }
    if(i%3===2){
      const north=d<pine-4
      const name=north?'Pine St':'Wall St'
      b.face(williamDirection(b,name,north===(s>0)),d,x+s*.055,2.164,1.201,.337,s*HALF)
    }
  }
}

// Beyond the Cedar steps the gallery stops against an equipment room,
// leaving a narrow tile-lined throat above the last descent.
function northStair(state:Layout,b:Batch){
  const x=stairX+stairWidth/2+.046,d=60.595
  const tile=porcelain(b)
  b.sweep(tile,d,last,[[x,0],[x,roof]],0xfffaed,1.829)
  b.box(tile,d,(x+east)/2,roof/2,east-x,roof,.124,0xf9f5e9)
  const door=1.275
  b.box('steel',d-.089,door,1.045,1.056,2.09,.074,0xb1aa9c)
  b.box('base',d-.13,door,1.051,.941,2.008,.049,0x918a7b)
  for(let i=0;i<9;i++)b.box('column',d-.165,door,1.516+i*.031,.672,.026,.031,0x393733)
  b.box('chrome',d-.194,door-.349,1.066,.066,.107,.065,0xa39881)
  const id=plate(b,'william-machine-room',296,118,(p,w,h)=>{
    p.fillStyle='#eee6cf';p.fillRect(0,0,w,h)
    label(p,'MACHINE',w/2,32,46,w-36,'#161719','center')
    label(p,'ROOM',w/2,84,46,w-36,'#161719','center')
  })
  b.face(id,d-.161,door,1.272,.408,.163,0)
  b.box('cement',d,stairX,roof-.153,stairWidth+.129,.306,.207,0xece4d4)
  const name=gallerySign(b,1,d)
  b.box('rubber',d-.13,stairX,2.19,1.043,.347,.096,0x181719)
  b.face(name,d-.182,stairX,2.19,1.006,.332,0)
  state.blocks.push(box(axis,d-.107,last,x,east))
  const bin=east-.323
  litterBin(b,d-1.321,bin,0)
  state.blocks.push(box(axis,d-1.631,d-1.01,bin-.292,bin+.292))
  b.box('lamp',d+1.297,stairX,roof-.248,.213,.051,2.035,0xfff7e9)
}

function longHall(state:Layout,b:Batch,holes:Rect[]){
  run(state,b,axis,()=>{
    side(b,first,cedar-cedarWidth/2,west,1)
    side(b,cedar+cedarWidth/2,last,west,1)
    side(b,first,pine-pineWidth/2,east,-1)
    side(b,pine+pineWidth/2,last,east,-1)
    b.box(porcelain(b),last,(east+west)/2,roof/2,east-west,roof,.134,0xf8f6e6)
    northStair(state,b)
    for(const v of [-45.62,-26.723,-6.944,10.6,29.189,51.88]){
      across(b,{d:v,x:.287,floor:0,roof,width:2.823,height:.339,clearance:2.084},
        gallerySign(b,1,v),gallerySign(b,-1,v))
    }
    for(let i=0,d=first+.963;d<60.181;d+=2.286,i++){
      const span=Math.min(2.269,60.18-d)
      b.box('paint',d+span/2,(east+west)/2,roof-.043,east-west,.091,span,0xe3dacc)
      b.box('column',d,(east+west)/2,roof-.08,east-west,.15,.136,0xc7bdab)
      if(i%2||d+1.51>last)continue
      const v=d+.721
      b.box('steel',v,.379,roof-.142,2.438,.134,.242,0x8e8b81)
      for(const k of [-1,1])b.box('lamp',v,.379+k*.589,roof-.224,1.144,.044,.167,0xfff7ea)
      if(holes.every(h=>v<h.a||v>h.z))continue
      b.box('lamp',v-.92,-.788,roof-.248,.211,.051,1.361,0xfff7e9)
    }
    for(const d of [-21.727,5.917,34.623,52.861]){
      const x=west+.308
      litterBin(b,d,x,0)
      state.blocks.push(box(axis,d-.291,d+.291,x-.299,x+.299))
    }
    for(const d of [-24.056,7.915,37.217]){
      const x=west+.185
      helpPoint(b,d,x,0,1)
      state.blocks.push(box(axis,d-.171,d+.171,x-.167,x+.167))
    }
    for(const v of [-26.7,11.131,34.675]){
      const u=v<pine?wall:liberty
      const id=gateArrow(b,u,v<pine?1:-1,false,'',v<pine?['24 hr booth']:['Weekdays'])
      b.box('rubber',v,east-.038,1.831,.059,.369,2.367,0x231f20)
      b.face(id,v,east-.073,1.831,2.334,.35,-HALF)
    }
    const sign=plate(b,'william-memorial',536,106,(p,w,h)=>{
      p.fillStyle='#161718';p.fillRect(0,0,w,h)
      label(p,'9/11 MEMORIAL',w/2,h/2,59,w-57,'#fff','center')
    })
    b.box('rubber',first+.165,.32,2.242,1.768,.365,.084,0x292929)
    b.face(sign,first+.211,.32,2.242,1.735,.353,PI)
    for(const k of [-1,1])b.box('column',first+.165,.32+k*.663,roof-.092,.029,.184,.032,0x343638)
  })
}

export function williamConcourse(state:Layout,b:Batch){
  const {main}=state
  const holes=main.flights.map(f=>landingCut(state,main,f))
  room(state,b,box(axis,first,last,west,east),roof,holes.slice(1),[],.735)
  longHall(state,b,holes.slice(1).map(h=>mapped(h.axis,h,axis)))
  streetControls(state,b,holes[0])
  cedarSteps(state,b)
  pineControl(state,b)
  return [{axis,a:first+1.06,z:cedar+1.279,lanes:[.937,1.578],spacing:15.657}]
}
