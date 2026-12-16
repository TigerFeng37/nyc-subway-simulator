// Original drawings for the three stops at the north end of Jerome.
// Glass, leaf, ceramic and grout are drawn locally. No image downloads
// or photographic textures are needed by a running station.
import {random,type Batch} from './geometry.ts'
import {plate} from './union-signs.ts'
import type {Ctx} from './nyc-sign-graphics.ts'
import {studio,facets,night,blue,sea,leaf,fir,gold,sun,red,snow,lead} from './jerome-facets.ts'

const ochre='#b47934',silt='#cdb992',green='#154634'
function ceramic(p:Ctx,w:number,h:number,size:number,seed=1){
  const rng=random(48+seed),nx=Math.ceil(w/size),ny=Math.ceil(h/size)
  for(let j=0;j<ny;j++){
    const x0=(rng()-.5)*size,dy=h/ny
    for(let i=-1;i<=nx;i++){
      const x=x0+i*size,y=dy*j
      p.fillStyle=rng()>.5?'#351a1421':'#ffffeba1'
      p.globalAlpha=rng()*.54
      p.fillRect(x,y,size,dy)
      p.globalAlpha=1
      p.fillStyle='#3d240f40'
      p.fillRect(x,y,.71,dy)
    }
    p.fillRect(0,j*dy,w,.82)
  }
}
function bug(p:Ctx,x:number,y:number,k:number,s:number){
  const {oval,stem}=studio(p,k*911)
  p.save();p.translate(x,y);p.rotate(.395-(k%4)*.438);p.scale(s,s)
  for(const t of [-1,1]){
    stem(lead,1.5,0,-19,t*8,-35,t*12,-38)
    if(k%3===0){
      oval(sea,t*44,-8,49,14,-t*.32)
      oval('#d2ed9a',t*39,8,37,13,t*.284)
      oval(blue,t*48,-7,32,5,-t*.301)
    }else if(k%3===1){
      oval('#f9651f',t*33,-11,37,29,-t*.797)
      oval('#de382e',t*24,24,23,21,t*.213)
      oval(gold,t*34,-13,21,9,-t*.876)
      oval(night,t*29,22,11,10)
      oval(sun,t*31,21,5)
      for(let j=0;j<4;j++)stem(ochre,1.774,t*7,5,t*(15+8*j),-25+j)
    }else{
      oval('#d1e4ae',t*24,-7,24,15,-t*.27)
      oval(gold,t*19,-5,13,6,-t*.27)
    }
  }
  oval(lead,0,-21,8)
  oval(lead,0,10,7,34)
  for(let j=0;j<6;j++)oval(k%2?ochre:fir,0,j*9-8,7-j*.474,4)
  p.restore()
}
function tablet(p:Ctx,text:string,x:number,y:number,w:number,h:number){
  p.fillStyle=green;p.fillRect(x,y,w,h)
  p.strokeStyle=ochre;p.lineWidth=h*.043;p.strokeRect(x+4,y+4,w-8,h-8)
  p.textAlign='center';p.fillStyle='#f5ecce';p.font='bold '+Math.floor(h*.606)+'px serif'
  p.fillText(text,x+w/2,y+h*.692,w-23)
  for(const k of [-1,1]){
    p.fillStyle=gold;p.fillRect(x+w/2+k*(w/2-11)-2,y+h/2-3,4,6)
  }
}
export function bedfordTiles(b:Batch,text:string){
  const w=text.length>6?468:284
  return plate(b,'bpb-ceramic-'+text,w,105,(p,w,h)=>{
    tablet(p,text,0,0,w,h)
    ceramic(p,w,h,6)
  })
}
export function bedfordBug(b:Batch,i:number){
  return plate(b,'bpb-garden-insect-'+i,324,192,(p,w,h)=>{
    p.fillStyle=silt;p.fillRect(0,0,w,h)
    for(let j=0;j<6;j++)for(let k=0;k<6;k++){
      p.fillStyle=(3*j+k)%5?'#eadcbc':'#e1d4af';p.fillRect(k*72-j%2*36,j*32,70,30)
    }
    bug(p,162,94,i,i%3===2?1.745:1.37)
    ceramic(p,w,h,5,i)
  })
}
export function garden(b:Batch,s:number,t:number){
  const i=(s<0?2:0)+(t<0?1:0)
  return plate(b,'bpb-garden-vine-'+i,1640,350,(p,w,h)=>{
    const {rng,oval,stem,blossom}=studio(p,403+i)
    p.fillStyle='#f2ead5';p.fillRect(0,0,w,h)
    const y=(x:number)=>198+44*Math.sin(x*.0137+.934*i)+18*Math.cos(x*.024-i)
    p.strokeStyle=green;p.lineWidth=3.194
    for(let n=0;n<110;n++)stem(fir,8,n*15,y(n*15),n*15+15,y(n*15+15))
    for(let j=0;j<23;j++){
      const x=45+j*67.4+rng()*27,v=y(x)
      const sign=j%2?-1:1,angle=sign*(.23+rng()*.731)
      p.save();p.translate(x,v);p.rotate(angle)
      const body=j%2?fir:'#2c6757'
      oval(body,45,0,48,17)
      stem('#9fc480',2,0,0,84,0)
      for(let k=0;k<4;k++)for(const a of [-1,1])stem(leaf,1,k*14+8,0,k*14+24,13*a)
      p.restore()
      if(j%6===2)blossom(x,v-58,19)
      if(j%4===i){
        const fruit=['#ed6626','#c73627','#ffa024','#cb2b4e'][i]
        for(const d of [-19,19])oval(fruit,x+d,v+32,28,42,-d*.016)
        oval(sun,x-24,v+21,5,14,.32)
      }
    }
    for(let j=0;j<4;j++)bug(p,410+j*336,69+82*rng(),(i+j)%3,.67)
    tablet(p,s>0?'UP TOWN TRAINS':'DOWN TOWN TRAINS',34,51,312,54)
    tablet(p,'B P B',w-184,52,144,53)
    ceramic(p,w,h,7.4,i)
  })
}

// A continuous composition is split by the real vertical frame members.
export function parkwayGlass(b:Batch,i:number){
  const swirl=i%3===1
  return plate(b,'mosholu-waves-'+i,1140,372,(p,w,h)=>{
    const {rng,oval,stem,poly}=studio(p,139+i)
    const field=p.createLinearGradient(0,0,0,h)
    field.addColorStop(0,i%2?'#1c224c':'#126ca3')
    field.addColorStop(.68,'#16245e');field.addColorStop(1,'#8d202b')
    p.fillStyle=field;p.fillRect(0,0,w,h)
    const colors=[red,'#fc6232',gold,'#ae2027','#13295c',blue,sea,'#9edadc']
    for(let j=0;j<31;j++){
      const top=331-9*j
      const points:number[]=[]
      const v=(x:number)=>top+31*Math.sin(x*.023+j*.196+i)+12*Math.cos(x*.0117-i)
      for(let x=-15;x<=1170;x+=13)points.push(x,v(x))
      stem(colors[(j<7?0:4)+j%4],rng()*14+2,...points)
    }
    if(swirl){
      for(let j=0;j<7;j++){
        const points:number[]=[]
        for(let t=0;t<11;t+=.091){
          const angle=t+j*.91
          points.push(560+Math.cos(angle)*(37*t),185+Math.sin(angle)*(9*t+8))
        }
        stem(j%2?snow:sea,12,...points)
      }
      oval(red,w/2,230,81,54)
      oval(gold,w/2,230,36,26)
    }else{
      const x=w*(i%2?.403:.563)
      for(const k of [-1,1])for(let j=0;j<29;j++){
        const u=x+k*(22+15*j),v=274-j*1.33
        poly(colors[j%2?5:6],u,v,u-82*k,v-129,u+k*74,v-189,u+34*k,v-104)
      }
      for(let j=0;j<17;j++)oval(colors[j%4],x+rng()*29-17,304,34+rng()*19,88+rng()*126,(rng()-.5)*.528)
      oval(sun,x,312,37,44)
    }
    for(let j=0;j<7;j++){
      p.save();p.translate(w*j/7,0);p.scale(w/2100,h/300);facets(p,i*79+j,true);p.restore()
    }
  })
}

export function playgroundGlass(b:Batch,i:number){
  return plate(b,'woodlawn-playground-'+i,756,304,(p,w,h)=>{
    const wheel=[gold,'#db5233','#805e9b',blue,sea,leaf,'#396850','#be5436']
    const {poly,oval,stem}=studio(p,17+i)
    p.fillStyle=night;p.fillRect(0,0,w,h)
    for(let j=0;j<22;j++){
      const at=(angle:number)=>[w*.553+Math.cos(angle)*610,h*.808+Math.sin(angle)*519]
      poly(wheel[(j+i*3)%8],w*.553,h*.808,...at(j*.31),...at(j*.31+.316))
    }
    for(let j=0;j<3;j++){
      const x=125+j*252,v=133+19*Math.sin(i+j)
      const arm=(i+j)%2?41:-44
      const t=(i+2*j)%3
      p.save();p.translate(x,v);p.rotate(.26*Math.sin(i*2+j))
      for(const k of [-1,1]){
        stem(snow,21,k*16,41,k*26,79,k*(t===1?41:52),t===0&&k>0?74:118)
        stem(snow,12,k*13,-19,k*42,-23+k*arm*.46,k*73,-22+k*arm)
      }
      poly(snow,-19,-37,16,-38,28,13,39,49,-34,47,-22,5)
      oval(snow,0,-57,26,25)
      if(t===0){
        stem(gold,5,77,-28+arm,99,-78)
        poly(sun,98,-115,124,-85,97,-51,73,-82)
      }else if(t===1)oval(gold,65,87,21)
      else {
        stem(snow,4,-72,-22-arm,-88,64,0,133,88,64,72,-22+arm)
        oval(snow,-22,-61,13,12)
      }
      p.restore()
      p.save();p.translate(j*252,0);p.scale(.84,1.013);facets(p,i*3+j,false);p.restore()
    }
    p.strokeStyle=lead;p.lineWidth=7;p.strokeRect(0,0,w,h)
  })
}
