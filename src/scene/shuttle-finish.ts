import {HALF,PI,random,tint,type Batch} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {ceramic} from './irt-surfaces.ts'
import {pitch,type Hall} from './shuttle-plan.ts'

type Ctx=CanvasRenderingContext2D
export const ivory=0xe7e2d5,charcoal=0x38383a,iron=0x2c2d30,steel=0x9d9c96

// A few individually shaded tesserae cross each grout line. Keep the
// design in the material rather than making thousands of tiny meshes.
function mosaic(p:Ctx,w:number,h:number,size:number,seed:number){
  const rng=random(seed)
  for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
    p.fillStyle=rng()<.53?'#e5dab020':'#24181617'
    p.fillRect(x,y,size,size)
    p.fillStyle='#2d261a49';p.fillRect(x,y,size,.95);p.fillRect(x,y,.86,size)
    if(rng()<.29){p.fillStyle='#fffdf853';p.fillRect(x+1,y+1,size-2,.9)}
  }
}

// The Grand Central track wall has an ochre skyline of little roofs
// and semicircles over the station name, above a white tile field.
export function grandBand(b:Batch){
  return plate(b,'shuttle-gct-fascia',1880,122,(p,w,h)=>{
    p.fillStyle='#e8d7b2';p.fillRect(0,0,w,h)
    for(const y of [0,h-5]){p.fillStyle='#8c704d';p.fillRect(0,y,w,.04*h)}
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=w*.5+s*(590+i*137)
      p.fillStyle='#a85947'
      p.beginPath();p.moveTo(x-64,111);p.lineTo(x,14);p.lineTo(x+64,111);p.closePath();p.fill()
      p.fillStyle=i%2?'#d9bc94':'#6d7879'
      p.beginPath();p.arc(x,111,39,PI,PI*2);p.fill()
      p.fillStyle='#aa8153';p.fillRect(x+64,8,5,105)
    }
    p.fillStyle='#463126';p.font='bold 91px Georgia, serif';p.textAlign='center'
    p.textBaseline='middle';p.fillText('GRAND CENTRAL',w/2,67,995)
    mosaic(p,w,h,6,1224)
  })
}

export function timesRelic(b:Batch,name:boolean){
  return plate(b,name?'shuttle-knickerbocker':'shuttle-42-mosaic',name?1536:338,name?171:592,(p,w,h)=>{
    p.fillStyle=name?'#d3c3a2':'#e9d3a4';p.fillRect(0,0,w,h)
    p.textAlign='center';p.textBaseline='middle'
    if(name){
      p.strokeStyle='#98805b';p.lineWidth=6;p.strokeRect(6,6,w-12,h-12)
      p.font='bold 124px Georgia, serif'
      p.fillStyle='#f3e9d3';p.fillText('KNICKERBOCKER',w/2+2,h/2+6,w-60)
      p.fillStyle='#887654';p.fillText('KNICKERBOCKER',w/2,h/2+2,w-60)
      p.fillStyle='#c4b493';p.fillText('KNICKERBOCKER',w/2-2,h/2,w-60)
    }else{
      p.fillStyle='#314557'
      p.fillRect(26,24,w-52,211);p.fillRect(26,252,w-52,h-276)
      p.strokeStyle='#9f7035';p.lineWidth=9;p.strokeRect(11,11,w-22,h-22)
      p.fillStyle='#fff0ce';p.font='bold 196px Georgia, serif';p.fillText('42',w/2,137,w-84)
    }
    mosaic(p,w,h,name?14:7,176)
  })
}

// Original glass mosaic studies for the white-walled 2021 passage.
// Sweeps of coloured filaments, fans and disks give separate panels a
// rhythm without baking photographs or reproducing the installed artwork.
export function ribbonPanel(b:Batch,index:number){
  return plate(b,'shuttle-ribbon-'+index,1060,656,(p,w,h)=>{
    const rng=random(7412+index*29)
    p.fillStyle='#f2efe9';p.fillRect(0,0,w,h)
    const bands=['#eab21f','#d35329','#bf1b60','#45255a','#1c5f87','#00a89b','#c7c827']
    const count=index%3===1?3:2
    for(let j=0;j<count;j++){
      const x=(j+.5)*w/count+(rng()-.5)*81,y=.39*h+rng()*h*.23
      const r=165+92*rng()
      p.save();p.translate(x,y);p.rotate((rng()-.5)*PI)
      for(let i=0;i<366;i++){
        const t=i/366,phase=t*PI*2+.18*rng(),dist=(.8+.27*rng())*(.83+.19*Math.cos(phase*5))
        const c=Math.cos(phase),s=Math.sin(phase),k=r*dist
        const a=Math.floor((i+rng()*44)/59)+j+index
        p.strokeStyle=bands[a%bands.length];p.lineWidth=1.57+rng()*3.84
        p.beginPath();p.moveTo(.14*k*c,.21*k*s)
        p.bezierCurveTo(.87*k*(c-.97*s),.87*k*(s+.83*c),.66*k*(c+.32*s),.78*k*s,k*c,k*s)
        p.stroke()
      }
      p.restore()
    }
    mosaic(p,w,h,8,232+index)
  })
}

export function screen(b:Batch,index:number){
  const key='shuttle-screen-'+index
  return plate(b,key,320,568,(p,w,h)=>{
    const colours=['#183c68','#852948','#086159','#723517']
    p.fillStyle=colours[index%4];p.fillRect(0,0,w,h)
    const lines=[['THE CITY','AT NIGHT'],['AFTER','HOURS'],['NEXT','STOP'],['MORNING','LIGHT']][index%4]
    label(p,'NEW YORK',20,30,25,w-40)
    label(p,lines[0],18,107,66,w-36)
    label(p,lines[1],18,170,66,w-36)
    p.fillStyle='#ffcd60';p.beginPath();p.arc(w*.61,h*.611,101,0,PI*2);p.fill()
    const rng=random(67+index)
    for(let i=0;i<13;i++){
      const x=26*i,y=h*(.55+.2*rng())
      p.fillStyle=i%2?'#13213b':'#223452';p.fillRect(x,y,28,h-y)
      p.fillStyle='#fff4c3'
      for(let u=y+12;u<h-75;u+=14)if(rng()>.37)p.fillRect(x+8,u,8,6)
    }
    p.fillStyle='#131e30';p.fillRect(0,h-77,w,77)
    drawBullet(p,'S',45,h-39,26)
    label(p,'42 STREET',88,h-37,34,w-102)
  })
}

export function panel(h:Hall,u:number,v:number,s:number,key:string,width:number,height:number,y=1.497){
  const {x,d,b,f,dir}=h
  const z=x(v),k=dir*s
  b.box('rubber',d(u),z,f+y,.099,height+.057,width+.064,iron)
  b.face(key,d(u),z+k*.053,f+y,width,height,k*HALF)
  for(const j of [-1,1])b.box('steel',d(u),z,f+y+j*(height*.5+.027),.118,.025,width+.081,steel)
}

export function pavement(h:Hall,u:number,w:number,v:number,t:number,color:number,floor=h.f){
  const {b,x,span,grand}=h
  const [a,z]=span(u,w),l=x(v),r=x(t)
  const key=ceramic(b,grand?'granite':'paver')
  const diagonal=!grand&&u<=h.end&&w<=h.end
  b.sweep(key,a,z,[[l,floor],[(l+r)/2,floor],[r,floor]],color,1.2192,.915,undefined,
    at=>.86+.25*Math.sin(PI*at/pitch)**2+.048*Math.cos(at*.794),
    diagonal?(at,side)=>[(at+side)*.58,(at-side)*.58]:undefined)
}
export function wall(h:Hall,u:number,w:number,v:number,lo=h.f,hi=h.y,color=ivory){
  const {b,x,span}=h
  b.sweep(ceramic(b,'square'),...span(u,w),[[x(v),lo,.72],[x(v),(lo+hi)*.5,1.14],[x(v),hi,.71]],color,1.2192,.8)
}
export function faceWall(h:Hall,u:number,v:number,t:number,lo=h.f,hi=h.y,color=ivory){
  h.b.box('base',h.d(u),h.x((v+t)/2),(lo+hi)/2,Math.abs(t-v),hi-lo,.133,color)
}

export function lightRun(h:Hall,u:number,w:number,v:number,y=h.y-.403,color=0xfff5d8){
  const {b,d,x,grand}=h
  for(let at=u;at<w-.05;at+=3.048){
    const delta=Math.min(w-at,3.048),mid=d(at+delta/2)
    const len=b.coord(d(at),x(v),y).distanceTo(b.coord(d(at+delta),x(v),y))
    b.box('column',mid,x(v),y+.052,.243,.098,len+.017,grand?ivory:iron)
    b.box('lamp',mid,x(v),y-.019,.141,.039,len-.039,color)
    for(const s of [-1,1])b.box('steel',mid,x(v+s*.085),y-.026,.016,.053,len,steel)
  }
}

export function grille(h:Hall,start:number,finish:number,v:number,y=h.f){
  const {b,d,x}=h
  const count=Math.ceil((finish-start)/1.42)
  for(let i=0;i<=count;i++){
    const u=start+(finish-start)*i/count
    b.pole('column',d(u),x(v),y+.626,.041,1.254,iron)
    b.pole('column',d(u),x(v),y+1.255,.069,.073,iron)
    for(const k of [.083,.524,.994])b.pole('paint',d(u),x(v),y+k,.057,.054,iron)
  }
  for(const k of [.109,.438,.756,1.139]){
    for(let i=0;i<count;i++)b.pipe('column',d(start+(finish-start)*i/count),
      d(start+(finish-start)*(i+1)/count),x(v),y+k,k>1?.038:.022,iron)
  }
}

export function pier(h:Hall,u:number,v:number,f:number,y:number){
  const at=h.d(u),side=h.x(v),{b}=h
  const mid=f+(y-f)*.467,cap=mid+.045
  b.pole('paint',at,side,(f+mid)/2,.189,mid-f,charcoal)
  b.pole('paint',at,side,(mid+y)/2,.188,y-mid,ivory)
  for(const [floor,radius,height,tone] of [[f,.261,.069,iron],[f+.069,.232,.079,charcoal],
    [f+.148,.213,.058,charcoal],[cap,.195,.047,charcoal],[y-.243,.213,.048,ivory],
    [y-.195,.23,.068,ivory],[y-.127,.255,.061,ivory]]){
    b.pole('paint',at,side,floor+height/2,radius,height,tone)
  }
  b.box('paint',at,side,y-.033,.522,.066,.521,ivory)
  b.face('shadow',at,side,f+.013,.94,.94,0,0xffffff,-HALF)
  h.box(u,v,.467)
}

// Surviving express-track webs have diagonal knees and paired rivet
// lines. The new outer-edge posts at Times Square are boxed instead.
export function rib(h:Hall,u:number,v:number,height=h.y,offset=h.f,colour=iron){
  const {b,d,x}=h,at=d(u),side=x(v),size=.237
  b.box('column',at,side,(offset+height)/2,.048,height-offset,.216,colour)
  for(const sign of [-1,1]){
    b.box('column',at,side+sign*.108,(offset+height)/2,.032,height-offset,.245,colour)
    b.rod('column',b.coord(at,side+sign*.047,height-1.009),b.coord(at,side+sign*.847,height-.209),.057,colour,.145)
    for(const k of [.23,.42,.63,.84])b.box('steel',at,side+sign*(k+.012),height-1.02+k,.124,.039,.146,tint(colour,1.5))
  }
  b.box('steel',at,side,height-.184,.619,.153,.297,colour)
  b.box('column',at,side,offset+.072,.31,.144,.307,colour)
  b.face('shadow',at,side,offset+.011,.85,.88,0,0xffffff,-HALF)
  if(offset===h.f)h.box(u,v,size+.072)
}
