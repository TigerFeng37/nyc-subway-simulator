import type { TrainSpec } from './fleet'
import {
  CoachMesh, alloy, chrome, doorLamp, enamel, gel, glassNote, ink, lining, mix, monitor, rail, rearLamp,
  paint, rubber, sideAt, sides, sticker, tint, trim, window, type Finish, type Surface, type V
} from './geometry'
import {placard,screen} from './printing'
import {styleOf} from './classes.ts'

export interface CarSpace {
  front:number
  back:number
  cabBack:number
  eave:number
  ceiling:number
  doorHeight:number
  half:number
}
/** NYC cars have a flat full-width cab end, so the body runs almost to the coupler face. */
export function carSpace(f:TrainSpec,cab:boolean):CarSpace{
  const front=-f.length/2+(cab?.14:.216)
  const back=f.length/2-.216
  const cabBack=cab?Math.min(f.doors[0]-f.doorWidth/2-.135,-f.length/2+1.75):front+.05
  const eave=f.height-.24
  const ceiling=Math.min(f.height-.1,f.floor+2.2)
  const doorHeight=1.93
  return {front,back,cabBack,eave,ceiling,doorHeight,half:f.width/2}
}
/** Unpainted stainless steel on every NYC car body. */
export const painted=(_f:TrainSpec)=>alloy
const gasket=0x182027
/** Stainless skin, a touch darker on the fluted panels below the windows. */
const steel=(f:TrainSpec,k=1)=>tint(f.body,k)
interface Bay {
  z0:number;z1:number;bottom:number;top:number
  wy:number;ww:number;wh:number;radius:number
  skin:Finish;color:number;inside:number;outer:number;inner:number
  /** Window centre along the car. Defaults to the middle of the bay. */
  wz?:number
}
/** Wall bay with an actual window cutout, beveled gasket and an inward reveal. */
function panel(m:CoachMesh,p:Bay) {
  const {z0,z1,bottom,top,wy,ww,wh,radius,outer,inner}=p
  const center=p.wz??(z0+z1)/2,dir=Math.sign(outer)
  const a=center-ww/2,b=center+ww/2,l=wy-wh/2,h=wy+wh/2
  const outside=sideAt(outer),inside=sideAt(inner)
  const skin=(f:Finish,c:number,S:Surface)=>{
    if(ww<=.15){m.sheet(f,c,S,z0,bottom,z1,top);return}
    m.sheet(f,c,S,z0,bottom,z1,l)
    m.sheet(f,c,S,z0,h,z1,top)
    m.sheet(f,c,S,z0,l,a,h)
    m.sheet(f,c,S,b,l,z1,h)
  }
  skin(p.skin,p.color,outside)
  skin(lining,p.inside,inside)
  if(ww<=.15)return
  if(m.distant){
    m.ring(rubber,gasket,outside,center,wy,ww,wh,.002,.029,inside,.028,1)
    m.round(window,0x263747,inside,center,wy,ww-.057,wh-.057,.029,1)
    return
  }
  const lip=sideAt(outer+dir*.004)
  const glass=sideAt(outer-dir*.014)
  const seal=sideAt(inner+dir*.012)
  const k=m.detailed?7:2
  m.ring(p.skin,p.color,outside,center,wy,ww,wh,.001,.007,lip,radius,k)
  m.ring(rubber,gasket,lip,center,wy,ww-.014,wh-.014,radius,.024,glass,radius-.02,k)
  m.ring(lining,p.inside,inside,center,wy,ww,wh,.001,.009,inside,radius,k)
  m.ring(rail,0xbac3c5,inside,center,wy,ww-.018,wh-.018,radius,.006,seal,radius-.004,k)
  m.ring(rail,0xabb2b5,seal,center,wy,ww-.030,wh-.030,radius-.004,.014,glass,radius-.018,k)
  m.ring(rubber,0x1e2224,glass,center,wy,ww-.058,wh-.058,radius-.018,.007,glass,radius-.029,k)
  m.round(window,0x243e49,glass,center,wy,ww-.0715,wh-.0715,radius-.029,k)
}
/** Horizontal fluting on the lower body sides, the most recognisable trait
 * of New York stainless cars. Each rib is a shallow raised strip. */
function flutes(m:CoachMesh,f:TrainSpec,x:number,z0:number,z1:number,y0:number,y1:number){
  if(m.distant||z1-z0<.05)return
  const side=Math.sign(x),pitch=.052
  for(let y=y0+pitch*.5;y<y1-.01;y+=pitch){
    m.box(alloy,steel(f,1.04),[x+side*.005,y,(z0+z1)/2],[.01,.02,z1-z0])
    m.box(alloy,steel(f,.83),[x+side*.002,y-.014,(z0+z1)/2],[.004,.008,z1-z0])
  }
}
const windowY=(f:TrainSpec)=>f.floor+1.33
const windowH=(f:TrainSpec)=>styleOf(f).windowH
const fluteTop=(f:TrainSpec)=>windowY(f)-windowH(f)/2-.07
function carDoor(m:CoachMesh,f:TrainSpec,g:CarSpace,side:number,z:number,index:number,reverse:boolean){
  const {half,doorHeight:dh,eave}=g
  const D=f.doorWidth,o=side*half,i=side*(half-.115),b=f.floor,top=b+dh
  const S=sideAt(o),style=styleOf(f),liner=style.wall
  m.sheet(alloy,steel(f),S,z-D/2,top,z+D/2,eave)
  m.sheet(lining,liner,sideAt(i),z-D/2,top,z+D/2,eave)
  m.sheet(alloy,steel(f),S,z-D/2,b-.225,z+D/2,b)
  m.box(trim,0x687376,[side*(half-.057),top+.006,z],[.119,.02,D+.061])
  m.box(chrome,0x9ea8a7,[side*(half-.063),b+.002,z],[.149,.018,D+.05])
  for(const d of sides){
    const jamb=z+d*D/2
    // A narrow air gap between the two skins receives the sliding door.
    m.box(rubber,gasket,[o-side*.006,b+dh/2,jamb],[.015,dh,.03])
    m.box(trim,0xb6b9b7,[i+side*.015,b+dh/2,jamb],[.035,dh,.047])
    if(m.detailed){
      m.sticker(sticker,placard.caution,sideAt(i-side*.009),jamb+d*.029,b+1.21,side*.034,.34)
    }
    const w=D/2-.008
    const a=z+d*.005,h=z+d*(D/2-.003)
    const center=z+d*D/4
    const lo=Math.min(a,h),hi=Math.max(a,h)
    m.slide=(reverse?-side:side)<0?[d*w,0]:[0,d*w]
    const outer=o-side*.029,inner=i+side*.042
    const frameTop=b+dh-.004
    // Door lights: small on the older cars, tall on the newer ones.
    const ww=Math.min(style.doorWindow.w,w-.2),wh=style.doorWindow.h,wy=b+1.38+(wh-.74)*.25
    panel(m,{z0:lo,z1:hi,bottom:b+.013,top:frameTop,wy,ww,wh,radius:.035,outer,inner,skin:alloy,color:steel(f,.97),inside:0xd8d9d4})
    m.box(rubber,0x161d1b,[side*(half-.055),b+dh/2,a],[.047,dh-.007,.012])
    m.box(trim,0xb2b9bf,[side*(half-.055),b+dh/2,h],[.044,dh-.007,.012])
    m.box(rail,0xa4a9aa,[inner-side*.002,b+.04,center],[.005,.056,w-.013])
    if(m.detailed) {
      // Both print faces sit on the window itself, not on the inner/outer
      // door skins. The hidden print face is culled in the label shader.
      const glass=outer-side*.014
      m.sticker(glassNote,placard.doornote,sideAt(glass-side*.0007),center,wy-.2,side*.15,.15*1.25)
      m.sticker(glassNote,placard.doornote,sideAt(glass+side*.0007),center,wy-.2,-side*.15,.15*1.25)
    }
    m.slide=[0,0]
  }
  // Route and next-stop display above every doorway, facing the aisle.
  const ledY=b+dh+.116
  const boardW=Math.min(D-.07,1.14)
  if(style.info==='paper'){
    // Older cars: a printed strip map in a frame over the doorway.
    m.box(trim,0x9aa0a2,[i-side*.012,ledY,z],[.024,.2,boardW+.03])
    if(!m.distant)m.sticker(sticker,placard.map,sideAt(i-side*.026),z,ledY,side*boardW,.17)
  }else{
    const wide=style.info==='screens'?1.25:1
    m.box(enamel,0x1c2225,[i-side*.024,ledY,z],[.049,.214*wide,boardW+.029])
    if(!m.distant)m.sticker(monitor,screen.travel,sideAt(i-side*.05),z,ledY,side*boardW,.186*wide)
  }
  m.box(reverse?rearLamp:doorLamp,0xff7724,[i-side*.056,top+.006,z],[.012,.012,.28])
  if(m.detailed) {
    const metal=sideAt(i-side*.014)
    // Rubber door seals, brushed guide channels and the stainless threshold.
    m.box(rubber,0x1c2426,[i-side*.008,top-.012,z],[.016,.017,D+.046])
    m.box(rail,0xc5cdce,[i-side*.017,top-.032,z],[.012,.014,D+.064])
    m.box(rail,0xa1a6a3,[o+side*.008,b-.012,z],[.091,.025,D+.046])
    for(let j=0;j<6;j++)m.box(rail,j%2?0x4b5152:0xb3b7bc,
      [o-side*(.007+j*.019),b+.012,z],[.007,.004,D-.012])
    for(const k of sides) {
      const edge=z+k*D/2
      m.box(rail,0xbfc3c2,[i-side*.014,b+dh/2,edge+k*.011],[.013,dh+.014,.016])
      m.box(rubber,0x262925,[i-side*.007,b+dh/2,edge-k*.001],[.007,dh,.009])
      m.box(rail,0xd1d8d8,[o+side*.008,b+dh/2,edge+k*.015],[.014,dh+.012,.013])
      m.box(rail,0x9da6a7,[i-side*.012,top+.125,edge+k*.074],[.022,.137,.126])
      for(let j=0;j<6;j++)m.box(trim,0x424849,[i-side*.027,top+.083+j*.016,edge+k*.074],[.007,.006,.093])
    }
    m.sticker(sticker,placard.doorLabel,metal,z+D/2+.201,b+1.612,side*.174,.113)
    m.ring(rail,0xaeb4b1,metal,z+D/2+.201,b+1.612,.185,.125,.003,.005)
    m.box(rail,0xc2c7c5,[o+side*.014,top+.091,z],[.034,.029,D+.108])
    m.box(trim,0x444d52,[o+side*.016,top+.073,z],[.027,.01,D+.106])
  }
  if(m.detailed){
    // Passenger intercom beside the door: speaker grille, push button and label.
    m.sticker(sticker,placard.call,sideAt(i-side*.008),z-D/2-.19,b+1.57,side*.089,.14)
    const call=z-D/2-.19
    m.housing(trim,0x85898b,[i-side*.007,b+1.435,call],[.015,.144,.096],.007,'x')
    m.housing(gel,0xd9dcd8,[i-side*.02,b+1.435,call],[.024,.136,.09],.007,'x')
    m.rod(rubber,0x232829,[i-side*.036,b+1.46,call],[i-side*.038,b+1.46,call],.02,16)
    m.rod(gel,0x2a6fc0,[i-side*.038,b+1.46,call],[i-side*.047,b+1.46,call],.017,16,.014)
    for(let j=0;j<5;j++)m.box(rubber,0x282927,[i-side*.033,b+1.387+j*.007,call],[.002,.003,.032])
    m.sticker(monitor,screen.car,sideAt(o+side*.006),z-D/2-.216,b+1.706,-side*.127,.127)
    if(index===0)m.sticker(ink,placard.access,sideAt(o+side*.006),z+D/2+.236,b+1.662,-side*.212,.114)
  }
}
/** Operator's side window behind the flat cab end. */
function crewSide(m:CoachMesh,f:TrainSpec,g:CarSpace,side:number){
  const {front,cabBack,eave,half}=g
  const b=f.floor,o=side*half,i=side*(half-.115)
  const ww=Math.min(.72,cabBack-front-.42)
  panel(m,{z0:front,z1:cabBack,bottom:b-.225,top:eave,wy:windowY(f),wz:front+.2+ww/2,ww,wh:windowH(f),
    radius:.03,outer:o,inner:i,skin:alloy,color:steel(f),inside:0xb9b8ae})
  flutes(m,f,o,front+.02,cabBack-.02,b-.2,fluteTop(f))
  if(m.detailed){
    // Sliding sash and grab iron used by the crew at platforms.
    const z=front+.2+ww/2
    m.box(trim,0x3a4044,[o+side*.004,windowY(f),z+.02],[.008,windowH(f)-.08,.016])
    m.tube(chrome,0xe2e6e7,[[o,b+.4,cabBack-.12],[o+side*.034,b+.43,cabBack-.12],[o+side*.034,b+1.25,cabBack-.12],[o,b+1.28,cabBack-.12]],.011)
  }
}
export function sidesAndDoors(m:CoachMesh,f:TrainSpec,g:CarSpace,cab:boolean,reverse:boolean){
  const {front,back,cabBack,eave,half}=g
  const D=f.doorWidth,b=f.floor,style=styleOf(f),liner=style.wall
  const wy=windowY(f),windowH=style.windowH,pocket=D/2+.07
  for(const side of sides){
    const o=side*half,i=side*(half-.115)
    if(cab)crewSide(m,f,g,side)
    const mid=Math.floor(f.doors.length/2)
    for(let j=0;j<=f.doors.length;j++){
      const first=j===0,last=j===f.doors.length
      const a=first?(cab?cabBack:front):f.doors[j-1]+D/2
      const v=last?back:f.doors[j]-D/2
      // Keep a clear wall pocket for each door leaf, then fit one or two
      // windows into what is left of the bay.
      const lo=a+(first?.26:pocket-D/2),hi=v-(last?.26:pocket-D/2)
      const usable=hi-lo
      const common={bottom:b-.225,top:eave,wy,wh:windowH,radius:.045,outer:o,inner:i,skin:alloy as Finish,color:steel(f),inside:liner}
      if(usable>1.75){
        const ww=Math.min(1.12,(usable-.16)/2),split=(a+v)/2
        panel(m,{...common,z0:a,z1:split,ww,wz:lo+ww/2})
        panel(m,{...common,z0:split,z1:v,ww,wz:hi-ww/2})
      }else{
        panel(m,{...common,z0:a,z1:v,ww:Math.max(0,Math.min(1.05,usable)),wz:(lo+hi)/2})
      }
      flutes(m,f,o,a,v,b-.2,fluteTop(f))
      const len=v-a,center=(a+v)/2
      if(len>.42) {
        m.box(rail,0xb9bfc0,[i-side*.002,b+.054,center],[.014,.108,len])
        m.box(rubber,0x635f5d,[i-side*.012,b+.011,center],[.012,.018,len])
      }
      if(usable>.4){
        m.box(rail,0xd5dbdb,[i-side*.008,wy-windowH/2-.02,center],[.039,.025,usable+.057])
        if(m.detailed){
          if(!first&&!last)m.sticker(sticker,placard['ad'+((j+(side<0?1:3))%8)],sideAt(i-side*.004),hi-.26,wy-windowH/2-.16,side*.258,.128)
          if(j===1)m.sticker(sticker,placard.map,sideAt(i-side*.004),center,eave-.16,side*1.4,.21)
          if(first||last)m.sticker(sticker,placard.access,sideAt(i-side*.006),center,wy+windowH/2+.12,side*.327,.171)
        }
      }
      if(style.stripe&&len>.1){
        // Window-sill stripe with gold pin lines (R211).
        const y=wy-windowH/2-.1
        m.box(paint,style.stripe.color,[o+side*.012,y,center],[.006,.15,len])
        for(const k of sides)m.box(paint,style.stripe.pin,[o+side*.013,y+k*.088,center],[.006,.018,len])
      }
      if(style.sideSign==='roll'&&(first||last)&&usable>.4){
        // Rollsign behind the glass of the window nearest each car end.
        const z=first?lo+.42:hi-.42
        m.sticker(ink,placard.destination,sideAt(o-side*.03),z,wy+windowH/2-.13,-side*.62,.155)
      }
      if(j===mid&&style.sideSign==='led'){
        // Exterior route sign: lit bullet and destination above the window line.
        const y=wy+windowH/2+.17,z=center
        m.box(rubber,0x172329,[o+side*.007,y,z],[.015,.2,.86])
        m.sticker(ink,placard.destination,sideAt(o+side*.017),z,y,-side*.78,.18)
      }
      if((first||last)&&m.detailed){
        // Car number on the stainless near each end, as stencilled on the real fleet.
        const z=first?a+.42:v-.42
        m.sticker(ink,placard.number,sideAt(o+side*.012),z,eave-.14,-side*.42,.12)
      }
      if(j<f.doors.length)carDoor(m,f,g,side,f.doors[j],j,reverse)
    }
    m.box(trim,0x737c82,[o-side*.008,b-.222,(front+back)/2],[.024,.023,back-front])
    m.box(chrome,0xcad2d4,[o+side*.005,eave-.013,(front+back)/2],[.013,.024,back-front])
    // Letterboard rail above the windows.
    m.box(alloy,steel(f,.9),[o+side*.006,wy+windowH/2+.04,(front+back)/2],[.012,.018,back-front])
    for(const z of f.doors){
      if(style.front==='r211'){
        // Twelve lamps around each doorway, green while open, red while closing.
        const lamp=reverse?rearLamp:doorLamp,top=b+g.doorHeight+.05
        for(let k=0;k<4;k++)m.box(lamp,0x2fa34a,[o+side*.01,top,z+(k-1.5)*D/4],[.012,.03,.07])
        for(const d of sides)for(let k=0;k<4;k++)m.box(lamp,0x2fa34a,[o+side*.01,b+.45+k*.45,z+d*(D/2+.06)],[.012,.07,.03])
        continue
      }
      if(style.front==='irt'||style.front==='bonnet')continue
      // Exterior door indicator lamps at the cant rail.
      m.box(trim,0x55595c,[o+side*.009,eave-.12,z+D/2+.12],[.019,.09,.077])
      m.box(reverse?rearLamp:doorLamp,0x8c2424,[o+side*.025,eave-.12,z+D/2+.12],[.021,.05,.042])
    }
  }
}

/** Half of the rubber bellows between open-gangway cars; the next car adds the other half. */
export function bellows(m:CoachMesh,f:TrainSpec,g:CarSpace,cab:boolean){
  if(!styleOf(f).gangway)return
  const ends:[number,number][]=[[g.back,f.length/2]]
  if(!cab)ends.push([-f.length/2,g.front])
  const w=g.half*2-.28,h=2.25,y=f.floor+h/2-.05
  for(const [a,v] of ends){
    const z=(a+v)/2,len=v-a+.01
    for(let k=0;k<5;k++)m.box(rubber,k%2?0x1c1f22:0x2a2e31,[0,y,mix(a,v,(k+.5)/5)],[w+(k%2?0:.04),h+(k%2?0:.04),len/5])
    m.box(rubber,0x16181a,[0,y,z],[w-.12,h-.12,len])
  }
}
export function roof(m:CoachMesh,f:TrainSpec,g:CarSpace){
  const {eave,half,front,back,ceiling}=g
  const color=tint(f.body,.8)
  const crown=f.height-eave
  const cap=(a:number,z:number):V=>[half*Math.sin(a),eave+crown*Math.pow(Math.max(0,Math.cos(a)),.58),z]
  m.patch(alloy,color,(u,v)=>cap((u-.5)*Math.PI,mix(front,back,v)),m.detailed?32:14,1)
  m.box(lining,0xe7e6e0,[0,ceiling+.016,(front+back)/2],[(half-.24)*2,.038,back-front])
  // Roof-mounted air-conditioning units with their grilles.
  for(const z of [front+2.4,back-2.4]){
    m.box(alloy,tint(f.body,.72),[0,f.height+.05,z],[1.6,.16,2.1])
    if(!m.distant)for(let k=-6;k<=6;k++)m.box(trim,0x5a6062,[k*.11,f.height+.135,z],[.05,.012,1.8])
  }
  for(const sign of sides) {
    const p:V[]=[[sign*(half-.116),eave-.006,front],[sign*(half-.193),ceiling-.087,front],[sign*(half-.366),ceiling,front]]
    m.loft(lining,0xd5d5d1,p,p.map(([x,y])=>[x,y,back]))
    if(m.detailed) {
      for(let z=front+1.21;z<back-.62;z+=1.62){
        m.box(trim,0x69686a,[sign*.69,f.height-.014,z],[.771,.017,.032])
      }
    }
  }
}
