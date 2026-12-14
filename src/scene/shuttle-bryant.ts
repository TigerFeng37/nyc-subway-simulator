import {HALF} from './geometry.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {connector} from './union-gallery-signs.ts'
import {ceramic} from './irt-surfaces.ts'
import {arrow,plate,enamel,label,accessibility} from './union-signs.ts'
import {center,exitModule,lines,panel as blade,routeGroup} from './nyc-sign-graphics.ts'
import {cross,fireDoors,legend,ticker} from './shuttle-signs.ts'
import {charcoal,faceWall,iron,ivory,panel,pavement,ribbonPanel,screen,steel,wall} from './shuttle-finish.ts'
import {bryantEnd,type Hall,sixth,sixthFloor} from './shuttle-plan.ts'
import {steps} from './shuttle-access.ts'

export function rescue(h:Hall){
  const {b,d,x,end,f,y,dir}=h
  pavement(h,end,52.48,-2.39,2.39,0x575452)
  for(const s of [-1,1]){
    faceWall(h,end,s*2.3,s*4.28)
    wall(h,end,52.5,s*2.36)
    faceWall(h,52.51,s*1.57,s*2.36)
    const key=plate(b,'shuttle-rescue',722,161,(p,w,h)=>{
      enamel(p,w,h);accessibility(p,83,89,58)
      label(p,'Area of Rescue',168,53,64,530);label(p,'Assistance',168,116,65,526)
    })
    if(s>0){
      panel(h,51.146,2.277,-1,key,1.973,.44,2.197)
      b.box('column',d(50.323),x(2.232),f+1.256,.189,.539,.281,iron)
      b.box('paint',d(50.323),x(2.125),f+1.282,.037,.447,.225,steel)
      b.box('strip',d(50.323),x(2.096),f+1.24,.029,.082,.081,0x376ac5)
    }else{
      panel(h,50.372,-2.266,1,screen(b,2),.798,1.443)
      panel(h,51.389,-2.266,1,screen(b,3),.798,1.443)
    }
    b.box('base',d(50.524),x(s*2.343),f+.087,.056,.175,4.028,charcoal)
  }
  fireDoors(h,48.681,4.312,y-.145)
  for(const k of [-1,1]){
    flushPanel(b,legend(b,k<0?'sixth-rescue':'times'),d(48.681),x(0),f+2.784,3.566,.561,k*dir*.063)
  }
  b.box('cement',d(50.514),x(0),y-.151,4.814,.317,4.048,0x8f8372)
  b.box('lamp',d(50.804),x(0),y-.361,1.949,.093,.119,0xfff9df)
}

// The pedestrian passage is on the former express trackway, at the
// same height as the shuttle. Use short mosaic panels through the bend.
export function corridor(h:Hall){
  const {b,d,x,f,dir,span}=h
  const roof=f+2.999,start=52.48,stop=151.914
  pavement(h,start,stop,-1.6,1.6,0x504c49)
  wall(h,start,stop,-1.602,f,roof,0xf4efe2)
  wall(h,start,stop,1.602,f,roof,0xf8f4ed)
  for(const s of [-1,1]){
    b.sweep('column',...span(start,stop),[[x(s*1.582),f],[x(s*1.582),f+.163]],0x342d27,1,1)
    b.sweep('base',...span(start,stop),[[x(s*1.581),roof-.141],[x(s*1.581),roof]],0x484037,1,1)
  }
  // South wall has warm and cool glass stripes at irregular intervals.
  const tones=[0x1b335b,0x9b392f,0x9677a5,0x26895b,0xe6a935,0x652457]
  for(let i=0;i<41;i++){
    const u=start+(i+.5)*(stop-start)/41
    const v=x(1.591)
    b.box('paint',d(u),v,(roof+f)/2,.017,2.712,i%3===2?.052:.029,tones[i%tones.length])
  }
  // One band of eleven screens separates two runs of irregular figures.
  for(const [u,w,count] of [[start,93.611,10],[104.721,151.25,12]]){
    const length=(w-u)/count
    for(let i=0;i<count;i++){
      const at=d(u+length*(i+.5))
      b.face(ribbonPanel(b,i%6),at,x(-1.548),f+1.508,length+.017,2.637,dir*HALF)
    }
  }
  for(let i=0;i<11;i++){
    const u=94.116+1.01*i
    panel(h,u,-1.513,1,screen(b,i%4),.914,1.626)
  }
  b.sweep('liner',...span(start,bryantEnd),[[x(-1.668),roof],[x(1.656),roof]],0x574c43,1,.925)
  for(const s of [-1,1]){
    const u=x(.85*s)
    b.sweep('column',...span(start,bryantEnd),[[u-.079,roof-.115],[u,roof-.183],[u+.079,roof-.115]],iron,1,.866)
    for(const off of [-.079,0,.079]){
      const v=x(1.063*s+off)
      b.sweep('steel',...span(start,bryantEnd),[[v-.032,roof-.074],[v,roof-.143],[v+.032,roof-.074]],0x716358,1,.883)
    }
  }
  for(let i=0;i<41;i++){
    const u=53.544+3.048*i
    b.box('column',d(u),x(0),roof-.104,3.19,.183,.157,iron)
    b.box('column',d(u+.221),x(0),roof-.168,1.762,.12,.108,charcoal)
    b.box('lamp',d(u+.221),x(0),roof-.25,1.641,.048,.101,0xfff1d3)
    b.face('reflection',d(u+.226),x(0),f+.012,1.72,2.975,0,0xffeed8,-HALF)
  }
  for(const u of [75.01,113.107,142.02]){
    cross(h,u,0,2.696,legend(b,'sixth'),legend(b,'times'),roof-.088)
  }
  ticker(h,60.364,0,roof-.104)
  ticker(h,128.334,0,roof-.104)
}

function stairHeader(h:Hall,side:number){
  return plate(h.b,'shuttle-bryant-'+side,1344,218,blade((p,w)=>{
    arrow(p,5.5,center,4.83,0,true)
    exitModule(p,11,12)
    lines(p,['Bryant Park','42 Street &','6 Avenue'],23.6,w-60,3)
    lines(p,side<0?['Downtown &','Brooklyn']:['Uptown &','Queens'],w-35.8,23.3,3)
    routeGroup(p,'BDFM',w-12,12,true)
  }))
}

export function sixthAve(h:Hall){
  const {b,f,d,x,dir,span}=h
  const roof=f+2.999,ground=f+sixthFloor
  // The lateral opening is on the south. The stairs turn down to the
  // separate Sixth Avenue islands on either side of the central landing.
  pavement(h,151.913,bryantEnd,-1.6,.524,0x555050)
  pavement(h,161.4,166.4,.524,2.76,0x565250)
  wall(h,151.91,bryantEnd,-1.605,f,roof)
  wall(h,151.91,154.27,.534,f,roof)
  wall(h,173.527,bryantEnd,.534,f,roof)
  wall(h,154.26,173.54,2.732,ground,roof)
  b.sweep('cement',...span(154.18,173.62),[[x(.496),roof],[x(2.77),roof]],0xa99d8f,.982)
  faceWall(h,bryantEnd,-1.633,.532,f,roof)
  fireDoors(h,151.713,2.996,roof)
  for(const flight of sixth){
    const {v,width,head,foot}=flight
    const s=Math.sign(head-foot),stop=head+s*3.52
    const [a,z]=span(head,foot)
    steps(h,flight,sixthFloor)
    b.sweep(ceramic(b,'square'),a,z,[[x(.514),ground],[x(.514),f+.081]],0xdcd7cb,1.2192,1)
    b.sweep('column',a,z,[[x(.511),f+.071],[x(.511),f+.168]],iron)
    for(let i=0;i<7;i++){
      const u=foot+(head-foot)*i/6
      b.pole('steel',d(u),x(.511),f+.559,.029,1.126,steel)
    }
    for(const ht of [.448,1.092])b.pipe('chrome',a,z,x(.511),f+ht,.031,steel)
    const header=stairHeader(h,s)
    cross(h,foot-s*.205,v,width,s>0?header:legend(b,'night'),s>0?legend(b,'night'):header,roof-.15)
    const key=connector(b,'to-D16')
    pavement(h,head,stop,.52,2.755,0xbc9582,ground)
    for(const k of [-1,1])wall(h,head,stop,v+k*1.075,ground,f-.151)
    b.sweep('cement',...span(head,stop),[[x(.51),f-.157],[x(2.767),f-.157]],0x938b78)
    faceWall(h,head,.49,2.713,f-.118,roof,ivory)
    faceWall(h,stop,.511,2.802,ground,f-.128,0x484346)
    b.box('lamp',d(head+s*1.461),x(v),f-.211,1.491,.074,.161,0xfff2d2)
    flushPanel(b,key,d(stop),x(v),ground+2.26,1.965,.31,-s*dir*.074)
    for(const off of [-.33,.33])b.box('paint',d(stop-s*.075),x(v+off),ground+.942,.645,1.826,.037,charcoal)
  }
}
