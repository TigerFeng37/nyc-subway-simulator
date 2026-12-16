// New stage scenes for the glazed wall panels. Spero's repeating figures
// inspired the color changes at 66 Street. At 50 Street use flat theatrical
// shadows and a handful of oversized props drawn from Carroll's story.
import {type Batch,PI,random} from './geometry.ts'
import {dot,type Ctx} from './nyc-sign-graphics.ts'
import {mosaic} from './bmt-ceramic.ts'

const blue='#34375a',garnet='#9c3229',gold='#eeaf3c',ink='#241d27'
const plum=['#853b55','#903730','#d55d33','#f8be46','#552538','#e7958b','#302634','#f1d189']
const azure=['#273e71','#3175a1','#6993a5','#a8b9c8','#af543a','#456377','#9aabbc','#d7ad59']
const jade=['#1a463c','#376f67','#62a99b','#8ebfb1','#ebc588','#468769','#2f4f49','#d16f35']

function form(p:Ctx,path:string,color:string){
  p.fillStyle=color;p.fill(new Path2D(path))
}

// Catch irregular highlights within a silhouette. The second skin of
// grout runs across both the opalescent white field and these chips.
function glass(p:Ctx,path:string,tones:string[],seed:number){
  const shape=new Path2D(path)
  p.save()
  p.lineWidth=7;p.strokeStyle='#bca681';p.stroke(shape)
  p.strokeStyle=ink;p.lineWidth=3.7;p.stroke(shape)
  p.fillStyle=tones[0];p.fill(shape);p.clip(shape)
  const rng=random(seed*7+133)
  for(let j=-8;j<256;j+=5.27){
    for(let i=-143+rng()*5;i<148;i+=5.23){
      const chance=rng()
      const key=Math.floor(rng()*tones.length)
      p.fillStyle=chance<.22?tones[1]:chance>.93?'#fff3b1':tones[key]
      p.fillRect(i,j,4.48+rng(),4.88+rng())
    }
  }
  p.restore()
}

function dancer(p:Ctx,palette:string[],silhouette=false){
  const path='M-9 25Q-25 15 -37 6L-47 2Q-45 12 -34 14Q-22 27 -9 38L-4 48'+
    'Q-33 58 -52 45L-92 17L-111 17L-112 26L-99 24L-62 59Q-46 80 -24 79L-11 90'+
    'L-18 117Q-42 127 -64 161L-52 163Q-50 171 -33 168L-58 193Q-73 200 -96 185L-115 185'+
    'L-117 198L-104 196Q-69 223 -50 211L-9 171H5L38 204L61 231L77 235L81 228L68 224'+
    'L49 186L31 167Q51 164 62 149Q40 127 18 116L14 88Q32 81 38 67L78 81L106 72L123 56'+
    'L114 51L102 63L79 66L25 43L10 48L6 39Q18 30 8 22Q-2 18 -9 25Z'
  if(silhouette)form(p,path,blue)
  else glass(p,path,palette,17)
  dot(p,0,30,15,silhouette?blue:'#ba7445')
  dot(p,-8,17,9,silhouette?blue:'#352635')
  if(!silhouette){
    form(p,'M-20 22Q-13 -2 7 12Q19 15 16 25L-4 20L-11 34Z',ink)
    form(p,'M-12 113L17 111L21 120L-18 122Z',gold)
    form(p,'M-12 57Q1 65 16 55L5 75Z','#f4cd74')
    for(const i of [-2,-1,0,1,2])form(p,'M'+i*7+' 122l'+i*14+' 38l4 -5Z',i%2?gold:'#572838')
  }
}

function soprano(p:Ctx,palette:string[]){
  glass(p,'M-18 54L-68 76L-98 56L-121 27L-125 34L-119 56L-102 85L-113 168L-52 189'+
    'L-62 233Q0 244 76 231L53 195L117 147L95 93L118 62L122 33L111 33L92 63L74 75L23 57Z',palette,21)
  form(p,'M-20 57Q-31 9 2 5Q26 4 30 29L23 58L-4 68Z',ink)
  form(p,'M-15 29L9 19L19 35L9 54L-9 51Z','#e4b589')
  dot(p,3,43,4.8,'#71322e')
  form(p,'M-10 31L-1 30L-7 34ZM9 30L16 29L13 33Z',ink)
  for(const k of [-1,1]){
    p.save();p.scale(k,1)
    form(p,'M4 70L65 82L94 65L74 97L46 88L54 145L33 116Z',gold)
    form(p,'M7 90L37 111L61 224L37 231L27 147Z',ink)
    form(p,'M4 101L21 149L23 232L10 233Z',gold)
    form(p,'M4 132L8 221L5 230Z','#f1dd9a')
    p.restore()
  }
}

function leap(p:Ctx,palette:string[]){
  glass(p,'M-13 32Q-6 40 8 38L15 59Q40 38 76 9L95 3L100 8L77 20L46 64L23 76L9 93'+
    'L8 119Q21 133 48 127L82 111L112 114L138 100L142 106L119 126L86 135L55 148'+
    'L15 153L-11 146L-43 166L-77 192L-116 228L-134 232L-143 229L-122 217L-93 179L-74 154'+
    'L-43 119L-32 79L-49 94L-80 70L-100 55L-111 52L-112 43L-97 45L-52 70L-23 47Z',palette,31)
  dot(p,-7,28,15,ink);dot(p,-20,18,8,ink)
  form(p,'M-9 20L4 26L9 36L1 41L-8 39Z','#be8465')
  form(p,'M-33 83L9 96L8 100L-32 89Z',gold)
}

function ribbon(p:Ctx,seed:number){
  const k=seed%2?1:-1
  p.beginPath()
  p.moveTo(-5,194);p.bezierCurveTo(181,194+k*42,114,105,322,130)
  p.bezierCurveTo(564,176,445,212+k*93,727,212)
  p.strokeStyle='#c39248';p.lineWidth=6.5;p.stroke()
  for(let i=0;i<7;i++)dot(p,419+i*13,88+17*Math.sin(i*.83),4.6,'#b58440')
}

function gallery(p:Ctx,index:number){
  const run=index%3
  p.fillStyle=index%2?'#f6f0e1':'#fcf7eb';p.fillRect(0,0,720,336)
  ribbon(p,index)
  const colors=[plum,azure,jade]
  // Dense group scenes alternate with a single singer or a pair. In
  // the latter, the gilded thread crosses a long field of white glass.
  const players=[[0,1,2],[0,1],[1],[0,2],[0,1,2],[0,2]][index]
  for(const j of players){
    const n=(j+run)%3
    const x=players.length===2?(j?535:194):146+j*214,flip=(j+index)%2?-1:1
    const size=n===0?1.089:n===1?(index===3?.967:.631):.842
    p.save();p.translate(x,n===0?37:n===1?56:74)
    p.scale(size*flip,size)
    const palette=colors[(j+Math.floor(index/2))%3]
    if(n===0)soprano(p,palette)
    if(n===1){p.rotate(index%2?.32:-.351);leap(p,palette)}
    if(n===2)dancer(p,palette)
    p.restore()
  }
}

function heart(p:Ctx,x:number,y:number,scale:number){
  p.save();p.translate(x,y);p.scale(scale,scale)
  form(p,'M0 -13C-19 -39 -50 -13 -28 9L0 35L28 9C50 -13 19 -39 0 -13Z',garnet)
  p.restore()
}

function watch(p:Ctx,x:number,y:number,r:number){
  dot(p,x,y-r-7,16,blue);dot(p,x,y-r-7,8,'#dfbd79')
  dot(p,x,y,r,blue);dot(p,x,y,r-8,'#f4ce86')
  for(let i=0;i<12;i++)dot(p,x+Math.sin(i*PI/6)*(r-16),y+Math.cos(i*PI/6)*(r-16),2.46,blue)
  p.strokeStyle=blue;p.lineWidth=6
  p.beginPath();p.moveTo(x-11,y-26);p.lineTo(x,y);p.lineTo(x+29,y-4);p.stroke()
}

function stage(p:Ctx,index:number){
  p.fillStyle='#ebca8a';p.fillRect(0,0,720,336)
  p.save()
  if(index%2){p.translate(720,0);p.scale(-1,1)}
  form(p,'M0 0H244Q221 21 193 26Q180 81 94 146L119 336H0Z',blue)
  form(p,'M0 124Q69 146 103 127L109 146Q60 161 0 144Z',garnet)
  if(index<2){
    p.save();p.translate(232,71);p.scale(.868,.987);dancer(p,azure,true);p.restore()
    watch(p,557,111,64)
    heart(p,588,252,1.179)
  }else{
    p.save();p.translate(544,66);p.scale(-.992,1.048);dancer(p,azure,true);p.restore()
    for(let i=0;i<3;i++){
      p.save();p.translate(164+105*i,250-i*67);p.rotate(-.32+i*.35)
      p.fillStyle=blue;p.fillRect(-39,-52,78,104)
      p.fillStyle='#f5d998';p.fillRect(-35,-47,70,94)
      heart(p,0,-1,.72);p.restore()
    }
  }
  // A loose top hat and a crescent above the troupe.
  p.save();p.translate(index<2?411:316,index<2?245:89);p.rotate(index%2?.354:-.247)
  form(p,'M-66 8L-27 6L-43 -68H42L27 6L63 9V21L-66 23Z',blue)
  p.fillStyle=garnet;p.fillRect(-29,-9,58,10);p.restore()
  dot(p,655,44,23,blue);dot(p,646,37,20,'#ebca8a')
  p.restore()
}

export function mural(b:Batch,lc:boolean,i:number){
  const idx=i%(lc?6:4)
  return mosaic(b,(lc?'performance-':'curtain-')+idx,720,336,
    p=>lc?gallery(p,idx):stage(p,idx),4.7,'lincoln-')
}
