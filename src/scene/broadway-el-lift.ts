import {type Batch,HALF,PI} from './geometry.ts'
import {type Axis,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'
import {installLift} from './hub-lift.ts'
import {accessibility,label,plate} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {cross} from './broadway-local-plan.ts'
import {apron,parapet} from './broadway-el-house.ts'
import {black,steel,green,ground,deck,red} from './broadway-el-plan.ts'

const depth=2.228,half=1.187
export function elTower(state:Layout,b:Batch,axis:Axis,code:string,title:string,destination:string,lower='Street'){
  const rise=-axis.h,width=half*2
  const top={...axis,h:0},station=plate(b,'broadway-el-'+code,708,155,(p,w,h)=>{
    p.fillStyle='#101719';p.fillRect(0,0,w,h)
    p.fillStyle='#e7e4d8';p.fillRect(3,15,w-6,3)
    drawBullet(p,'1',67,83,49)
    label(p,title,139,61,61,w-272)
    label(p,destination,139,119,35,w-272)
    accessibility(p,w-71,85,47)
  })
  installLift(state,b,{axis,code,depth,rise,width:2.046,door:1.209,glazed:true,labels:[lower,'Platform']})
  for(const q of [axis,top])state.blocks.push(box(q,-.037,depth+.115,-half,half))
  run(state,b,axis,()=>{
    const high=rise+3.496
    for(const k of [-1,1]){
      const x=k*(half-.055)
      b.box('glass',depth/2,x,high/2,.079,high,depth+.129,0x609195)
      // Narrow raised joints between the translucent cast blocks.
      const n=Math.ceil(high/.232)
      for(let i=1;i<n;i++)b.box('paint',depth/2,x,high*i/n,.093,.018,depth,0x849f98)
      for(let j=1;j<10;j++)b.box('paint',depth*j/10,x,high/2,.094,high,.017,0x8daca6)
      for(const d of [0,depth/2,depth])b.box('column',d,x,high/2,.144,high,.162,green)
      for(const h of [.087,2.636,rise-.142,rise+.183,high-.162])
        b.box('column',depth/2,x,h,.176,.191,depth+.253,green)
      b.box('base',depth/2,x+k*.082,rise+2.594,.065,.586,depth,black)
      b.face(station,depth/2,x+k*.121,rise+2.594,depth-.025,.498,k*HALF)
    }
    b.box('glass',depth,0,high/2,width,high,.09,0x507480)
    for(const y of [.099,rise,high-.157])b.box('column',depth,0,y,width,.201,.169,green)
    b.box('column',depth,0,high/2,.157,high,.136,green)
    b.box('base',depth+.083,0,rise+2.594,width,.586,.06,black)
    b.face(station,depth+.119,0,rise+2.594,width-.044,.521,PI)
    b.box('column',depth/2,0,high+.053,width+.28,.209,depth+.398,green)
    b.box('column',depth/2,0,high+.174,width+.162,.062,depth+.234,red)
    b.box('column',0,0,(rise+2.331)/2,width,rise-2.309,.117,green)
    for(const h of [0,rise]){
      for(const k of [-1,1]){
        b.box('steel',0,k*.878,h+1.114,.564,2.228,.121,steel)
        b.box('rubber',-.073,k*.614,h+1.09,.04,2.182,.089,black)
      }
      b.box('steel',0,0,h+2.216,width,.155,.169,steel)
      b.box('steel',-.073,0,h+.002,1.252,.019,.188,steel)
      b.box('column',-.084,-.89,h+1.181,.179,.471,.102,black)
      b.box('light',-.139,-.89,h+1.144,.074,.071,.018,0x7ebbc3)
      b.box('base',-.059,0,h+2.573,width,.578,.164,black)
      b.face(h?wayfinding(b,'Exit '+lower+' | '+code):station,-.148,0,h+2.573,width-.044,.512,0)
      b.box('lamp',-.145,0,h+2.232,1.326,.051,.278,0xfff7e7)
    }
    b.box('column',0,0,rise+3.163,width,.671,.151,green)
  })
}

export function kingsbridgeLift(state:Layout,b:Batch,lift:[string,number,number],out:number){
  const [code,d,x]=lift,k=Math.sign(x),l=k*out,r=x-k*depth/2,street=ground('104')
  const axis=cross(street,d,r,k)
  elTower(state,b,axis,code,'231 Street',k<0?'Downtown & Brooklyn':'Van Cortlandt Park')
  apron(state,b,d-1.422,d+1.422,l,r,red)
  for(const s of [-1,1])parapet(state,b,cross(deck,d+s*1.422,0,1),Math.min(l,r),Math.max(l,r),0)
  state.rooms.push(box(axis,-5.316,.107,-2.762,2.762))
  run(state,b,axis,()=>{
    b.box('cement',-1.273,0,-.124,5.524,.247,8.11,0xbfb8ab)
    for(const d of [-4.987,-3.138,-1.289,.56,2.409])b.box('base',d,0,.001,5.514,.004,.018,0x848277)
    for(const k of [-1,1])b.pole('steel',-.53,k*1.458,.457,.074,.913,steel)
  })
}
