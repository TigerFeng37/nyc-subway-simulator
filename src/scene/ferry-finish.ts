// New drawings using the station's harbor and Battery Park motifs. The
// glass, screen, stone fragment and handrails are all separate geometry.
import {HALF,random,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import {run} from './hub-room.ts'
import type {Layout,Room} from './hub-plan.ts'

function trees(b:Batch){
  return plate(b,'ferry-park-glass',1536,647,(p,w,h)=>{
    const rng=random(56041)
    p.fillStyle='#e1e3de';p.fillRect(0,0,w,h)
    function branch(x:number,y:number,a:number,len:number,t:number,n:number){
      const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len
      p.lineWidth=t;p.beginPath();p.moveTo(x,y)
      p.quadraticCurveTo((x+u)/2+(rng()-.5)*.176*len,(y+v)/2,u,v);p.stroke()
      if(!n)return
      branch(u,v,a+.12+rng()*.574,len*(.619+rng()*.27),t*.572,n-1)
      branch(u,v,a-.09-rng()*.533,len*(.716+rng()*.24),t*.746,n-1)
    }
    for(let i=0;i<11;i++){
      p.strokeStyle=i<7?'#8a9791':'#354646'
      branch(rng()*w,h+8,-1.693+rng()*.49,156+rng()*150,18+rng()*28,7)
    }
    for(let j=0;j<34;j++){
      p.fillStyle=j%2?'#d7dcd633':'#c3c9c51f'
      p.fillRect(w*j/34,0,w/34,h)
    }
  })
}

export function batteryWall(state:Layout,b:Batch,q:Room){
  run(state,b,q.axis,()=>{
    const key=trees(b)
    // Slender steel stiles divide the continuous park scene.
    for(let i=0;i<6;i++){
      const d=-80.163+10.566*i,x=q.l
      b.box('steel',d,x+.062,1.682,.164,3.337,10.56,0x838986)
      b.face(key,d,x+.157,1.758,10.51,3.081,HALF)
      for(let j=-4;j<=4;j++){
        const u=d+1.173*j
        b.box('chrome',u,x+.156,1.754,.065,3.111,.034,0xaab0ac)
        for(const y of [.277,3.218])b.box('steel',u,x+.187,y,.066,.091,.084,0xb5b7b3)
      }
      b.box('lamp',d,x+.239,3.298,.137,.055,10.39,0xfff9e9)
    }
    // Face the rough masonry, not an obstructing post, toward the paid
    // area. Keep the whole recess inside the old wall's footprint.
    const rng=random(17418),d=-44.98,x=q.r-.013
    b.box('column',d,x-.062,1.53,.148,2.842,9.546,0x3d3833)
    for(let i=0;i<9;i++){
      let start=-4.633
      while(start<4.6){
        const span=Math.min(4.64-start,.35+rng()*.73)
        const grey=[0x89745c,0x947a64,0x877766,0x876b51,0x74665a][Math.floor(rng()*5)]
        b.box('cement',d+start+span*.5,x-.169,.312+i*.293,.154+rng()*.076,.282,span-.009,grey,0,(rng()-.5)*.059)
        start+=span
      }
    }
    b.box('steel',d,x-.212,2.981,.427,.128,9.871,0x8e9189)
    b.box('lamp',d,x-.328,2.899,.133,.044,9.538,0xffe3a1)
    for(const y of [.268,.924])b.pipe('chrome',d-4.823,d+4.823,x-.411,y,.038,0xb3b4b3)
    for(let i=-4;i<=4;i++)b.pole('steel',d+i*1.192,x-.408,.461,.041,.922,0xa9a4a4)
    state.blocks.push({axis:q.axis,a:d-4.936,z:d+4.936,l:x-.469,r:q.r})
  })
}

function coastal(b:Batch){
  return plate(b,'whitehall-harbor',1904,496,(p,w,h)=>{
    const rng=random(1682)
    for(let i=0;i<119;i++)for(let j=0;j<31;j++){
      const a=i/119,v=j/31,threshold=.45+.16*Math.sin(9*a)+.12*Math.cos(22*a)
      const tint=8*Math.sin(33*a+42*v)+15*rng()
      const hue=v>threshold?181+24*Math.cos(9*a+4*v):28+16*rng()
      const light=v>threshold?25+tint:58+tint
      p.fillStyle='hsl('+hue+', 43%, '+light+'%)';p.fillRect(i*16,j*16,16,16)
      p.fillStyle='#fedcab52';p.fillRect(i*16,j*16,16,1)
      p.fillStyle='#0a1e3466';p.fillRect(i*16,j*16,1,16)
    }
    for(let j=0;j<27;j++){
      const x=50+rng()*(w-90),y=h*(.579+.34*rng())
      p.fillStyle=j%3?'#a3bba7':'#d7a24d'
      p.beginPath();p.moveTo(x-24,y-12);p.lineTo(x-21,y+11)
      p.quadraticCurveTo(x+3,y-14,x+33,y)
      p.quadraticCurveTo(x+5,y+15,x-24,y-12);p.fill()
    }
  })
}

export function harborScreen(state:Layout,b:Batch,q:Room){
  run(state,b,q.axis,()=>{
    const panel=coastal(b)
    const d=q.a+.235
    b.box('column',d,0,1.552,12.735,3.104,.144,0x453c2e)
    b.face(panel,d+.078,0,1.597,12.567,2.94,Math.PI)
    const rng=random(120)
    for(let i=-35;i<=35;i++){
      const u=.181*i,tip=u+.194*Math.sin(3*u),t=1.436+rng()*1.039
      b.rod('column',b.coord(d+.186,u,0),b.coord(d+.186,tip,t),.016,0x2d322b)
      if(i%3===0)b.pole('column',d+.186,tip,t+.153,.056,.361,0x363124)
    }
    for(const h of [.131,.87])b.box('column',d+.226,0,h,13,.051,.045,0x2c3533)
    b.box('steel',d+.188,0,3.126,12.912,.154,.528,0x625f4f)
    b.box('lamp',d+.343,0,3.031,12.663,.052,.196,0xffe79f)
    state.blocks.push({axis:q.axis,a:q.a,z:d+.263,l:-6.588,r:6.588})
  })
}

// Steel bents frame the busier Whitehall side of the mezzanine.
// Leave an unobstructed fan between the Water Street gates and the
// opening toward the 1. Keep steel clear of the actual bank of machines.
export function paidEntry(state:Layout,b:Batch,q:Room){
  run(state,b,q.axis,()=>{
    for(let i=0;i<11;i++){
      const d=-131.357+6.096*i
      b.box('column',d,.243,3.229,16.416,.364,.143,0x6a6c66)
      b.box('column',d,.243,3.031,16.416,.058,.336,0x5c5f5a)
      if(i===4||i===5)continue
      for(const x of [-3.965,3.965]){
        b.box('column',d,x,1.537,.329,3.076,.329,0x46564f)
        b.box('steel',d,x,2.868,.553,.366,.487,0x505b54)
        b.box('cement',d,x,.117,.423,.234,.412,0x7b786f)
        for(const k of [-1,1])b.box('column',d+k*.163,x,1.549,.431,3.103,.046,0x42574c)
        state.blocks.push({axis:q.axis,a:d-.215,z:d+.215,l:x-.222,r:x+.222})
      }
    }
    for(const k of [-1,1]){
      const x=k>0?q.r:q.l
      for(const d of [-125.213,-88.623]){
        b.box('steel',d,x-k*.111,1.169,.202,2.337,3.252,0x696b67)
        for(const v of [-1.048,0,1.048]){
          b.box('base',d+v,x-k*.21,1.121,.05,2.172,.998,0x515653)
          b.box('column',d+v,x-k*.237,1.259,.037,1.285,.922,0x282d2b)
          for(let j=0;j<21;j++)b.box('column',d+v,x-k*.256,.665+j*.059,.057,.036,.938,0x777770)
          b.box('steel',d+v,x-k*.272,.428,.063,.035,.761,0x777970)
          b.box('paint',d+v,x-k*.246,2.023,.045,.088,.273,0xdfae64)
        }
        state.blocks.push({axis:q.axis,a:d-1.647,z:d+1.647,l:Math.min(x,x-k*.309),r:Math.max(x,x-k*.309)})
      }
    }
  })
}
