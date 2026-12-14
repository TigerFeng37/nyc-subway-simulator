import { CanvasTexture, LinearFilter, Mesh, MeshBasicMaterial, SRGBColorSpace, Vector3, type Group } from 'three'
import { mph } from '../lines.ts'
import { trainStatus } from './ntt-desk.ts'
import type { TrainSpec } from './fleet.ts'

/** Only the lead car owns live instruments. Its geometry and the original
 * blank glass material can still be shared with the cab at the other end. */
function bindScreen(car:Group,name:string,width:number,height:number){
  const target=car.getObjectByName(name)
  if(!(target instanceof Mesh))return
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d',{alpha:false})!
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  const map=new CanvasTexture(canvas)
  map.flipY=false
  map.colorSpace=SRGBColorSpace
  map.minFilter=LinearFilter
  map.generateMipmaps=false
  const original=target.material
  const material=new MeshBasicMaterial({map,toneMapped:false})
  material.name='nyc_'+name
  target.material=material
  return {
    rect(x:number,y:number,w:number,h:number,color:string){
      ctx.fillStyle=color
      ctx.fillRect(x,y,w,h)
    },
    label(value:string,x:number,y:number,size:number,limit:number,color:string){
      ctx.fillStyle=color
      ctx.font='700 '+size+'px "Helvetica Neue",Arial,sans-serif'
      ctx.fillText(value,x,y,limit)
    },
    refresh(){map.needsUpdate=true},
    dispose(){
      if(target.material===material)target.material=original
      material.dispose()
      map.dispose()
    }
  }
}

// The retrofit on the corner post has a narrow red lens and two digits.
// A blank tens position keeps the single zero offset at a stop.
const segments=[0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f]
const strokes=[[5,0,25,5],[30,5,5,21],[30,31,5,21],[5,52,25,5],
               [0,31,5,21],[0,5,5,21],[5,26,25,5]]
function speedBox(screen:NonNullable<ReturnType<typeof bindScreen>>,mph:number){
  screen.rect(0,0,162,90,'#180e0d')
  const value=Math.max(0,Math.min(99,Math.round(mph)))
  for(let i=0;i<2;i++){
    const digit=i?value%10:Math.floor(value/10)
    const mask=!i&&!digit?0:segments[digit]
    for(let j=0;j<7;j++){
      const [x,y,w,h]=strokes[j]
      screen.rect(41+46*i+x,16+y,w,h,mask&(1<<j)?'#ff3619':'#321415')
    }
  }
  screen.refresh()
}

export function nycCab(car:Group,f:TrainSpec){
  const combined=car.getObjectByName('cab_controller')
  const power=car.getObjectByName('cab_power')
  const brake=car.getObjectByName('cab_brake')
  const air=car.getObjectByName('cab_air')
  const needleAxis=new Vector3(-.5,Math.SQRT1_2,.5)
  const legacy=f.series==='R46'||f.series.startsWith('R6')
  const modern=f.series.startsWith('R211')
  const systems=bindScreen(car,'cab_systems',512,320)
  const main=bindScreen(car,'cab_screen',512,320)
  const dial=bindScreen(car,'cab_speed',256,160)
  const velocity=bindScreen(car,'cab_velocity',162,90)
  let lastKey='', lastStatus='', lastDial='', disposed=false
  const update=(speed:number,notch:number,left:number,right:number,next:string,atStation:boolean,lineSpeed:number)=>{
    if(disposed)return
    // The R46 single handle sweeps across a rotary gate, while the
    // R62/R68 stands turn independently about their own vertical shafts.
    const level=Math.max(-9,Math.min(5,notch))
    const traction=Math.max(0,level)/5, braking=Math.max(0,-level)/9
    if(combined){
      if(f.series==='R46')combined.rotation.y=1.12*braking-.85*traction
      else combined.rotation.x=.57*braking-.48*traction
    }
    if(power)power.rotation.y=.89*traction
    if(brake)brake.rotation.y=-.92*braking
    // Visual indication of brake demand, not a pneumatic simulation.
    if(air)air.quaternion.setFromAxisAngle(needleAxis,-3.37*braking)

    const shown=mph(speed), limit=mph(lineSpeed), step=Math.round(level)
    const over=lineSpeed>0 && speed>lineSpeed
    const openL=left>.01, openR=right>.01
    const key=[shown,over,step,limit,openL,openR,next,atStation].join('|')
    if(key===lastKey)return
    lastKey=key
    const alarm='#ff593f', amber='#ffc355', clear='#66ebba', white='#ebf6ff'
    if(main){
      const bg=legacy?'#150e09':'#07141f', panel=legacy?'#321d0f':'#193247'
      const ink=legacy?amber:white, muted=legacy?'#dc9141':'#adcede'
      const handle=step===-9?'EB':step<0?'B'+(-step):step>0?'P'+step:'N'
      const doors=openL&&openR?'Both open':openL?'Left open':
        openR?'Right open':'Closed'
      main.rect(0,0,512,320,bg)
      main.label(String(shown),127,84,158,235,over?alarm:ink)
      main.label('mph',127,176,34,138,muted)
      main.rect(257,10,116,133,over?'#762117':panel)
      main.label('LIMIT',315,40,28,100,muted)
      main.label(limit>0?String(limit):'–',315,101,61,103,ink)
      main.rect(380,10,122,133,panel)
      main.label('NOTCH',441,40,28,110,muted)
      main.label(handle,441,101,61,110,step===-9?alarm:step<0?amber:step>0?clear:ink)
      main.label(doors,379,176,42,242,openL||openR?amber:clear)
      main.rect(0,212,512,108,panel)
      main.label(atStation?'AT':'NEXT',62,266,31,103,muted)
      main.label(next||'–',311,266,54,371,ink)
      main.refresh()
    }
    const statusKey=step+'|'+openL+'|'+openR
    if(systems&&lastStatus!==statusKey){
      lastStatus=statusKey
      for(const op of trainStatus(f.series,f.number,f.count,step,openL,openR)){
        if(op[0]==='box')systems.rect(op[1],op[2],op[3],op[4],op[5])
        else systems.label(op[1],op[2],op[3],op[4],op[5],op[6])
      }
      systems.refresh()
    }
    // The secondary readout is physically separate on newer desks. Keep
    // the compact amber glass on R142, R143, R160 and R188 cars.
    const dialKey=shown+'|'+over
    if(velocity&&lastDial!==String(shown)){
      lastDial=String(shown)
      speedBox(velocity,shown)
    }
    if(dial && lastDial!==dialKey){
      lastDial=dialKey
      dial.rect(0,0,256,160,modern?'#07141f':'#160e09')
      dial.label(String(shown),128,modern?65:83,modern?127:151,238,over?alarm:modern?white:amber)
      if(modern)dial.label('mph',128,137,29,130,'#adcede')
      dial.refresh()
    }
  }
  update(0,0,0,0,'',false,0)
  return {update,dispose(){
    if(disposed)return
    disposed=true
    systems?.dispose()
    main?.dispose()
    dial?.dispose()
    velocity?.dispose()
  }}
}
