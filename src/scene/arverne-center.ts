import {Matrix4} from 'three'
import {park} from './parked-car.ts'
import {random,tint} from './geometry.ts'
import {tree} from './streetscape.ts'
import {accent} from './shore-finish.ts'
import {ShoreBatch,facade,finishMap,type Point} from './arverne-surfaces.ts'

const x=18140.75,z=15861.5,porch=4.88,top=9.13
const concrete=0xc8c4b9,steel=0x747777,glass=0x546977,light=0xeae8da
const timber='arverne-cedar',solar='arverne-solar'
const at=(u:number,y:number,v:number):Point=>[x+u,y,z+v]

// Two south-facing solar arrays rise behind the deep cedar roof fascia.
// The north end reveals their sloping backs and cross braces.
function panels(b:ShoreBatch){
  finishMap(b,solar,256,256,(g,w,h)=>{
    const rng=random(81)
    g.fillStyle='#979e9e';g.fillRect(0,0,w,h)
    for(let i=0;i<9;i++)for(let j=0;j<6;j++){
      g.fillStyle='#'+tint(0x34475f,.75+.37*rng()).getHexString()
      g.fillRect(i*w/9+1,j*h/6+1,w/9-1.8,h/6-1.8)
    }
  })
  for(const v of [-12.77,2.1]){
    const high=11.49,low=9.53,len=10.78
    b.shade(x,top+.127,z+v+5,17.12,16.45)
    b.quad(at(-5.16,high,v),at(5.16,high,v),at(5.16,low,v+len),at(-5.16,low,v+len),0xffffff,solar)
    b.quad(at(-5.16,high-.15,v),at(5.16,high-.15,v),at(5.16,low-.15,v+len),at(-5.16,low-.15,v+len),0x929997)
    // Dark mullions and rails under the array stay visible edge-on.
    for(let i=-3;i<=3;i++){
      const u=i*1.22
      b.bar(at(u,high-.214,v+.1),at(u,low-.214,v+len),.106,0x464e52)
    }
    for(const i of [-1,0,1]){
      const u=i*4.87
      b.bar(at(u,top,v+.3),at(u,high,v+.3),.118,steel)
      b.bar(at(u,high,v),at(u,low,v+len),.14,steel)
      b.bar(at(u,top,v+.46),at(u,high-.85,v+4.64),.105,steel)
      if(i)b.bar(at(u,top,v+.3),at(0,high,v+.3),.106,steel)
    }
    b.bar(at(-5.23,high,v),at(5.23,high,v),.16,0x9fa6a8)
    for(const j of [1,2,3,4,5]){
      const t=j/6
      b.bar(at(-5.17,high-1.96*t-.18,v+t*len),at(5.17,high-1.96*t-.18,v+t*len),.107,steel)
    }
  }
}

function apron(b:ShoreBatch){
  const rng=random(2077)
  const exit=(u:number,v:number)=>at(u,2.56,v)
  // The small parking lot bends toward Edgemere Avenue at both ends.
  const xz=(u:number,v:number):Point=>exit(u,v-.113*u)
  b.path([[18140,15811],[18142,15829],[18145,15832],[18206,15825],[18214,15821],[18213,15801]],6.14,2.51,0x686665)
  b.quad(xz(1,-34),xz(68,-34),xz(68,-24),xz(1,-24),0x5e5e5f)
  for(const [a,c,n] of [[7,-39,6],[32,-39,10],[23,-24,16]]){
    const q=n*2.61
    b.quad(xz(a,c),xz(a+q,c),xz(a+q,c+5.6),xz(a,c+5.6),0x606062)
    for(let i=0;i<=n;i++){
      const u=a+2.61*i
      b.bar(xz(u,c+.17),xz(u,c+5.43),.116,0xcac8bd)
    }
  }
  for(const [u,v,yaw,color] of [[8.31,-36.19,.122,0xeeeeeb],[16.12,-36.18,.117,0x8d2329],
    [38.54,-36.21,.116,0x202a36],[48.14,-21.2,3.249,0xa8a9ac]]){
    const [x,y,z]=xz(u,v)
    park(b,new Matrix4().makeRotationY(yaw).setPosition(x,y+.03,z),'sedan',color,true)
  }
  for(const u of [9,25,40,55,67]){
    const v=z-41-.119*u
    tree(b,x+u,2.05,v,3.2+rng()*1.4,rng,false)
    b.shade(x+u,2.36,v,6.2,5.71)
  }
  // Diagonal hatch beside the accessible bays, ramp bollards and loop
  // racks along the edge of the plaza.
  b.quad(xz(1,-24),xz(23,-24),xz(23,-18.4),xz(1,-18.4),0x62605f)
  for(let i=0;i<9;i++){
    const a=i*1.98+1.1
    b.bar(at(a,2.607,-24.19-.113*a),at(a+4.95,2.607,-19.04-.113*a),.117,0xcbbe95)
  }
  for(const u of [-3.8,1.3,5.6]){
    b.block('base',x+u,3.17,z-22.44,.105,1.08,.105,0x41473f)
    accent(b,x+u,3.59,z-22.44,0xffbf78,.55)
  }
  for(let u=7.6;u<12;u+=1.4){
    for(const side of [-1,1])b.block('base',x+u+side*.37,3.14,z-19.6,.048,.88,.051,steel)
    b.block('base',x+u,3.58,z-19.6,.78,.051,.049,steel)
  }
  b.block('base',x,2.32,z,22.21,.56,36.65,0xb9ad98)
  b.path([[18138,15834],[18139,15848]],3.49,2.72,concrete)
  b.shade(x+2.64,2.838,z-20.38,8.35,3.24)
  b.shade(x-10.42,2.732,z,7.15,46)
  for(const s of [-1,1]){
    b.shade(x,2.733,z+s*12.6,19.61,13.7)
    b.shade(x,4.905,z+12.6*s,15,8.4)
  }
  b.path([[18122,15841],[18164,15840],[18169,15859],[18171,15881],[18158,15884]],2.41,2.79,concrete)
  // Long switchback ramp west of the deck.
  for(const s of [-1,1]){
    const start=at(-10.45+s*.84,s<0?2.83:porch,-15.32)
    const end=at(-10.45+s*.84,3.78,15.23)
    const move=(p:Point,u:number,h:number):Point=>[p[0]+u,p[1]+h,p[2]]
    b.quad(move(start,-.82,0),move(start,.82,0),move(end,.82,0),move(end,-.82,0),concrete)
    for(const k of [-1,1]){
      b.bar(move(start,k*.82,0),move(end,k*.82,0),.27,0xbeb5a4)
      b.bar(move(start,k*.82,1),move(end,k*.82,1),.076,steel)
      for(let j=0;j<=8;j++){
        const t=j/8
        const y=start[1]+t*(end[1]-start[1])
        b.block('base',start[0]+k*.82,y+.5,start[2]+t*(end[2]-start[2]),.063,1,.064,steel)
      }
    }
  }
  b.block('base',x-10.45,3.68,z+15.72,3.52,.34,2.12,concrete)
  b.block('base',x-8.42,4.71,z-15.19,2.36,.34,1.98,concrete)
  for(let i=0;i<14;i++){
    const h=2.62+(porch-2.62)*(i+1)/14
    b.block('base',x+2.64,(h+2.27)/2,z-20.35+i*.326,4.91,h-2.27,.346,concrete)
  }
  for(const u of [.21,2.64,5.07]){
    b.bar(at(u,3.71,-20.37),at(u,5.9,-15.87),.074,steel)
    b.block('base',x+u,3.23,z-20.37,.075,1.04,.075,steel)
  }
}

export function welcomeCenter(b:ShoreBatch){
  apron(b)
  facade(b,timber,2348)
  b.block('base',x,3.45,z,10.13,2.6,26.75,0x392c24)
  b.block('base',x,2.79,z,10.41,.36,27.13,0xb9b2a6)
  b.block('base',x,4.23,z,12.18,.23,27.09,0x74614b)
  b.block('base',x,2.65,z,13.1,.087,28.49,0x897960)
  b.block('base',x,top+.05,z,15.31,.1,31.96,0xabaca5)
  b.block('base',x,porch-.315,z,14.98,.63,31.65,concrete)
  b.block('base',x,top-.51,z,15.29,1.02,31.85,0x6e6154)
  for(const s of [-1,1]){
    const front=s*15.99,u=s*7.66
    b.quad(at(-7.66,8.11,front),at(7.66,8.11,front),at(7.66,top,front),at(-7.66,top,front),
      light,timber,5.3)
    b.quad(at(u,8.11,-15.98),at(u,8.11,15.98),at(u,top,15.98),at(u,top,-15.98),light,timber,11)
    const v=s*13.41
    // Fascia lip, deck shadow and slatted trim below the porch.
    b.block('base',x,8.09,z+front,15.45,.1,.11,0x6a4531)
    b.block('base',x,7.98,z+v,10.18,.24,.16,0x664630)
    b.block('base',x,4.923,z+v,10.56,.089,.26,0x5b4635)
    b.block('base',x,3.62,z+v+.12*s,.12,2.08,.14,steel)
    for(let j=0;j<5;j++)for(const [a,w] of [[-3.74,7.45],[6.19,2.19]])
      b.block('base',x+a,5.07+j*.17,z+15.6*s,w,.022,.024,steel)
    b.quad(at(-5.14,porch,v),at(5.14,porch,v),at(5.14,8.1,v),at(-5.14,8.1,v),light,timber,3.5)
    b.block('base',x,6.53,z+s*7.51,10.16,3.33,11.69,0x704b3b)
    for(let i=-18;i<=18;i++){
      b.block('base',x+i*.281,3.48,z+v,.158,2.19,.119,0x936a45)
    }
    for(const side of [-1,1]){
      const a=side*3.55
      b.block('base',x+a,6.76,z+v,.085+1.61,.97,.31,0x3a342f)
      b.block('base',x+a,6.76,z+v+.21*s,1.57,.85,.071,0x728a95)
      b.block('base',x+a,6.41,z+v+.24*s,1.57,.16,.081,0x53666d)
      b.block('base',x+a,6.23,z+v+.23*s,1.74,.097,.196,0xb2a088)
      b.block('base',x+a,6.76,z+v+.27*s,.064,.85,.082,steel)
      const pane=v+.262*s
      for(const k of [-1,1]){
        const u=a+.389*k
        b.glow(at(u-.352,6.42,pane),at(u+.352,6.42,pane),
          at(u+.352,7.138,pane),at(u-.352,7.138,pane),side<0?0xbf9c72:0x817768)
      }
    }
    const face=s*5.16
    for(const side of [-1,1]){
      const a=side*1.6,c=side*13.54
      b.quad(at(face,porch,a),at(face,porch,c),at(face,8.14,c),at(face,8.14,a),light,timber,4.11)
      const mid=side*6.22
      b.block('base',x+face,6.54,z+mid,.23,2.72,6.37,0x393733)
      b.block('base',x+face+s*.131,6.54,z+mid,.12,2.52,6.15,glass)
      for(let i=-2;i<=2;i++)b.block('base',x+face+s*.218,6.54,z+mid+i*1.21,.085,2.6,.076,0xbfb9af)
    }
    b.block('base',x+u*.949,5.91,z,.094,.081,31.4,steel)
    for(let j=-5;j<=5;j++)b.block('base',x+u*.949,5.38,z+j*3.12,.091,1,.091,steel)
    b.block('base',x-3.74,5.91,z+s*15.6,7.45,.081,.094,steel)
    b.block('base',x+6.19,5.91,z+s*15.6,2.19,.081,.094,steel)
    for(const a of [-7.23,-4.9,-2.47,.03,5.09,7.22])b.block('base',x+a,5.38,z+s*15.6,.08,1,.08,steel)
    for(const k of [-1,0,1])accent(b,x+5.83*s,7.89,z+9*k,0xffcd91,.73)
  }
  panels(b)
}
