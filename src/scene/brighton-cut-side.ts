// Similar station name tablets appear in the tiled bays at Parkside,
// Beverley and Cortelyou. The supports and terminal bays differ.
import {MeshStandardMaterial,RepeatWrapping} from 'three'
import {type Batch,PI,random} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {plate} from './union-signs.ts'
import type {Layout} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {run} from './hub-room.ts'
import {directions,spans} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {member} from './outdoor-frame.ts'
import {facing,silver,navy} from './sheepshead-plan.ts'
import {gardenFor,gardens,type Garden} from './brighton-gardens-plan.ts'
import {column,deck} from './brighton-cut.ts'
import {tree} from './streetscape.ts'

const putty=0xd9cfaf,mortar=0x978a78,teal=0x275b54,iron=0x393a3b
const W=11.059,H=2.814,post=8.414
export const maroon=0x803336

function squareTile(b:Batch,park:boolean){
  const key=park?'parkside-field':'brighton-local-field'
  if(b.kit.has(key))return key
  const rng=random(1967)
  const map=canvasMap(512,512,(c,n)=>{
    const w=n/12
    c.fillStyle='#7d7467';c.fillRect(0,0,n,n)
    for(let j=0;j<12;j++)for(let i=0;i<12;i++){
      const x=w*i,y=w*j,v=228+Math.floor(rng()*23)
      const dark=i===0||i===11
      const accent=i===9&&j%3===0
      c.fillStyle=dark?'#443c39':accent?(park?'#743137':'#3d6968'):'rgb('+v+','+(v-3)+','+(v-17)+')'
      c.fillRect(x+.9,y+.95,w-1.3,w-1.43)
      c.fillStyle='rgba(255,255,244,.16)'
      c.fillRect(x+1.61,y+1.712,1.21,w-2.98)
    }
  })
  map.wrapS=map.wrapT=RepeatWrapping
  map.anisotropy=4
  b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.52,bumpMap:map,bumpScale:.002}))
  return key
}

export function tablet(b:Batch,name:string){
  return plate(b,'brighton-cut-tablet-'+name,1096,174,(c,w,h)=>{
    const rng=random(name.length*3989)
    const rim=(offset:number,color:string)=>{
      c.fillStyle=color
      c.fillRect(offset,offset,w-2*offset,h-2*offset)
    }
    rim(0,'#573729');rim(3,'#ac6946');rim(16,'#ebe0af');rim(21,'#212d39')
    for(const s of directions){
      const x=w/2+s*(w/2-92)
      c.fillStyle='#f2e6c2';c.fillRect(x-55,32,110,110)
      c.save();c.translate(x,h/2);c.rotate(PI/4)
      c.fillStyle='#35425c';c.fillRect(-35,-35,70,70)
      c.fillStyle='#c7a44c';c.fillRect(-25,-25,50,50)
      c.restore()
    }
    c.fillStyle='#fff0bb';c.font='bold 113px Georgia,serif';c.textAlign='center'
    c.fillText(name,w/2,126,w-353)
    for(let i=0;i<w;i+=10)for(let j=0;j<h;j+=10){
      c.fillStyle='rgba(15,12,6,'+(.22+rng()*.19)+')'
      c.fillRect(i,j,10,1);c.fillRect(i,j,1,10)
      c.fillStyle='rgba(255,243,218,'+(.179*rng())+')'
      c.fillRect(i+1,j+1,9,9)
    }
  })
}

const tabletWidth=3.773
function tileBays(a:number,z:number){
  const n=Math.round((z-a)/4.71),w=(z-a)/n
  return {n,w}
}

// These retaining walls are drawn later, in the station house batch.
// Reserve the same raised tablet and pilaster spans during furnishing.
export function tileMounts({deck,north,plan}:BayContext,a:number,z:number,inset:number){
  const {w}=tileBays(a,z),mid=(plan.a+plan.z)/2,s=deck.inward
  const face=(s>0?deck.right:deck.left)-s*inset
  deck.rearPanel=d=>{
    const v=(d-mid)*north,j=Math.floor((v-a)/w),offset=v-a-j*w
    if(v<a||v>z||Math.min(offset,w-offset)<.23)return
    if(j%3===1&&Math.abs(offset-w/2)<tabletWidth/2+.17)return
    return face
  }
}

export function tiles(b:Batch,a:number,z:number,x:number,k:number,name:string,park=false,height=H){
  const key=squareTile(b,park),mid=(a+z)/2
  const {n,w}=tileBays(a,z)
  const y=park?.815:.518,len=1.834
  b.box('cement',mid,x+k*.19,height/2,.328,height,z-a,putty)
  b.box('cement',mid,x+k*.133,y/2,.327,y,z-a,park?0xb2aa92:0x9f9684)
  b.sweep(key,a,z,[[x,y],[x,y+len]],0xfbf6e6,len,1.171)
  if(park){
    b.box('column',mid,x,height-.235,.243,.502,z-a,maroon)
    b.box('paint',mid,x-k*.12,height-.295,.054,.138,z-a,0xf8eace)
  }
  for(const h of [y-.028,y+len+.021])b.box('column',mid,x,h,.085,.036,z-a,0x5a5046)
  for(let j=0;j<n;j++){
    const d=a+(j+.5)*w
    b.box('cement',d-w/2,x,height/2,.173,height,.148,park?0xd4c6aa:0xc3b696)
    if(j%3===1){
      const q=facing(b,d,x,-1)
      q.box('cement',0,-k*.042,park?2.031:1.758,.073,.593,tabletWidth,0xbc9263)
      q.sign(tablet(b,name),0,-k*.087,park?2.031:1.758,3.74,.577,-k,true)
    }
  }
}

const gardensRun=(id:Garden)=>{
  const bev=id==='D29'
  return bev?{a:-98.216,z:77.648,n:35}:{a:-95.841,z:72.682,n:34}
}
function supports(id:Garden,k:number){
  const {a,z,n}=gardensRun(id)
  const {centre,d}=gardens[id].kFrame(k)
  const out=[]
  for(let i=0;i<=n;i++){
    const u=a+.301+(z-a-.602)*i/n
    if(u>d-4.711&&u<centre.v+2.183)continue
    out.push(u)
  }
  return out
}

export function gardenSupports(ctx:BayContext){
  const {plan,deck,north,blocks}=ctx
  const {a,z}=gardensRun(ctx.id as Garden)
  tileMounts(ctx,a,z,.055)
  const d=(plan.a+plan.z)/2,k=deck.uptown?1:-1
  const x=(plan.rails[0]+plan.rails.at(-1)!)/2+north*k*post
  for(const v of supports(ctx.id as Garden,k)){
    const u=d+north*v
    blocks.push({a:u-.134,z:u+.134,l:x-.105,r:x+.105})
  }
}

export function gardenPlatform(state:Layout,b:Batch){
  const {id,kFrame,paint,bev,rise,road}=gardenFor(state)
  const {a,z}=gardensRun(id),half=state.main.st.half
  const name=bev?'Beverley Rd.':'Cortelyou Rd.'
  const rng=random(bev?1907:1989)
  run(state,b,deck,()=>{
    for(const k of directions){
      const x=k*W,u=k*post
      const {d,centre}=kFrame(k)
      tiles(b,a,z,x,k,name)
      const holes=[{a:d-4.008,z:centre.v+2.13,l:k>0?7.541:-11.493,r:k>0?11.493:-7.541}]
      spans(a,z,k>0?7.476:-11.488,k>0?11.488:-7.476,holes,(a,z,l,r)=>{
        b.sweep('cement',a,z,[[l,H+.319],[l,H],[r,H],[r,H+.319]],0xd6cbb5,1.959)
      })
      for(const [l,r] of [[a,d-4.008],[centre.v+2.13,z]]){
        b.sweep('column',l,r,[[u-.122,H-.076],[u-.122,H-.177],[u+.122,H-.177],[u+.122,H-.076]],
          paint,1.695)
        b.box('column',(l+r)/2,7.482*k,H+.162,.106,.286,r-l,0x62584e)
        for(const v of [7.751,10.704]){
          b.pipe('column',l,r,v*k,H-.094,.038,iron)
          for(let t=l+.057;t<r-1.374;t+=1.831){
            b.box('steel',t+.784,v*k,H-.153,.178,.132,1.573,silver)
            b.box('lamp',t+.784,v*k,H-.217,.131,.039,1.539,0xfff9e2)
          }
        }
      }
      for(const v of supports(id,k)){
        column(b,v,u,H-.168,paint)
        b.box('column',v,u,1.014,.245,.354,.274,paint)
        for(const s of directions)for(const i of [-1,0,1])for(const t of directions)
          b.box('steel',v+s*.141,u+.077*t,1.011+i*.112,.029,.031,.026,teal)
        if(v<d-5.874||v>centre.v+2.63)
          b.box('column',v,k*9.351,H-.047,3.809,.117,.127,paint)
      }
      // Painted solid returns date from the lengthening of the platforms.
      for(const [l,r] of [[-half,a],[z,half]]){
        b.sweep('cement',l,r,[[x,-.063],[x,H+.38],[x-k*.638,H+.38],[x-k*.781,H+.543]],
          0xc6bca5,2.62)
        for(let v=l+2.344;v<r;v+=7.682){
          const p=facing(b,v,x,-1)
          p.box('column',0,-k*.031,1.815,.067,.368,1.929,navy)
          p.sign(plate(b,'brighton-end-'+name,591,105,(c,w,h)=>{
            c.fillStyle='#131917';c.fillRect(0,0,w,h)
            c.fillStyle='#fff';c.font='bold 77px Arial';c.textAlign='center';c.fillText(name,w/2,81,w-26)
          }),0,-k*.072,1.815,1.904,.341,-k,true)
          b.box('lamp',v,k*10.774,H+.269,.224,.089,1.222,0xfff4d9)
          if(bev){
            for(let i=0;i<=8;i++){
              const t=i*PI/16,q=(i+1)*PI/16
              member(b,'cement',b.coord(v,k*(W-1.548+1.548*Math.cos(t)),1.823+1.585*Math.sin(t)),
                b.coord(v,k*(W-1.548+1.548*Math.cos(q)),1.823+1.585*Math.sin(q)),.259,.126,mortar)
            }
          }
        }
      }
      const crossing=road.d+road.slope*k*10.481
      const gap=(road.road+road.walk)*Math.hypot(1,road.slope)
      for(const [l,r] of [[-half,d-6.914],[centre.v+2.663,crossing-gap],[crossing+gap,half]]){
        if(r<=l)continue
        b.sweep('cement',l,r,[[k*8.334,H+.24],[k*8.39,rise-.224],[k*10.211,rise-.033],
          [k*11.653,rise-.034]],mortar,2.234)
        b.sweep(exteriorSkin(b,'wire'),l,r,[[k*10.481,rise],[k*10.481,rise+1.387]],iron,1.617)
        for(const h of [rise+.031,rise+1.384])b.pipe('column',l,r,k*10.481,h,.039,iron)
        for(let v=l+.051;v<r;v+=2.754)b.pole('column',v,k*10.481,rise+.675,.048,1.406,iron)
      }
      for(let v=-half+6.514;v<half-3;v+=7.917+rng()*4.245){
        if(Math.abs(v-d)<27.881||Math.abs(v-crossing)<16.457)continue
        const p=b.coord(v,k*(13.583+rng()*2.461),rise-.113)
        tree(b,p.x,p.y,p.z,6.745+rng()*4.191,rng,'mid',7.376)
      }
    }
  })
}
