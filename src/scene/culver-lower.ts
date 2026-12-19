// The passenger eye stays on the West End islands. Each opening is
// a genuine well through the deck, with a closed gate at either end.
// There is no landing registered on the lower level.
import {weatheredRail} from './rail-oxide.ts'
import {culver} from '../nyc-culver.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,PI,random,tint,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {dot,enamel,label,red} from './nyc-sign-graphics.ts'
import {spans} from './outdoor-members.ts'
import {fence} from './outdoor-walls.ts'

const dark=0x282b29,blue=0x313e43,galv=0x817a6d
const sides=[1,-1]
function noEntry(b:Batch){
  const key='culver-no-entry'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(640,286,(p,w,h)=>{
    enamel(p,w,h)
    dot(p,79,104,55,red)
    p.fillStyle='#faf8f2';p.fillRect(35,91,88,25)
    label(p,'No Entry',153,99,93,464)
    label(p,'Authorized Personnel',155,166,46,449)
    label(p,'Only',155,211,46,395)
  }),.24)
}

export function culverStair(ctx:BayContext){
  const {b,deck,north:k,f,openings}=ctx
  const h=-culver.floor,n=35,run=10.21,w=2.174
  const x=(deck.left+deck.right)/2
  const at=(v:number)=>deck.d+k*(21.334-v)
  const head=at(0),foot=at(run)
  const a=Math.min(head,foot),z=Math.max(head,foot)
  const l=x-w/2,r=x+w/2
  openings.push({a,z,l,r,opening:'down'})
  for(const s of sides){
    const u=x+s*w/2
    fence(b,a,z,u,f,1.166,dark)
    b.sweep('cement',a,z,[[u-s*.124,f],[u-s*.124,f+.082],[u+s*.062,f+.082],[u+s*.062,f]],0x736f60)
    b.sweep('cement',a,z,[[u,-.392],[u,f-h-.114]],0x645b50,1.93)
    const hand=u-s*.112
    for(let i=0;i<n;i+=5){
      const j=Math.min(i+5,n)
      const grip=(i:number)=>b.coord(at(run*i/n),hand,f+.872-h*i/n)
      b.rod('steel',grip(i),grip(j),.033,galv)
      b.box('column',at(run*i/n),hand,f+.416-h*i/n,.048,.994,.061,dark)
    }
    for(const y of [.135,.586,1.076])b.box('column',s===1?head:foot,x,f+y,w,.067,.06,dark)
  }
  const rng=random(514)
  for(let i=0;i<n;i++){
    const y=f-(i+1)*h/n,d=at((i+.5)*run/n)
    const tone=tint(i%4?0x938777:0x897761,(1-.61*i/n)*(.86+rng()*.26))
    b.box('cement',d,x,y-.111,w,.222,run/n+.006,tone)
    b.box('steel',d+k*(run/n-.043)/2,x,y-.016,w-.071,.038,.047,tint(galv,1-i/n*.64))
    for(const s of sides)b.box('column',d,x+s*(w/2-.044),y+.047,.084,.1,run/n+.006,blue)
  }
  // Black painted pickets, a centre seam and a single manual-era sign.
  for(const d of [head,foot]){
    for(let i=1;i<19;i++){
      const u=l+w*i/19
      b.box('column',d,u,f+.605,.024,1.081,.029,dark)
      if(i%6===2)b.box('steel',d+k*.035,u,f+.132,.044,.043,.019,galv)
    }
    for(const s of sides)b.box('column',d,x+s*.032,f+.573,.052,1.102,.061,dark)
  }
  b.box('rubber',head+k*.057,x,f+.76,1.26,.568,.026,0x131415)
  b.face(noEntry(b),head+k*.075,x,f+.76,1.247,.556,k===1?PI:0)
  for(const s of sides)for(const y of [.541,.964])
    b.box('steel',head+k*.079,x+s*.59,f+y,.012,.018,.009,galv)
  // A second, lower gate is still just visible through the treads.
  for(let j=0;j<=16;j++)b.box('column',foot-k*.026,l+w*j/16,f-h+1.237,.035,2.49,.041,dark)
  for(const y of [.131,1.18,2.413])b.box('column',foot-k*.026,x,f-h+y,w,.069,.081,dark)
  b.box('column',foot,x,-.517,w,.327,.246,blue)
}

// Show the dark, paired islands and stripped outer ways below the wells.
// The centre rail is the surviving non-revenue path on the track map.
export function lowerCulver(ctx:BayContext){
  const {b,f,plan:{a,z,left,right,decks,rails}}=ctx
  const y=culver.floor,low=y+f,x=rails[1]
  const holes=ctx.openings.filter(q=>q.opening==='down')
  spans(a,z,left,right,holes,(u,v,l,r)=>{
    b.sweep('cement',u,v,[[l,-.496],[r,-.496]],0x5a544c,2.13)
  })
  b.sweep('bed',a,z,[[left,y-.39],[right,y-.39]],0x382e29,2.44)
  for(const wall of [left,right])b.sweep('cement',a,z,[[wall,y-.39],[wall,-.489]],0x5c564d,2.67)
  for(const deck of decks){
    const l=deck.left,r=deck.right
    b.sweep('cement',a,z,[[l,y-.39,.43],[l,low],[r,low],[r,y-.39,.43]],0x615446,2.438)
    for(const col of [l+.964,r-.964]){
      b.sweep('column',a,z,[[col-.141,-.495],[col-.141,-.76],[col+.141,-.76],[col+.141,-.495]],blue)
      for(let i=0;i<41;i++){
        const d=a+1.19+4.572*i
        if(d>=z)break
        b.box('column',d,col,(low-.683)/2,.144,-low-.683,.223,blue)
        for(const s of sides)b.box('column',d,col+s*.082,(low-.683)/2,.036,-low-.683,.278,blue)
        b.box('column',d,col,low+.16,.326,.381,.352,0x383839)
        if(i%6===0){
          b.box('lamp',d,col,-.834,.136,.079,.618,0xffdda0)
          b.face('reflection',d,col,low+.038,3.07,5.31,0,0xd88b56,-HALF)
        }
      }
    }
  }
  for(const s of sides){
    const u=x+s*(b.course.line.train.gauge+.068)*.5
    b.sweep(weatheredRail(b.kit),a,z,[[u-.048,y-.16],[u-.034,y],[u+.034,y],[u+.048,y-.16]],0xdab9a0)
  }
  for(let d=a+.23;d<z;d+=.625)b.box('sleeper',d,x,y-.24,2.73,.168,.202,0x392e25)
  const end=ctx.north>0?a:z
  b.box('gloom',end,(left+right)/2,y/2-.45,right-left,6,.141,0x151312)
}
