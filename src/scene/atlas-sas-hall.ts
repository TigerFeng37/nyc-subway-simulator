import {HALF,PI,random,type Batch,type ProfilePoint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {center,rise,sharedPlan} from './atlas-sas-layout.ts'
import {brushed,finish,grille,panel} from './atlas-sas-surfaces.ts'
import {exitSign,plate} from './union-signs.ts'

const steel=0x858986
const metal=0xb7b6ad

// The art commissions are represented by original colour studies here.
// Small separate tiles and mounting joints remain visible at walking scale.
function art(b:Batch,id:string,variant:number){
  const blue=id==='Q05',portrait=id==='Q04'
  return plate(b,'atlas-sas-art-'+id+'-'+variant,blue?896:448,576,(p,w,h)=>{
    const rng=random(316+variant*5)
    if(blue){
      const sky=p.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#404b77');sky.addColorStop(.45,'#304b8b');sky.addColorStop(1,'#263c76')
      p.fillStyle=sky;p.fillRect(0,0,w,h)
      for(let i=0;i<34;i++){
        p.strokeStyle='rgba(155,205,245,'+rng()*.29+')'
        p.lineWidth=1.41
        p.beginPath();p.moveTo(0,h*(.31+.28*rng()))
        p.bezierCurveTo(w*.3,h*rng(),w*.6,h*rng(),w,h*.45);p.stroke()
      }
      for(let i=0;i<311;i++){
        const x=rng(),x0=x*w
        const y=h*(.67+.105*Math.sin(x*2*PI+variant*PI/2)+.95*(rng()-.5)*rng())
        const r=1+16*rng()**3
        p.save();p.translate(x0,y);p.rotate(rng()*PI)
        p.fillStyle=i%4?'#e5edf5':'#79b6d8'
        p.beginPath();p.moveTo(0,0);p.lineTo(r,-r*.35);p.lineTo(r*1.49,r*.68);p.lineTo(0,r*.461);p.fill()
        p.fillStyle='#53719d';p.fillRect(.41*r,.077*r,.67*r,.083*r)
        p.restore()
      }
      for(let i=0;i<7;i++){
        p.fillStyle='#0b132548';p.fillRect(i*w/6,0,2,h)
      }
    }else{
      const tones=['#955838','#643623','#b17046','#dca37d','#805746','#563627']
      const clothes=['#384e56','#52363e','#3a4947','#617381','#1d2a42','#71543b']
      const skin=tones[variant],jacket=clothes[variant],ink='#272329'
      p.fillStyle=portrait?['#226076','#657f8b','#355d68','#365968','#648789','#627479'][variant]:'#e6e2db'
      p.fillRect(0,0,w,h)
      const oval=(x:number,y:number,a:number,b:number,c:string)=>{
        p.fillStyle=c;p.beginPath();p.ellipse(x,y,a,b,0,0,2*PI);p.fill()
      }
      p.save();p.translate(w*.5,portrait?h*.442:h*.286)
      if(!portrait){
        p.scale(.35,.35)
        for(const k of [-1,1]){
          p.fillStyle=ink;p.fillRect(k*82-62,594,117,461)
          oval(k*91,1050,87,39,ink)
          oval(k*193,448,44,216,jacket)
          oval(k*196,658,38,52,skin)
        }
        oval(0,469,184,344,jacket)
      }else oval(0,366,271,189,jacket)
      const flip=variant%2?1:-1
      p.scale(flip,1)
      p.rotate((variant-2.5)*.056)
      oval(5,134,65,109,skin)
      oval(-74,-26,97,141,ink)
      oval(-5,-5,132,173,ink)
      oval(19,16,112,139,skin)
      oval(42,36,87,117,'#f3d1a034')
      oval(-87,25,27,48,skin)
      oval(-71,-62,57,114,ink)
      oval(-4,-102,113,58,ink)
      if(variant%3===0)for(let j=0;j<76;j++){
        const a=PI*(1+rng()),r=112+33*rng()
        oval(Math.cos(a)*r,Math.sin(a)*r-41,34,34,ink)
      }
      for(const k of [-1,1]){
        const x=53*k+45
        oval(x,-3,k>0?22:29,8,'#292426')
        oval(x+4,4,k>0?16:23,6,'#edd8bd')
        oval(x+10,4,6,6,'#1a2025')
        if(variant%2){
          p.strokeStyle='#231d1b';p.lineWidth=5
          p.beginPath();p.ellipse(x,4,41,33,0,0,2*PI);p.stroke()
        }
      }
      oval(55,45,21,27,'#eab29246');oval(62,55,15,5,'#603a35')
      oval(36,87,37,7,'#6e3832');oval(36,97,30,8,'#d68c6d7a')
      p.restore()
      for(let j=0;j<h;j+=5)for(let i=0;i<w;i+=5){
        p.fillStyle=rng()>.5?'#1916191b':'#fefadf17'
        p.fillRect(i,j,4.6,4.6)
      }
      p.fillStyle='#392f2d21'
      for(let i=0;i<5;i++)p.fillRect(0,h*i/4,w,2)
    }
  })
}

function hallWalls(ctx:BayContext,h:number,top:number){
  const {b,id,plan:{left,right,a,z},north,deck}=ctx
  const blue=id==='Q05'
  for(const s of [-1,1]){
    const x=s>0?left:right
    b.sweep(panel(b),a,z,[[x,h],[x,h+1.81],[x,h+3.06],[x,top]],0xeeeae2,3.048)
    b.sweep('base',a,z,[[x+s*.026,h],[x+s*.026,h+.169]],0x393735)
    b.sweep(brushed(b),a,z,[[x+s*.061,h+2.84],[x+s*.061,top],[x+s*.889,top],[x+s*.889,top-.287]],
      0x97968e,1.524)
    const lamp=x+s*.693
    b.sweep('strip',a,z,[[lamp-.107,top-.243],[lamp+.104,top-.243]],0xf1e6d4)
    for(let d=a+1.75;d<z-.9;d+=3.048){
      b.box(grille(b),d,x+s*.109,h+2.997,.11,.224,1.189,0x333436)
      b.box('steel',d,lamp,top-.24,.423,.101,.054,0x797669)
    }
    const n=blue?42:id==='Q04'?6:13
    const run=z-a-8.2
    for(let i=0;i<n;i++){
      const width=blue?run/n+.014:id==='Q04'?2.197:1.912
      const tall=blue?2.662:id==='Q04'?2.713:2.367
      const d=a+4.1+(i+.5)*run/n
      b.face(art(b,id,(i+(s>0?2:1))%(blue?4:6)),d,x+s*.071,h+.159+tall/2,width,tall,s*HALF)
    }
    for(const k of [-1,1]){
      const street=id==='Q05'?k>0?'96 Street':'94 Street':id==='Q04'?k>0?'86 Street':'83 Street':
        k>0?'72 Street':'69 Street'
      const d=deck.d+north*k*72.6
      b.box('column',d,x+s*.106,h+2.347,.119,.481,2.039,0x252625)
      b.face(exitSign(b,street+' & 2 Avenue'),d,x+s*.173,h+2.347,2.02,.454,s*HALF)
    }
  }
}

function gates(ctx:BayContext,h:number,crown:number){
  const {b,id,plan:{a,z,left:l,right:r},north}=ctx
  const mid=center(l,r),span=r-l
  for(const dir of [-1,1]){
    const k=north*dir,d=k>0?z:a,d0=d-k*3.41
    b.box('cement',d,mid,center(h,crown),span,crown-h+.31,.27,0xa59f94)
    b.box('column',d-k*.197,mid,h+1.587,7.64,3.175,.171,0x343232)
    for(let j=-3;j<=3;j++){
      const x=mid+j*1.034
      b.box('steel',d0,x,h+.511,.286,1.028,1.223,metal)
      b.box('rubber',d0,x,h+1.057,.284,.144,1.26,0x313535)
      b.box('paint',d0-k*.419,x,h+1.154,.213,.048,.24,0x18263e)
      b.box('glass',d-k*.285,x,h+1.59,.955,3.059,.054,0x94b9b0)
      b.box('column',d-k*.327,x+.485,h+1.626,.085,3.201,.059,0x848989)
      if(j>2)continue
      for(let i=0;i<3;i++)b.rod('steel',b.coord(d0,x+.15,h+.761),
        b.coord(d0+.19*Math.cos(i*2*PI/3),x+.804,h+.761+.164*Math.sin(i*2*PI/3)),.025,0xdce1df)
    }
    for(const s of [-1,1]){
      const edge=mid+s*3.258
      const width=span/2-3.26
      b.box('glass',d0,edge+s*width/2,h+1.493,width,2.981,.089,0xbbc9c0)
      for(let i=0;i<width;i+=1.217)b.box('steel',d0,edge+s*i,h+1.482,.075,2.981,.113,0x878c8f)
      b.box('steel',d0,edge+s*width/2,h+.168,width,.332,.194,0x6e7778)
      b.box('steel',d0,edge+s*width/2,h+2.953,width,.148,.113,0x9a9a96)
    }
    const street=id==='Q05'?dir>0?'96 Street':'94 Street':id==='Q04'?dir>0?'86 Street':'83 Street':
      dir>0?'72 Street':'69 Street'
    b.box('column',d0,mid,h+2.702,2.963,.622,.124,0x202224)
    b.face(exitSign(b,street+' & 2 Avenue'),d0-k*.077,mid,h+2.702,2.893,.601,k>0?0:PI)
    for(const s of [-1,1])b.box('steel',d0,mid+s*1.17,h+2.98+(crown-h-2.98)/2,.044,crown-h-2.98,.077,0x696965)
  }
}

export function concourse(ctx:BayContext){
  const {b,f,id,plan:{a,z,left:l,right:r}}=ctx
  const h=f+rise,mid=center(l,r),half=(r-l)*.5
  const shallow=id==='Q05'
  const spring=h+(shallow?3.417:3.69),lift=shallow?.426:1.956,top=spring+lift
  const shell=finish(b,'diffuser',512,384,(p,w,h)=>{
    p.fillStyle='#bab4ac';p.fillRect(0,0,w,h)
    const g=p.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#c7c1b9');g.addColorStop(.31,'#e5ded7');g.addColorStop(1,'#c1b6a9')
    p.fillStyle=g;p.fillRect(4,2,w-8,h-3)
    for(let i=0;i<w;i+=4){
      p.fillStyle='#4944381a';p.fillRect(i,0,1,h)
    }
  },.46,.086,.41)
  const count=shallow?12:26
  const profile:ProfilePoint[]=[]
  for(let i=0;i<=count;i++){
    const t=2*i/count-1
    profile.push([mid+half*t,spring+lift*(1-t*t),1-.227*t*t])
  }
  b.sweep(shell,a,z,profile,0xfff2e6,2.758,1.794)
  // Vault ribs and the cool glazed skirt of the central light spine.
  if(shallow){
    for(const side of [-1,1])for(const distance of [2.085,4.217,6.408]){
      const u=mid+side*distance,y=top-lift*(distance/half)**2
      b.sweep('column',a,z,[[u-.071,y],[u-.071,y-.13],[u+.071,y-.13],[u+.071,y]],0xc2b8aa)
    }
  }
  const fixture=top-.731
  for(let d=a;d<z;d+=3.048){
    for(let j=1;j<=count;j++){
      const [x,y]=profile[j-1],[u,v]=profile[j]
      b.rod('column',b.coord(d,x,y-.069),b.coord(d,u,v-.069),.137,0xc5b9a1,.241)
    }
    b.box('steel',d,mid,fixture+.184,2.172,.087,.081,steel)
    for(const s of [-1,1])b.rod('steel',b.coord(d,mid+s*.882,fixture+.182),b.coord(d,mid+s*1.051,top-.093),.025,metal)
  }
  b.sweep(brushed(b),a,z,[[mid-.381,fixture+.677],[mid-.381,fixture],[mid+.381,fixture],[mid+.381,fixture+.677]],metal,1.524)
  b.sweep('lamp',a,z,[[mid-.253,fixture-.038],[mid,fixture-.094],[mid+.253,fixture-.038]],0xfffdfa)
  for(const s of [-1,1]){
    b.sweep('glass',a,z,[[mid+s*.33,fixture],[mid+s*1.183,fixture+.274]],0xbedfe0)
    b.sweep('steel',a,z,[[mid+s*1.178,fixture+.303],[mid+s*1.178,fixture+.202]],0x5b5853)
  }
  hallWalls(ctx,h,spring)
  gates(ctx,h,top)
  for(const q of sharedPlan(b).lifts){
    const d=center(q.a,q.z),x=center(q.l,q.r)
    b.box('column',d,x,h+3.441,2.51,.157,2.598,steel)
    for(const s of [-1,1])b.box('steel',d,x+s*1.11,center(h+3.5,top),.121,Math.max(.1,top-h-3.5),.145,metal)
  }
}
