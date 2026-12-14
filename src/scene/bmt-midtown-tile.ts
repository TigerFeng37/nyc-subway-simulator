// Broadway walls above 42 Street. Each frieze has a photographic source
// in BMT.md. All tile and glaze maps are generated locally for this stop.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,random} from './geometry.ts'
import {diamond,frame,mosaic,serif} from './bmt-ceramic.ts'
import {canvasMap} from './materials.ts'

type Ctx=CanvasRenderingContext2D
const ivory='#fff0cd',ink='#2e3659',gold='#bb9454'

function strap(p:Ctx,x:number,h:number,edge:string,field:string,accent:string){
  p.save()
  p.translate(x,90)
  for(const s of [-1,1]){
    p.save();p.scale(s,1)
    for(const [w,c] of [[35,edge],[20,accent],[10,field]] as const){
      p.strokeStyle=c;p.lineWidth=w
      p.beginPath();p.moveTo(-57,-h*.387);p.lineTo(57,h*.387);p.stroke()
    }
    p.restore()
  }
  p.restore()
}

export function midtownFrieze(b:Batch,id:string){
  const fifth=id==='R13',lex=id==='R11',times=id==='R16'
  const edge=lex?'#816544':times?'#936939':fifth?'#977540':'#67513d'
  const dark=lex?'#3d4949':times?'#27504f':fifth?ink:'#5b4c41'
  const buff=lex?'#bda580':times?'#94a277':fifth?'#c6b172':'#b7a06d'
  return mosaic(b,id+'-frieze',720,180,(p,w,h)=>{
    p.fillStyle=edge;p.fillRect(0,0,w,h)
    p.fillStyle=dark;p.fillRect(0,12,w,h-24)
    p.fillStyle=buff;p.fillRect(0,22,w,h-44)
    for(const top of [0,h-39]){
      p.fillStyle=dark;p.fillRect(0,top+6,w,29)
      for(let x=lex?0:-4;x<w;x+=90){
        p.fillStyle=lex?'#917054':fifth?'#c1ac86':times?'#608b7a':'#ab9a78'
        p.fillRect(x,top+10,86,21)
        if(lex||fifth){
          p.fillStyle=lex?'#48524e':'#664b3a'
          p.fillRect(x+4,top+13,78,14)
        }
      }
    }
    if(fifth||lex){
      // Long ivory panels terminate in angular points over a dark joint.
      for(const x of lex?[126,594]:[0,w]){
        diamond(p,x,90,45,56,dark);diamond(p,x,90,33,48,edge)
        diamond(p,x,90,23,35,lex?'#344447':'#27716e')
        if(fifth)strap(p,x,118,edge,'#165764','#e5d9ac')
      }
      p.fillStyle='#584c3b';p.fillRect(0,39,w,5);p.fillRect(0,136,w,5)
    }
    if(times){
      for(const x of [0,w]){
        p.fillStyle='#7d372d';p.fillRect(x-54,34,108,h-68)
        strap(p,x,134,'#1b3345','#378692',ivory)
      }
    }
    if(!times&&!lex&&!fifth){
      p.fillStyle='#b59a66';p.fillRect(24,49,w-48,h-98)
      for(let x=22;x<w;x+=61)diamond(p,x,90,29,32,x%2?'#a98e60':'#b8a276')
    }
  },9)
}

function lex(p:Ctx,w:number,h:number,mark:string){
  const long=mark.length>3
  const fields=['#9e633d','#dfce9e','#57604e','#b19c64','#384743']
  if(long){
    frame(p,w,h,[[0,fields[0]],[6,fields[1]],[15,fields[2]],[21,fields[3]],[29,fields[4]]])
    serif(p,mark,w/2,h*.54,147,w-103,ivory)
  }else{
    // The E and X sit in the open bowl of the oversize L.
    for(let i=0;i<fields.length;i++){
      const n=8*i
      p.fillStyle=fields[i]
      p.fillRect(n,46+n,w-2*n,h-92-2*n)
      p.fillRect(46+n,n,w-92-2*n,h-2*n)
    }
    if(mark==='L')serif(p,'L',w/2,h*.54,210,168,ivory)
    else{
      serif(p,'L',w*.408,h*.547,207,145,ivory)
      serif(p,'EX',w*.577,h*.517,102,149,ivory)
    }
  }
}

export function badge(b:Batch,id:string,mark:string){
  const fifth=id==='R13',times=id==='R16',lexington=id==='R11'
  const long=mark.length>3
  return mosaic(b,id+'-badge-'+mark,long?1500:300,long?204:300,(p,w,h)=>{
    if(lexington){lex(p,w,h,mark);return}
    const dark=fifth?ink:times?'#363654':'#685340'
    const rim=fifth?'#d4b97b':times?'#697862':'#948165'
    frame(p,w,h,[[0,fifth?gold:times?'#465946':'#743835'],[7,rim],[16,dark],[22,'#dbc9a1'],[32,dark]])
    serif(p,mark,w/2,h*.546,fifth?228:times?184:195,w-76,ivory)
  },10)
}

export function lexInsert(b:Batch){
  return mosaic(b,'R11-letters',384,128,(p,w,h)=>{
    p.fillStyle='#f5f2e6';p.fillRect(0,0,w,h)
    Array.from('LEX').forEach((s,i)=>{
      p.fillStyle='#8e887c';p.fillRect(128*i,0,1.9,h);p.fillRect(0,0,w,1.9)
      serif(p,s,64+128*i,68,94,93,'#762f2d')
    })
  },128)
}

export function fifthTablet(b:Batch){
  return mosaic(b,'R13-tablet',1152,336,(p,w,h)=>{
    frame(p,w,h,[[0,'#734934'],[6,'#9e5540'],[50,'#d8c48f'],[58,'#887144'],[65,ivory],[77,ink]])
    serif(p,'FIFTH AVE.',w/2,h*.535,204,w-192)
    // The large tiles of the brick red frame have their own spacing.
    for(const y of [0,h-50])for(let i=0;i<21;i++){
      p.fillStyle='#43261c';p.fillRect(i*(w-4)/21,y,2,50)
    }
  },8)
}

// Original miniature groups in the park-side wall bays. The individual
// feathers and venation are small glazed details inside the wall grid.
export function parkLife(b:Batch,flight:boolean){
  return mosaic(b,'R13-'+(flight?'butterflies':'pond'),1050,436,p=>{
    const path=(d:string,c:string,line:string,width:number)=>{
      const shape=new Path2D(d)
      p.fillStyle=c;p.fill(shape);p.strokeStyle=line;p.lineWidth=width;p.stroke(shape)
    }
    if(flight){
      for(let i=0;i<5;i++){
        p.save()
        p.translate(122+i*189,347-i*63+38*Math.sin(i*2))
        p.scale(.5+.094*i,.5+.094*i)
        p.rotate(.46-.76*Math.sin(i*3.7))
        const blue=i%2===0
        for(const k of [-1,1]){
          p.save();p.scale(k,1)
          path('M6 0C38 -47 152 -93 123 -20S41 17 6 0Z',blue?'#31708f':'#775295','#201e3d',7)
          path('M7 8Q101 -7 66 64Q37 90 7 8Z',blue?'#5e94ad':'#528583','#20233c',6)
          for(let j=0;j<4;j++){
            path('M6 4 Q56 -4 '+(103-j*11)+' '+(-37+j*16),'transparent','#292842',3)
            diamond(p,105-j*11,-38+j*16,6,7,ivory)
          }
          diamond(p,55,34,13,17,'#27233d')
          diamond(p,55,34,6,9,'#91babb')
          path('M1 -18 Q1 -45 28 -51','transparent','#252138',3)
          p.restore()
        }
        path('M0 42Q-14 14 -7 -16Q0 -41 7 -16T0 42Z','#b99348','#252335',5)
        p.restore()
      }
      return
    }
    const dark='#202833'
    for(const [x,y,size] of [[223,231,.96],[463,318,.56],[615,294,.47],[845,236,.88]]){
      p.save();p.translate(x,y);p.scale(size,size)
      const adult=size>.8
      path('M-133 0C-78 0 -84 -65 58 -41C91 -51 47 -127 92 -147C119 -162 165 -146 157 -111Q152 -96 128 -92C92 -26 183 -21 118 31Q24 92 -119 36Z',
        adult?'#b7afa3':'#b69252',dark,6)
      path('M65 -56Q64 -124 80 -137C96 -166 163 -161 158 -113Q156 -100 129 -94L118 -61Z',adult?'#204e49':'#625038',dark,5)
      path('M116 -67C94 -61 92 -57 64 -59Q46 28 91 47C164 30 143 12 116 -67Z',adult?'#704132':'#c9a75d',dark,3)
      path('M-127 -21Q-71 -2 -48 -26Q17 -41 55 -6Q9 57 -127 -21Z','#827966',dark,5)
      path('M-79 5Q-33 7 17 -8L-14 14L-61 20Z',adult?'#2c4357':'#745735','#d9c087',3)
      path('M151 -121L194 -113L153 -106Z','#e6ac43',dark,4)
      diamond(p,134,-129,7,7,'#fff1b9');diamond(p,134,-129,5,6,dark)
      p.restore()
      for(let j=0;j<4;j++){
        p.fillStyle=j===0?'#2d4749':'#568487'
        p.fillRect(x-size*151+13*j,y+size*(54+21*j),size*(330-25*j),3)
      }
    }
  },13)
}

// 49 St is a 1970s treatment, with strong speculars, dark recessed beds,
// slight kiln colour shifts, chips and a hand-laid running bond.
export function glazedBrick(b:Batch){
  const key='bmt-R15-glaze'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(1024,1024,(p,w,h)=>{
    const rng=random(491973)
    p.fillStyle='#453a32';p.fillRect(0,0,w,h)
    for(let i=0;i<20;i++){
      const dx=w/20,x=dx*i
      for(let y=(i%2?-.5:0)*128;y<h;y+=128){
        const hot=rng(),r=Math.round(136+62*hot),g=Math.round(33+18*hot+14*rng()),b=Math.round(18+24*rng())
        const glaze=p.createLinearGradient(x,0,x+dx,0)
        const tint=(l:number)=>'rgb('+Math.round(r*l)+','+Math.round(g*l)+','+Math.round(b*l)+')'
        glaze.addColorStop(0,'#411f19');glaze.addColorStop(.073,tint(.57))
        glaze.addColorStop(.16,tint(.96));glaze.addColorStop(.69,tint(1.04))
        glaze.addColorStop(.905,tint(1.25));glaze.addColorStop(.98,tint(.73))
        p.fillStyle=glaze;p.fillRect(x+2,y+2.1,dx-4,123.9)
        p.fillStyle='#f9c88a66';p.fillRect(x+dx-4.8,y+5,1.45,118)
        p.fillStyle='#4115128e';p.fillRect(x+3,y+3,dx-6,1.5)
        for(let j=0;j<160;j++){
          const faded=rng()>.42
          p.fillStyle=faded?'#ffdaa413':'#37180c29'
          p.fillRect(x+3+rng()*(dx-9),y+4+rng()*119,rng()*2+1,rng()*3+.5)
        }
      }
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),bumpMap:map,bumpScale:.0085,metalness:.06,roughness:.288}))
}
