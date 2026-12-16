import type {BayContext} from './nyc-bay.ts'
import {HALF,PI,type ProfilePoint} from './geometry.ts'
import {across,bay,center,directions,clear,girder,spans} from './outdoor-members.ts'
import {roofSections} from './outdoor-profile.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {shedTrack} from './stillwell-signs.ts'
import {postNotices} from './nyc-sign-placement.ts'

const white=0xc3c8c5,blue=0x34566a,iron=0x637988
const setback=1.817

// Four double rows of columns carry three open, arched through spans
// and two wings. Keep the rail center lines free and align all the
// transverse steel on one grid regardless of the selected service.
function roof(ctx:BayContext,a:number,z:number){
  const {b,plan,f}=ctx
  const m=center(plan.left,plan.right),half=(plan.right-plan.left)/2+.32
  const l=m-half,r=m+half
  const centers=plan.decks.map(q=>center(q.left,q.right)).sort((x,y)=>x-y)
  const positions=[l,...centers.flatMap(x=>[x-setback,x+setback]),r]
  const crown=(x:number)=>f+11.18-2.224*((x-m)/half)**2
  const foot=f+6.91
  const intervals=42,section:ProfilePoint[]=[]
  for(let j=0;j<=intervals;j++){
    const x=l+2*half*j/intervals,top=crown(x)
    section.push([x,top])
    b.sweep('column',a,z,[[x-.041,top+.016],[x-.041,top-.124],[x+.041,top-.124],
      [x+.041,top+.016]],white,1,3.048)
  }
  b.sweep(exteriorSkin(b,'solar'),a,z,section,0xf7f8ff,1.829,2.13)
  for(const x of positions){
    const h=crown(x)
    girder(b,a,z,x,h-.149,.183,.229,white)
    girder(b,a,z,x,foot,.205,.195,white)
  }
  const step=bay*2,origin=ctx.deck.d+bay*.5,start=origin+step*Math.ceil((a-origin)/step)
  const ribs=[a+.077,z-.077]
  for(let d=start;d<z-1.25;d+=step)if(d>a+1.25)ribs.push(d)
  ribs.sort((a,b)=>a-b)
  for(const [index,d] of ribs.entries()){
    for(let j=1;j<positions.length;j++){
      const left=positions[j-1],right=positions[j],width=right-left
      const arc=width>7&&j!==1&&j!==positions.length-1
      const wing=left===l||right===r
      const n=arc?8:wing?4:2
      const x=(i:number)=>left+i/n*width
      const top=(i:number)=>b.coord(d,x(i),crown(x(i))-.241)
      const low=(i:number)=>b.coord(d,x(i),foot+(arc?2.093*(1-(2*i/n-1)**2):0))
      for(let i=0;i<n;i++){
        b.rod('column',top(i),top(i+1),.089,white,.206)
        b.rod('column',low(i),low(i+1),.091,white,.174)
        b.rod('column',i%2?top(i):low(i),i%2?low(i+1):top(i+1),.053,white,.115)
        if(i%2===0)b.rod('column',top(i),low(i),.057,white,.109)
      }
      if(index%3===1||index===0){
        const v=ribs[index+1]
        if(v!==undefined){
          for(const u of [left,right]){
            const end=u===left?right:left
            b.rod('steel',top(u===left?0:n),b.coord(v,end,crown(end)-.24),.022,iron)
          }
        }
      }
    }
    for(const x of positions){
      b.box('column',d,x,center(foot,crown(x)),.187,crown(x)-foot,.222,white)
      b.box('steel',d,x,foot,.493,.189,.476,white)
    }
  }
  for(const x of positions){
    for(let i=1;i<ribs.length;i++){
      const u=ribs[i-1],v=ribs[i],t=center(u,v)
      for(const d of [u,v]){
        b.rod('column',b.coord(d,x,foot+.127),b.coord(t,x,crown(x)-.162),.049,white,.098)
      }
    }
  }
  for(const k of directions){
    const x=m+k*half
    for(const d of ribs){
      b.box('column',d,x,center(-.42,foot),.287,foot+.42,.39,blue)
      b.box('steel',d,x,.103,.483,1.092,.542,iron)
    }
    for(const h of [.64,1.18])girder(b,a,z,x,h,.097,.089,iron)
  }
  return ribs
}

function signalTower(ctx:BayContext,d:number){
  const {plan,deck,b,north,f}=ctx
  const x=center(plan.left,plan.right)-north*2.11
  const v=d+north*2.488,w=4.982,h=3.018,depth=6.349
  const base=f+4.32,t=base+h,c=0x92a391
  // The old brick tower sits above the tracks. The entrance is outside
  // the running envelope and the lower level is open between the piers.
  for(const k of directions)for(const side of directions){
    const u=x+k*w*.431,m=v+side*depth*.411
    const nearest=plan.rails.reduce((a,b)=>Math.abs(a-u)<Math.abs(b-u)?a:b)
    const col=nearest+(Math.sign(u-nearest)||1)*2.159
    if(!clear(ctx,m,col))continue
    b.box('column',m,col,center(-.39,base),.252,base+.39,.277,blue)
    b.box('column',m,center(x,col),base-.269,Math.abs(x-col)+.35,.444,.384,blue)
  }
  b.box('column',v,x,base-.237,w+.71,.457,depth+.67,blue)
  b.box('steel',v,x,base,w+.661,.107,depth+.59,0x9dafa9)
  b.box(exteriorSkin(b,'brick'),v,x,base+h/2,w,h,depth,0x9e563e)
  for(const k of directions){
    for(let i=-1;i<=1;i++){
      const u=x+1.46*i,z=v+k*(depth*.5+.06)
      b.box('column',z,u,base+1.608,1.241,1.673,.105,0x27383d)
      for(const a of directions)b.box('paint',z+k*.059,u+a*.264,base+1.608,.458,1.513,.029,0x425d69)
      b.box('cement',z,u,base+.749,1.352,.104,.274,0xb2a690)
    }
    for(let i=0;i<4;i++){
      const d=v+1.442*(i-1.5),u=x+k*(w/2+.047)
      b.box('column',d,u,base+1.608,.092,1.673,1.241,0x27383d)
      b.box('paint',d,u+k*.069,base+1.607,.054,1.513,1.118,0x425d69)
      b.box('cement',d,u,base+.749,.274,.104,1.352,0xb2a690)
    }
  }
  b.box('column',v,x,t,w+.883,.157,depth+.879,c)
  for(let i=0;i<16;i++){
    const size=1-i/16
    b.box('column',v,x,t+.078+i*.068,(w+.883)*size,.083,depth-w+(w+.883)*size,c)
  }
  b.face(deck.panels.name,v,x+north*(w*.5+.376),base-.223,2.18,.45,north*HALF)
}

function trackLamps(ctx:BayContext,a:number,z:number){
  const {b,deck,f,y}=ctx
  // The lights under the PV shed are mounted on low steel outriggers,
  // separate from the long-span truss high overhead.
  const holes=ctx.openings.filter(q=>q.opening!=='down')
  for(const k of directions){
    const edge=k>0?deck.right:deck.left
    const x=edge-k*.592
    girder(b,a,z,x,y-.238,.273,.379,blue)
    for(let d=a+.116;d<z-.15;d+=2.286){
      const t=Math.min(z-.038,d+2.23),mid=center(t,d)
      b.box('column',mid,x,y-.393,.438,.157,t-d,iron)
      b.box('strip',mid,x,y-.481,.382,.048,t-d-.032,0xfff1d0)
      b.box('steel',mid,x,y-.512,.392,.027,.065,0x626869)
    }
  }
  const start=deck.d+bay*(Math.ceil((a-deck.d)/bay-.5)+.5)
  for(let d=start;d<z;d+=bay){
    spans(d-.108,d+.108,deck.left+.449,deck.right-.449,holes,(a,z,l,r)=>{
      if(z-a>.135)across(b,d,l,r,y+.068,.14,.151,blue)
    })
  }
  for(const k of directions){
    const x=center(deck.left,deck.right)+k*setback
    girder(b,a,z,x,y+.141,.229,.264,blue)
    b.sweep('steel',a,z,[[x-.067,y+.281],[x-.067,y+.368],[x+.067,y+.368],[x+.067,y+.281]],0x868677)
  }
  for(let i=0,d=start+bay/2;d<z;d+=bay,i++){
    if(i%4!==0)continue
    const x=center(deck.left,deck.right)
    if(!clear(ctx,d,x,.68,2))continue
    for(const k of directions){
      b.box('column',d,x+k*setback,f+4.137,.511,.387,.322,blue)
      b.box('lamp',d,x+k*(setback-.157),f+4.36,.354,.221,.177,0xfff1e4,0,0,k*.476)
    }
  }
}

export function stillwell(ctx:BayContext){
  const {plan,deck,b,f,y,north}=ctx
  const {a,z}=roofSections(ctx)[0]
  if(deck.left!==plan.decks[0].left)return
  const ribs=roof(ctx,a,z)
  signalTower(ctx,north>0?z:a)
  for(const q of plan.decks){
    const m=center(q.left,q.right)
    trackLamps({...ctx,deck:{...deck,...q}},a,z)
    for(const [i,d] of ribs.entries())for(const k of directions){
      const x=m+k*setback
      if(!clear(ctx,d,x,.26,.258))continue
      b.box('column',d,x,f+3.426,.317,6.9,.359,blue)
      b.box('column',d,x,f+.48,.382,.961,.428,i%6?blue:0xb98622)
      b.box('steel',d,x,f+.093,.517,.184,.522,iron)
      b.box('column',d,x,f+6.787,.473,.323,.55,blue)
      if(i%2===0){
        const edge=k>0?q.right:q.left
        b.rod('column',b.coord(d,x,y+.026),b.coord(d,edge-k*.421,y-.227),.087,blue,.167)
        postNotices(b,deck,d,x,f,i/2,.366)
        if(i%6===2)shedTrack(ctx,d,x,k)
      }
      ctx.blocks.push({a:d-.198,z:d+.198,l:x-.182,r:x+.182})
    }
  }
}

// The arc of the entrance transom follows the fanlight rather than
// the roof truss. It is seen below track level from the Surf Av end.
export function surfEntrance(ctx:BayContext,d:number,front:number,h:number){
  const {b,plan}=ctx
  const x=center(plan.left,plan.right),brick=exteriorSkin(b,'brick')
  const tint=0xe8bf88,trim=0x45777b,r=4.67
  // The through tracks leave Stillwell directly over this entrance.
  // Keep the doors at street level and the fanlight below the girders.
  const base=h+3.54,coping=-h-1.54,wall=coping-.46
  b.box(brick,d,x,h+wall/2,20.18,wall,.52,tint)
  for(const k of directions){
    b.box(brick,d,x+k*5.69,h+coping/2,1.287,coping,.87,tint)
    b.box('cement',d,x+k*5.69,h+coping+.026,1.382,.309,1.06,0xe1d4b9)
    b.box('column',d+front*.339,x+k*7.92,h+2.341,2.79,4.397,.161,trim)
    b.box('paint',d+front*.429,x+k*7.92,h+2.341,2.439,4.163,.046,0x314b50)
  }
  for(let j=0;j<32;j++){
    const a=PI*j/32,t=PI*(j+1)/32
    const pos=(a:number)=>b.coord(d+front*.339,x+r*Math.cos(a),base+(coping-3.85)*Math.sin(a))
    b.rod('column',b.coord(d+front*.309,x,base),pos(a),.085,0x526c71,.478)
    b.rod('cement',pos(a),pos(t),.16,0xe3d1b2,.251)
    if(j%4===0)b.rod('column',b.coord(d+front*.448,x,base),pos(a),.061,trim)
  }
  b.box('column',d+front*.47,x,h+1.819,9.465,3.383,.269,trim)
  for(let j=-3;j<=3;j++){
    b.box('paint',d+front*.615,x+j*1.295,h+1.641,1.17,3.132,.057,0x23333b)
    b.box('steel',d+front*.731,x+j*1.295,h+1.717,.129,.736,.128,0xa9b9b8)
  }
  b.box('column',d+front*.762,x,h+3.428,10.26,.405,1.584,0x418384)
}
