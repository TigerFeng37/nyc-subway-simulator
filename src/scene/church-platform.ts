// Church Avenue is the original end of the IND South Brooklyn Line.
// A tower sits at the yard end of the west island. The G uses the
// local faces while the diamond F calls at the inner pair.
import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {plate,label} from './union-signs.ts'
import {bullets} from './nyc-sign-graphics.ts'
import {flushPanel,postNotices} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import type {Wall} from './atlas-wall.ts'
import {height,roof} from './windsor-hall.ts'

export const green=0x154533
const teal=0x1a5148,black=0x252823,steel=0x938f88
export function churchBeam(b:Batch,d:number,x:number,f:number,h:number){
  for(const k of [-1,1]){
    b.box('column',d+k*.144,x,f+h/2,.316,h,.039,green)
    b.box('column',d,x+k*.128,f+.34,.08,.672,.09,green)
    b.box('steel',d+k*.077,x,f+.059,.334,.112,.177,green)
    for(const y of [.178,.537,h-.247])b.box('steel',d+k*.171,x,f+y,.216,.032,.017,green)
  }
  b.box('column',d,x,f+h/2,.052,h,.304,green)
  b.box('steel',d,x,f+h-.158,.373,.296,.364,green)
  b.box('steel',d,x,f+h-.028,.475,.053,.461,green)
  b.face('shadow',d,x,f+.013,1.13,1.163,0,0xffffff,-HALF)
}

export function churchColumn({b,north,deck,blocks,openings,y,f}:BayContext,d:number,s:number,i:number){
  const x=(deck.left+deck.right)/2
  if(s<0||!deck.uptown&&(d-deck.d)*north< -81)return true
  if(openings.some(o=>o.l<x&&x<o.r&&d>o.a-1.604&&d<o.z+1.604))return true
  churchBeam(b,d,x,f,y-f-.212)
  blocks.push({a:d-.174,z:d+.174,l:x-.164,r:x+.164})
  if(i%2===0)postNotices(b,deck,d,x,f,i/2,.329)
  return true
}

export function churchWall({ctx:{b,north},stop,box,face,bays,line,band,border,s}:Wall){
  const under=1.9812,top=under+.3048,tile=porcelain(b)
  const name=blockTile(b,stop,'CHURCH')
  line(.114,.261,black,.021,'cement')
  line(under-.0762,top+.0762,border,.017,tile)
  line(under,top,band,.025,tile)
  bays(4.572,(d,i,free)=>{
    if(!free)return
    face(name,d,under-.153,.9144,.1524,.037)
    if((i+22+(s*north>0?1:0))%5!==0)return
    // Dark louvered cable niches and repointed surrounds interrupt
    // the white field below the strip of wine tile.
    const u=d+north*1.188
    box('base',u,.841,1.143,1.267,.067,0x9e9d91)
    box('column',u,.841,1.014,1.194,.049,0x302e28,.075)
    for(let j=0;j<10;j++)box('steel',u,.336+j*.111,.928,.047,.038,0x514e43,.112)
    for(const k of [-1,1])box('cement',u+k*.581,.937,.044,1.443,.077,0xe6e1d6)
  })
}

export function churchLift({b,f,y}:BayContext,o:Opening,code:string){
  const tag=plate(b,'church-'+code,256,63,(p,w,h)=>{
    p.fillStyle='#151715';p.fillRect(0,0,w,h)
    label(p,code,w/2,h/2,51,w-31,'#fff','center')
  })
  for(const up of [false,true]){
    const floor=f+(up?height:0),h=up?roof:y-f,k=(up?-1:1)*o.ascent!
    const d=k>0?o.a:o.z,u=(o.l+o.r)/2,mid=(o.a+o.z)/2
    flushPanel(b,tag,d,u+k*.801,floor+2.296,.266,.063,-k*.058)
    for(const s of [-1,1]){
      const x=s<0?o.l:o.r
      for(const v of [o.a+.083,mid,o.z-.083])
        b.box('paint',v,x,floor+h/2,.091,h,.163,teal)
      for(const v of [.171,.957,2.263,h-.054])
        b.box('paint',mid,x,floor+v,.082,v<.2?.331:.105,o.z-o.a,teal)
      b.box('paint',d-k*.021,x-s*.091,floor+h/2,.153,h,.074,teal)
    }
    b.box('paint',d-k*.014,u,floor+h-.064,o.r-o.l,.112,.086,teal)
  }
}

export function upperGuard({b,f}:BayContext,o:Opening){
  const y=f+height,w=o.r-o.l,span=o.z-o.a
  for(const s of [-1,0,1]){
    const point=(u:number,h:number)=>b.coord(s?o.a+span*u:o.ascent!>0?o.a:o.z,
      s?(s<0?o.l+.062:o.r-.062):o.l+w*u,y+h)
    const count=Math.ceil((s?span:w)/.127)
    for(const h of [.135,1.054,1.218])
      b.rod('column',point(0,h),point(1,h),.029,black)
    for(let i=0;i<=count;i++)
      b.rod('column',point(i/count,.092),point(i/count,1.217),i%8?.013:.032,black)
  }
}

export function churchEnds({b,deck,f,y,north,blocks}:BayContext){
  const east=deck.uptown,x=(deck.left+deck.right)/2
  const at=(v:number)=>deck.d+north*v
  // Markers on the outer face refer to the shorter G train only.
  const title=east?'Train stops here':'Last stop'
  const key=plate(b,'church-g-'+title,904,165,(p,w,h)=>{
    p.fillStyle='#111315';p.fillRect(0,0,w,h)
    p.fillStyle='#fafbef';p.fillRect(0,10,w,4)
    bullets(p,'G',87,92,57)
    label(p,title,172,94,85,w-194)
  })
  for(const v of [-27.432,27.432]){
    const d=at(v),u=x+north*(east?1:-1)*1.333
    b.box('column',d,u,f+2.53,1.767,.331,.042,black)
    for(const k of [-1,1]){
      b.box('steel',d,u+k*.741,(f+2.692+y)/2,.031,y-f-2.692,.031,black)
      b.face(key,d+k*.027,u,f+2.53,1.735,.317,k>0?PI:0)
    }
  }
  if(east)return
  const d=at(-87.801),len=8.436,w=2.981,h=y-f,front=at(-83.583)
  blocks.push({a:d-len/2,z:d+len/2,l:x-w/2,r:x+w/2})
  b.box('cement',d,x,(y+f)/2,w,h,len,0xedeadf)
  for(const k of [-1,1]){
    const u=x+k*w/2
    b.sweep(porcelain(b),d-len/2,d+len/2,[[u+k*.013,f],[u+k*.013,y]],0xeeeadd,1.829)
    b.box('base',d,u,f+.14,.079,.28,len,black)
    for(let i=0;i<4;i++){
      const v=at(-85.042-1.738*i)
      b.box('column',v,u+k*.027,f+1.656,.099,1.383,1.494,teal)
      b.box('glass',v,u+k*.084,f+1.656,.037,1.217,1.358,0x365a55)
      b.box('steel',v,u+k*.101,f+1.648,.049,1.216,.048,steel)
    }
  }
  b.box('column',front,x,f+1.087,w,2.174,.132,teal)
  for(const k of [-1,1]){
    b.box('glass',front+north*.079,x+k*.693,f+1.588,1.301,1.101,.042,0x4f645a)
    b.box('steel',front+north*.113,x+k*.698,f+1.572,.041,1.109,.056,steel)
  }
  const sign=plate(b,'church-tower',436,83,(p,w,h)=>{
    p.fillStyle='#121715';p.fillRect(0,0,w,h)
    label(p,'Church Av Tower',w/2,h/2,49,w-26,'#fff','center')
  })
  flushPanel(b,sign,front,x,f+2.322,1.376,.262,north*.105)
}
