// Original small public-art vignettes. Their subjects, materials, scale and
// position refer to the installations on the four Broadway local platforms.
// None of the gallery photographs or drawings are used as texture assets.
import {MeshStandardMaterial} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,PI,random} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'
import {canvasMap} from './materials.ts'

type Pen=CanvasRenderingContext2D
const ink='#283243',ochre='#e3ad47',green='#407279',red='#b4432f',blue='#2e6ea3',buff='#f2d798'
const mod=(n:number,m:number)=>(n%m+m)%m

function path(p:Pen,art:string,color:string,line=0,edge=ink){
  const shape=new Path2D(art)
  p.fillStyle=color;p.fill(shape,'evenodd')
  if(line){p.lineWidth=line;p.strokeStyle=edge;p.stroke(shape)}
}
function oval(p:Pen,x:number,y:number,w:number,h:number,fill:string,r=0,line=0){
  p.fillStyle=fill;p.beginPath()
  p.ellipse(x,y,w,h,r,0,2*PI);p.fill()
  if(line){p.strokeStyle=ink;p.lineWidth=line;p.stroke()}
}
function brush(p:Pen,art:string,color:string,size:number){
  p.lineWidth=size;p.strokeStyle=color;p.stroke(new Path2D(art))
}

// 28 Street. Whimsical marriages of water towers, taps, wheels and steam
// pipes. The colour is in the mosaics, the space between is glazed tile.
function machine(b:Batch,n:number){
  return mosaic(b,'R18-machine-'+n,420,384,p=>{
    p.lineJoin='round';p.lineCap='round'
    if(n===0){
      brush(p,'M112 336L141 215M236 336L201 215M128 241L225 321M128 316L211 248',blue,11)
      brush(p,'M235 191C352 191 273 98 343 111L358 144',red,18)
      oval(p,351,149,29,14,ochre,-.28,5)
      for(let i=0;i<7;i++)oval(p,347+6*i,194+19*i,8,13,'#3890a9',-.44)
      path(p,'M97 118L242 118L222 241L116 241Z',ochre,7)
      for(let i=0;i<6;i++)brush(p,'M'+(104+i*26)+' 131L'+(119+i*19)+' 229',i%2?'#a14733':'#f9e4aa',9)
      path(p,'M71 130L163 39L269 130Z',blue,7)
      oval(p,164,42,17,17,red,0,4)
      oval(p,149,184,18,18,buff,0,3);oval(p,192,184,18,18,buff,0,3)
      oval(p,154,185,8,8,ink);oval(p,199,185,8,8,ink)
    }else if(n===1){
      oval(p,204,321,158,24,'#428491')
      for(let i=0;i<8;i++)oval(p,175-13*i+i%2*30,133-i*14,12+i*2,9+i*2,i%2?blue:'#719eb5')
      path(p,'M125 225L148 122H193L205 225Z',green,7)
      path(p,'M51 227H376Q336 325 204 325Q86 325 51 227Z',red,6)
      path(p,'M217 206V147H261V111H312V206Z',ochre,6)
      for(let i=0;i<4;i++)oval(p,128+i*53,265,16,16,buff,0,6)
      path(p,'M312 111L347 91L310 73Z',red,5)
      brush(p,'M74 229H348',blue,11)
    }else if(n===2){
      for(let i=0;i<4;i++){
        p.save();p.translate(209,192);p.rotate(i*PI/2)
        path(p,'M3 4Q-92 -150 -5 -163Q77 -182 44 -74L14 4Z',[blue,red,green,ochre][i],6)
        oval(p,8,-123,20,27,buff,.13)
        p.restore()
      }
      oval(p,209,192,60,60,ochre,0,7)
      oval(p,209,192,35,35,'#f3de9e',0,6)
      brush(p,'M209 168V192L226 205',ink,8)
    }else{
      brush(p,'M63 311H346',blue,14)
      for(const x of [89,289]){
        oval(p,x,270,47,47,green,0,6)
        oval(p,x,270,21,21,buff,0,5)
      }
      path(p,'M40 205L104 136H277L356 210Q358 260 191 250Q24 252 40 205Z',red,6)
      path(p,'M67 205L116 149H167V205ZM191 205V149H260L317 205Z',buff,6)
      path(p,'M168 129L189 69L212 129Z',ochre,6)
      for(let i=0;i<3;i++)oval(p,190+63*i,60-7*i,24+4*i,17,blue,.12,3)
      oval(p,349,219,20,14,ochre,0,6)
    }
  },6)
}

// 23 Street. Partial brims, contrasting grosgrain bands, shadows under
// the crown and differently angled hat pins keep the row from repeating.
function hat(b:Batch,n:number){
  const crowns=[
    'M109 219C103 32 318 29 308 219Z',
    'M118 217L97 51Q195 15 321 51L301 217Z',
    'M92 217Q112 59 164 92C212 113 252 45 286 101L325 217Z',
    'M113 228Q105 59 218 75Q309 81 307 228Z',
    'M84 227L107 115Q190 74 302 115L330 227Z',
    'M104 222L88 130Q198 91 327 122L308 224Z'
  ]
  const shell=['#303735','#4d4b47','#ad824a','#aaa88c','#8d303e','#4c8060'][n]
  const band=['#8c6955',ochre,red,blue,'#d59643','#422f3d'][n]
  const brim=[169,151,194,201,165,175][n]
  return mosaic(b,'R19-hat-'+n,420,320,p=>{
    p.translate(210,160);p.rotate([-.03,-.2,.18,-.13,.08,-.27][n]);p.translate(-210,-160)
    oval(p,208,218,brim,42,ink)
    oval(p,208,212,brim-6,40,shell,0,3)
    oval(p,207,212,brim-15,29,'#3028286b')
    path(p,crowns[n],shell,5)
    brush(p,'M132 185L143 140Q151 117 176 115','#fdf5d747',16)
    path(p,'M102 169Q209 197 312 170L316 216Q216 247 100 214Z',band,5)
    brush(p,'M108 180Q206 204 310 179','#fff6b966',5)
    if(n===3||n===5){
      path(p,'M276 183Q259 57 358 25Q358 139 276 183Z',n===5?'#d89239':'#a26266',4)
      brush(p,'M272 201L349 44',buff,4)
      oval(p,267,193,21,18,red,0,4)
    }
    if(n===4){
      path(p,'M171 215L116 298L151 276L167 303L198 219Z',red,4)
      path(p,'M196 219L243 301L253 270L283 288L223 214Z',red,4)
    }
    if(n===2||n===5)brush(p,'M19 203Q107 297 394 201',shell,10)
  },6)
}

// 8 Street. Small, bright round frames for views of lower Manhattan.
function roundel(b:Batch,n:number){
  return mosaic(b,'R21-village-'+n,512,512,p=>{
    const rng=random(730+n)
    oval(p,256,256,255,255,ink)
    oval(p,256,256,243,243,buff)
    oval(p,256,256,236,236,[blue,'#87b2c6','#427c8b','#dd9871'][n])
    p.save();p.clip()
    oval(p,318,137,67,67,buff)
    for(let j=0;j<2;j++){
      for(let i=0;i<12;i++){
        const x=i*44-12,y=99+(j?113:0)+rng()*124
        p.fillStyle=(j?[red,'#723d31','#b47249','#c98246']:['#74758a','#435c7a','#a7afa6'])[Math.floor(rng()*(j?4:3))]
        p.fillRect(x,y,47,296)
        for(let r=0;r<5;r++)for(let k=0;k<2;k++){
          p.fillStyle=rng()>.32?'#f0cb7a':'#384559'
          p.fillRect(x+7+k*20,y+13+r*22,9,15)
        }
      }
    }
    p.fillStyle=green;p.fillRect(0,344,512,170)
    if(n===0){
      path(p,'M32 440L211 339H297L481 440Z',ochre)
      // Washington Square Arch and its cornice, drawn as a pierced tablet.
      path(p,'M135 414V152H377V414H318V291C318 193 194 193 194 291V414Z',buff,8)
      for(const y of [168,202,293,377]){
        for(const x of [127,309])p.fillRect(x,y,79,11)
        brush(p,'M127 '+y+'h79m103 0h79',ink,7)
      }
      path(p,'M118 161V125H134V100H378V125H395V161Z',buff,6)
      for(let j=0;j<11;j++)oval(p,144+j*22,142,7,7,ochre)
    }else if(n===1){
      p.fillStyle='#86734c';p.fillRect(0,373,512,31)
      for(const x of [96,245,414]){
        brush(p,'M'+x+' 371v-179','#312e39',19)
        for(let i=0;i<28;i++)oval(p,x+122*rng()-61,148+rng()*115,36,38,['#7f913d','#427b53','#527c37'][i%3])
        for(let i=0;i<22;i++)oval(p,x+144*rng()-72,173+rng()*84,9,9,i%2?red:ochre)
      }
      brush(p,'M151 385H332M151 367H332',ink,13)
    }else if(n===2){
      p.fillStyle='#3a86a9';p.fillRect(0,330,512,182)
      for(let i=0;i<17;i++)oval(p,35+420*rng(),349+113*rng(),30,4,i%2?buff:'#65a19a')
      path(p,'M100 353H336L297 390H164Z',red,6)
      path(p,'M239 342V92L129 336ZM253 317V134L309 315Z',buff,6)
      path(p,'M239 91L287 84L239 66Z',red,5)
    }else{
      path(p,'M61 477L239 309H274L475 482Z',ink)
      path(p,'M129 383L141 337H212L244 375V417H118V385Z',ochre,6)
      for(const x of [139,220])oval(p,x,417,18,18,ink)
      brush(p,'M143 351H200L221 379H138Z',blue,13)
      brush(p,'M315 391V188M292 188H337',ink,15)
      oval(p,315,162,23,26,buff,0,6)
    }
    p.restore()
  },8)
}

// Prince Street. The small figures are cut metal, not mosaic. A single
// brushed finish at the baseline avoids thousands of separate scene parts.
function silhouettes(b:Batch,n:number){
  const key='bmt-R22-commuters-'+n
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(960,168,p=>{
    const rng=random(6481+n)
    const metal='#605548',dark='#372f2a'
    for(let j=0;j<5;j++){
      const i=mod(j+n*2,5)
      p.save();p.translate(94+j*185+(rng()-.5)*35,161)
      p.scale(rng()>.25?1:-1,.81+rng()*.2)
      p.lineJoin='round';p.lineCap='round'
      if(i===1){
        path(p,'M-64 -121Q-9 -174 75 -121Q51 -129 28 -122Q5 -130 -19 -121Q-35 -130 -64 -121Z',metal,3,dark)
        brush(p,'M16 -131V-71',dark,3)
      }
      oval(p,3,-109,11,14,dark,.16)
      path(p,'M0 -118L14 -111L11 -107L6 -88L-6 -91Z',metal)
      path(p,i%2?'M-12 -94Q12 -99 13 -78L25 -33H-24Z':'M-12 -94Q18 -103 11 -72L16 -46L-17 -49Z',metal,3,dark)
      brush(p,i%3?'M3 -49L17 -24L26 -6H31M-3 -51L-11 -19L-26 -7':'M1 -47L-2 -5H4M0 -49L18 -29L-7 -17',dark,8)
      brush(p,i===1?'M5 -82L17 -64L21 -79':'M3 -82L23 -66L39 -64',dark,7)
      if(i===0){
        path(p,'M35 -56H69V-23H35Z',metal,4,dark)
        brush(p,'M41 -54Q47 -75 57 -54',dark,3)
      }else if(i===2){
        brush(p,'M31 -66L48 -43L66 -6',dark,4)
        path(p,'M34 -38L62 -51L74 -18L48 -8Z',metal,4,dark)
        oval(p,63,-7,7,7,dark)
      }else if(i===3){
        brush(p,'M33 -64L65 -22',dark,2)
        path(p,'M48 -24L69 -23L79 -35L89 -27L79 -21L74 -7H70L68 -16H52L49 -3H45Z',dark)
        brush(p,'M48 -21L38 -31',dark,4)
      }else if(i===4)path(p,'M-27 -84Q-53 -51 -14 -57L-4 -87Z',dark)
      p.restore()
    }
    p.globalCompositeOperation='source-atop'
    for(let i=0;i<350;i++){
      p.fillStyle=i%3?'#ffddad1b':'#1213172b'
      p.fillRect(0,rng()*168,960,.84)
    }
    p.globalCompositeOperation='source-over'
  })
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),metalness:.52,roughness:.39,alphaTest:.36}))
  return key
}

export function wallVignette(ctx:BayContext,x:number,s:number,d:number,slot:number){
  const {b,id,f,deck}=ctx
  const rng=random(Math.imul(slot,19129)+(deck.uptown?1707:21))
  const pick=(n:number)=>Math.floor(n*rng())
  const mark=(key:string,at:number,h:number,w:number,height:number)=>{
    b.face(key,at,x+s*.024,f+h,w,height,s*HALF)
  }
  if(id==='R22'){
    const pair=rng()>.4,n=pick(4)
    mark(silhouettes(b,n),d+(pair?-.942:.72*rng()-.36),1.31,1.64,.287)
    if(pair)mark(silhouettes(b,(n+1+pick(3))%4),d+.97,1.31,1.44,.287)
  }else if(id==='R19'){
    for(let i=-1;i<=1;i++){
      if(i&&rng()<.21)continue
      const w=.415+rng()*.174
      mark(hat(b,pick(6)),d+i*1.54+.4*rng()-.2,1.51+rng()*.62,w,w*.76)
    }
  }else if(id==='R21'){
    for(const i of [-1,1]){
      if(i>0&&rng()<.28)continue
      const w=.521+rng()*.684
      mark(roundel(b,pick(4)),d+i*1.09,1.116+rng()*.66,w,w)
    }
  }else if(id==='R18'){
    const w=.83+rng()*.736
    mark(machine(b,pick(4)),d+1.3*rng()-.65,.53+.47*w+.404*rng(),w,w*.914)
  }
}
