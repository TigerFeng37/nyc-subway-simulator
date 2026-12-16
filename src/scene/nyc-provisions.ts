// Unfinished ways off a cut-and-cover box. These recesses have no
// service rail, opposite train, third rail or points. An opening can
// climb or descend independently of the through line alongside it.
import {advance,rampHeight,widening,type Opening} from '../nyc-provisions.ts'
import {HALF,random,tint,type Batch} from './geometry.ts'
import {bay,frameStyle,roofBeam} from './nyc-cut-cover.ts'
import {canvasMap} from './materials.ts'
import {tunnelFinish} from './nyc-tunnel-finish.ts'
import {ridgeSpans} from './bay-ridge-bridge.ts'

type Axis=(d:number)=>number
const pitch=bay*3,iron=0x4b4136,ochre=0x8c652e
function arrow(b:Batch){
  const key='worth-st-arrow'
  b.ownSign(key)
  if(b.kit.has(key))return key
  return b.kit.sign(key,canvasMap(288,72,p=>{
    p.fillStyle='#52473a';p.fillRect(0,0,288,72)
    p.fillStyle='#eadfc2';p.font='bold 37px Arial,sans-serif'
    p.fillText('WORTH ST',9,55,194)
    p.beginPath();p.moveTo(208,27);p.lineTo(255,27)
    p.lineTo(247,10);p.lineTo(282,37);p.lineTo(247,63);p.lineTo(255,44);p.lineTo(208,44)
    p.fill()
    const rng=random(499)
    for(let n=0;n<850;n++){p.fillStyle='#352d25aa';p.fillRect(rng()*288,rng()*72,1+rng()*5,1+rng()*2)}
  }),.28)
}

// Fill the wedge between the last section of the Broadway curve and
// the square end of the older Canal Street box. In this frame x=0 is
// the south wall and the axis points west along the unfinished line.
function canalEnd(b:Batch,p:Opening,x:number,roof:number){
  const f=b.frame(p.start),k=Math.sign(p.end-p.start)
  const dx=k*f.dx,dz=k*f.dz
  const foot=b.coord(p.end,x+p.side*p.width,0)
  const across=b.coord(p.end,x,0).sub(foot)
  const width=dx*across.z-dz*across.x,skew=-(dx*across.x+dz*across.z)
  const h=roof+.39,end=.763
  b.onRail(d=>({x:foot.x+d*dx,z:foot.z+d*dz,y:foot.y,dx,dz,yaw:Math.atan2(-dx,-dz),pitch:0}),()=>{
    for(const y of [-.39,roof]){
      b.ribbon(y<0?'bed':'liner',y<0?0x857461:0x665b4c,8,(t,j)=>{
        const d=j?end:-t*skew
        return [b.coord(d,t*width,y),t*width/1.72,d/1.72,.62]
      })
    }
    b.box('liner',end+.09,width*.5,h*.5-.39,width+.28,h+.1,.22,0x786f5d)
    b.box('cement',end*.5,-.094,h*.5-.39,.206,h+.09,end+.061,0x655c51)
    b.box('cement',(end-skew)/2,width+.087,h*.5-.39,.196,h+.091,end+skew+.068,0x554d41)
    b.box('column',.186,width/2,roof-.457,width,.743,.347,iron)
    b.box('steel',.189,width/2,roof-.851,width,.05,.565,0x6f6050)
    for(const x of [.13,width/2,width-.117]){
      b.box('column',0,x,h*.5-.412,.256,h,.144,iron)
      for(const s of [-1,1])b.box('column',s*.092,x,h*.5-.392,.045,h,.358,0x58493a)
      b.box('cement',0,x,-.078,.589,.618,.582,0x66523c)
    }
    // One narrow service walk under a run of old cables. The bulkhead
    // behind the two bays is continuous, with no rails through it.
    b.box('cement',-3.298,.459,-.197,.914,.376,8.009,0x82735b)
    for(let i=0;i<6;i++){
      const d=-i*1.41
      b.pole('column',d,.924,.477,.026,.989,0x675c4b)
    }
    for(const y of [.416,.958])b.pipe('column',-7.09,.063,.924,y,.026,0x6b5a47)
    for(const y of [3.123,3.241,3.367])b.pipe('rubber',-11,.747,.221,y,.054,0x37312d)
    b.box('column',-.239,width/2,2.891,.396,.126,.618,iron)
    b.pole('lamp',-.468,width/2,2.736,.071,.236,0xffdea1)
    b.face('tunnel-halo',-.55,width/2,2.736,1.63,1.41,0,0xffdeaf)
    b.face('tunnel-halo',-1.284,width/2,-.352,6.859,5.249,0,0xe1bd8e,-HALF)
    b.face('tunnel-halo',end-.045,width/2,2.258,width,4.808,0,0xc89765)
    for(let i=1;i<8;i++){
      const x=i*width/8
      b.box('grime',end-.049,x,1.982,.039,4.52,.032,0x665c50)
      b.box('steel',end-.085,x,.162,.178,1.085,.211,0x594639)
    }
    for(const x of [1.363,width-1.382]){
      b.pole('column',-.183,x,1.709,.034,4.105,iron)
      b.box('column',-.162,x,2.95,.461,.146,.269,0x685a47)
      b.box('lamp',-.216,x,2.833,.335,.086,.145,0xd8e7df)
      b.face('tunnel-halo',-.325,x,2.85,2.15,1.365,0,0xd8e9df)
      b.face('tunnel-halo',end-.059,x,2.757,2.839,3.891,0,0xc1c8be)
    }
  })
}

function bulkhead(b:Batch,p:Opening,d:number,x:number,roof:number,atEnd:boolean){
  if(p.work==='crosstown')return canalEnd(b,p,x,roof)
  const s=p.side,k=Math.sign(p.end-p.start)*(atEnd?1:-1)
  const h=roof+.41,y=rampHeight(p,d)-.39
  const width=p.width,mid=x+s*width*.5
  const work=p.work
  // Dark workroom returns and a concrete sill. No operable portals.
  b.box('liner',d,mid,y+h*.5,width+.13,h+.12,.231,0x594f42)
  for(const t of [.13,.88]){
    b.box('column',d-k*.119,x+s*width*t,y+h*.49,.193,h,.217,iron)
    b.box('cement',d-k*.129,x+s*width*t,y+.344,.437,.708,.399,0x584d41)
  }
  b.box('grime',d-k*.149,mid,y+.14,width,.31,.239,0x6f604c)
  if(work==='chrystie'||work==='nassau'){
    // A pair of severed bores behind a steel lintel, with runs of
    // cable and no service rails. Each opening retains a centre pier.
    const base=work==='nassau'?0x654738:0x525347
    b.box('column',d-k*.341,mid,y+h-.323,width,.625,.554,base)
    b.box('steel',d-k*.351,mid,y+h-.637,width,.081,.629,iron)
    b.box('cement',d-k*.447,mid,y+2.03,.519,4.36,.778,0x706458)
    for(const j of [-1,1]){
      const rail=mid+j*width*.25
      b.box('liner',d-k*.267,rail,y+1.968,width*.414,3.827,.147,0x211e1a)
      b.box('column',d-k*.466,mid+j*.316,y+1.974,.125,3.97,.812,base)
      for(let i=0;i<9;i++){
        const u=d-k*(.537+i*.317)
        b.box('cement',u,rail,y+.034,2.41,.065,.136,i%3?0x4a453c:0x736753)
      }
      for(const yp of [1.43,1.6,2.83])b.box('rubber',d-k*.367,rail,y+yp,width*.421,.095,.095,0x242222)
      b.box('column',d-k*.751,rail,y+3.72,.614,.116,.62,iron)
      if(j>0){
        b.box('lamp',d-k*.753,rail,y+3.638,.339,.051,.274,0xd18b41)
        b.face('reflection',d-k*.91,rail,y+3.624,2.98,2.07,k<0?Math.PI:0,0xf0ba79)
        b.face('reflection',d-k*1.389,rail,y+.069,3.17,5.09,0,0xb07741,-HALF)
      }
    }
    return
  }
  if(work==='jamaica'&&s*b.course.dir<0||work==='woodhaven'||work==='narrows'&&!atEnd||work==='queens-63'){
    b.box('column',d-k*.145,mid,y+1.35,1.33,2.39,.078,0x312d28)
    b.box('grime',d-k*.193,mid,y+1.318,1.11,2.29,.07,0x596059)
    b.box('steel',d-k*.242,mid-s*.428,y+1.25,.19,.046,.055,0x977845)
    for(let i=0;i<8;i++)b.box('column',d-k*.241,mid,y+.46+.058*i,.76,.038,.063,0x383935)
    for(const n of [-1,1])b.pole('column',d-k*.689,mid+n*.96,y+.64,.039,1.27,ochre)
    for(const v of [.74,1.265])b.box('column',d-k*.689,mid,y+v,2.01,.052,.052,ochre)
    b.box('lamp',d-k*.26,mid,y+2.726,.396,.072,.105,0xffcf8d)
    b.face('reflection',d-k*.31,mid,y+2.723,1.83,1.69,k<0?Math.PI:0,0xffc980)
  }else{
    // The unfinished ramps disappear below a transverse mass of concrete.
    const lintel=p.rise?3.45:2.994
    b.box('cement',d-k*.41,mid,y+(h+lintel)*.5,width,h-lintel+.02,.829,0x736b59)
    b.box('grime',d-k*.18,mid,y+1.647,width*.68,2.89,.102,p.rise?0x191919:0x4a4c43)
    for(let i=0;i<6;i++)
      b.box('column',d-k*.254,mid,y+.582+.488*i,width*.69,.041,.054,0x382f27)
  }
}

export function reservedWay(b:Batch,p:Opening,a:number,z:number,rail:Axis,wall:number,roof:number){
  const s=p.side,work=p.work,style=frameStyle(b.course.nearestScenery((a+z)/2).nyc!.id)
  const inner=(d:number)=>rail(d)+s*wall
  const outer=(d:number)=>inner(d)+s*widening(p,d)
  const height=(d:number)=>rampHeight(p,d)
  // Carry the base and soffit up or down with the unused approach.
  // Two vertical webs seal the changes in elevation to the live box.
  b.grade(height,()=>{
    const light=(d:number)=>(1.06-.24*advance(p,d))*(.86+.47*Math.cos((d-1.25)*Math.PI/7.5)**6)
    const width=(d:number)=>outer(d)-inner(d)
    for(const y of [-.39,roof]){
      b.sweep(y<0?'bed':'liner',a,z,[[0,y,.96],[1,y,.53]],y<0?0x857461:0x665b4c,1.72,.82,inner,light,
        (d,x)=>[x/1.72,d/1.72],width)
    }
    if(work==='bay-ridge')return
    const rear=tunnelFinish(b.kit,'wall')
    b.sweep(rear.key,a,z,[[0,-.44,.45],[0,.16,.62],[0,1.91],[0,2.93,1.08],[0,roof-.33,.6],[0,roof,.32]],
      0xada18d,rear.tile,.82,outer,light)
    for(const h of [.23,2.96,roof-.314])
      b.sweep('grime',a,z,[[0,h-.046],[-s*.087,h-.046],[-s*.087,h+.046],[0,h+.046]],0x604f3e,1.73,.82,outer)
    for(const h of [.691,.817,3.276,3.382])
      b.sweep('rubber',a,z,[[0,h-.061],[-s*.136,h],[0,h+.061]],0x383129,1,.8,outer)
  })
  if(work==='bay-ridge'){
    ridgeSpans(b,p,a,z,inner,roof)
    for(const d of [p.start,p.end])if(Math.abs(d-a)<.0001||Math.abs(d-z)<.0001)
      bulkhead(b,p,d,inner(d),roof,d===p.end)
    return
  }
  if(p.rise)for(const y of [-.39,roof])
    b.ribbon('liner',0x584e40,Math.ceil((z-a)/.82),(t,k)=>{
      const d=a+(z-a)*t,h=k*height(d)
      return [b.coord(d,inner(d),y+h),d/1.87,h/1.87]
    })
  // The cable bank continues through the opening on a high steel rack.
  for(const h of [3.446,3.556,3.671,3.783])
    b.sweep('rubber',a,z,[[-s*.046,h-.049],[-s*.151,h],[-s*.046,h+.049]],0x312e2d,.953,.89,inner)
  // The adjoining barrel vault springs below the flat bay roof.
  b.sweep('column',a,z,[[0,roof+.018],[0,roof-.497],[-s*.113,roof-.497]],iron,.87,.89,inner)
  // At ordinary walls these lamps and chains are fastened straight to
  // concrete. At open bays suspend them from the transverse members.
  for(let i=Math.ceil((a-1.25)/7.5);i*7.5+1.25<z-.00001;i++){
    if((i%2===0?-1:1)!==s)continue
    const d=i*7.5+1.25,x=inner(d)
    b.box('column',d,x-s*.052,(roof+2.52)/2,.073,roof-2.52,.105,iron)
    b.box('steel',d,x-s*.121,2.56,.239,.078,.21,0x685640)
    if(widening(p,d)>1.85){
      b.face('reflection',d,outer(d)-s*.171,2.45+height(d),5.384,3.71,-s*HALF,
        i%5===0?0xd6853a:0x637890)
    }
  }
  if(s>0)for(let i=Math.ceil((a-3.53)/60.96);i*60.96+3.53<z-.00001;i++){
    const d=i*60.96+3.53
    b.box('column',d,inner(d)-.048,(roof+1.65)/2,.087,roof-1.65,.109,iron)
  }
  for(const d of [p.start,p.end])if((d===p.end||work==='narrows')&&
    (Math.abs(d-a)<.0001||Math.abs(d-z)<.0001))bulkhead(b,p,d,inner(d),roof,d===p.end)
  const oldBridge=work==='chrystie'||work==='nassau'
  const step=work==='woodhaven'||work==='narrows'?bay*2:oldBridge||work==='crosstown'?bay:pitch
  for(let i=0;i*step+.61<p.z-p.a;i++){
    const d=p.start+Math.sign(p.end-p.start)*(i*step+.61)
    if(d<a||d>=z)continue
    const x=inner(d),u=outer(d),w=widening(p,d),y=height(d)
    const rng=random(29+i*373+work.charCodeAt(1)*143)
    const color=tint(iron,.7+.37*rng()),post=roof-.624
    b.box('column',d,x-s*.071,(roof+3.333)/2,.059,roof-3.333,.081,color)
    b.box('steel',d,x-s*.089,3.364,.256,.039,.141,0x725640)
    if(w<.438)continue
    roofBeam(b,d,roof+y,(x+u)/2,w+.149,style)
    b.box('column',d,u-s*.059,(roof-.69)/2+y,.184,roof-.092,.161,color)
    b.box('liner',d,u-s*.136,y+.17,.288,1.106,.472,0x625445)
    if(w>1.94){
      // A double row of columns carries the ceiling across the old split.
      const f=Math.min(y,0)-.394,r=Math.max(y,0)
      b.box('column',d,x,(post+r+f)/2,.194,post+r-f,.057,color)
      for(const k of [-1,1])b.box('column',d,x+.102*k,(post+r+f)/2,.026,post+r-f,.234,color)
      b.box('cement',d,x,f+.236,.462,.494,.501,0x74614e)
      b.box('column',d,x,roof-.475+r,.42,.473,.368,color)
      if(work==='worth-spur'&&i%7===3&&p.side*b.course.dir<0){
        b.box('grime',d,u-s*.117,1.58+y,.19,.517,1.49,0x60594b)
        b.face(arrow(b),d,u-s*.22,1.58+y,1.468,.482,-s*HALF)
      }
    }
    if(oldBridge&&w>4.82){
      const v=(x+u)*.5
      b.box('column',d,v,(roof-.751)/2,.211,roof+.039,.089,color)
      for(const k of [-1,1])b.box('column',d,v+.119*k,(roof-.751)/2,.042,roof+.039,.319,color)
      b.box('cement',d,v,-.064,.581,.644,.672,0x665448)
      b.box('steel',d,v,roof-.329,.532,.248,.571,color)
      if(i%4===2){
        b.box('paint',d,v,1.144,.284,.253,.378,0x955735)
        b.box('steel',d,v-s*.173,2.261,.136,.207,.444,iron)
        const lamp=i%8===2?0xf6af64:0xadc5d1
        b.box('lamp',d,v-s*.239,2.255,.067,.122,.357,lamp)
        b.face('reflection',d,v-s*.293,2.255,1.79,1.68,-s*HALF,lamp)
        b.face('reflection',d,v-s*.93,-.362,3.29,5.63,0,lamp,-HALF)
      }
    }
    // Rubble sits on bare concrete. Keep the full width free of live track.
    if(w>1)for(let j=0;j<(work==='woodhaven'?16:5);j++){
      const v=d+rng()*2.22-1.11
      if(v<p.a||v>=p.z)continue
      const dx=inner(v)+s*widening(p,v)*(.27+.58*rng())
      const scale=.06+rng()**3*.31
      b.box(j%4?'cement':'bed',v,dx,height(v)-.366,scale,scale*.35,scale*.76,
        j%3?0x837362:0x514336,rng()*3.1,.081,rng()*.37)
    }
  }
}
