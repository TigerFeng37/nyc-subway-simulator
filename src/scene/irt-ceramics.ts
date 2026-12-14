// Original relief drawings and cut-tile lettering. Each station has a
// separate field, border, pilaster plaque and historic name. None of the
// contemporary service assignments changes these materials.
import {MeshStandardMaterial} from 'three'
import {type Batch,random} from './geometry.ts'
import {canvasMap} from './materials.ts'

type Brush=CanvasRenderingContext2D
type Work=(c:Brush,w:number,h:number)=>void
const cream='#f5eacf',jet='#292623',gold='#ceb47a',leaf='#49684e'
const serif='Georgia,"Times New Roman",serif'
const sans='"Helvetica Neue",Arial,sans-serif'
type Palette=[text:string,initial:string,field:string,border:string,trim:string]
const colors:Record<string,Palette>={
  '629':['59TH STREET','59','#26375a','#73856c','#d6b65c'],
  '630':['51ST STREET','51','#2b5595','#e3d8bb','#a89056'],
  '631':['GRAND CENTRAL','42','#756347','#ab925f','#49432e'],
  '632':['33ᴿᴰ ST','33','#21213a','#caac73','#748572'],
  '633':['28ᵀᴴ ST','28','#394b78','#b69a69','#283855'],
  '634':['23ᴿᴰ ST','23','#3a2326','#b9a082','#716c55'],
  '636':['ASTOR PL.','A','#313e56','#697857','#a5885b'],
  '637':['BLEECKER ST','B','#233958','#7e99b4','#162644'],
  '638':['SPRING ST','S','#344365','#87a0ae','#b9a36a'],
  '639':['CANAL ST','C','#244f4b','#b7ae75','#4b7756'],
  '640':['BROOKLYN BRIDGE','BB','#1a5352','#924639','#e1c290']
}
function rect(c:Brush,color:string,x:number,y:number,w:number,h:number){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function surround(c:Brush,color:string,x:number,y:number,w:number,h:number,weight:number){
  c.lineWidth=weight;c.strokeStyle=color;c.strokeRect(x,y,w,h)
}
function oval(c:Brush,color:string,x:number,y:number,w:number,h:number,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function glyph(c:Brush,value:string,x:number,y:number,size:number,max:number,ink:string,font=serif,weight=500){
  c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center'
  c.font=weight+' '+size+'px '+font
  c.fillText(value,x,y,max)
}
function shape(c:Brush,color:string,d:string){
  c.fillStyle=color;c.fill(new Path2D(d))
}
function line(c:Brush,color:string,size:number,d:string){
  c.strokeStyle=color;c.lineWidth=size;c.stroke(new Path2D(d))
}
function rosette(c:Brush,x:number,y:number,r:number,ink:string){
  c.save();c.translate(x,y)
  for(let i=0;i<8;i++){
    oval(c,ink,0,-r*.57,r*.172,r*.41)
    c.rotate(Math.PI/4)
  }
  oval(c,gold,0,0,r*.25,r*.25)
  c.restore()
}

// The glaze and stone vary piece by piece. Leave some of the bevel exposed
// and use the alpha of the underlying painting on plaques cut to shape.
function tesserae(c:Brush,w:number,h:number,pitch:number,seed:number,strength=.25){
  const rng=random(seed)
  c.globalCompositeOperation='source-atop'
  for(let y=0;y<h;y+=pitch)for(let x=0;x<w;x+=pitch){
    c.globalAlpha=strength*(.11+rng()*.77)
    rect(c,rng()<.53?'#241912':'#fff8de',x,y,pitch,pitch)
  }
  c.globalAlpha=strength*1.55
  for(let x=0;x<w;x+=pitch)rect(c,'#3e3326',x,0,1,h)
  for(let y=0;y<h;y+=pitch){
    rect(c,'#201a15',0,y,w,1)
    rect(c,'#fffbed',0,y+1,w,.63)
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
}
export function enamel(b:Batch,key:string,w:number,h:number,draw:Work,roughness=.39){
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=b.kit.keep(canvasMap(w,h,draw))
  return b.kit.set(key,new MeshStandardMaterial({map,roughness,metalness:.04,alphaTest:.25,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:.118,bumpMap:map,bumpScale:.0016}))
}

function blueOval(c:Brush){
  rect(c,'#1a2a3a',0,62,1024,388);rect(c,'#1c3043',108,0,808,512)
  for(const x of [100,193,831,924])for(const y of [94,418])rosette(c,x,y,46,'#355574')
  for(const [i,col] of ['#273443','#8f9e96','#112744','#456990','#183a6c','#295993'].entries())
    oval(c,col,512,256,504-i*10,237-i*7)
  for(const y of [38,474])rosette(c,512,y,35,'#406595')
  for(const x of [99,925])rosette(c,x,256,26,'#a8b2a1')
  for(const [n,t] of ['BLEECKER','STREET'].entries()){
    glyph(c,t,514,212+n*118,120,728,'#122941',sans)
    glyph(c,t,512,208+n*118,120,728,cream,sans)
  }
  tesserae(c,1024,512,64,637,.105)
}

export function tablet(b:Batch,id:string,core=true){
  const [text,,field,border,trim]=colors[id]
  if(id==='629'||id==='630')return enamel(b,'irt-'+id+'-tablet',1280,304,(c,w,h)=>{
    const local=id==='629',rng=random(+id)
    rect(c,border,0,0,w,h)
    for(let x=0;x<w;x+=32){
      for(const y of [0,h-32]){
        c.globalAlpha=.8*rng()
        rect(c,local?'#334b48':'#c0af85',x,y,31,31)
      }
    }
    c.globalAlpha=1
    rect(c,trim,32,32,w-64,h-64)
    surround(c,'#343f48',34,34,w-68,h-68,4)
    rect(c,field,49,49,w-98,h-98)
    glyph(c,text.slice(0,2),194,168,207,235,cream)
    glyph(c,text.slice(2,4),389,125,101,143,cream)
    for(const x of [362,411])rect(c,cream,x,187,13,13)
    glyph(c,'STREET',835,167,208,704,cream)
    tesserae(c,w,h,8,+id,.37)
  })
  if(core&&id==='637')return enamel(b,'irt-bleecker-oval',1024,512,blueOval,.28)
  if(core&&id==='633')return enamel(b,'irt-28-relief',1024,480,(c,w,h)=>{
    rect(c,jet,0,64,w,352);rect(c,jet,119,0,w-238,h)
    for(const [i,ink] of [gold,'#454838','#997a46','#404652'].entries()){
      const n=i*9+7
      rect(c,ink,n,64+n,w-2*n,352-2*n);rect(c,ink,119+n,n,w-238-2*n,h-2*n)
    }
    for(const x of [80,944])for(const y of [140,340])rosette(c,x,y,34,'#828976')
    glyph(c,'28',512,66,65,134,gold)
    glyph(c,'TWENTY EIGHTH',512,192,95,855,'#e0c897')
    glyph(c,'STREET',512,309,95,567,'#e0c897')
    rosette(c,512,417,39,'#898d70')
    tesserae(c,w,h,16,28,.19)
  })
  const bridge=id==='640',astor=id==='636',grand=id==='631'
  const width=bridge||grand?1536:1024
  return enamel(b,'irt-'+id+'-tablet',width,288,(c,w,h)=>{
    rect(c,border,0,0,w,h)
    const rim=astor?22:grand?18:bridge?12:28
    rect(c,trim,rim,rim,w-2*rim,h-2*rim)
    rect(c,field,rim+8,rim+8,w-rim*2-16,h-rim*2-16)
    surround(c,cream,rim+5,rim+5,w-rim*2-10,h-rim*2-10,3)
    if(id==='632'||id==='638'){
      for(let x=42;x<w-34;x+=52)for(const y of [18,h-18]){
        c.save();c.translate(x,y);c.rotate(Math.PI/4)
        rect(c,trim,-6,-6,12,12);c.restore()
      }
    }
    if(astor){
      for(const x of [0,w-73])for(const y of [0,h-60]){
        rect(c,border,x,y,73,60)
        surround(c,'#8f724b',x+6,y+6,61,48,5)
        rect(c,trim,x+17,y+14,39,32)
      }
    }
    if(id==='632'||id==='633'||id==='634'){
      const suffix=id==='633'?'TH':'RD'
      glyph(c,text.slice(0,2),314,157,215,379,cream,sans,600)
      glyph(c,suffix,560,100,89,143,cream,sans,600)
      glyph(c,'ST',796,157,215,308,cream,sans,600)
    }else{
      const face=astor||grand?serif:sans
      glyph(c,text,w/2+2,156,190,w-132,'#1b2528',face)
      glyph(c,text,w/2,153,190,w-132,astor?'#e1c493':cream,face)
    }
    tesserae(c,w,h,bridge?96:astor?64:9,+id,bridge||astor?.12:.21)
  })
}

function beaver(c:Brush){
  // Buff faience against a dark inset. A broad cross-hatched tail, rounded
  // back and incisors distinguish the beaver from a heraldic shield.
  rect(c,'#425c42',0,0,512,512);surround(c,'#98a17a',9,10,494,494,7)
  for(const x of [72,440]){
    c.save();c.translate(x,62);c.rotate(Math.PI/4)
    rect(c,'#a46735',-33,-33,66,66);surround(c,'#d09b63',-33,-33,66,66,4);c.restore()
    for(let y=145;y<452;y+=63)rosette(c,x,y,29,'#85926b')
  }
  for(let x=132;x<413;x+=61)rosette(c,x,462,28,'#a9ab75')
  rect(c,'#c1ac7b',120,22,272,409)
  rect(c,'#2e3c4a',135,36,242,378)
  shape(c,'#896338','M152 391Q172 325 232 305L330 349L360 401L153 401Z')
  shape(c,'#b18145','M177 350C180 257 231 210 247 155Q266 88 316 68L343 94L346 123L320 130L291 176L306 232L290 302L327 346L290 346L265 311Z')
  shape(c,'#dfb774','M164 355C178 296 200 254 225 234C245 216 258 178 266 145Q273 95 314 75Q342 77 349 105L344 115L313 118Q298 149 289 179L283 251L240 298L211 350Z')
  shape(c,'#f4d191','M167 356C179 318 189 291 207 277Q218 254 256 219Q232 274 240 306L194 348Z')
  oval(c,'#b5874c',245,290,46,54,.64)
  oval(c,'#e6bd79',237,284,39,45,.64)
  shape(c,'#664422','M150 389Q147 348 209 326L221 354L184 400Z')
  shape(c,'#b18b52','M150 389Q159 350 204 330L212 351L172 396Z')
  line(c,'#f6d695',8,'M260 157Q257 96 290 88M277 192Q300 188 333 159M274 320Q285 344 303 342')
  line(c,'#74502f',6,'M279 185Q297 199 336 167M270 322Q283 350 311 351')
  oval(c,'#72522c',297,89,13,14);oval(c,'#e9c98c',300,89,9,11)
  oval(c,jet,327,93,4.5,5);oval(c,jet,347,107,5,5)
  rect(c,cream,337,115,6,10)
  const rng=random(636)
  for(let j=0;j<1800;j++)rect(c,rng()<.55?'#31200b2b':'#ffe1ac43',rng()*512,rng()*512,1.5,3.5)
  tesserae(c,512,512,128,636,.11)
}

function eagle(c:Brush){
  rect(c,'#8c7a55',0,0,512,512)
  for(const s of [-1,1]){
    c.save();c.translate(256,0);c.scale(s,1)
    shape(c,'#524935','M3 116Q169 -32 222 90Q264 207 169 397L68 353Z')
    for(let j=0;j<8;j++){
      const x=j*13
      oval(c,j%2?'#847055':'#a58c68',112+x,220-j*9,19,138,-.08+j*.033)
      oval(c,'#c2a777',113+x,165-j*7,13,83,-.08+j*.033)
    }
    c.restore()
  }
  for(let i=-4;i<=4;i++)oval(c,'#695743',256+i*18,402,16,84,-i*.12)
  shape(c,'#a88850','M126 134L204 145L256 113L310 145L386 134L376 350Q259 429 136 351Z')
  shape(c,leaf,'M140 150L211 159L256 132L303 159L371 150L360 341Q259 408 151 341Z')
  oval(c,'#ac9568',256,83,40,50)
  shape(c,gold,'M243 73L190 80L215 100L266 94Z')
  glyph(c,'33',256,266,145,201,'#d2b966')
}
function locomotive(c:Brush){
  rect(c,'#9d855c',0,0,512,512)
  surround(c,'#4f452b',14,14,484,484,16)
  for(let i=0;i<22;i++){
    c.save();c.translate(256,251);c.rotate(i*Math.PI/11)
    rect(c,'#584b2c',-3,0,6,207)
    c.restore()
  }
  rect(c,'#665933',97,147,318,193)
  rect(c,'#b6a275',106,158,300,152)
  rect(c,'#604e31',213,70,86,140)
  rect(c,'#604e31',186,54,140,40)
  for(const x of [114,312])rect(c,'#51412d',x,174,84,85)
  shape(c,'#413d2d','M151 328H361L427 455H85Z')
  for(let i=-5;i<=5;i++)line(c,'#bfaa78',6,'M'+(256+15*i)+' 347L'+(256+29*i)+' 442')
  for(const [i,r] of [123,105,82,41,29].entries())oval(c,i%2?gold:'#483f2f',256,257,r,r)
  for(const x of [85,427])oval(c,gold,x,285,21,21)
  tesserae(c,512,512,12,42,.24)
}

export function crest(b:Batch,id:string,original:boolean){
  const [_,letter,field,border,trim]=colors[id]
  if(id==='636'&&original)return enamel(b,'irt-beaver',512,512,beaver)
  if(id==='632'&&original)return enamel(b,'irt-eagle',512,512,eagle)
  if(id==='631')return enamel(b,'irt-locomotive',512,512,locomotive)
  return enamel(b,'irt-'+id+'-crest',384,384,(c,w,h)=>{
    rect(c,border,0,0,w,h);surround(c,trim,13,13,w-26,h-26,11)
    rect(c,field,28,28,w-56,h-56)
    if(id==='640'){
      // Facing Bs share a stem line.
      for(const k of [-1,1]){
        c.save();c.translate(192,0);c.scale(k,1)
        glyph(c,'B',57,207,248,132,cream,sans)
        c.restore()
      }
    }else{
      if(id==='638'||id==='633'||id==='637'){
        for(const y of [50,334])for(const x of [55,329])rosette(c,x,y,28,gold)
        oval(c,trim,192,192,157,146)
        oval(c,field,192,192,146,136)
      }
      glyph(c,letter,192,207,237,289,id==='633'?gold:cream,letter.length===1?serif:sans,600)
    }
    tesserae(c,w,h,id==='640'?96:12,+id,.19)
  })
}

export function moulding(b:Batch,id:string){
  const [,,field,border,trim]=colors[id]
  const glazed=id==='636'||id==='637'||id==='638'
  return enamel(b,'irt-'+id+'-moulding',768,112,(c,w,h)=>{
    rect(c,glazed?trim:border,0,0,w,h)
    rect(c,glazed?border:trim,0,12,w,h-24)
    for(let x=0;x<w;x+=96){
      if(id==='633'||id==='640'){
        oval(c,field,x+48,54,32,44)
        oval(c,border,x+48,53,24,39)
        oval(c,trim,x+45,53,21,37)
      }else if(glazed){
        c.save();c.translate(x,0)
        for(const [i,ink] of [jet,'#b0b083'].entries()){
          c.translate(0,-2*i)
          line(c,ink,4,'M0 84Q26 84 37 52C54 10 86 14 86 41A15 15 0 1 1 59 34')
        }
        oval(c,'#8d986b',28,38,8,22,-.78)
        oval(c,'#535f41',63,74,9,25,.9)
        c.restore()
      }else{
        rosette(c,x+49,56,36,border)
        rect(c,field,x,15,5,83)
      }
    }
    rect(c,'#f8e4b483',0,5,w,3);rect(c,'#41342098',0,h-7,w,6)
    tesserae(c,w,h,glazed?96:8,+id,glazed?.1:.19)
  })
}

// An original flowering branch design in the station's white, rose and
// ochre palette. It represents the botanical panels without sampling them.
export function botanical(b:Batch){
  return enamel(b,'irt-botanical',1280,768,(c,w,h)=>{
    const rng=random(28)
    rect(c,'#e2dfd4',0,0,w,h)
    for(const [x,y,r] of [[236,244,1.1],[438,466,.81],[983,220,1.28],[760,350,1],[1120,482,.73],[450,110,.62]]){
      for(const [i,ink] of [jet,leaf].entries())line(c,ink,26-10*i,'M612 799Q650 483 '+x+' '+y)
      for(let j=0;j<5;j++){
        const u=rng()*.75,px=612+(x-612)*u,py=745+(y-745)*u
        const theta=rng()*3
        oval(c,'#393e2d',px,py,32,86,theta)
        oval(c,leaf,px-3,py-3,28,83,theta)
      }
      const cluster=x<500||x>1060
      for(let k=0;k<(cluster?38:1);k++){
        c.save();c.translate(x+(cluster?(rng()-.5)*268:0),y+(cluster?(rng()-.5)*240:0))
        c.scale(r,r);c.rotate(rng()*3)
        const size=cluster?20:86,ink=cluster?['#803b55','#ad596c','#cd8794','#d6959a'][k%4]:'#faf8ef'
        for(let i=0;i<8;i++){
          oval(c,'#4a3838',0,size,size*.49,size*.97)
          oval(c,ink,0,size,size*.46,size*.92)
          oval(c,cluster?'#eeafad':'#b5a495',-size*.08,size,size*.063,size*.8,.09)
          c.rotate(Math.PI*.25)
        }
        oval(c,'#7b4e28',0,0,size*.45,size*.45)
        oval(c,'#e8ae46',0,0,size*.37,size*.37)
        c.restore()
      }
    }
    tesserae(c,w,h,6,633,.31)
  },.44)
}
