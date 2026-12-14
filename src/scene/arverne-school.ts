import {Matrix4} from 'three'
import {park} from './parked-car.ts'
import {accent} from './shore-finish.ts'
import {random,tint} from './geometry.ts'
import {ShoreBatch,facade,finishMap,type Point} from './arverne-surfaces.ts'

const name='PS 106 • Beach 35 St façade',brick='PS 106 • masonry'
const stone=0xb7ae9c,limestone=0xddd2bb
function frontage(b:ShoreBatch){
  finishMap(b,name,1024,576,(g,w,h)=>{
    const rng=random(106)
    const rect=(x:number,y:number,a:number,d:number,color:string)=>{
      g.fillStyle=color;g.fillRect(x,y,a,d)
    }
    // Recessed paired sashes on the six central bays. Keep the fanlight,
    // pale corner stones and red doors as separate areas of the façade.
    rect(0,0,w,h,'#725c50')
    for(let j=0;j<89;j++)for(let i=-1;i<67;i++){
      const color=tint(0x995e49,.63+.56*rng())
      rect((i+j%2*.5)*15.4,j*6.5,14.6,6.1,'#'+color.getHexString())
    }
    rect(0,363,w,h-363,'#ccc4af')
    for(const x of [0,873]){
      rect(x,56,151,308,'#aca591')
      for(const a of [5,124])rect(x+a,56,21,304,'#c1b8a5')
      for(let j=0;j<19;j++)rect(x,56+j*16,151,1.7,'#82786c')
    }
    for(const y of [36,52,63,353,495])rect(0,y,w,6,'#e1d5be')
    for(let j=0;j<10;j++)rect(0,367+j*20,w,1.7,'#ac9f8e')
    function window(x:number,y:number,width:number,height:number,ac:boolean){
      rect(x-4,y-5,width+8,height+8,'#655f50')
      rect(x,y,width,height,'#fff8db')
      for(let i=0;i<3;i++)for(let j=0;j<4;j++){
        const pane=tint(j===0?0x6e8494:0x525b5e,.49+.65*rng())
        rect(x+3+i*(width-4)/3,y+3+j*(height-5)/4,(width-4)/3-2,(height-5)/4-2,'#'+pane.getHexString())
      }
      rect(x-5,y+height,width+10,5,'#daccaf')
      if(ac){
        rect(x+3,y+16,width-6,24,'#c2bdb1')
        rect(x+7,y+20,width-14,15,'#574f44')
      }
    }
    for(let i=0;i<6;i++){
      const x=176+i*119.8
      for(const dx of [0,41]){
        for(const y of [93,228])window(x+dx,y,37,93,rng()>.68)
        window(x+dx,379,34,88,false)
      }
      window(x+7,519,58,23,false)
    }
    for(const x of [74,949]){
      for(const y of [99,232])window(x-18,y,36,84,rng()>.73)
      rect(x-33,393,66,137,'#873633')
      rect(x-31,399,62,26,'#4d342c')
      rect(x-1,399,2,123,'#562c22')
      rect(x-32,437,64,3,'#733130')
      for(const u of [-15,10])rect(x+u,461,7,5,'#d4c69d')
    }
  })
  facade(b,brick,1931)
}

// P.S. 106 sits north of the boardwalk and faces west across Beach 35
// Street. The lower level is partly raised, with a flight at each end.
export function lighthouseSchool(b:ShoreBatch){
  const yaw=.143,cos=Math.cos(yaw),sin=Math.sin(yaw)
  const at=(x:number,y:number,z:number):Point=>[18809.75+x*cos+z*sin,y,15611-x*sin+z*cos]
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>
    b.block('base',...at(x,y,z),w,h,d,color,yaw)
  frontage(b)
  box(0,10.12,0,19.8,18.62,33,0x8b5949)
  box(0,19.42,0,19.87,.19,33.14,0x888780)
  b.quad(at(-9.98,2.22,-16.54),at(-9.98,2.22,16.54),at(-9.98,20.19,16.54),at(-9.98,20.19,-16.54),0xffffff,name)
  const pane=(u:number,v:number)=>at(-10.023,20.19-17.97*v/576,-16.54+33.08*u/1024)
  for(const [i,y] of [[1,379],[4,379],[0,228],[5,93]]){
    const height=y===379?88:93,width=y===379?34:37
    for(const dx of [0,41])for(let row=0;row<4;row++)for(let col=0;col<3;col++){
      const u=176+i*119.8+dx+3+col*(width-4)/3,v=y+3+row*(height-5)/4
      const a=u+(width-4)/3-2,d=v+(height-5)/4-2
      b.glow(pane(u,v),pane(a,v),pane(a,d),pane(u,d),y===379?0xe2c398:0x969789)
    }
  }
  for(const s of [-1,1]){
    const z=s*16.57
    b.quad(at(-9.9,2.17,z),at(9.9,2.17,z),at(9.9,20.16,z),at(-9.9,20.16,z),0xffffff,brick,6,7)
    box(0,19.68,s*16.29,19.71,.98,.48,0x935643)
    box(0,20.16,s*16.31,20.15,.21,.74,limestone)
    box(s*9.69,19.75,0,.44,.99,32.6,0x975648)
    box(s*9.69,20.17,0,.72,.21,33.42,limestone)
    for(const y of [8.88,18.36]){
      box(-10.08,y,0,.32,.32,33.51,limestone)
      box(0,y,z,20.29,.32,.22,stone)
    }
    for(const y of [5.68,11.46,15.88]){
      box(-3.47,y,z,1.29,2.91,.13,0xf0e2c5)
      for(const dx of [-.26,.26])box(-3.47+dx,y,z+s*.076,.38,2.68,.07,0x62635d)
      for(const dy of [-.68,0,.68])box(-3.47,y+dy,z+s*.123,1.1,.091,.071,stone)
      box(-3.47,y-1.47,z+s*.1,1.47,.16,.24,limestone)
    }
    for(const a of [11.84,16.23])box(-10.09,13.21,s*a,.32,9.44,.54,stone)
    const center=s*14.13
    b.shade(...at(-12.08,2.27,center),9.45,6.77,yaw)
    b.shade(...at(-10.1,2.59,center*.4),7.38,24.42,yaw)
    b.shade(...at(-1.13,2.27,z),27.21,7.26,yaw)
    accent(b,...at(-10.44,8.11,center),0xffdfb7,.71)
    const arc=(u:number):Point=>at(-10.22,18.53+1.44*Math.sin(Math.PI*u),center+4.7*u-2.35)
    for(let j=0;j<9;j++)b.bar(arc(j/9),arc((j+1)/9),.24,limestone)
    for(let j=0;j<9;j++){
      const y=3.59-j*.174
      box(-10.99-j*.37,(2.1+y)/2,center,.4,y-2.1,3.15,stone)
    }
    for(const side of [-1,1]){
      const a=center+side*1.43
      b.bar(at(-10.83,4.48,a),at(-14.11,2.99,a),.093,0x393d3a)
    }
  }
  // 3DEP returns place the high vent above the northeast part of the roof.
  box(7.66,22.45,-3.92,2.01,7.2,2.46,0x88594c)
  box(7.66,26.02,-3.92,2.27,.31,2.76,stone)
  box(7.66,26.44,-3.92,.89,.61,.96,0x878785)
  box(-5.14,20.32,-12.12,4.73,1.91,3.82,0x7a827d)
  box(-5.14,21.39,-12.12,4.96,.31,4.01,0xaca897)
  box(-15.47,7.72,0,.112,11.5,.112,limestone)
  for(let i=0;i<13;i++){
    const y=13.35-.095*i
    b.quad(at(-15.47,y,0),at(-15.36,y,2.25),at(-15.36,y-.096,2.25),at(-15.47,y-.096,0),i%2?0xeae4d7:0xb43436)
  }
  b.quad(at(-15.5,12.69,0),at(-15.43,12.69,.96),at(-15.43,13.35,.96),at(-15.5,13.35,0),0x253760)
  // Schoolyard track, pavement and chain-link boundary.
  box(20,1.53,-13,77,1.42,80,0x626461)
  box(20,2.29,-34.8,46,.06,12.6,0xa55a4a)
  box(20,2.34,-34.8,42,.045,8.76,0x626f6e)
  box(-25,1.77,126,12.03,.55,397,0x6a6b66)
  box(-18.58,2.01,126,1.51,.31,397,0xb9b5a8)
  box(-31.43,2.01,126,1.43,.31,397,0xb9b5a8)
  for(let j=-2;j<10;j++){
    const t=-24+j*32
    box(-31.29,6.08,t,.136,8.06,.136,0x989999)
    box(-30.34,10.18,t,2.12,.15,.116,0x909797)
    box(-28.77,10.16,t,1.21,.21,.54,0x4b5556)
    box(-24.97,2.1,t,.142,.04,12.71,0xc2ae79)
    accent(b,...at(-28.77,9.93,t),0xffdeb2,1.06)
  }
  for(let j=-5;j<=8;j++){
    box(-18.37,2.93,j*6-16,.078,2.44,.078,0x545b60)
    box(6*j+10.5,2.93,-52,.078,2.44,.078,0x545b60)
  }
  // Raised grass at the base of the façade, with paths to the two
  // entrances. Cars stand parallel to the curb instead of on the track.
  box(-14.16,2.41,0,7.74,.31,23.76,0x706f3e)
  box(-14.16,2.22,0,8.12,.44,24.01,stone)
  box(-18.82,2.2,0,.13,.14,34.17,0xd3ad54)
  for(const [v,a,color] of [[-42,.13,0x1f2c36],[-36,.16,0xc23f29],[-5,3.282,0x999b9c],[19,3.28,0xf2f3ed]]){
    park(b,new Matrix4().makeRotationY(a).setPosition(...at(-20.36,2.073,v)),'sedan',color,true)
  }
  for(let i=0;i<7;i++){
    box(33+i*3.39,2.31,-18,.14,.056,8.98,0xe2dcc6)
  }
  box(-18.37,4.13,-13,.12,.126,80,0x545b60)
  box(20,4.13,-52,77,.128,.128,0x545b60)
}
