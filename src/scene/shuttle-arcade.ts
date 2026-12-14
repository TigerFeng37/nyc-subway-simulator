// The paid concourses abutting the ends of the shuttle. A transfer is
// selected as the rider reaches the indicated opening. Keep the last row
// of posts open on both sides so the rider can still change their mind.
import {random,type Batch} from './geometry.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {accessibility,arrow,bullets,center as midline,exitModule,panel} from './nyc-sign-graphics.ts'
import {concoursePair} from './union-gallery-signs.ts'
import {label,plate} from './union-signs.ts'
import {charcoal,faceWall,iron,ivory,pavement,pier,steel} from './shuttle-finish.ts'
import {cross} from './shuttle-signs.ts'
import {eastHall,eastOpen,lexTransfers,pitch,timesTransfers,westHall,westJunction,westOpen,westPortal,type Hall} from './shuttle-plan.ts'

// Original prints in the large illuminated frames. The transfer hall
// at Grand Central has long campaigns extending across several bays.
export function poster(b:Batch,index:number){
  return plate(b,'shuttle-concourse-'+index,864,504,(p,w,h)=>{
    const rng=random(index*1437+3291)
    const [base,colour,sun,type]=[
      ['#162a47','#236a81','#d8603d','#fff9e0'],
      ['#532254','#ac4640','#ffbb44','#fff7d7'],
      ['#15434e','#315f83','#edb7a1','#edf7ed']
    ][index%3]
    const g=p.createLinearGradient(0,0,w*.93,h)
    g.addColorStop(0,base);g.addColorStop(1,colour)
    p.fillStyle=g;p.fillRect(0,0,w,h)
    p.fillStyle=sun
    p.beginPath();p.arc(662,217,157,0,Math.PI*2);p.fill()
    // Windows vary along the row of masonry setbacks.
    for(let i=0,x=-11;x<w;i++){
      const width=Math.round(41+rng()*79),y=h-44-rng()*122
      p.fillStyle=i%2?colour:base;p.fillRect(x,y,width,h-y)
      for(let u=x+6;u<x+width-5;u+=12)for(let v=y+9;v<h;v+=15){
        p.fillStyle=rng()<.44?'#ffeda1b0':'#141b3270';p.fillRect(u,v,5,8)
      }
      x+=width
    }
    const ink='#101923'
    p.fillStyle=ink
    if(index===0){
      // Setbacks and faceted sunrise at the peak of the Chrysler Building.
      p.fillRect(571,257,143,260);p.fillRect(584,196,117,97)
      p.fillRect(639,14,6,132)
      for(let i=0;i<7;i++){
        p.fillStyle=ink;p.beginPath()
        p.ellipse(642,95+i*30,19+i*7,45+i*5,0,Math.PI,0);p.fill()
        for(let j=-2;j<=2;j++){
          p.save();p.translate(642,95+i*30);p.rotate(j*.39)
          p.fillStyle=sun;p.beginPath();p.moveTo(0,-34-i*3)
          p.lineTo(3+i*.85,-21-i*2);p.lineTo(-3-i*.85,-21-i*2);p.fill();p.restore()
        }
      }
      p.fillStyle=ink;p.fillRect(570,275,145,231)
    }else if(index===1){
      for(let i=0;i<14;i++){
        const x=716-i*18,y=182+i*20
        p.save();p.translate(x,y);p.rotate(-.27)
        p.fillStyle=ink;p.fillRect(-38,-50,86,256)
        p.fillStyle=type
        for(let k=0;k<8;k++)for(const j of [-30,35])p.fillRect(j,k*16-39,6,6)
        p.restore()
      }
    }else{
      for(const x of [566,633])p.fillRect(x,116,24,384)
      p.fillRect(553,107,117,29);p.fillRect(553,175,117,19)
      p.fillRect(330,352,576,28)
      p.strokeStyle=ink;p.lineWidth=5
      for(const x of [575,646])for(const side of [-1,1]){
        p.beginPath();p.moveTo(x,126)
        p.quadraticCurveTo(x+side*80,281,x+side*288,304);p.stroke()
      }
    }
    p.fillStyle=ink;p.fillRect(0,460,w,44)
    const [a,c]=[['MIDTOWN','DECO'],['BROADWAY','NIGHTS'],['EAST','RIVER']][index]
    label(p,'NEW YORK CITY',33,47,28,350,type)
    label(p,a,28,139,95,441,type);label(p,c,28,228,95,441,type)
    label(p,'THE CITY IN PRINT',33,481,21,403,type)
    label(p,'0'+(index+1)+' / 03',w-33,481,21,140,type,'right')
  })
}

// Farther west the line of sight from the old track 4 side ends at the
// grilles. Turn towards the south half of the cross passage to continue
// to the 42 Street lobby. The large overhead there spans two aisles.
function cornerHeader(b:Batch,facing:'west'|'east'|'turn'){
  return plate(b,'shuttle-connection-'+facing,3024,218,panel((p,w)=>{
    arrow(p,6,midline,5,facing==='turn'?-1:0)
    if(facing==='east'){
      accessibility(p,17,midline,4.95)
      bullets(p,'S',29,midline,5)
      label(p,'42 Street Shuttle',36.5,midline,8.45,70)
      label(p,'to Grand Central',109,midline,7.05,w-111)
    }else{
      exitModule(p,12,17)
      accessibility(p,36,midline,4.85)
      bullets(p,'NQRW',65,midline,5,12)
      bullets(p,'1237',116,midline,5,12)
      bullets(p,'ACE',161,midline,5,12)
    }
  }))
}

function turn(h:Hall,lo:number,hi:number,soffit:number){
  const {b,d,x,f,y}=h
  const center=(hi+lo)/2,total=hi-lo
  const south=(westPortal.lo+westPortal.hi)/2
  const cols=[-.805,2.945,6.695]
  for(let i=1;i<=3;i++){
    const u=westJunction+3.174-i*pitch
    b.box('column',d(u),x(center),y-.128,total,.254,.201,0xbfb5a4)
    b.box('paint',d(u),x(center),y-.248,total,.052,.348,ivory)
    for(const [j,v] of cols.entries()){
      // Two spans are left open in front of the lower cross-beam.
      if(i>=2&&j!==1)continue
      pier(h,u,v,f,y-.248)
    }
    const next=u+pitch/2
    for(const s of [-1,1]){
      const z=x(center+s*total*.237)
      b.box('column',d(next),z,y-.414,total*.464,.116,.153,charcoal)
      for(const offset of [-.037,.037]){
        b.box('lamp',d(next+offset),z,y-.482,total*.457,.035,.049,0xfff2df)
      }
      for(const side of [-1,1]){
        b.box('steel',d(next),z+side*2.166,y-.2,.024,.399,.024,steel)
      }
    }
  }
  for(let j=0;j<5;j++){
    const v=x(2.428-j*.146)
    b.pipe('column',d(westHall),d(westJunction),v,y-.344,.047,j===1?steel:0x645e57)
  }
  const span=westPortal.hi-westPortal.lo
  b.box('base',d(westHall+.186),x(south),(y+soffit)/2,span,y-soffit,.438,ivory)
  b.box('paint',d(westHall+.186),x(south),soffit-.04,span,.08,.511,charcoal)
  for(const v of [westPortal.lo,westPortal.hi]){
    const side=x(v+(v===westPortal.lo?-.068:.068))
    b.box('column',d(westHall+.159),side,(f+soffit)/2,.207,soffit-f,.364,ivory)
    b.box('column',d(westHall+.159),side,f+.127,.237,.254,.423,charcoal)
  }
  cross(h,-101.544,south,5.892,cornerHeader(b,'east'),cornerHeader(b,'west'),y-.168,f,.425)
  // This board faces a wall, so only the approach needs an arrow.
  const north=(westPortal.lo+lo)*.5
  b.box('rubber',d(westHall+.175),x(north),f+2.513,5.652,.416,.15,iron)
  flushPanel(b,cornerHeader(b,'turn'),d(westHall+.175),x(north),f+2.513,5.61,.405,h.dir*.083)
}

export function transferArcade(h:Hall){
  const {grand,b,d,x,y,f,dir}=h
  const portals=grand?lexTransfers:timesTransfers
  const sign=grand?1:-1,normal=-dir*sign,end=grand?eastHall:westJunction
  const face=grand?eastHall:westHall
  const u=(inside:number)=>end-sign*inside
  const trim=(inside:number)=>d(face-sign*inside)
  const lo=grand?-5.044:-4.268,hi=grand?5.044:11.91
  const width=hi-lo,center=x((lo+hi)/2)
  // A second floor finish marks the joint with the original mezzanine.
  pavement(h,face,u(3.652),lo,hi,grand?0x967a68:0xbca889,f+.006)
  for(const z of [.324,3.641])b.box('steel',d(u(z)),center,f+.011,width,.009,.083,0x736961)
  const upper=grand?y-.221:y-.04
  const soffit=f+(grand?2.648:2.802)
  const open=!grand&&westOpen.has(b),limit=open?westPortal.lo:hi
  const connected=grand&&eastOpen.has(b)
  if(!connected){
    faceWall(h,face,lo,limit,f,upper+.243,grand?0xe1dcce:0xbdb6a4)
    b.box('column',trim(.092),x((lo+limit)/2),f+.117,limit-lo,.231,.086,charcoal)
    b.box('column',trim(.094),x((lo+limit)/2),f+2.327,limit-lo,.104,.095,grand?0x294e78:0x4b4541)
  }
  if(!grand)turn(h,lo,hi,soffit)
  b.box('base',d(u(1.82)),center,(upper+soffit)/2,width,upper-soffit,3.724,0xbeb29a)
  for(const z of [.643,3.176]){
    b.box('column',d(u(z)),center,soffit-.076,width,.156,.221,grand?ivory:charcoal)
    b.box('lamp',d(u(z)),center,soffit-.164,width-.215,.034,.097,0xfff2d4)
  }
  const span=grand?4.86:3.75
  for(const [i,[v,station]] of portals.entries()){
    // Four separate Times Square choices and two at Grand Central.
    // Only the bay on the return approach needs a pointer to the shuttle.
    const reverse=grand?i===0:i===portals.length-1
    const pair=concoursePair(b,station,reverse?(grand?'to-901':'to-902'):undefined)
    if(grand)cross(h,86.399,v,pair.width,pair.front,pair.back,y-.421,f,pair.height)
    else cross(h,-86.375,v,pair.width,pair.back,pair.front,y-.139,f,pair.height)
    const side=x(v)
    for(let j=0;j<3;j++)b.box('steel',d(u(1.852)),x(v-.756+j*.091),soffit-.075,.069,.063,2.863,steel)
    // At Times Square the frames alternate with black steel grilles.
    if(!connected&&(grand||i%2&&v<limit)){
      const print=poster(b,grand?i*2:i===1?1:2)
      b.box('steel',trim(.142),side,f+1.247,2.835,1.724,.115,steel)
      b.box('rubber',trim(.188),side,f+1.247,2.762,1.653,.05,iron)
      flushPanel(b,print,trim(.188),side,f+1.247,2.687,1.569,normal*.034)
    }else if(!connected&&v<limit){
      for(const s of [-1,1]){
        const a=x(v+s*.678)
        b.box('rubber',trim(.088),a,f+1.149,1.305,2.285,.081,0x282a2d)
        for(let j=-4;j<=4;j++)b.box('steel',trim(.138),a+j*.138,f+1.146,.027,2.286,.029,0x555455)
        for(const z of [.139,.98,2.163])b.box('column',trim(.146),a,f+z,1.344,.074,.033,iron)
      }
      b.box('steel',trim(.158),side,f+1.199,.133,2.364,.049,charcoal)
    }
    if(i===0)continue
    const p=v-span/2
    if(!grand)pier(h,u(3.174),p,f,soffit-.136)
    else{
      const z=d(u(3.174))
      b.box('column',z,x(p),f+1.274,.427,2.536,.435,ivory)
      b.box('cement',z,x(p),f+.126,.475,.252,.484,0x5f5548)
      h.box(u(3.174),p,.475)
    }
  }
  // Spread the light across the soffit and leave a continuous turn
  // behind the posts at the end of the modeled public floor.
  for(const v of [lo+.209,hi-.209]){
    b.box('column',d(u(1.839)),x(v),soffit-.042,.25,.116,3.685,iron)
    b.box('lamp',d(u(1.839)),x(v),soffit-.105,.114,.022,3.549,0xffebcc)
  }
}
