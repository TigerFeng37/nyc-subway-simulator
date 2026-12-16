// New compositions, using the subjects, palettes and frame proportions
// in the Arts & Design catalogue. All points are in a 600 x 200 light.
import {MeshStandardMaterial} from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {mobile} from '../ios.ts'

type Ctx=CanvasRenderingContext2D
const moss='#307449',paper='#edf3d8',deep='#162737',azure='#3093bd',rouge='#dd4129',gold='#f6bf26',sky='#b4d8d9'
const palette=[moss,'#79aa34','#115e84',azure,'#415993','#b93656',rouge,gold,paper]
function brush(p:Ctx){
  function finish(fill:string,line=2.35){
    if(fill){p.fillStyle=fill;p.fill()}
    if(line){p.strokeStyle=deep;p.lineWidth=line;p.stroke()}
  }
  function oval(x:number,y:number,w:number,h:number,c:string,r=0,line=2.1){
    p.beginPath();p.ellipse(x,y,w,h,r,0,Math.PI*2)
    finish(c,line)
  }
  function shape(c:string,...xy:number[]){
    p.beginPath();p.moveTo(xy[0],xy[1])
    for(let j=2;j<xy.length;j+=2)p.lineTo(xy[j],xy[j+1])
    p.closePath();finish(c)
  }
  function wire(w:number,...xy:number[]){
    p.beginPath();p.moveTo(xy[0],xy[1])
    for(let j=2;j<xy.length;j+=2)p.lineTo(xy[j],xy[j+1])
    finish('',w)
  }
  function path(d:string,c:string,line=2.21){
    const q=new Path2D(d)
    if(c){p.fillStyle=c;p.fill(q)}
    if(line){p.strokeStyle=deep;p.lineWidth=line;p.stroke(q)}
  }
  function light(c:string){
    p.fillStyle=c;p.fillRect(0,0,600,200)
  }
  return {oval,shape,wire,path,light}
}

function flowers(p:Ctx,i:number,kind:string){
  const {oval,wire,shape,path,light}=brush(p)
  const rng=random(3688+i),golden=kind==='211',lily=kind==='205',leaf=kind==='204'
  if(kind!=='217')light(golden?'#ede8c6':leaf?'#a9d1d4':'#bed5d7')
  for(let j=0;j<8;j++){
    p.save()
    const x=j*91+11,y=62+rng()*95
    p.translate(x,y)
    if(leaf){
      p.rotate((rng()-.5)*1.88)
      const c=['#3b8948','#4a9e84','#a5aa35','#d47c34','#6b9848'][(j+i)%5]
      path('M0 71 Q-86 -11 -26 -52 L0 -105 L32 -46 Q74 0 0 71Z',c,3)
      wire(3,0,-95,0,142)
      for(let n=0;n<6;n++){
        const y=n*19-54,b=33*Math.sin((n+1)*.401)
        wire(2,-b,y-13,0,y,b,y-18)
      }
    }else if(lily&&j%2){
      const a=rng()
      if(a<.3){
        oval(0,0,48,38,moss,.61)
        for(let k=0;k<11;k++)wire(1.3,0,0,38*Math.cos(k*.58),35*Math.sin(k*.58))
      }else{
        p.rotate(.87*i-.34*j)
        shape(gold,-24,0,-54,-22,-50,14)
        path('M-33 0Q-2 -29 44 -2Q-1 22 -33 0Z',j%3?'#e48d21':'#e35027')
        oval(29,-3,4,4,deep)
        path('M17 -12Q9 -7 16 6 M-6 -12Q9 2 1 11','')
      }
    }else{
      const c=[gold,'#ec4a2d',paper,'#bd3a68'][(i+j)%4]
      const r=golden?1.106:.698
      wire(3,10,151,-9,76,0,0)
      for(let u=0;u<3;u++)oval(u===1?14:-26,53+24*u,41,10,u%2?moss:'#7ca43d',u===1?-.54:.73)
      p.scale(r,r)
      for(let k=0;k<7;k++){
        p.rotate(Math.PI*2/7)
        oval(0,-22,13,25,golden&&i%3===0?gold:c,.087,2.67)
        wire(1.46,-3,-13,1,-38)
      }
      oval(0,0,13,13,golden?'#de762a':gold)
      for(let k=0;k<7;k++)oval(9*Math.sin(.897*k),9*Math.cos(.897*k),1.91,1.91,deep)
    }
    p.restore()
  }
}

function wings(p:Ctx,i:number,tropical:boolean){
  const {light,path,oval,shape,wire}=brush(p)
  light(tropical?sky:'#dbebd9')
  for(let j=0;j<8;j++){
    const x=j*83
    path('M'+x+' 0q31 54 12 88t17 127','',1.543)
    if(tropical)for(let k=0;k<4;k++){
      const y=147+k*20+Math.cos(i+j)*18
      shape(palette[(j+i+k)%4],x-16,y+24,x+3,y-12,x+48,y-19,x+94,y,x+78,y+22)
    }
  }
  for(let j=0;j<4;j++){
    p.save()
    p.translate(66+j*164,101+Math.cos(j*3+i)*22);p.rotate(.236*Math.cos(j+i))
    if(i%2)p.scale(-1,1)
    const body=[paper,'#a5d2dc','#244670','#c69d60'][(i+j)%4]
    path('M-78 23Q-24 20 5 -2Q26 -38 41 -13Q53 0 37 8Q14 43 -34 28Z',body)
    path('M-22 10 Q-20 -16 -87 -42 Q-5 -66 13 0Z',j%2?paper:'#639cbb')
    for(let t=0;t<5;t++)wire(1.71,-10+t*4,-5-t,-65+11*t,-40-1.54*t)
    oval(32,-9,3.3,3.3,deep)
    shape(gold,42,-12,65,-8,44,-3)
    p.restore()
  }
}

function crystal(p:Ctx,i:number){
  const {light,shape,oval}=brush(p)
  light(i%2?'#fbdec8':'#eef5c6')
  for(const x of [47,169,291,413,535]){
    p.save();p.translate(x,116);p.rotate(i*.13+x*.024)
    for(let n=0;n<12;n++){
      p.rotate(Math.PI/6)
      shape(n%2?moss:rouge,-3,-8,9,-24,-1,-56,18,-80,24,-89,6,-75,-6,-43)
      oval(13,-24,3.9,4.6,paper)
      oval(-7,-52,3.4,3.4,paper)
    }
    oval(0,0,16,16,deep);oval(0,0,11,11,paper)
    p.restore()
  }
}

function skyline(p:Ctx,i:number,kind:string){
  const {light,shape,wire,path,oval}=brush(p)
  const tall=kind==='206',book=kind==='209',dark=i%3===1,fall=kind==='219'&&i%2
  light(dark?'#243e79':azure)
  if(tall){
    const x=58+i*58
    for(let k=0;k<25;k++){
      const a=k*.271,e=a+.277
      shape([azure,'#2258ad','#994f92','#ec7432',gold][(k+i)%5],x,122,
        x+800*Math.cos(a),122+800*Math.sin(a),x+800*Math.cos(e),122+800*Math.sin(e))
    }
    for(let k=0;k<11;k++)oval(47*k+57,58+38*Math.sin(k+i),6,6,paper)
  }else for(let n=0;n<4;n++)oval(n*157+58,51,44,17,paper,-.26)
  const rng=random(813+i)
  oval(i%2?506:71,46,32,32,dark?paper:gold)
  for(let n=-1;n<21;n++){
    const x=n*31,y=tall?153+rng()*43:57+rng()*54
    shape([deep,'#904056','#635468','#db7837'][Math.floor(rng()*4)],x,190,x,y,x+32,y,x+32,190)
    if(n%5===0)shape(deep,x,y,x+6,y-16,x+26,y-16,x+32,y)
    for(let j=0;j<5&&y+j*17<174;j++)for(let k=0;k<3;k++){
      const u=x+5+9*k,v=y+7+j*17
      p.fillStyle=rng()>.5?gold:sky;p.fillRect(u,v,4,8)
    }
  }
  if(tall)return
  shape(kind==='215'?'#247f95':moss,-8,147,615,134,618,211,-9,211)
  if(kind==='216'){
    shape('#527273',-8,198,222,106,560,106,611,195)
    shape('#213438',-8,0,610,0,391,92,314,92)
    for(const x of [31,110,174,221,255,281,303,331]){
      const k=1-x/360,w=k*10
      for(const s of [-1,1]){
        const u=s<0?x:440+(340-x)*.38
        wire(w,u,90-k*77,u,110+k*103)
        wire(w*.44,u,67-k*22,u+s*k*48,52-k*55)
      }
    }
    for(const x of [16,148,200,356,494,576])wire(5,364,106,x,204)
  }else if(kind==='215'){
    for(let j=0;j<3;j++){
      const x=21+194*j
      p.save();p.translate(x,139+Math.sin(i+j)*16)
      path('M-5 11Q52 27 151 11L129 35L13 31Z',j%2?gold:rouge)
      for(let t=0;t<2;t++){
        const u=44+57*t
        oval(u,-17,9,10,'#75392c')
        shape(paper,u-12,13,u-8,-9,u+5,-7,u+9,15)
        wire(4,u-31,-15,u+21,41)
      }
      p.restore()
    }
  }else if(book){
    path('M20 119Q76 83 156 128L147 192Q87 155 18 183Z',paper)
    path('M156 128Q219 81 281 102L291 169Q214 150 147 192Z',gold)
    for(let k=0;k<5;k++)wire(2,38,121+12*k,76,113+12*k,133,130+12*k)
    path('M353 141Q302 134 287 77Q336 93 376 101Q409 39 474 79L511 81L467 89Q462 138 413 145L380 185L351 181Z',deep)
    oval(440,75,4,4,paper)
    for(let j=0;j<7;j++)wire(3,475,133+j*9,490+j*14,112+j*13)
  }else if(kind==='219'){
    for(const x of [9,81,169,351,523,572]){
      wire(5,x,39,x,166)
      for(let k=0;k<7;k++){
        const c=fall?['#e25a19',gold,'#b34d1a']:['#97ad43','#58a650',moss]
        oval(x+22*Math.sin(k*2.89),66+22*Math.cos(k),24,23,c[k%3])
      }
    }
    for(let k=0;k<14;k++){
      const x=k*46
      wire(4,x,205,x,131,x+46,131,x+46,205)
      oval(x+23,161,20,20,'',0,4)
    }
  }
}

function people(p:Ctx,i:number,skyline:boolean){
  const {light,oval,wire,shape,path}=brush(p)
  light('#298fb8')
  const rng=random(177+i)
  for(let j=0;j<9;j++)for(let k=0;k<5;k++){
    const c=skyline?[rouge,'#f48626',gold,moss,azure]:palette
    const x=j*75,y=k*49,mid=x+rng()*46
    shape(c[(i+j+k)%c.length],x,y,mid,y-30,x+75,y,x+66,y+61,x+3,y+53)
  }
  if(skyline){
    oval(277,96,79,79,gold)
    for(let k=0;k<13;k++){
      const x=k*49,y=168-rng()*52
      shape('#3d4e80',x,y,x+45,y,x+49,201,x,201)
    }
  }
  for(let j=0;j<5;j++){
    const x=j*121+74,body=palette[(j+4+i)%8]
    p.save();p.translate(x,109)
    p.rotate(.43*Math.sin(i+j))
    oval(0,-33,16,17,'#613933')
    path('M-19 -18 Q-53 -37 -53 -76L-41 -77Q-32 -32 -1 -20Q39 -36 44 -59L55 -51Q34 -14 18 -4L27 37L-28 41Z',body)
    wire(11,-13,36,-25,63,-15,93)
    wire(11,12,39,21,70,38,88)
    p.restore()
  }
}

function trail(p:Ctx,i:number){
  const {light,wire,path,shape,oval}=brush(p)
  light(i%2?sky:'#f3d79c')
  for(let k=0;k<14;k++){
    const x=k*48
    shape(palette[(i+k)%4],x-24,200,x-6,116,x-32,46,x+15,88,x+46,52,x+27,127,x+56,200)
  }
  p.save();p.translate(i%2?406:194,119)
  if(i%3===0){
    path('M-68 47Q-113 -54 -55 -62L41 -55Q90 -54 94 -15L95 54L65 52L53 15L-27 20L-40 60L-68 62Z','#83a2aa')
    oval(-77,-37,49,42,'#b0b9be')
    path('M-119 -36 Q-154 47 -108 40L-109 26Q-127 23 -91 -8','#afb9bb')
    oval(-103,-45,5,5,deep)
  }else if(i%3===1){
    path('M-90 51L-71 -42L-6 -32L42 -114L68 -111L44 -78L23 7L35 54L12 57L-5 10L-57 2L-70 51Z',gold)
    oval(72,-98,36,18,gold,.413)
    for(const [x,y] of [[8,-48],[-49,-24],[-20,-11],[21,-65],[-60,-2]])oval(x,y,8,9,'#794430')
  }else{
    oval(0,-15,85,56,'#f6e7ce')
    for(let k=-3;k<=3;k++)wire(6,k*18,-64,k*15+8,-20,k*18,26)
    for(let k=0;k<4;k++)wire(8,k*31-49,20,k*36-54,72)
    oval(88,-29,27,43,paper,-.354)
    oval(88,-41,4,4,deep)
  }
  p.restore()
  for(let k=0;k<5;k++){
    const x=(i%2?16:357)+k*55,y=81+27*Math.sin(k+i)
    oval(x,y,15,11,deep,.435)
    for(let j=0;j<4;j++)oval(x+j*9-10,y-18+Math.abs(j-1.5)*2,3.5,4.4,deep)
  }
}

function folklore(p:Ctx,i:number){
  const {light,path,oval,wire,shape}=brush(p)
  light('#27497f')
  for(let j=0;j<36;j++)oval(j*19,18+46*(1+Math.sin(j*6.744)),2.91,2.91,paper)
  oval(218+194*(i%2),68,41,41,paper)
  for(let j=0;j<12;j++){
    const x=54*j
    shape([moss,'#116365','#249187'][j%3],x-31,207,x+2,75+(j*i*11)%84,x+48,147,x+71,204)
  }
  p.save();p.translate(i%2?149:390,138)
  path('M-91 20Q-42 12 -41 -13Q21 -60 70 13Q1 21 13 57Z','#b21e2f')
  path('M-23 41Q20 -4 -7 -61Q31 -40 33 6Q78 21 53 40Z',gold)
  wire(4,-42,-21,-77,-33,-108,-64)
  p.restore()
}

export function facets(b:Batch,id:string,seed:number){
  const i=seed%4,key='wpr-'+id+'-glass-'+i
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(816,272,p=>{
    p.scale(1.36,1.36)
    p.lineJoin='round'
    if(id==='201'||id==='212')wings(p,i,id==='212')
    if(['204','205','211','217'].includes(id)){
      if(id==='217')skyline(p,i,id)
      flowers(p,i,id)
    }
    if(['206','209','215','216','219'].includes(id))skyline(p,i,id)
    if(id==='207'||id==='208')people(p,i,id==='208')
    if(id==='210')crystal(p,i)
    if(id==='214')trail(p,i)
    if(id==='220')folklore(p,i)
    const rand=random(1193+i)
    const cells=Array.from({length:36},(_,j)=>Array.from({length:13},(_,k)=>[
      18*j-9+rand()*14,19*k-7+rand()*14]))
    for(let j=0;j<35;j++)for(let k=0;k<12;k++){
      for(const tri of [0,1]){
        const a=cells[j][k],b=cells[j+1][k+1],c=cells[j+tri][k+1-tri]
        p.beginPath();p.moveTo(a[0],a[1]);p.lineTo(b[0],b[1]);p.lineTo(c[0],c[1]);p.closePath()
        p.strokeStyle=rand()>.65?'#172227a6':'#15222335';p.lineWidth=1.54;p.stroke()
        p.fillStyle=rand()<.48?'#181c2d23':'#fff6c42e';p.fill()
      }
    }
  },mobile?.5:1))
  b.kit.set(key,new MeshStandardMaterial({map,metalness:.091,roughness:.37,emissiveMap:map,
    emissive:0xffffff,emissiveIntensity:.484}))
  return key
}
