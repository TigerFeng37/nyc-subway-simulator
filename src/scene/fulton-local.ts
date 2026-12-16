// The 1936 section uses 6-inch squares and black caption tiles. The
// postwar section has larger fields, coloured captions and no ad recesses.
import {platformHelpPoint} from './nyc-help-points.ts'
import {type Batch,HALF} from './geometry.ts'
import {label,plate} from './union-signs.ts'
import {porcelain,mosaic} from './bmt-ceramic.ts'
import type {BayContext} from './nyc-bay.ts'
import {woodBench,litterBin} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'

const mint=[0x91ac8d,0x375e50],yellow=[0xd8aa50,0x895427]
const wine=[0x843937,0x522322]
const tablets:Record<string,[string,string,number[]]>={
  A43:['LAFAYETTE AVE.','LAFAYETTE',mint],
  A44:['CLINTON–|WASHINGTON AV.','CLINTON|WASHINGTON',mint],
  A46:['NOSTRAND AVE.','NOSTRAND',yellow],
  A47:['KINGSTON AV.|THROOP AV.','KINGSTON|THROOP',yellow],
  A49:['RALPH AVE.','RALPH',wine],
  A50:['ROCKAWAY AVE.','ROCKAWAY',wine],
  A52:['LIBERTY AVE.','LIBERTY',[0x6e8aa7,0x263a62]],
  A53:['VAN SICLEN AVE.','VAN SICLEN',[0x7a86ae,0x333755]],
  A54:['SHEPHERD AVE.','SHEPHERD',[0x8088b1,0x36385f]]
}
const ink=(value:number)=>'#'+value.toString(16).padStart(6,'0')
export const fultonLocal=(id:string)=>!!tablets[id]&&id!=='A46'

export function fultonTablet(b:Batch,id:string,title=tablets[id][0]){
  const [color,dark]=tablets[id][2]
  const lines=title.split('|')
  return mosaic(b,id+'-'+title,960,lines.length===2?292:208,(p,w,h)=>{
    const thin=lines.length===2?19:22
    p.fillStyle=ink(color);p.fillRect(0,0,w,h)
    p.fillStyle=ink(dark);p.fillRect(thin,thin,w-2*thin,h-2*thin)
    for(const [i,line] of lines.entries()){
      const y=lines.length===2?88+123*i:h/2
      label(p,line,w/2,y+9,lines.length===2?156:188,w-84,'#fff9e9','center')
    }
  },10,'fulton-')
}

function legend(b:Batch,title:string,color:number){
  return plate(b,'fulton-letter-'+title+'-'+color,title.length*64,64,(p,w,h)=>{
    p.fillStyle=ink(color);p.fillRect(0,0,w,h)
    for(const [i,c] of [...title].entries()){
      p.fillStyle='#aba793';p.fillRect(i*h,0,1.25,h)
      label(p,c,(i+.5)*h,h*.531,56,58,'#faf6e8','center')
    }
  })
}

function arrow(id:string,v:number){
  if(id==='A44')return v>0?'CLINTON AVE':'WASHINGTON AVE'
  if(id==='A46')return v>0?'BEDFORD AVE':'NOSTRAND AVE'
  if(id==='A50')return v>0?'HOPKINSON AVE':'ROCKAWAY AVE'
  if(id==='A52')return 'LIBERTY AVE'
  if(id==='A53')return 'VAN SICLEN AVE'
  if(id==='A54')return 'SHEPHERD AVE'
  return ''
}

export function localWall(ctx:BayContext,x:number,s:number,a:number,z:number,track=false){
  const {id,b,deck,north,f,y}=ctx,[name,text,[tone,border]]=tablets[id]
  const modern=id>='A52',unit=modern?.127:.1524
  const trim=modern?18*unit:15*unit
  const t=porcelain(b,modern),pitch=unit*(modern?24:12)
  const surface=(h:number,m:number,color:number,u:number)=>
    b.sweep(t,a,z,[[x+s*u,f+h],[x+s*u,f+h+m]],color,pitch)
  b.sweep('liner',a,z,[[x,-.41,.38],[x,y,.73]],0x847964)
  b.sweep(t,a,z,[[x+s*.011,f,.73],[x+s*.011,f+1.49,1.14],[x+s*.011,y,.87]],
    modern?0xf4e7cc:0xf6f0df,pitch)
  surface(trim,unit*3,border,.019)
  surface(trim+.5*unit,unit*2,tone,.026)
  if(modern)surface(unit,unit,border,.018)
  const names=text.split('|')
  const small=(d:number,title:string,h:number)=>{
    b.face(legend(b,title,modern?border:0x141416),d,x+s*.033,f+h,title.length*unit,unit,s*HALF)
  }
  const free=(d:number,r:number)=>d-r>a+.104&&d+r<z-.104
  for(let i=-12;i<=12;i++){
    const v=(i+.5)*9.144,d=deck.d+north*v
    if(id==='A46'&&[-73.076,-13.64,27.356,73.076].some(u=>Math.abs(u-v)<3.108))continue
    const tablet=i%2===0&&!track
    if(tablet&&free(d,1.864)){
      const height=name.includes('|')?.999:.749
      b.face(fultonTablet(b,id),d,x+s*.035,f+trim-unit*.85-height/2,3.455,height,s*HALF)
      const end=arrow(id,v)
      if(end){
        const west=(v>0)===(!modern)
        const title=west===(s===north)?'→'+end+'→':'←'+end+'←'
        small(d,title,trim-unit*2.5-height)
      }
    }else if(free(d,1.822)){
      small(d,names[Math.abs(Math.floor(i/2))%names.length],trim-unit*1.5)
      if(modern||track)continue
      for(let k=-1;k<=1;k++){
        const u=d+k*1.084
        b.box('column',u,x+s*.046,f+1.159,.023,1.514,1.055,0x373938)
        b.face('ad'+Math.abs(i+k)%4,u,x+s*.062,f+1.159,1.029,1.491,s*HALF)
      }
    }
  }
}

// The white transverse ribs and deep, dark painted track girders read
// differently. Keep an uninterrupted sightline along the yellow edge.
export function localRibs(ctx:BayContext){
  const {b,deck:{inward:s,a,z,left,right},openings,y}=ctx
  const near=s>0?left+.974:right-.974,far=s>0?right:left
  const x=(near+far)/2,w=Math.abs(far-near)
  for(let d=a+.762;d<z;d+=1.524){
    if(openings.some(o=>d>o.a-.769&&d<o.z+.769&&o.r>left&&o.l<right))continue
    b.box('base',d,x,y-.11,w,.041,1.523,0xe6e0d0)
    b.box('base',d,x,y-.18,w,.126,.187,0xe1dac7)
  }
}

export function localFurniture(ctx:BayContext){
  const {b,id,deck,f,north,blocks}=ctx
  const {inward:s}=deck
  const x=(s>0?deck.right:deck.left)-s*.571
  const add=(v:number,radius:number,type:string)=>{
    const d=deck.d+v*north
    if(ctx.openings.some(o=>d+radius>o.a-1.56&&d-radius<o.z+1.56&&x>o.l-.91&&x<o.r+.91))return
    if(type==='seat'){
      woodBench(b,d,x,f,s)
      registerSeats(b,d,x,s)
    }else if(type==='bin')litterBin(b,d,x,f)
    else return platformHelpPoint(ctx,d)
    blocks.push({a:d-radius,z:d+radius,l:x-.354,r:x+.354})
  }
  const hp=id==='A46'?[-92.71,-36.576,17.526,57.91]:
    id==='A43'?[-80.01,0,80.01]:id==='A49'?[-81.534,0,68.58]:
    id==='A50'?[-62.484,7.62,64.008]:id==='A47'?[-65.532,14.478,65.532]:[-64.008,19.812,64.008]
  for(const v of hp)add(v,.21,'call')
  if(id==='A46'){
    if(deck.level)add(-53.34,1.28,'seat')
    for(const v of [-10.668,50.292,91.44])add(v,1.28,'seat')
    for(const v of [-5.334,65.532])add(v,.288,'bin')
    return
  }
  for(const v of [-49.53,id==='A52'?-32.004:-21.336,26.67,51.816])add(v,1.28,'seat')
  for(const v of [-72.39,37.338])add(v,.288,'bin')
}
