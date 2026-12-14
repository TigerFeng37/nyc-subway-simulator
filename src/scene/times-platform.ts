import type {BayContext} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {type Batch,tint} from './geometry.ts'
import {diamond,frame,mosaic,serif} from './bmt-ceramic.ts'
import {center} from './atlas-sas-layout.ts'

const cream='#f8edd4',blue='#244663',deep='#1c3148',gold='#dbb46a',clay='#a95c40',leaf='#698471'
const marks=1.524
export const flushingCrown=.869

// Separate generations of the IRT. A broad cruciform T interrupts the
// 1917 course. The later station has a much wider frame with both letters,
// and a matching decorative course down at the bottom of the wall.
function letter(b:Batch,seven:boolean){
  return mosaic(b,seven?'725-TS':'127-cross-T',448,352,(p,w,h)=>{
    if(seven){
      frame(p,w,h,[[0,deep],[13,gold],[24,leaf],[33,cream],[39,blue],[56,deep]])
      for(const x of [42,w-42])for(const y of [42,h-42]){
        diamond(p,x,y,18,18,gold);diamond(p,x,y,9,9,clay)
      }
      serif(p,'TS',224,185,205,294,cream)
    }else{
      for(const [j,c] of [deep,gold,clay,cream,blue,deep].entries()){
        const a=[0,11,23,31,39,52][j]
        p.fillStyle=c
        p.fillRect(64+a,a,w-128-2*a,h-2*a)
        p.fillRect(a,54+a,w-2*a,h-108-2*a)
      }
      for(const x of [59,w-59]){
        diamond(p,x,176,38,65,gold)
        diamond(p,x,176,23,43,leaf)
        diamond(p,x,176,11,28,cream)
      }
      serif(p,'T',224,184,256,218,cream)
    }
  },8,'times-')
}

export function tilecourse(b:Batch,seven:boolean){
  return mosaic(b,seven?'725-frieze':'127-frieze',864,196,(p,w,h)=>{
    p.fillStyle=deep;p.fillRect(0,0,w,h)
    for(const [j,c] of [gold,leaf,cream,seven?blue:'#56432e',seven?'#455a68':'#997641'].entries()){
      const y=[9,18,27,31,42][j]
      p.fillStyle=c;p.fillRect(0,y,w,h-y*2)
    }
    for(let i=0;i<=6;i++){
      const x=144*i
      if(i%2){
        for(const [j,c] of [deep,gold,cream,leaf,clay].entries()){
          const size=[83,72,52,45,24][j]
          diamond(p,x,98,size,.795*size,c)
        }
        if(seven)for(const s of [-1,1]){
          p.fillStyle=gold
          p.beginPath();p.ellipse(x+s*57,98,8,14,0,0,Math.PI*2);p.fill()
        }
      }else{
        p.fillStyle=deep;p.fillRect(x-37,50,74,96)
        p.fillStyle=gold;p.fillRect(x-26,61,52,74)
        p.fillStyle=clay;p.fillRect(x-18,69,36,58)
        for(const k of [-1,1])diamond(p,x+k*47,98,8,21,cream)
      }
    }
  },8,'times-')
}

function indNumbers(b:Batch){
  return mosaic(b,'port-authority-42',400,248,(p,w,h)=>{
    p.fillStyle='#342c44';p.fillRect(0,0,w,h)
    p.fillStyle=cream;p.textAlign='center';p.textBaseline='middle'
    p.font='bold 248px Arial, sans-serif';p.fillText('42',198,136,362)
  },48,'times-')
}

export function timesWall(w:Wall){
  const {ctx:{id,b,y,f},line,face,box,bays,a,x,s}=w
  if(id==='A27'){
    // Post-renovation IND band. The station name is on the columns.
    // Large white numbers interrupt the two coloured courses.
    const plaque=indNumbers(b)
    bays(6*marks,(d,i,free)=>{if(free&&i%2===0)face(plaque,d,2.224,.564,.304,.025)})
    return
  }
  const seven=id==='725',badge=letter(b,seven),border=tilecourse(b,seven)
  const h=seven?.414:.334,at=seven?2.538:2.552
  line(at-h/2-.032,at+h/2+.031,0x493d30,.015)
  if(seven)line(.144,.309,0x302d2b,.015)
  const steel=seven?0x30453c:0x45463d
  bays(marks,(d,i,free,width)=>{
    face(border,d,at,width+.004,h,.022,tint(0xffffff,.827+.122*Math.cos(i*.614)))
    if(seven)face(border,d,.232,width+.003,.137,.022,tint(0xffffff,.753))
    if(free&&((i%3)+3)%3===1)
      face(badge,d,at,seven?.663:.737,seven?.511:.571,.04)
    const u=d-width*.5
    if(u<a+.024)return
    box('column',u,(y-f+.154)*.5,.097,y-f-.154,.106,steel)
    box('column',u,(y-f+.154)*.5,.149,y-f-.16,.037,tint(steel,1.21),.116)
    box('column',u,y-f-.275,.164,.501,.171,steel)
    const off=(k:number,t:number)=>b.coord(u,x+s*k,y-t)
    b.rod('column',off(.112,.651),off(.673,.149),.044,steel,.126)
    for(const v of [.38,1.01,2.17,2.76])
      box('steel',u,v,.041,.037,.027,tint(steel,1.42),.148)
  })
}

// The deep H sections carry the heavy transverse girders. The diagonals
// run parallel to the moving stairs, above the steel balustrade, without
// narrowing the passage between the rubber handrails.
export function flushingSteel(ctx:BayContext){
  const {b,deck,y,plan:{site},openings}=ctx
  const steel=0x304b3b,mid=center(deck.left,deck.right),beam=y+flushingCrown
  const first=deck.d-Math.floor((deck.d-deck.a-.48)/4.572)*4.572
  for(let d=first;d<deck.z-.42;d+=4.572){
    for(const s of [-1,1]){
      const x=(s>0?deck.right:deck.left)-s*site.inset
      b.box('column',d,x,y+.149,.254,.97,.097,steel)
      for(const k of [-1,1])b.box('column',d,x+k*.157,y+.149,.047,.97,.335,steel)
      b.box('steel',d,x,beam-.287,.449,.136,.457,0x364a3f)
      b.box('steel',d,x,y-.183,.436,.13,.382,steel)
      b.rod('column',b.coord(d,x,y-.04),b.coord(d,x+s*.876,beam-.315),.061,steel,.148)
    }
    if(openings.some(q=>d>q.a-.31&&d<q.z+.31))continue
    const w=deck.right-deck.left+.956
    b.box('column',d,mid,beam-.378,w,.281,.088,steel)
    b.box('column',d,mid,beam-.532,w,.069,.292,steel)
  }
  for(const o of openings)if(o.motor){
    const dir=o.ascent!,run=o.z-o.a
    const at=(u:number)=>(dir>0?o.a:o.z)+dir*u
    const rate=o.rise!/(run-2.1)
    const end=run-o.exposed!-.32
    for(let start=3.375;start<end-1;start+=2.62){
      const finish=Math.min(start+2.62,end)
      for(const side of [-1,1]){
        const x=side>0?o.r-.097:o.l+.097
        const point=(u:number,h:number)=>b.coord(at(u),x,ctx.f+rate*(u-1.05)+h)
        for(const s of [-1,1])
          b.rod('column',point(start,2.089+s*.426),point(finish,2.089-s*.426),.051,steel,.066)
        for(const h of [1.631,2.526])b.rod('column',point(start,h),point(finish,h),.056,steel,.083)
        b.rod('steel',point(start,1.628),point(start,2.524),.052,0x67695f,.091)
      }
    }
  }
}

// At the near ends of the IND islands the former crossunder was covered
// over. The steel cover is flush with the current paving and offers no
// way down to the disused platform cut by the 7 extension.
export function hatch(ctx:BayContext){
  const {b,deck,north,f}=ctx
  const x=center(deck.left,deck.right),d=deck.d+north*(deck.uptown?-89.444:83.467)
  const w=1.622,len=2.127
  b.box('steel',d,x,f+.004,w,.008,len,0x403f3a)
  for(const k of [-1,1]){
    const a=x+k*.394
    b.box('column',d,a,f+.009,.762,.009,len-.085,0x74736c)
    for(let i=0;i<5;i++){
      const pos=d-len/2+.146+i*.458
      b.box('steel',pos,a+k*.359,f+.019,.061,.011,.091,0xa7a8a2)
    }
    b.box('rubber',d,a-k*.246,f+.014,.083,.006,.198,0x262626)
    b.box('steel',d,a-k*.246,f+.018,.056,.005,.141,0x838278)
  }
}
