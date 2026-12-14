import {registered} from './times-plan.ts'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import type {BayContext,Rect} from './nyc-bay.ts'
import {HALF,PI,tint} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'

const grey=0x696763,bay=4.572
const pearl=0xd9cbb3
const segments=80,rim=.927

// Four straight exterior edges, elliptical interior edge. The upper ring
// and the opening in the main slab share the same vertices in plan.
function balcony(){
  const p:number[]=[],uv:number[]=[],index:number[]=[]
  for(let j=0;j<=segments;j++){
    const angle=j*2*PI/segments
    const u=Math.sin(angle),v=Math.cos(angle)
    for(const r of [rim,1/Math.max(Math.abs(u),Math.abs(v))]){
      p.push(r*u,0,r*v)
      uv.push(2*r*u,3*r*v)
    }
    if(j){
      const n=j*2
      index.push(n-2,n-1,n,n,n-1,n+1)
    }
  }
  const shape=new BufferGeometry()
  shape.setAttribute('position',new Float32BufferAttribute(p,3))
  shape.setAttribute('uv',new Float32BufferAttribute(uv,2))
  shape.setIndex(index)
  shape.computeVertexNormals()
  return shape
}
const arc=balcony()

function guard(ctx:BayContext,cut:Rect,base:number,oval:boolean){
  const {b}=ctx
  const cx=(cut.l+cut.r)*.5,cd=(cut.a+cut.z)*.5
  const rx=(cut.r-cut.l)*.5,rd=(cut.z-cut.a)*.5
  const floor=base+.342,cap=base+3.47
  if(oval)b.place(arc,'cement',cd,cx,base,rx,1,rd,pearl)
  function point(i:number,h:number){
    const a=i*2*PI/segments,x=Math.cos(a),z=Math.sin(a)
    const k=oval?rim:1/Math.max(Math.abs(x),Math.abs(z))
    return b.coord(cd+rd*z*k,cx+rx*x*k,h)
  }
  for(let i=0;i<segments;i++){
    const bar=(h:number,r:number,c:number,width=0)=>
      b.rod('steel',point(i,h),point(i+1,h),r,c,width)
    bar(base+.165,.117,0x797869,.331)
    bar(floor,.044,0xb4b7b5,.094)
    bar(floor+1.119,.04,0xdddcd7)
    for(const h of [.247,.551,.864])bar(floor+h,.022,0xbfbdb5)
    if(i%2===0)b.rod('steel',point(i,floor),point(i,floor+1.086),.038,0xb9b8af)
    // A thin luminous lip catches the inner curve from platform level.
    if(oval)bar(base-.033,.022,0xe0c8a0,.096)
  }
  if(oval&&registered.has(b)){
    b.place(arc,'cement',cd,cx,floor,rx,1,rd,pearl)
    return
  }
  // A short upper room encloses the overlook. Its far wall, edge gates
  // and crossing lights are visible through the cut, even from the train.
  const span=rx+2.36,length=rd+2.56
  const a=cd-length,z=cd+length
  const tile=porcelain(b)
  for(const k of [-1,1]){
    const wall=cx+k*span
    b.sweep(tile,a,z,[[wall,base],[wall,cap]],0xe7ddc9,1.829)
    b.sweep('paint',a,z,[[wall-k*.012,cap-.56],[wall-k*.012,cap-.39]],oval?0x316064:0x994437)
    b.box('tile',cd+k*length,cx,(base+cap)/2,2*span,cap-base,.13,0xe0d9cc)
    b.box('cement',cd,cx+k*(rx+1.18),base+.15,2.37,.29,2*length,0x918b7b)
    b.box('cement',cd+k*(rd+1.28),cx,base+.15,2*rx,.29,2.57,0x918b7b)
    for(let d=a+1;d<z;d+=3.048){
      b.box('column',d,cx+k*(rx+1.24),(base+cap)/2,.284,cap-base,.257,0x435258)
      b.box('column',d,cx+k*(rx+1.24),cap-.177,.527,.358,.63,grey)
    }
  }
  b.sweep('cement',a,z,[[cx-span,cap],[cx+span,cap]],0xd4c9b2,2.2)
  for(let d=a+.9;d<z;d+=2.29){
    b.box('column',d,cx,cap-.082,span*2,.149,.116,grey)
    for(let k=-1;k<=1;k++){
      const x=cx+k*rx*.83
      b.box('column',d,x,cap-.207,2.722,.159,.221,0x68635a)
      b.box('lamp',d,x,cap-.288,2.649,.042,.164,0xf9f5df)
      b.face('reflection',d,x,cap-.323,2.741,.539,0,0xfffada,HALF)
    }
  }
}

function roofStrip(ctx:BayContext,holes:Rect[],base:number){
  const {b,plan:{a,z,left,right},id}=ctx
  // Keep a transverse row clear if ANY part of a shaft intersects it.
  const spans=(l:number,h:number,draw:(x:number,r:number)=>void)=>{
    const gaps=holes.filter(q=>q.a<h&&q.z>l).sort((u,v)=>u.l-v.l)
    let x=left
    for(const q of gaps){
      if(q.l>x)draw(x,q.l)
      x=Math.max(x,q.r)
    }
    if(x<right)draw(x,right)
  }
  const cuts=[a,z,...holes.flatMap(h=>[h.a,h.z])].sort((u,v)=>u-v)
  const lex=id==='R11'
  const light=(d:number)=>.83+.245*Math.cos(d*PI/bay)**2
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i]
    if(r-l<.005)continue
    spans(l,r,(x,u)=>b.sweep('cement',l,r,[[x,base],[u,base]],lex?0xd7c6a1:0xc9beae,2.49,1.18,undefined,light))
  }
  // Close the step up from a normal clearance at the two tunnels.
  for(const edge of [left,right]){
    b.sweep('liner',a,z,[[edge,ctx.y-.07,.67],[edge,base,.48]],0xb6ac9e,2)
  }
  for(const d of [a,z])b.box('cement',d,(left+right)*.5,(base+ctx.y)*.5,right-left,base-ctx.y,.1,0x938872)
  for(let d=a+.65,i=0;d<z;d+=1.524,i++){
    const main=i%3===0
    spans(d-.154,d+.154,(l,r)=>{
      const x=(l+r)*.5,w=r-l
      if(lex){
        if(!main)return
        b.box('cement',d,x,base-.036,w,.069,.1,0xbcab8b)
        return
      }
      b.box('column',d,x,base-.123,w,.246,main?.148:.082,0xbeb098)
      b.box('column',d,x,base-.239,w,.053,main?.374:.209,0xb8ad9e)
      if(main){
        b.box('column',d,x,base-.376,w,.245,.072,0x887f74)
        b.box('column',d,x,base-.502,w,.053,.258,0xa09686)
      }
    })
  }
}

// Lexington's arch sweeps up over the two running tracks and again between
// columns. The opening before the Third Avenue escalators is rectangular.
function casing(ctx:BayContext,view:Rect,base:number){
  const {b,deck:{left,right,a,z},plan,y}=ctx
  const center=(left+right)/2
  const skin=0xc3b294
  const cables=0x2c2c29
  for(const s of [-1,1]){
    const wall=s<0?plan.left:plan.right
    const u=(n:number)=>wall-s*n
    b.sweep('cement',a,z,[[wall,y-.69,.58],[u(.112),y-.381,.76],[u(.35),y-.062],
      [u(.903),y+.324],[u(1.641),base-.065],[u(2.032),base]],skin,2.22)
    const edge=s<0?left:right
    for(const h of [.09,.18,.269]){
      const v=edge-s*.482
      b.sweep('rubber',a,z,[[v,y-h+.043],[v-s*.06,y-h+.037],[v-s*.06,y-h-.037],[v,y-h-.043]],cables)
    }
    for(const [p,q] of [[Math.max(a,ctx.deck.d-56),view.a],[view.z,Math.min(z,ctx.deck.d+56)]]){
      const x=center+s*1.37
      b.sweep('cement',p,q,[[x,base-.021],[x+s*.209,base-.089],[x+s*.636,y+.06],
        [x+s*.98,y-.102],[x+s*1.39,y-.154]],skin,2.4)
      b.sweep('steel',p,q,[[x,base-.031],[x+s*.043,base-.047]],0x484037)
      b.sweep('column',p,q,[[x+s*.979,y-.103],[x+s*1.134,y-.165]],0x615847)
    }
  }
}

// 49 Street's backlit, sound-absorbing ceiling replaces the normal ceiling
// lining and the platform edge trough. Leave the exposed girder over track.
export function acoustic(ctx:BayContext){
  const {b,y,deck:{left,right,a,z,inward}}=ctx
  const wall=inward>0?right:left
  const v=(offset:number)=>wall-inward*offset
  const span=right-left,rim=.366,w=span-rim-.142
  const housing=v(rim+w/2),top=y-.298
  b.sweep('column',a,z,[[wall,y-.118],[wall,top-.077],[v(rim),top-.077],[v(rim),top]],0x413932)
  for(let i=0,d=a;d<z;d+=1.524,i++){
    const length=Math.min(z-d,1.524),mid=d+length*.5
    const tone=tint(i%17===4?0xffedae:0xfff5d9,.66+.16*Math.sin(i*1.087))
    b.box('light',mid,housing,top+.061,w,.086,length-.022,tone)
    b.box('column',d,housing,top+.008,w+.135,.137,.056,grey)
    b.box('steel',d,housing,top-.066,w+.127,.037,.101,0x766b5d)
    b.box('steel',d,v(span-.512),top-.114,.553,.054,.048,0x908776)
    b.box('steel',d,v(span-.898),top+.005,.039,.284,.036,0x84796d)
    if(i%2===0){
      b.pole('rubber',mid,v(.211),top-.084,.093,.035,0x171917)
      b.pole('strip',mid,v(.211),top-.103,.065,.014,0xe8e4ca)
    }
    if(i%5===2){
      b.box('light',mid,housing,top+.012,w*.22,.013,length-.019,tint(tone,.83))
      b.pole('steel',mid,v(.984),top+.01,.116,.034,0x6a6256)
    }
  }
  for(let i=0;i<4;i++){
    const x=v(span-.874+.125*i),r=.034
    b.sweep('steel',a,z,[[x-r,top],[x-r,top-.078],[x,top-.112],[x+r,top-.078],[x+r,top]],0x655d53)
  }
  b.sweep('column',a,z,[[v(span-.142),y-.071],[v(span-.142),top-.067],[v(span+.145),top-.067],
    [v(span+.145),y-.071]],0x292823)
}

export function bmtSoffit(ctx:BayContext){
  const {id,plan,north,deck,y}=ctx
  if(id!=='R11'&&id!=='R16')return false
  const times=id==='R16'
  const center=(plan.left+plan.right)*.5,d=deck.d+north*(times?74.51:63)
  const dx=times?7.89:3.45,dd=times?6.662:6.71
  const view={a:d-dd,z:d+dd,l:center-dx,r:center+dx}
  const base=y+(times?1.091:.587)
  roofStrip(ctx,[...ctx.openings.filter(o=>o.opening!=='down'),view],base)
  guard(ctx,view,base,times)
  if(!times)casing(ctx,view,base)
  return true
}
