import {MeshStandardMaterial} from 'three'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {ceramic} from './irt-surfaces.ts'

const panel=1.524,black=0x2c2c2a,stile=0x3b3933,red=0xc62520
const mid=(a:number,z:number)=>(a+z)/2

// Avoid stretching a small ceramic sheet over a multi-storey partition.
// Each block covers a little over a metre on both axes.
export function tiledPartition(b:Batch,d:number,x:number,y:number,width:number,height:number,depth:number){
  const tile=ceramic(b,'upright')
  const nx=Math.max(1,Math.round(width/1.219)),ny=Math.max(1,Math.round(height/1.219))
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    b.box(tile,d,x+width*((i+.5)/nx-.5),y+height*((j+.5)/ny-.5),
      width/nx,height/ny,depth,0xf0eee8)
  }
}

// Original drawing of an early IRT terra cotta eagle, escutcheon and
// tile pier. The surviving pieces are viewed obliquely in the passages.
function pierSurface(b:Batch){
  const key='635-eagle'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(512,1024,(p,w,h)=>{
    const rng=random(1904)
    const box=(x:number,y:number,width:number,height:number,color:string)=>{
      p.fillStyle=color;p.fillRect(x,y,width,height)
    }
    box(0,0,w,h,'#b9af95')
    for(let j=0;j<18;j++)for(let i=-1;i<5;i++){
      const t=220+rng()*24
      box(114*i+j%2*57+1,j*57+1,112,55,'rgb('+t+','+(t-4)+','+(t-17)+')')
    }
    // Blue faience step border and a field of sand-coloured tesserae.
    for(const [u,color] of [[0,'#34495a'],[11,'#566f83'],[29,'#e6d7ae'],[43,'#796f4e'],[52,'#c9ad68']] as const){
      box(79+u,303+u,354-2*u,721-u,color)
      box(0,u,w,282-2*u,color)
      box(45+u,179,422-2*u,146-u*.5,color)
    }
    for(const x of [9,397]){
      box(x,885,106,98,'#566679')
      box(x+19,904,67,57,'#efdfb4')
      box(x+35,917,34,29,'#40566c')
    }
    p.fillStyle='#dbc582'
    for(let i=0;i<350;i++){
      p.fillRect(136+rng()*230,368+rng()*646,8,8)
    }
    for(let u=0;u<w;u+=8)for(let v=0;v<h;v+=8){
      if(v>326&&(u<79||u>432))continue
      box(u+1,v+1,7,7,rng()>.46?'#fdfad726':'#32251033')
      box(u,v,8,.95,'#30281c62');box(u,v,.95,8,'#30281c62')
    }
    const relief=(d:string,ink:string,outline='#6b4c34',line=5)=>{
      const path=new Path2D(d)
      p.fillStyle=ink;p.fill(path)
      p.lineWidth=line;p.strokeStyle=outline;p.stroke(path)
    }
    for(const side of [-1,1]){
      p.save();p.translate(256,0);p.scale(side,1)
      relief('M-14 128 Q52 95 88 119 Q130 143 171 67 Q208 113 179 172 L107 255 L42 249Z','#937046')
      for(let j=0;j<7;j++){
        p.save();p.translate(87+13*j,122-j*5);p.rotate(-.24+j*.072)
        relief('M0 2 Q19 8 10 91 L-10 113 Q-2 86 -12 45Z','#ac8354','#775032',3)
        relief('M0 14L3 27L0 76Z','#dec489','#d3bc7d',1)
        p.restore()
      }
      relief('M-5 175 L64 305 L37 341 L-5 328Z','#a5885e')
      p.restore()
    }
    relief('M211 157 Q234 124 223 98 Q194 104 199 84 L225 79 Q258 49 275 89 L304 166Z','#bda671')
    p.fillStyle='#403d30';p.beginPath();p.arc(237,88,4,0,7);p.fill()
    for(const [step,color] of [[0,'#e1cd8b'],[.08,'#57755d'],[.14,'#e8dc9e'],[.2,'#445673']] as const){
      p.save();p.translate(256,214);p.scale(1-step,1-step)
      relief('M-104 -90L0 -106L104 -90L95 31 Q91 72 0 100 Q-91 72 -95 31Z',color,'#6e5d37',3)
      p.restore()
    }
    p.font='bold 105px Georgia,serif';p.textAlign='center';p.textBaseline='middle'
    p.fillStyle='#efe6b9';p.fillText('14',256,202,137)
    for(let i=0;i<3700;i++){
      box(w*rng(),h*rng(),1+6*rng(),1+4*rng(),rng()>.53?'#40301b2f':'#faf2bf32')
    }
  })
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.38,
    bumpMap:map,bumpScale:.004,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.19}))
}

function nameTablet(b:Batch){
  const key='635-old-name'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(768,128,(p,w,h)=>{
    p.fillStyle='#292633';p.fillRect(0,0,w,h)
    p.fillStyle='#ece5d2';p.textAlign='center';p.textBaseline='middle'
    p.font='78px Georgia,serif';p.fillText('UNION SQUARE',w/2,h*.53,w-37)
    p.fillStyle='#cfb79857'
    for(let i=0;i<w;i+=8)p.fillRect(i,0,1,h)
    for(let i=0;i<h;i+=8)p.fillRect(0,i,w,1)
  })
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.38,
    emissiveMap:map,emissive:0xffffff,emissiveIntensity:.16}))
}

export function heritageTablet(b:Batch,d:number,x:number,s:number,f:number,width:number){
  const h=f+1.972
  b.box('base',d,x+s*.028,h,.059,width/6+.037,width+.052,0x8c7457)
  b.face(nameTablet(b),d,x+s*.064,h,width,width/6,s*HALF)
}

export function historicPier(b:Batch,d:number,x:number,s:number,f:number){
  const height=2.58,w=1.29
  b.box('base',d,x,f+1.31,.211,height+.04,w+.026,0x928068)
  b.face(pierSurface(b),d,x+s*.11,f+1.31,w,height,s*HALF)
  b.box(ceramic(b,'upright'),d,x-s*.105,f+1.31,.053,height,w,0xd8cebf)
  b.box('column',d,x,f+.048,.243,.096,w+.03,stile)
  for(const k of [-1,1])b.box('steel',d+k*.44,x,f+2.639,.079,.123,.057,stile)
  b.box('paint',d-s*.846,x,f+1.406,.264,2.812,.244,red)
  b.face('shadow',d,x,f+.008,1.13,2.05,0,0xffffff,-HALF)
}

// The black accordion grilles expose a narrow strip of the old downtown
// side platform. Cut-out diagonal lattice shares one draw across all bays.
function grille(b:Batch){
  const key='635-accordion-gate'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const map=canvasMap(384,768,(p,w,h)=>{
    const line=(u:number,v:number,x:number,y:number,thickness:number)=>{
      p.lineWidth=thickness
      p.beginPath();p.moveTo(u,v);p.lineTo(x,y);p.stroke()
    }
    for(const i of [0,1]){
      p.strokeStyle=i?'#68635a':'#242420'
      for(let j=0;j<=w;j+=48){
        line(j,0,j,h,i?2:8)
        for(let y=-96;y<h;y+=192){
          for(let v=y;v<y+192;v+=96){
            line(j,v,j+48,v+96,i?1:6)
            line(j+48,v,j,v+96,i?1:6)
          }
        }
      }
    }
    for(let j=0;j<=w;j+=48)for(let y=0;y<=h;y+=96){
      p.fillStyle='#9e978a';p.fillRect(j-3,y-3,6,5)
    }
  })
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.64,alphaTest:.42}))
}

function oldPlatform(b:Batch,a:number,z:number,x:number,s:number,f:number,y:number,window:boolean){
  const rear=x-s*1.39,d=mid(a,z)
  const span=b.coord(a,x,f).distanceTo(b.coord(z,x,f))
  b.sweep('bed',a,z,[[x,f+.09],[rear,f+.09]],0x675b45,1.77,.64)
  b.sweep('cement',a,z,[[rear,f+.08,.43],[rear,y-.19,.67],[x,y-.19]],0x62523e,1.32,.76)
  b.box('column',d,x-s*.68,y-.25,1.56,.15,.16,stile)
  if(window){
    // Narrow glazed peepholes in the full-height tiled partition. The
    // broad red edging is easiest to see from the opposite platform.
    const tile=ceramic(b,'upright')
    const wall=(lo:number,hi:number,low:number,top:number)=>
      b.sweep(tile,lo,hi,[[x,low],[x,top]],0xf1f0ec,1.219,.56)
    wall(a,d-.166,f-.045,y)
    wall(d+.166,z,f-.045,y)
    wall(d-.166,d+.166,f-.045,f+.454)
    wall(d-.166,d+.166,f+1.632,y)
    for(const k of [-1,1]){
      const t=d+k*panel/2
      b.box('cement',t,x-s*.649,f+1.61,1.465,3.174,.184,0x706353)
      b.box('paint',d+k*.172,x+s*.023,f+1.044,.104,1.342,.125,red)
      b.box('column',d+k*.107,x-s*.049,f+1.044,.115,1.217,.037,stile)
    }
    for(const h of [.433,1.655])b.box('paint',d,x+s*.029,f+h,.104,.121,.476,red)
    b.box('base',d,x-s*.643,y-.304,1.537,.638,span+.1,stile)
    // A cut through the rebuilt partition reveals tiled wall and pipes.
    b.sweep(ceramic(b,'subway'),a,z,[[rear+s*.019,f+.14],[rear+s*.019,f+2.97]],0xbab19d,1.219,.76)
    for(const t of [.14,.29,1.987,2.56])b.box('paint',d,rear+s*.055,f+t,.051,.088,span+.064,0x4b6071)
    b.box('paint',d,rear+s*.063,f+2.34,.071,.286,span+.036,0xb8a46e)
    for(const k of [-1,1])b.pole('column',d+k*.396,rear+s*.1,f+1.48,.038,2.78,0x666051)
    b.box('strip',d,x-s*.386,f+2.85,.067,.055,.534,0xffe7bd)
    b.face('glass',d,x,f+1.044,.225,1.123,s*HALF)
  }else{
    b.box('column',a,x-s*.758,f+1.704,.161,3.256,.233,black)
    b.box('rubber',d,rear+s*.203,f+1.27,.482,2.301,span*.862,black)
    b.face(grille(b),d,x+s*.039,mid(f+.19,y-.16),span+.021,y-f-.35,s*HALF)
  }
}

// Follow the track wall shown in MTA's Operation Track Sweep photographs.
// The warning band is continuous below the upright porcelain. A recessed
// side platform and black iron screen replace selected runs of tile.
export function lexingtonWall(b:Batch,a:number,z:number,x:number,s:number,f:number,y:number,uptown:boolean){
  const ledge=x+s*.71,dir=b.course.dir
  const rng=random(uptown?1958:1985)
  const warm=ceramic(b,'upright'),stripe=ceramic(b,'warning')
  const light=(d:number)=>.84+.48*Math.cos((d-a)*Math.PI/4.572)**2
  b.sweep('cement',a,z,[[ledge,-.4,.34],[ledge,f-.146,.71],[x,f]],0x716655,1.8,1)
  b.sweep('bed',a,z,[[ledge,f-.179],[ledge,f],[x,f]],0x827768,1.8,1)
  for(const h of [.22,.386,.526,.736]){
    const u=ledge+s*.015
    b.sweep('rubber',a,z,[[u,h-.041],[u+s*.047,h-.035],[u+s*.047,h+.031],[u,h+.042]],0x393431)
  }
  const n=Math.ceil((z-a)/panel)
  for(let i=0;i<n;i++){
    // Number bays from the north portal even when driving uptown.
    const j=dir>0?i:n-1-i
    const t=dir>0?a+panel*j:Math.max(a,z-panel*(j+1))
    const u=dir>0?Math.min(z,t+panel):z-panel*j,d=mid(t,u)
    const window=uptown&&j>=72&&j<=96&&j%4===1
    const gate=!uptown&&(j>=48&&j<=60||j>=72&&j<=78)
    if(gate||window)oldPlatform(b,t,u,x,s,f,y,window)
    else{
      const paint=tint(0xf2f1ec,.92+.112*rng())
      b.sweep(warm,t,u,[[x,f-.16,.43],[x,f+.29,.88],[x,f+1.61,1.24],[x,y,.53]],paint,1.219,.62,undefined,light)
    }
    if(window)continue
    if(gate||j%3===0||j%8<3){
      b.box('column',t,x+s*.051,f+1.744,.14,3.64,.089,gate?black:stile)
      b.box('steel',t,x+s*.108,y-.422,.21,.367,.182,black)
      b.box('column',t,x+s*.139,f+.511,.087,.138,.144,stile)
    }
    if(!gate&&j%5===1){
      b.pole('steel',d,x+s*.065,f+1.522,.021,2.961,stile)
      b.box('paint',d,x+s*.081,f+.763,.116,.266,.149,tint(stile,.9+rng()*.4))
      b.box('steel',d,x+s*.118,f+.592,.145,.078,.252,black)
      b.box('column',d-.243,x+s*.145,f+.704,.061,.066,.518,black)
    }
  }
  const base=x+s*.055
  b.sweep('base',a,z,[[base,f-.128],[base,f+.201]],black,.862,.64)
  b.sweep(stripe,a,z,[[base+s*.011,f-.019],[base+s*.011,f+.196]],0xfff9df,.287,.64,undefined,light)
  for(const h of [y-.198,y-.337,y-.46]){
    const u=x+s*.087
    b.sweep('column',a,z,[[u,h-.044],[u+s*.065,h-.042],[u+s*.065,h+.042],[u,h+.044]],black,1,.87)
  }
  for(let d=a+.317;d<z;d+=4.572){
    b.box('steel',d,ledge+s*.06,.52,.079,.61,.042,0x686157)
    b.box('steel',d,x+s*.165,y-.324,.065,.472,.062,0x4b4a41)
    b.box('column',d,x+s*.15,y-.142,.279,.307,.304,black)
  }
}
