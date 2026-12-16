// Original seaside motifs for the cast panel fields at Ocean Parkway.
// Keep the ornamental work on the viaduct, separated from the ticket
// halls and the two platforms. No station photos are used as textures.
import type {Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {random} from './geometry.ts'
import type {concourse} from './outdoor-concourse.ts'

type Site=ReturnType<typeof concourse>
const clay=0xb76043,glaze=0x427393,white=0xede0c6
const cobalt='#15477d',amber='#efc555',aqua='#389492',salmon='#e9845b',pearl='#f4d4ad'

function painted(b:Batch,topic:number){
  const square=topic>1
  return plate(b,'outdoor-ocean-reliefs-'+topic,square?512:768,384,(p,w,h)=>{
    const hue=topic%2?'#c36747':'#d27854'
    const seed=random(1917+topic)
    p.fillStyle=hue;p.fillRect(0,0,w,h)
    for(let i=0;i<8000;i++){
      p.fillStyle=i%3?'#47242312':'#fff3d212'
      p.fillRect(seed()*w,seed()*h,2+seed()*3,2+seed()*2)
    }
    p.lineJoin='round';p.lineCap='round'
    const disk=(x:number,y:number,r:number,color:string)=>{
      p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fillStyle=color;p.fill()
    }
    const line=(d:string,color:string,width=7,fill='')=>{
      const path=new Path2D(d)
      if(fill){p.fillStyle=fill;p.fill(path)}
      p.strokeStyle=color;p.lineWidth=width;p.stroke(path)
    }
    const star=(x:number,y:number,size:number)=>{
      p.save();p.translate(x,y);p.scale(size,size)
      line('M0 -32L7 -8L35 -12L13 5L18 28L0 14L-20 28L-11 4L-33 -11L-9 -9Z',cobalt,3,amber)
      p.restore()
    }
    p.shadowColor='#633727aa';p.shadowOffsetX=2;p.shadowOffsetY=4;p.shadowBlur=2
    if(square){
      // End recesses. One side has the boardwalk and observation wheel,
      // the other a steeplechase horse, a parasol and a roller coaster.
      disk(343,83,47,amber)
      for(const x of [126,205,288,372,462]){
        line('M'+x+' 90v195',pearl,6)
        line('M'+x+' 111l78 170M'+x+' 281l78 -170',pearl,4)
      }
      line('M6 248Q85 -49 167 102T333 104Q416 -24 508 162',cobalt,17)
      line('M6 248Q85 -49 167 102T333 104Q416 -24 508 162',amber,4)
      if(topic===2){
        p.save();p.translate(174,171)
        line('M-70 143L0 -32L70 143',cobalt,18)
        for(let i=0;i<16;i++){
          p.rotate(Math.PI/8)
          line('M0 0V-118',pearl,6)
          line('M0 -118L45 -109',cobalt,8)
          disk(0,-118,13,i%2?amber:aqua)
        }
        disk(0,0,22,cobalt);disk(0,0,10,amber)
        p.restore()
        line('M320 289L401 154',pearl,8)
        line('M306 127Q445 66 461 218L440 186 396 165 355 143Z',cobalt,6,aqua)
        line('M355 143Q393 105 416 133Q465 165 440 186Z',cobalt,5,amber)
      }else{
        line('M323 259Q352 217 390 260T470 245Q453 314 372 306L322 290Z',cobalt,9,aqua)
        line('M60 201L126 141 137 96 168 138Q250 141 251 218L343 214 406 260 349 253 325 314 290 312 305 270 241 269 177 324 148 312 191 241 165 199 82 228Z',cobalt,8,pearl)
        line('M150 142Q223 142 225 222L169 193Z',cobalt,7,amber)
        disk(128,170,8,cobalt)
        line('M240 42V342',amber,11)
      }
      for(const x of [55,266,436])star(x,52,.64)
    }else{
      // Swept spandrels. Trident and spiral shell alternate above
      // each arch in the spaces nearest and furthest from the beach.
      if(topic===0){
        line('M91 291Q171 211 245 164L534 79M328 130Q259 139 207 90Q155 46 58 89Q131 65 155 124Q209 203 306 165',cobalt,13,pearl)
        line('M112 309L262 102M190 76Q141 162 229 184T332 140',amber,18)
        line('M148 82L204 53 201 122M224 86L282 65 282 124M298 135L361 108 356 169',amber,13)
        line('M427 236Q472 114 522 226Q578 309 618 159T723 124Q722 264 622 317',cobalt,11,aqua)
      }else{
        line('M93 298Q-3 144 101 80Q224 -13 316 118Q357 239 240 261Q155 271 139 185Q153 93 222 147Q260 191 215 211',cobalt,15,amber)
        line('M192 286Q251 288 331 181Q370 117 501 198Q589 227 646 133L628 212 720 183Q667 314 546 271Q381 193 331 279Z',cobalt,12,aqua)
        line('M155 78Q202 107 185 132M223 63Q265 101 250 142M280 94Q311 164 269 191',salmon,11)
      }
      for(let j=0;j<6;j++)star(362+65*j,56+28*(j%2),.71)
    }
    for(let i=0;i<9;i++){
      p.save();p.translate(i*w/8,0);p.scale(w/768,1)
      line('M-38 327Q20 370 54 311Q64 376 -38 352',cobalt,6,aqua)
      p.restore()
    }
    p.shadowColor='transparent'
    for(const [n,c] of [[7,cobalt],[15,amber],[22,pearl]] as const){
      p.strokeStyle=c;p.lineWidth=n===7?15:5;p.strokeRect(n,n,w-2*n,h-2*n)
    }
  })
}

// The composition reads across the joints. Separate return edges and
// projected UVs let one painting span all eight precast units of a field.
export function relief(b:Batch,{point}:Site,topic:number,x:number,start:number,end:number,top:number,base:(t:number)=>number){
  const key=painted(b,topic),s=Math.sign(x)
  for(let j=0;j<4;j++)for(const i of [0,1]){
    const face=x+s*(.027+((j+i)%3)*.008)
    const t=(v:number)=>(j+.009+.982*v)/4
    b.ribbon(key,0xffffff,6,(v,k)=>{
      const u=t(v),y=(i+.01+.98*k)/2
      return [point(start+(end-start)*u,face,top+(base(u)-top)*y),u,1-y]
    })
    for(const side of [0,1]){
      b.ribbon('cement',clay,6,(v,k)=>{
        const u=t(v),y=(i+.01+.98*side)/2
        return [point(start+(end-start)*u,k?face:x,top+(base(u)-top)*y),u,k*.097]
      })
      b.ribbon('cement',clay,1,(v,k)=>{
        const u=t(side),y=(i+.01+.98*v)/2
        return [point(start+(end-start)*u,k?face:x,top+(base(u)-top)*y),y,k*.097]
      })
    }
  }
}

// Diamond and check patterns use a continuous ceramic border, completely
// separate from the cast facades. A single glaze texture serves all spans.
export function frieze(b:Batch,{point}:Site,x:number,start:number,end:number,h:number){
  const glazeKey=plate(b,'outdoor-ocean-ceramic',768,192,(p,w,h)=>{
    p.fillStyle='#b8b497';p.fillRect(0,0,w,h)
    const color=[cobalt,'#638ca5','#369385','#c8ceae',amber]
    for(let i=0;i<40;i++)for(let j=0;j<10;j++){
      const dx=Math.abs(i%10-4.5),dy=Math.abs(j-4.5),t=dx+dy
      p.fillStyle=color[j===0||j===9?0:j===1||j===8?1:t<2?4:t<3?0:t===3?2:3]
      p.fillRect(i*19.2+.71,j*19.2+.71,17.82,17.82)
    }
  })
  const n=Math.max(1,Math.round(Math.abs(end-start)/2.38))
  for(let j=0;j<n;j++)b.ribbon(glazeKey,white,1,(v,k)=>{
    const u=start+(end-start)*(j+v)/n
    return [point(u,x,h+(k-.5)*.482),v,k]
  })
  for(const k of [-1,1]){
    const y=h+k*.259
    b.rod('paint',point(start,x,y),point(end,x,y),.036,glaze,.051)
  }
}
