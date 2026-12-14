// The wall replaces the four elevation polys of a close, rectangular
// survey mass. Keep the foundation, roof, placement and measured height.
// All dimensions except the window module itself are in metres.
import * as T from 'three'
import {streetHeight} from '../nyc-land.ts'
import {random,tint,type Batch,type Shade} from './geometry.ts'
import type {Site} from './nyc-envelope.ts'
import {front,moduleWidth} from './nyc-eras.ts'
import {masonry} from './nyc-masonry.ts'
import {airHandler} from './roof-finish.ts'
import {bay,windowBay} from './nyc-window-bays.ts'
import {merchant,shopNumber} from './nyc-shops.ts'
import {shopDetails,type ShopStreet} from './nyc-shop-signs.ts'
import {produceStand} from './nyc-produce.ts'

const palette=[
  [0x915a46,0x755143,0xae7155,0x664336],
  [0x893e2a,0x965241,0x763931,0xa15138,0x834533],
  [0xb78754,0xc38f56,0x916242,0xb37a4d],
  [0xc9ae8a,0xb09170,0xb4a386,0xd0b698],
  [0xc2a985,0xb9996b,0xd3b788,0xa99976],
  [0xa4573c,0x97543c,0x753c33,0x8d4937],
  [0x70706c,0x938578,0x66574b,0xb4ab99],
  [0x6c7479,0x4d5154,0xaaa8a3,0xddd8ca],
  [0x715048,0x95543a,0x734338,0x654439],
  [0xb6a48d,0xccb699,0x999284,0xa78672],
  [0x79412e,0x9c7455,0x80796e,0x775a49]
]
const pose=new T.Object3D()

export function frontagePlan(s:Site,dx:number,dz:number){
  // Orient the public entrance toward the route and any shop signs
  // parallel to the nearest building face. The seed is survey-stable.
  const {w,l,h,yaw,seed,kind}=s
  const u=-dx*Math.cos(yaw)+dz*Math.sin(yaw),v=-dx*Math.sin(yaw)-dz*Math.cos(yaw)
  const side=Math.abs(u)>Math.abs(v)
  const angle=yaw+(side?Math.sign(u)*Math.PI*.5:v<0?Math.PI:0)
  const width=side?l:w,depth=side?w:l
  const industry='EFGJ'.includes(kind)
  const retail=kind==='K'||kind==='S'
  const style=s.style??(industry?front.loft:front.housing)
  const cover=style===front.brownstone||style===front.stone?1:style===front.panel||style===front.ribbon?2:0
  const type=style===front.loft?bay.loft:cover===2?bay.panel:
    style===front.brownstone||style===front.red||style===front.stone?bay.sash:bay.pair
  // Lot-wide PLUTO floor counts can refer to an adjoining tower or to
  // the main house beside an annex. Avoid a stack of tiny or giant rooms.
  const floors=s.pitch>=2.43&&s.pitch<=(industry?6.2:4.6)?s.storeys:
    Math.max(1,Math.round(h/(industry?4.63:3.28)))
  const pitch=h/floors
  const module=moduleWidth[style]*(.92+.16*(seed%65521)/65521)
  const colors=palette[style]
  const paint=tint(colors[(seed>>>8)%colors.length],.85+.28*((seed>>>3)%47)/46)
  return {angle,width,depth,style,cover,type,floors,pitch,module,paint,industry,retail}
}

type Box=(u:number,y:number,v:number,w:number,h:number,d:number,c:Shade,key?:string)=>void
type Point=(u:number,y:number,v:number)=>T.Vector3

// A frontage can sit on a detailed wall or on a simple survey box.
// Share the same placement, trades and photo crops across all settings.
export function shopRow(b:Batch,s:Site,plan:ReturnType<typeof frontagePlan>,first:number,street?:ShopStreet){
  const library=masonry(b.kit),compact=b.kit.has('nyc-retail')
  if(!compact&&(!library?.fronts||!b.kit.has('nyc-bay')))return false
  const {width,depth,angle,pitch,industry,retail}=plan
  if(!industry&&!retail)return false
  const cs=Math.cos(angle),sn=Math.sin(angle)
  const x=s.x+sn*depth*.5,z=s.z+cs*depth*.5
  const point:Point=(u,y,v)=>new T.Vector3(x+cs*u+sn*v,s.base+y,z-sn*u+cs*v)
  const n=Math.max(1,Math.round(width/(industry?8:9.54))),span=width/n
  const height=Math.min(3.68,pitch-.386)
  const key=compact?'nyc-retail':'nyc-bay'
  for(let i=0;i<n;i++){
    const u=(i+.5)*span-width/2
    const id=industry?(s.seed%2?7:3):shopNumber(first,i,compact||!!library?.trades)
    const crop=Math.min(.996,Math.max(id===17?.893:.808,.54+.125*span/height))
    const awning=[0,6,9,10,11,16,25].includes(id)&&height>2.55
    const skin=awning?1:id>=12&&id<19?2:0
    const door=point(u,.31,compact?.063:0)
    pose.position.copy(door)
    pose.rotation.set(0,angle,0)
    pose.scale.set(span-.19,height,1)
    pose.updateMatrix()
    const shape=compact?windowBay(bay.plain):windowBay(bay.shop,skin)
    b.add(shape,key,pose.matrix,new T.Color((id+.5)/merchant.count,crop,0))
    shopDetails(b,id,door,angle,span,height,street)
    if(compact)continue
    if(street&&span>5&&(id===0||id===16||id===17||id===19)){
      const rack=point(u-span*.28,.31,.382)
      const p=b.course.frame(street.d)
      const lateral=(rack.z-p.z)*p.dx-(rack.x-p.x)*p.dz-street.axis
      const margin=Math.abs(lateral)-street.width
      if(margin>1.25&&margin<3.71&&Math.abs(p.dx*sn+p.dz*cs)<.25){
        const d=street.d+(rack.x-p.x)*p.dx+(rack.z-p.z)*p.dz
        const grade=b.course.frame(d).y+streetHeight(b.course,d)+.151
        if(Math.abs(grade-rack.y)<.19)produceStand(b,rack.x,grade,rack.z,angle,s.seed+i)
      }
    }
  }
  b.block('base',x+sn*.114,s.base+height+.345,z+cs*.114,width-.02,.085,.344,0x373436,angle)
  b.block('base',x+sn*.207,s.base+.198,z+cs*.207,width,.212,.415,0x867f75,angle)
  if(!compact)for(let i=0;i<=n;i++){
    const post=point(i*span-width/2,.5*height+.296,.058)
    b.block('base',post.x,post.y,post.z,.193,height+.05,.221,0xa19681,angle)
  }
  return true
}

export function hasParapet(s:Site){
  return s.h>4.5&&s.h<33&&s.year<2002
}

function fireEscape(b:Batch,box:Box,point:Point,levels:number,pitch:number,span:number,metal:number){
  const a=span/2
  const strut=(u:number,y:number,v:number,x:number,h:number,z:number,r:number)=>
    b.rod('base',point(u,y,v),point(x,h,z),r,metal,r)
  for(let i=1;i<levels;i++){
    const y=(i+.184)*pitch
    box(0,y,.49,span,.09,.98,metal)
    for(const z of [.44,.88])box(0,y+z,.98,span,z===.44?.037:.056,.055,metal)
    for(let k=0;k<=12;k++)box((k/6-1)*a,y+.44,.98,.026,.88,.027,metal)
    for(const s of [-1,1]){
      box(s*a,y+.881,.49,.046,.054,.99,metal)
      strut(s*a,y-.56,0,s*a,y-.04,.86,.055)
    }
    if(i<2)continue
    const x=(i%2?-1:1)*(a-.42)
    for(const v of [.28,.79]){
      strut(-x,y-pitch,v,x,y,v,.067)
      strut(-x,y-pitch+.76,v,x,y+.76,v,.037)
    }
    for(let n=1;n<13;n++)box(x*(2*n/13-1),y-pitch*(1-n/13),.54,.19,.033,.52,metal)
  }
}

export function buildFrontage(b:Batch,s:Site,dx:number,dz:number,edge:number,firstShop:number,street?:ShopStreet){
  const {h,seed}=s
  const plan=frontagePlan(s,dx,dz)
  const {angle,width,depth,style,cover,type,floors,pitch,module,paint,industry}=plan
  const library=masonry(b.kit)
  const rng=random(seed^0x46285b9a)
  const old=s.year>0&&s.year<1946
  const cornice=old?tint(0xa6947e,.77+rng()*.43):tint(0x8b8780,.68+rng()*.41)
  const metal=[0x393c3a,0x2f3337,0x453531,0x39504c][(seed>>>6)%4]
  const escape=old&&!industry&&floors>=3&&floors<=7&&width>5.2&&edge<39&&rng()<.48
  const door=seed%2?0:1
  const gangway=width<13&&depth>1.44*width
  const entrance=library?.entries&&!industry
  const shops=shopRow(b,s,plan,firstShop,street)
  for(let side=0;side<4;side++){
    const yaw=angle+side*Math.PI*.5,cs=Math.cos(yaw),sn=Math.sin(yaw)
    const length=side%2?depth:width,radius=(side%2?width:depth)*.5
    const x=s.x+sn*radius,z=s.z+cs*radius
    const point:Point=(u,y,v)=>new T.Vector3(x+cs*u+sn*v,s.base+y,z-sn*u+cs*v)
    const box:Box=(u,y,v,w,t,d,c,key='base')=>b.block(key,x+cs*u+sn*v,s.base+y,z-sn*u+cs*v,w,t,d,c,yaw)
    function add(kind:number,clad:number,u:number,y:number,w:number,t:number,color:T.Color=paint){
      pose.position.set(x+cs*u,s.base+y,z-sn*u)
      pose.rotation.set(0,yaw,0)
      pose.scale.set(w,t,1)
      pose.updateMatrix()
      b.add(windowBay(kind,clad),'nyc-bay',pose.matrix,color)
    }
    const main=side===0
    const party=side%2===1&&gangway
    if(hasParapet(s)){
      // Carry the courses up the street face. Fold a separate strip of
      // flashing onto the roof membrane behind the masonry.
      const rise=.395+((seed>>>14)%13)*.023+(main&&old?.164:0)
      const coping=tint(old?0xb9ac96:0x858887,.66+.36*((seed>>>11)%17)/16)
      add(bay.plain,cover,0,h,length,rise)
      box(0,h+rise*.5,-.146,length-.029,rise,.254,paint)
      box(0,h+.303,-.276,length-.44,.274,.054,0x595752)
      box(0,h+rise+.028,-.12,length+.093,.089,.373,coping)
      if(main&&edge<35){
        const joints=Math.round(length/1.68)
        for(let k=1;k<joints;k++)
          box(length*(k/joints-.5),h+rise+.042,-.12,.027,.087,.39,metal)
        if(old&&length>5&&length<19&&(seed>>>10)%3===0){
          const span=length*.446
          add(bay.plain,cover,0,h+rise+.075,span,.236)
          box(0,h+rise+.18,-.149,span,.247,.264,paint)
          box(0,h+rise+.338,-.12,span+.14,.096,.372,coping)
        }
      }
    }
    const count=Math.max(1,Math.round(length/module))
    const step=length/count
    const threshold=door?count-1:0
    // Long attached walls are continuous masonry. A rear light well
    // remains visible where the row steps back from its neighbour.
    const lights=party?Math.min(count-1,Math.max(1,Math.round(3.6/step))):0
    if(party){
      const faded=library?.fronts&&old&&h>7.4&&length>11&&(seed>>>9)%7<2
      add(faded?bay.painted:bay.plain,0,(side===1?-1:1)*lights*step/2,0,length-lights*step,h)
    }
    if(main&&shops)add(bay.plain,cover,0,0,length,pitch)
    for(let j=0;j<count;j++){
      if(party&&(side===1?j<count-lights:j>=lights))continue
      const u=(j+.5)*step-length/2
      for(let floor=main&&shops?1:0;floor<floors;floor++){
        if(main&&floor===0&&j===threshold&&entrance){
          add(bay.door,old?0:1,u,0,step,pitch)
          box(u,.052*pitch,.48,step*.575,.105*pitch,.905,0x878275)
          if(pitch>3.1)box(u,.028*pitch,.959,step*.611,.056*pitch,.192,0x8c8b81)
        }else{
          add(type,cover,u,floor*pitch,step,pitch)
          if(main&&edge<31&&!industry&&cover!==2&&floor>0&&rng()<.212&&(!escape||Math.abs(u)>2.32)){
            const position=u+(type===bay.sash?0:step*(rng()<.5?-.154:.154))
            const y=(floor+.246)*pitch+.201
            box(position,y,.077,.603,.386,.513,0xafada2,airHandler(b.kit))
            box(position,y+.202,.126,.638,.032,.467,0xaaa89d)
          }
        }
      }
    }
    if(main){
      box(0,h-.128,.062,length+.032,.147,.216,cornice)
      if(old){
        box(0,h-.335,.05,length,.083,.14,metal)
        box(0,h-.064,.103,length+.103,.085,.338,metal)
        if(floors>1&&(style===front.deco||style===front.ochre)){
          for(let i=1;i<count;i++){
            const u=i*step-length/2
            box(u,h*.5+pitch*.5,.077,.196,h-pitch,.179,cornice)
            box(u,h-.342,.164,.32,.61,.134,0xa87655)
          }
        }
        if(floors>1)box(0,pitch+.04,.036,length,.126,.133,cornice)
      }
      if(escape)fireEscape(b,box,point,floors,pitch,Math.min(3.46,length-.73),metal)
    }
    if((main&&edge<33||party&&side===1)&&h>5.5){
      const u=(side===1?1:-1)*(length/2-.141)
      box(u,h*.5,.096,.082,h,.091,metal)
      for(let j=1;j<floors;j++)box(u,j*pitch+.32,.078,.146,.062,.154,metal)
    }
  }
}
