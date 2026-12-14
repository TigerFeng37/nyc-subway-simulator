// The turn off Broadway has blue pictograms on cream ceramic tiles.
// Original drawings, with one small street or harbour scene per tile.
import {HALF,type Batch} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {at,line,run,blade} from './hub-room.ts'
import {plate} from './union-signs.ts'
import {panel,textLine,bullets} from './nyc-sign-graphics.ts'

const scenes=[
  'M14 44H83L70 60H24L14 44M28 44V28H65V44M39 28V19H48V28M14 69Q25 61 37 69T61 69T85 69M37 36h3m10 0h3m9 0h1',
  'M29 28L48 13 67 28V58H29ZM29 28H67M29 48H67M33 58L26 82M63 58L70 82M33 58L68 78M63 58L29 78M45 28V58M56 28V58',
  'M17 61H80M27 61V26H37V61M60 61V26H70V61M10 45L28 30M37 30Q49 57 60 30M70 30L87 45M17 71Q28 66 38 71T58 71T78 71',
  'M21 56V33Q21 20 35 20H61Q75 20 75 33V56Q75 74 61 74H35Q21 74 21 56M32 31H64V47H32ZM48 31V47M31 61H36M61 61H66M38 74L33 84M57 74L63 84',
  'M24 42Q33 21 50 26Q69 27 67 54Q66 70 44 72Q27 72 24 57L14 38L22 42M66 41Q84 27 82 46Q81 58 65 58M30 30H61M45 24V18M41 18H50M39 49Q39 59 49 56T45 44',
  'M20 69H76M23 25H73V69H23ZM33 30V64M44 30V64M55 30V64M66 30V64M23 25L48 13 73 25M16 76H80',
  'M20 69L19 51Q20 33 39 33H67L78 45L68 64H40L20 69M39 33Q69 15 70 33M42 49Q41 43 46 42Q54 42 54 48Q54 55 46 55ZM63 47H66M30 62L23 76M50 64L58 76',
  'M25 58L25 37H36V23H48V15M48 23H58V37H70V58M20 58H76M25 58L15 78M70 58L80 78M32 46H35M47 46H50M62 46H65M21 70H74M19 77H77',
  'M23 67V34L15 30L48 16L81 30L73 34V67M23 34H73M16 67H80M38 67V53Q38 42 48 42Q58 42 58 53V67M33 73H63M28 79H68',
  'M19 33H76L67 71H29ZM29 28Q29 15 42 15H55Q66 15 67 28M31 67V47Q47 39 65 47V67M47 47V64M20 38H74M25 78H70',
  'M22 36L33 19H63L74 36L63 53H33ZM48 19V53M22 36H74M48 53V74M38 74H58M30 21L22 16M66 21L74 16',
  'M15 52H75L83 71H21ZM33 52L43 20H53L62 52M38 37H57M32 63H65M28 78H70'
]

function porcelainBlue(b:Batch,seed:number){
  return plate(b,'canal-porcelain-'+seed,1248,768,(p,w,h)=>{
    p.fillStyle='#b5ad96';p.fillRect(0,0,w,h)
    let v=seed+13
    const rand=()=>((v=Math.imul(v,1664525)+1013904223>>>0)>>>16)/65536
    for(let j=0;j<8;j++)for(let i=0;i<13;i++){
      p.save();p.translate(i*96,j*96)
      p.fillStyle=rand()<.6?'#e7e5d6':'#ecead9';p.fillRect(1,1,94,94)
      p.fillStyle='#f8f6ec';p.fillRect(1,1,94,2);p.fillRect(1,1,2,94)
      p.strokeStyle=rand()<.2?'#354d82':'#416393'
      p.lineWidth=3+rand()*1.6;p.lineJoin='round';p.lineCap='round'
      const path=scenes[Math.floor(rand()*scenes.length)]
      p.translate(48,48);p.rotate((rand()-.5)*.108);p.translate(-48,-48)
      p.stroke(new Path2D(path))
      p.restore()
    }
  })
}

// Both directions share the lower N/Q station. Use turn arrows as
// seen from the corridor, with separate drops on the two sides.
function forks(b:Batch){
  return plate(b,'canal-bridge-turns',1728,218,panel((p,w)=>{
    const half=w/2
    for(const k of [-1,1]){
      const x=k<0?12:half+.5
      textLine(p,k<0?'Uptown':'Brooklyn',x,2.125,half-16,4.125)
      bullets(p,'NQ',x+6.1,10.04,2.4,6.4)
      p.save();p.translate(k<0?6:w-6,7.625);p.scale(k,1)
      p.fillStyle='#fffefa'
      p.fill(new Path2D('M-4 5V-3H1L-.7 -4.6L.8 -6L5.2 -1.75L.8 2.59L-.7 1.06L1 -.77H-1.8V5Z'))
      p.restore()
    }
  }))
}

export function canalBlue(state:Layout,b:Batch,q:Room,returnName:string){
  // Entering from the west, the uptown train is to the left.
  run(state,b,q.axis,()=>{
    blade(b,93.782,0,3.432,3.088,returnName,forks(b))
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const x=s*3.099,d=72.818+j*3.713
      b.box('column',d,x,3.176,.16,.213,3.719,0x8e8174)
    }
    for(let j=0;j<12;j++){
      const d=q.a+(j+.5)*(q.z-q.a)/12
      b.box('column',d,0,3.35,(q.r-q.l),.152,.16,0xb5a98e)
      b.box('paint',d,0,3.268,(q.r-q.l),.032,.238,0xb1a689)
    }
  })
  function tiled(a:number,z:number,x:number,facing:number){
    line(state,b,at(q.axis,a,x),at(q.axis,z,x),0,len=>{
      const n=Math.round(len/3.86)
      for(let k=0;k<n;k++)b.face(porcelainBlue(b,k%3),(k+.5)*len/n,facing*.031,1.429,
        len/n,2.448,facing*HALF)
    })
  }
  tiled(q.a,q.z,q.l,1)
  tiled(q.a,q.z,q.r,-1)
  const u=at(q.axis,q.a,q.l),v=at(q.axis,q.a,q.r)
  line(state,b,u,v,0,len=>{
    for(let j=0;j<5;j++)b.face(porcelainBlue(b,(j+2)%3),(j+.5)*len/5,-.031,1.429,
      len/5,2.448,-HALF)
  })
}

// The cross-passages sit between two sets of tracks. Shallow transverse
// headers pick up the piers on either side of each passenger lane.
export function canalPiers(state:Layout,b:Batch,q:Room,rows:number[],xs:number[],color:number){
  run(state,b,q.axis,()=>{
    const w=(q.r-q.l),c=(q.l+q.r)/2
    for(const d of rows){
      b.box('column',d,c,3.316,w,.189,.161,0x898373)
      b.box('paint',d,c,3.194,w,.055,.317,0xb2a48a)
      for(const x of xs){
        b.box('base',d,x,1.55,.517,3.1,.518,0xf0ecdb)
        b.box('paint',d,x,.424,.549,.849,.551,color)
        b.box('base',d,x,.101,.58,.202,.58,0x5b5348)
        b.box('paint',d,x,2.395,.539,.163,.541,color)
        for(const y of [.864,2.292,2.491])b.box('paint',d,x,y,.552,.031,.553,0xceaa64)
        b.box('base',d,x,3.063,.621,.207,.622,0xded9c9)
        b.box('column',d,x,3.153,.693,.058,.706,0x756b5a)
        state.blocks.push({axis:q.axis,a:d-.299,z:d+.299,l:x-.299,r:x+.299})
      }
    }
  })
}
