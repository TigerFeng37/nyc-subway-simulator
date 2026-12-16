// Original scenes for the glass lights of the Queens Boulevard stations.
// Lettered panes are seen both from the platform and through the arches.
import {DoubleSide} from 'three'
import {random,type Batch,PI} from './geometry.ts'
import {plate,label} from './union-signs.ts'

const lead='#211c20',aqua='#35b4cf',navy='#32417b',white='#feebbd',rose='#c83a51'
const amber='#f39826',gold='#ffc632',violet='#905a99',leaf='#509e62',mint='#a9c95b'
const warm=[gold,amber,white,rose],cold=[aqua,navy,white,violet],jade=[mint,leaf,gold,aqua]
export function queensGlass(b:Batch,letter:string){
  const key=plate(b,'queens-glass-'+letter,810,405,(p,w,h)=>{
    const rand=random(981+letter.charCodeAt(0))
    const color=(c:string[])=>c[Math.floor(rand()*c.length)]
    const line=(a:number,x:number,z:number,y:number,n=6,c=lead)=>{
      p.beginPath();p.moveTo(a,x);p.lineTo(z,y);p.lineWidth=n;p.strokeStyle=c;p.stroke()
    }
    const fill=(c:string,n:number)=>{
      p.fillStyle=c;p.fill();p.lineWidth=n;p.strokeStyle=lead;p.stroke()
    }
    const oval=(x:number,y:number,a:number,d:number,c:string,r=0,n=6)=>{
      p.beginPath();p.ellipse(x,y,a,d,r,0,PI*2);fill(c,n)
    }
    const poly=(c:string,...q:number[])=>{
      p.beginPath();p.moveTo(q[0],q[1]);for(let j=2;j<q.length;j+=2)p.lineTo(q[j],q[j+1])
      p.closePath();fill(c,7)
    }
    const rect=(x:number,y:number,a:number,d:number,c:string)=>poly(c,x,y,x+a,y,x+a,y+d,x,y+d)
    const bird=(x:number,y:number,c:string)=>{
      oval(x,y,64,31,c,-.134);oval(x+52,y-29,24,23,white)
      oval(x+61,y-34,4,5,lead)
      poly(amber,x+73,y-35,x+101,y-24,x+74,y-19)
      poly(c,x-31,y-8,x-64,y-77,x+24,y-46,x+23,y+2)
      line(x-24,y+4,x-49,y-39)
    }
    const face=(x:number,y:number,r:number,c:string)=>{
      oval(x,y,r,r*1.11,c)
      oval(x-r*.337,y-r*.107,4,6,lead);oval(x+r*.369,y-r*.12,4,6,lead)
      line(x-r*.17,y+r*.486,x+r*.186,y+r*.417,4)
    }
    const figure=(x:number,y:number,c:string,f:number)=>{
      poly(c,x-51,y+169,x-44,y+43,x+27,y+24,x+59,y+166)
      line(x-33,y+55,x+58*f,y+88,31,lead);line(x-33,y+55,x+58*f,y+88,17,white)
      line(x+44,y+52,x+115*f,y+15,29);line(x+44,y+52,x+115*f,y+15,14,white)
      face(x,y,29,white)
    }
    const building=(x:number,y:number,c:string)=>{
      rect(x,y,123,276,c)
      poly(rose,x-17,y,x+69,y-86,x+133,y)
      for(let i=0;i<4;i++)rect(x+15+59*(i%2),y+19+72*(i>>1),32,53,white)
      rect(x+29,y+178,55,91,navy)
    }
    // Hand-cut irregular quadrilaterals. Align consecutive lead joints.
    let last=Array.from({length:19},(_,i)=>[i*49-26,-33])
    for(let j=0;j<10;j++){
      const next=last.map((_,i)=>[i*49-26+rand()*27-13,j*49+14+rand()*22])
      for(let i=0;i<18;i++)poly(color(j<4?cold:j<7?jade:warm),...last[i],...last[i+1],...next[i+1],...next[i])
      last=next
    }
    if(letter==='train'){
      for(let j=0;j<5;j++)building(168*j+7,126+(j%3)*53,warm[j%4])
      rect(53,202,690,114,white)
      for(let i=0;i<10;i++)rect(65+68*i,214,52,64,i%3===1?navy:aqua)
      for(let i=0;i<5;i++)for(const s of [-1,1])oval(126+i*134+s*36,321,19,21,navy)
      rect(0,335,811,28,violet)
      for(let i=0;i<14;i++)line(i*65,365,(i+1)*65,410,15)
    }else if(letter==='street'){
      for(let j=0;j<3;j++)building(226*j+36,121-(j%2)*24,warm[j+1])
      for(let j=0;j<4;j++)figure(163+j*159,211-(j%2)*60,cold[j],j%2?-1:1)
      rect(197,383,476,26,amber)
    }else if(letter==='bridge'){
      for(let j=0;j<7;j++)oval(j*117,377,145,64,color(cold),-.43)
      for(const x of [206,601]){
        poly(amber,x-77,365,x-26,43,x+19,43,x+71,365)
        poly(navy,x-21,364,x,118,x+34,364)
      }
      for(let j=0;j<4;j++){
        const x=j*201,r=j%2?1:-1
        line(x,149+r*87,x+201,149-r*87,17)
        for(let n=1;n<8;n++)line(x+n*25,149+r*(87-n*21),x+n*25,241,6)
      }
      rect(0,236,815,31,rose)
      bird(347,318,white)
    }else if(letter==='river'){
      for(let j=0;j<36;j++)oval(rand()*854,rand()*396,66,41,color(warm),-.275)
      for(let i=0;i<43;i++){
        const t=i/42,x=79+267*t+113*Math.sin(t*3*PI),y=-3+421*t
        oval(x,y,93,45,navy,.257)
        for(let j=-2;j<=2;j++)oval(x+j*31,y+5*j,16,35,cold[(j+2+i)%3],-.423)
      }
      bird(586,169,rose);bird(668,264,mint)
    }else if(letter==='Q'){
      for(let i=0;i<4;i++)oval(408,287,75,112,amber,i*.23-.349)
      face(410,159,71,white)
      poly(gold,339,102,297,36,385,62,417,17,449,59,532,31,479,102)
      for(const x of [357,412,469])oval(x,78,11,13,violet)
      for(let i=0;i<15;i++){
        const a=i*PI/14
        oval(410-84*Math.cos(a),129+110*Math.sin(a),17,16,white)
      }
    }else if(letter==='R'||letter==='D'){
      for(let i=0;i<5;i++){
        const y=i*42+177
        for(let j=0;j<6;j++)oval(j*158+45,y+rand()*27,105,32,i%2?aqua:navy,-.063)
      }
      poly(amber,143,236,725,226,625,314,245,321)
      for(let i=0;i<5;i++){
        oval(283+i*64,179,22,42,color(warm),.23)
        line(231+i*65,216,311+i*73,278,9)
      }
      if(letter==='R')bird(606,105,white)
      else poly(rose,176,256,133,91,199,145,236,82,264,249)
    }else if(letter==='S'){
      poly(leaf,66,404,445,37,789,403)
      poly(amber,212,301,451,141,669,289,458,391)
      for(const [x,y] of [[212,300],[452,133],[671,292],[452,372]])rect(x-12,y-11,24,24,white)
      figure(380,163,navy,1);line(484,192,574,38,18,white)
      oval(645,104,38,37,white)
    }else if(letter==='U'){
      poly(leaf,121,405,313,46,671,41,761,403)
      for(const x of [234,426,581,677])line(x,76,x-53,395,7,white)
      p.save();p.translate(415,159);p.rotate(.542)
      oval(0,0,112,133,gold);oval(0,0,98,118,mint)
      for(let j=-6;j<=6;j++){
        const d=j*13,h=Math.sqrt(1-(d/97)**2)
        line(d,-116*h,d,116*h,5);line(-96*h,d*1.2,96*h,d*1.2,5)
      }
      rect(-14,133,29,204,rose)
      p.restore();oval(621,296,24,23,gold)
    }else if(letter==='W'||letter==='B'){
      for(let j=0;j<6;j++){
        const x=145+j*99
        line(406,391,x,135+rand()*53,28)
        for(let k=0;k<8;k++){
          const color=letter==='B'?warm:jade
          oval(x+rand()*95-44,72+rand()*151,38,53,color[k%4],rand()*PI)
        }
      }
      poly(amber,339,401,427,119,472,401)
      bird(627,268,rose)
    }else if(letter==='X'){
      poly(white,227,403,330,137,624,137,761,403)
      for(let j=0;j<9;j++){
        line(330+j*36,141,227+j*66,405)
        line(336-j*12,149+j*31,623+j*16,149+j*31)
      }
      for(let j=0;j<16;j++)oval(354+rand()*276,166+rand()*199,12,9,j%2?rose:gold)
      figure(195,171,rose,1);figure(701,140,navy,-1)
    }else if(letter==='F'){
      oval(427,192,168,158,aqua)
      for(let j=-2;j<=2;j++){
        p.beginPath();p.ellipse(427,192,44+j*17,156,.376+j*.087,0,PI*2);p.stroke()
        p.beginPath();p.ellipse(427,194+j*52,161-Math.abs(j)*19,27,-.069,0,PI*2);p.stroke()
      }
      poly(white,248,141,355,88,469,147,439,218,381,204,344,258)
      poly(gold,536,95,568,119,504,247,471,221)
      for(const a of [-.48,.35,.7]){
        p.beginPath();p.ellipse(427,192,266,81,a,0,PI*2);p.stroke()
      }
    }else if(letter==='Z'){
      for(let j=0;j<4;j++)bird(203+j*139,117+54*(j%3),warm[j])
      for(const x of [238,424,576])oval(x,352,88,45,leaf,-.42)
    }else if('JVOPG'.includes(letter)){
      for(let j=0;j<4;j++)building(173+140*j,120+j%2*69,warm[j])
    }else if('LK'.includes(letter)){
      for(let j=0;j<4;j++)poly(warm[j],185+j*128,337,247+j*123,78,338+j*119,92,296+j*121,369)
      for(let j=0;j<4;j++)line(255+j*125,151,315+j*117,161,13)
    }else if(letter==='M'){
      rect(193,53,546,322,navy)
      rect(218,84,481,239,white)
      for(let j=0;j<4;j++)oval(312+j*91,165+j*35,42,41,cold[j])
      for(let j=0;j<8;j++)rect(225+60*j,344,29,19,gold)
    }else if(letter==='A'){
      for(let j=0;j<3;j++){
        const x=235+j*185,y=152+(j%2)*93
        oval(x,y,94,41,warm[j],-.176)
        oval(x+64,y-55,28,58,warm[j],.337)
        oval(x+103,y-87,53,23,warm[j],.091)
        for(const s of [-1,1])line(x+s*64,y+17,x+s*92,y+128,19)
      }
    }else if(letter==='I'){
      poly(violet,229,373,419,57,635,318);oval(445,236,41,62,white,.41)
    }else{
      for(let j=0;j<5;j++)figure(203+j*116,111+j%2*106,color(warm),j%2?-1:1)
    }
    for(let j=0;j<35;j++){
      const x=rand()*w,y=rand()*h
      line(x,y,x+rand()*46-23,y+26,3,'#2c211c77')
    }
    if(letter.length===1){
      rect(17,16,113,118,navy)
      label(p,letter,75,78,109,98,gold,'center')
    }
    p.strokeStyle=lead;p.lineWidth=23;p.strokeRect(0,0,w,h)
  })
  const mat=b.kit.material(key)
  mat.side=DoubleSide
  if('emissiveIntensity' in mat)mat.emissiveIntensity=.917
  return key
}
