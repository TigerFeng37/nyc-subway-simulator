import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'
import {bulletOf,drawBullet,mph,serviceLabel} from './nyc.ts'
export {registerRouteColor} from './nyc.ts'
import type { TrainSpec } from './fleet'
import type { Rect } from './geometry'

export interface StopLabel {name:string, code:string, en:string, d?:number}
export interface RunLabels {calls?:readonly StopLabel[], type?:string, lowDetail?:boolean}
type Ctx=CanvasRenderingContext2D
type Region=[number,number,number,number]

const A:Record<string,Region>={
  destination:[0,0,768,192], service:[768,0,256,192], number:[1024,0,480,192], emblem:[1504,0,192,192], line:[1696,0,352,192],
  operator:[896,384,384,128],
  doornote:[0,192,256,320], map:[256,192,640,320], access:[896,192,384,192], call:[1280,192,224,320],
  caution:[1504,192,64,320], label:[1568,192,480,320],
  ad0:[0,512,1024,512],ad1:[1024,512,1024,512],ad2:[0,1024,1024,512],ad3:[1024,1024,1024,512],
  ad4:[0,1536,1024,512],ad5:[1024,1536,1024,512],ad6:[0,2048,1024,512],ad7:[1024,2048,1024,512],
  cabStrip:[0,2560,1024,256],status:[1024,2560,512,256],staff:[1536,2560,512,256],
  runSheet:[0,2816,400,512], turnLabel:[400,2816,520,88], buttonLabel:[400,2904,520,92],
  lockLabel:[400,2996,520,104], register:[400,3100,520,228],
  notch:[920,2816,144,512], safety:[1064,2816,560,160], key:[1064,2976,560,160],
  driver:[1064,3136,560,192], doorLabel:[1624,2816,424,224], breakers:[1624,3040,424,288]
}
const D:Record<string,Region>={speed:[0,0,512,340], consist:[512,0,512,340],travel:[0,340,1024,172],
  car:[1024,0,128,128],carLabel:[1024,128,128,64]}
const rects=(regions:Record<string,Region>,width:number,height:number)=>{
  const output:Record<string,Rect>={}
  for(const [key,[x,y,w,h]] of Object.entries(regions)){
    const pad=key==='number'?16:key==='destination'?7:/^ad\d$/.test(key)?5:2
    output[key]=[(x+pad)/width,(y+pad)/height,(w-pad*2)/width,(h-pad*2)/height]
  }
  return output
}
export const placard=rects(A,2048,3328)
export const screen=rects(D,1152,512)
function sheet(width:number,height:number,scale=1) {
  const canvas=document.createElement('canvas')
  canvas.width=width*scale
  canvas.height=height*scale
  const ctx=canvas.getContext('2d',{alpha:false})!
  ctx.scale(scale,scale)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return {ctx,texture}
}
function draw(c:Ctx,region:Region,bg:string,paint:(w:number,h:number)=>void){
  const [x,y,w,h]=region
  c.save()
  c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  paint(w,h)
  c.restore()
}
function text(c:Ctx,s:string,x:number,y:number,size:number,ink='#fff',weight=700,width?:number) {
  c.fillStyle=ink
  c.font=weight+' '+size+'px "Inter Variable", "Helvetica Neue", Arial, sans-serif'
  c.fillText(s,x,y,width)
}
// The English lettering has to fit the same physical panels. Use a real
// condensed face for narrow cells, keeping long station names complete.
function legend(c:Ctx,s:string,x:number,y:number,size:number,ink:string,width:number){
  c.fillStyle=ink
  c.font='600 '+size+'px "Inter Variable", "Helvetica Neue", Arial, sans-serif'
  const measured=c.measureText(s).width
  if(measured>width)c.font='600 '+Math.max(size*.72,Math.floor(size*width/measured))+'px "Inter Variable", "Helvetica Neue", Arial, sans-serif'
  c.fillText(s,x,y,width)
}
function block(c:Ctx,x:number,y:number,w:number,h:number,color:string,r=0) {
  c.fillStyle=color;c.beginPath()
  if(r)c.roundRect(x,y,w,h,r)
  else c.rect(x,y,w,h)
  c.fill()
}
function stroke(c:Ctx,color:string,width:number,...pts:[number,number][]) {
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  pts.forEach(([x,y],i)=>i===0?c.moveTo(x,y):c.lineTo(x,y))
  c.stroke()
}
function circle(c:Ctx,x:number,y:number,r:number,color:string) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function badge(c:Ctx,code:string,x:number,y:number,r:number,led=false){
  drawBullet(c,code,x,y,r,led)
}
function matrix(c:Ctx,w:number,h:number){
  c.fillStyle='rgba(0,0,0,.46)'
  for(let i=0;i<h;i+=5)c.fillRect(0,i,w,1.2)
  for(let i=0;i<w;i+=5)c.fillRect(i,0,1.1,h)
}
const stationName=(s:StopLabel|undefined,fallback='')=>s?.en||s?.name||fallback
const adsPath='/art/car-ads.png'
let ads:HTMLImageElement|undefined
let adsReady:Promise<void>|undefined

/** The world loader and the atlas share one decoded source. A camera cut or a
 * recording can therefore use the complete printed cards on its first frame. */
export function preloadTrainAds():Promise<void>{
  if(!adsReady){
    const art=new Image()
    art.src=adsPath
    adsReady=art.decode().then(()=>{
      if(art.naturalWidth!==2048||art.naturalHeight!==2048) throw Error('Expected a 2 × 4 train advertising sheet')
      ads=art
    }).catch(error=>{adsReady=undefined;throw error})
  }
  return adsReady
}
function carriageAds(ctx:Ctx,texture:CanvasTexture){
  const paint=(art:HTMLImageElement)=>{
    ctx.drawImage(art,0,512,2048,2048)
    texture.needsUpdate=true
  }
  if(ads){ paint(ads); return }
  let released=false
  texture.addEventListener('dispose',()=>{released=true})
  void preloadTrainAds().then(()=>{if(!released&&ads)paint(ads)}).catch(error=>console.warn(error))
}
function decals(spec:TrainSpec,destination:string,service:string,stops:readonly StopLabel[],run:RunLabels|undefined,code:string) {
  const {ctx:c,texture}=sheet(2048,3328,run?.lowDetail?.5:1)
  const st=stops.find(s=>s.name===destination)
  const route=bulletOf(code),line=route.color
  const dest=stationName(st,destination)
  const kind=serviceLabel(run?.type,code)
  // Exterior LED route sign: lit bullet, then the terminal in amber pixels.
  draw(c,A.destination,'#05080b',(w,h)=>{
    badge(c,code,96,96,74,true)
    legend(c,dest,468,kind==='Local'?96:78,dest.length>18?86:104,'#ffc35a',580)
    if(kind!=='Local')legend(c,kind.toUpperCase(),468,158,44,'#ffc35a',560)
    matrix(c,w,h)
  })
  draw(c,A.service,'#05080b',(w,h)=>{
    legend(c,kind==='Express'?'EXP':kind==='Shuttle'?'SHUTTLE':'LCL',128,98,kind==='Shuttle'?62:110,kind==='Express'?'#ff5a3c':'#5ee08f',236)
    matrix(c,w,h)
  })
  // Stencilled car number on bare stainless.
  draw(c,A.number,'#bfc5c8',()=>{
    text(c,spec.number,241,104,150,'#151719',800,440)
  })
  draw(c,A.emblem,'#05080b',(w,h)=>{
    badge(c,code,96,96,82,true)
    matrix(c,w,h)
  })
  draw(c,A.operator,'#c9cfd1',()=>{
    text(c,spec.number,192,64,74,'#151719',800,360)
  })
  if(run?.lowDetail)return {texture,repaintCab:()=>{}}
  draw(c,A.line,'#f7f7f4',()=>{
    badge(c,code,70,96,56)
    legend(c,kind+' service',226,96,40,'#16191c',230)
  })
  draw(c,A.doornote,'#fdfdfb',(w,h)=>{
    block(c,0,0,w,h,'#d6312b')
    block(c,10,10,w-20,h-20,'#fdfdfb',10)
    // A flat hand on a door edge, drawn from simple shapes.
    block(c,96,58,64,104,'#d6312b',18)
    for(let i=0;i<4;i++)block(c,96+i*16,32+(i%3)*4,12,40,'#d6312b',6)
    stroke(c,'#d6312b',9,[64,46],[192,180])
    legend(c,'Do not lean',128,224,40,'#16191c',224)
    legend(c,'on door',128,270,40,'#16191c',224)
  })
  draw(c,A.map,'#fbfbf8',(w,h)=>{
    // In-car strip map: one route line, a dot per stop and slanted names.
    block(c,0,0,w,40,'#16191c')
    badge(c,code,24,20,15)
    legend(c,dest.toUpperCase()+'  ·  '+kind.toUpperCase(),w/2,21,24,'#fff',560)
    const list=stops.slice(0,Math.min(stops.length,24))
    const y=h-66
    stroke(c,line,10,[22,y],[w-22,y])
    list.forEach((s,i)=>{
      const x=22+(w-44)*i/Math.max(1,list.length-1)
      circle(c,x,y,7,'#fff');circle(c,x,y,4.5,'#16191c')
      c.save();c.translate(x+4,y-14);c.rotate(-Math.PI/4)
      c.textAlign='left'
      c.fillStyle='#16191c';c.font='600 15px "Inter Variable", Arial, sans-serif'
      c.fillText(stationName(s),0,0,190)
      c.restore()
    })
    block(c,0,h-24,w,24,'#e7e7e3')
    legend(c,stationName(stops[0])+'   ⇄   '+stationName(stops.at(-1),dest),w/2,h-12,17,'#333',w-20)
  })
  draw(c,A.access,'#1d5fb4',()=>{
    text(c,'♿',78,96,104)
    legend(c,'Priority seating',254,70,42,'#fff',236)
    legend(c,'Please offer this seat',254,124,26,'#e6eefc',236)
    legend(c,'to riders who need it',254,156,26,'#e6eefc',236)
  })
  draw(c,A.call,'#f4f5f1',()=>{
    block(c,0,0,224,84,'#16191c')
    legend(c,'EMERGENCY',112,42,38,'#ffcf3f',208)
    legend(c,'INTERCOM',112,140,46,'#16191c',208)
    circle(c,112,210,34,'#1f6fd1')
    legend(c,'Press',112,262,30,'#16191c',208)
    legend(c,'to talk to crew',112,294,26,'#3a3f44',208)
  })
  draw(c,A.caution,'#ffd629',()=>{
    c.save();c.translate(32,160);c.rotate(-Math.PI/2)
    legend(c,'STAND CLEAR',0,2,38,'#16191c',300)
    c.restore()
  })
  draw(c,A.label,'#f6f6f2',()=>{
    block(c,0,0,480,58,'#16191c')
    legend(c,'RIDE COURTEOUSLY',240,30,36,'#fff',440)
    const rules=['Let riders off first','Take one seat only','Keep bags off seats','Stand clear of the doors']
    rules.forEach((r,i)=>{
      circle(c,46,98+i*52,14,line)
      legend(c,r,250,98+i*52,30,'#16191c',380)
    })
    legend(c,'Report anything unusual to the crew.',240,300,21,'#555',440)
  })
  draw(c,A.staff,'#16191c',()=>{
    legend(c,'CREW ONLY',256,96,82,'#fff',480)
    legend(c,'No passengers beyond this door',256,184,36,'#d5d8db',480)
  })
  draw(c,A.doorLabel,'#fdfcf8',()=>{
    block(c,0,0,424,74,'#d6312b')
    legend(c,'DO NOT HOLD DOORS',212,38,40,'#fff',400)
    legend(c,'Holding doors delays',212,122,36,'#16191c',400)
    legend(c,'your train and others.',212,172,36,'#16191c',400)
  })
  const repaintCab=()=>{
    cabPrints(c,spec,destination,service,stops,run,code)
    texture.needsUpdate=true
  }
  repaintCab()
  carriageAds(c,texture)
  return {texture,repaintCab}
}

function cabPrints(c:Ctx,spec:TrainSpec,destination:string,service:string,stops:readonly StopLabel[],run:RunLabels|undefined,code:string){
  const line=bulletOf(code).color
  draw(c,A.cabStrip,'#262e31',()=>{
    const labels=['HEADLIGHTS','CAB LIGHT','FAN','COOL','HEAT','PA','BUZZER','HORN']
    labels.forEach((s,i)=>{
      block(c,5+128*i,21,117,86,'#12171d',4)
      legend(c,s,64+128*i,65,34,'#e4e1d2',107)
      legend(c,'ON',64+128*i,152,28,'#e4e1d2',100)
      legend(c,'OFF',64+128*i,222,28,'#e4e1d2',100)
    })
  })
  draw(c,A.status,'#151b20',()=>{
    const labels=['DOORS','BRAKE','NORMAL','DYNAMIC','EMERGENCY','POWER']
    labels.forEach((s,i)=>{
      const x=12+i%3*164,y=15+113*Math.floor(i/3)
      block(c,x,y,151,96,['#1b7c5c','#3e4445','#704419','#1d312d','#592420','#273331'][i],5)
      legend(c,s,x+76,y+49,38,i===0?'#e3fff1':'#aaa79c',137)
    })
  })
  draw(c,A.runSheet,'#e8e4d6',(w,h)=>{
    block(c,0,0,w,11,line)
    const units=stops.findIndex(v=>v.name===destination)
    const dest=stationName(stops[units],destination)
    badge(c,code,34,52,22)
    legend(c,serviceLabel(run?.type,code)+' to '+dest,w/2+20,46,30,'#192124',300)
    legend(c,'Run '+(service.replace(/\s/g,'').slice(-6)||'01'),w/2+20,82,22,'#1a3947',300)
    const arr=run?.calls?.length?run.calls:units===0?stops.toReversed():Array.from(stops)
    const cols=arr.length>15?2:1,n=Math.ceil(arr.length/cols)
    const step=Math.min(36,364/Math.max(n,1))
    for(let k=0;k<cols;k++)legend(c,'STATION',13+k*188+(cols===1?150:90),110,17,'#313e40',180)
    if(cols===1)legend(c,'mi',346,110,17,'#313e40',44)
    arr.forEach((s,i)=>{
      const a=i%n,k=Math.floor(i/n),x=13+k*188,y=128+a*step
      const span=cols===1?374:185
      block(c,x,y,span,step,a%2===0?'#d1d8cc':'#edebdf')
      stroke(c,'#8d999b',1,[x,y],[x+span,y])
      const font=Math.min(24,step*.82)
      legend(c,stationName(s),x+(cols===1?150:92),y+step/2,font,'#141b24',cols===1?290:176)
      if(cols===1&&typeof s.d==='number')legend(c,(s.d/1609.344).toFixed(1),x+340,y+step/2,font,'#243a4a',58)
      if(s.name===destination)stroke(c,'#be3323',3,[x+8,y+step-3],[x+span-6,y+step-5])
    })
    stroke(c,'#3a4846',2,[11,121],[11,h-13],[w-11,h-13],[w-11,121],[11,121])
  })
  draw(c,A.turnLabel,'#ddd8c3',()=>legend(c,'FWD     OFF     REV',260,48,49,'#172021',498))
  draw(c,A.buttonLabel,'#252c31',()=>legend(c,'STOP    ACK    START',260,50,47,'#d7d8cc',498))
  draw(c,A.lockLabel,'#efc426',()=>legend(c,'CHECK DOORS',260,55,54,'#261e16',498))
  draw(c,A.register,'#ebe9dc',()=>{
    legend(c,'CAR NUMBER',260,49,40,'#282b2a',498)
    text(c,spec.number,260,139,101,'#181e29',650)
  })
  draw(c,A.notch,'#11181e',()=>{
    for(let i=-8;i<=5;i++){
      const y=17+(i+8)*36
      block(c,4,y,34,4,i===0?'#ffd124':'#aaadac')
      text(c,i===0?'C':(i>0?'P':'B')+Math.abs(i),96,y+4,30,i===0?'#ffd124':'#e3e2d5')
    }
  })
  draw(c,A.safety,'#f5c837',()=>legend(c,'CHECK SIGNALS & DOORS',280,83,48,'#211e1c',536))
  draw(c,A.key,'#171c24',()=>{
    legend(c,'STOP        RUN',280,44,44,'#eeeae1',538)
    legend(c,'START     NEUTRAL     ON',280,118,36,'#eeeae1',538)
  })
  draw(c,A.driver,'#eaebe2',()=>{
    legend(c,'POINT & CALL',280,56,59,'#af2925',530)
    legend(c,'Signals, doors, platform',280,141,41,'#1d2632',532)
  })
  draw(c,A.breakers,'#cccbbd',()=>{
    const labels=['Lights','Headlights','Markers','PA','Signs','Info']
    block(c,10,14,404,99,'#262925')
    for(let i=0;i<labels.length;i++){
      const x=47+i*66
      block(c,x-28,120,56,152,'#eeecdf')
      c.save();c.translate(x,196);c.rotate(-Math.PI/2)
      legend(c,labels[i],0,0,30,'#323637',138)
      c.restore()
    }
  })
}
/** Speed is simulated in km/h. New York cab gauges read miles per hour. */
function speedDial(c:Ctx,speedKmh:number,notch:number,limitKmh:number) {
  const speed=mph(speedKmh),limit=limitKmh>0?Math.round(mph(limitKmh)/5)*5:0
  const top=60
  const cx=220,cy=180,r=126
  const angle=(n:number)=>Math.PI*(.78+n/top*1.44)
  const pos=(i:number,k:number):[number,number]=>[cx+k*Math.cos(angle(i)),cy+k*Math.sin(angle(i))]
  circle(c,cx,cy,154,'#080b0e')
  circle(c,cx,cy,145,'#d7d4c3')
  circle(c,cx,cy,139,'#edead9')
  const fg='#1d2528'
  const over=limit>0&&speed>limit+.4
  if(limit>0){
    c.beginPath();c.arc(cx,cy,r+6,angle(limit),angle(top))
    c.strokeStyle=over?'#ff563e':'#a44a39';c.lineWidth=6;c.stroke()
    stroke(c,over?'#ff4221':'#c58f00',5,pos(limit,r+12),pos(limit,r-9))
    block(c,8,98,68,96,over?'#bf2814':'#202931',5)
    legend(c,'LIMIT',42,124,20,'#ffe594',60)
    text(c,String(limit),42,164,36,'#fff29a',700,62)
  }
  for(let i=0;i<=top;i++){
    const major=i%10===0,mid=i%5===0
    stroke(c,fg,major?3:mid?2:1,pos(i,r-(major?15:mid?10:6)),pos(i,r+1))
    if(major)text(c,''+i,...pos(i,r-32),20,fg,600)
  }
  text(c,'MPH',cx,cy-41,17,fg,700)
  stroke(c,'#9d2314',5,[cx,cy],pos(Math.min(top,speed),r-14))
  circle(c,cx,cy,13,'#263035')
  block(c,168,219,103,55,'#050a0f',5)
  text(c,String(Math.round(speed)),cx,250,48,over?'#ff6242':'#fff6d8',500)
  const power=notch>0,brake=notch<0
  const name=power?'P'+notch:brake?notch<=-9?'EB':'B'+(-notch):'C'
  legend(c,'MASTER',441,47,22,'#becbdc',112)
  block(c,390,71,102,62,power?'#14684e':brake?'#835124':'#3a4654',4)
  text(c,name,441,105,36)
  for(let i=-8;i<=5;i++) {
    const active=i>0?i<=notch:i<0?i>=notch:true
    block(c,405,207-i*11,72,8,!active?'#324055':i>0?'#73f6c6':i<0?'#ffaf54':'#f0f0eb',1)
  }
  legend(c,brake?'BRAKE':power?'POWER':'COAST',442,310,22,'#c8deeb',108)
}
export function printing(spec:TrainSpec,destination:string,service:string,stops:readonly StopLabel[],run?:RunLabels,code=spec.code) {
  const {texture:atlas,repaintCab}=decals(spec,destination,service,stops,run,code)
  const {ctx:c,texture:display}=sheet(1152,512,run?.lowDetail?.125:1)
  display.minFilter=LinearFilter
  display.generateMipmaps=false
  const route=bulletOf(code)
  let oldKey=''
  let car=0
  const setCar=(index:number)=>{
    car=index
    oldKey=''
    draw(c,D.car,'#16191c',()=>text(c,String(index+1),64,69,91,'#f6f6ec',700,109))
    draw(c,D.carLabel,'#c9cbc6',()=>legend(c,'Car '+(index+1),64,34,36,'#1a2129',112))
    display.needsUpdate=true
  }
  const update=(speed:number,notch:number,left:number,right:number,next:string,atStation=left>.01||right>.01,limit=0)=>{
    const side=left>.01?'Left':right>.01?'Right':''
    const key=[Math.round(speed),notch,left>.01,right>.01,next,atStation,limit].join('|')
    if(oldKey===key)return
    oldKey=key
    const station=stops.find(s=>s.name===next)
    const dest=stationName(stops.find(s=>s.name===destination),destination)
    draw(c,D.speed,'#0c1522',()=>speedDial(c,speed,notch,limit))
    draw(c,D.consist,'#101b25',()=>{
      block(c,0,0,512,44,'#38526f')
      legend(c,'Train status',96,23,26,'#fff',180)
      text(c,spec.number,435,23,21,'#f4f0b4',500)
      const doorInk=side?'#ffb545':'#58e0a9'
      const state=left>.01&&right>.01?'Both open':left>.01?'Left open':right>.01?'Right open':'Closed'
      legend(c,atStation?'AT':'NEXT',48,83,22,'#bfd2e4',69)
      legend(c,stationName(station,next),212,83,37,'#fff',246)
      block(c,343,52,2,64,'#36485c')
      legend(c,'DOORS',426,67,20,'#bfd2e4',145)
      legend(c,state,426,98,30,doorInk,147)
      const dx=456/spec.count
      for(let i=0;i<spec.count;i++){
        block(c,26+i*dx,151,dx-4,51,i===car?'#69c5ea':'#b9c8cf',3)
        text(c,String(i+1),26+(i+.5)*dx,179,23,'#192434')
        for(let j=0;j<spec.doors.length;j++){
          const x=29+i*dx+j*(dx-8)/spec.doors.length
          block(c,x,129,6,14,left>.01?'#ffba46':'#49c499')
          block(c,x,211,6,14,right>.01?'#ffba46':'#49c499')
        }
        block(c,26+i*dx,247,dx-5,29,'#325c82',3)
        legend(c,side?'Open':'Closed',24+(i+.5)*dx,262,19,'#fff',dx-9)
      }
      const tabs=['Status','Equip.','Info','HVAC','Route','Setup']
      tabs.forEach((label,i)=>{
        block(c,3+i*85,297,80,38,i===0?'#3375b6':'#36465b')
        legend(c,label,43+i*85,317,20,'#fff',74)
      })
    })
    // Passenger display over the doors: route bullet, next or current stop
    // and the terminal, in the plain black-and-white of New York signage.
    draw(c,D.travel,'#f9faf7',(w,h)=>{
      block(c,0,0,172,h,'#16191c')
      badge(c,code,86,64,44)
      legend(c,serviceLabel(run?.type,code),86,136,24,'#fff',160)
      legend(c,atStation?'This stop':'Next stop',290,34,28,'#52585e',220)
      legend(c,stationName(station,next||dest),486,96,68,'#09192a',600)
      block(c,800,14,2,h-28,'#c0c8d6')
      legend(c,'To',912,46,24,'#52585e',200)
      legend(c,dest,912,96,dest.length>16?26:32,'#19243a',210)
      if(side)legend(c,side+' doors',912,140,22,'#b3261e',200)
      block(c,172,h-7,w-172,7,route.color)
    })
    display.needsUpdate=true
  }
  const refreshLanguage=()=>{
    repaintCab()
    // Force the next frame to refresh both monitors even when stationary.
    oldKey=''
  }
  if(!run?.lowDetail)update(0,0,0,0,stops[0]?.name||destination)
  return {atlas,display,update,setCar,refreshLanguage}
}
