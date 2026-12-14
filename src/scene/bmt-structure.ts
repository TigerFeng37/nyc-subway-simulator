import {arch,ceilingSpans} from './bmt-arch.ts'
export {arch,ceilingSpans}
import {midtownColumn,midtownDetails} from './bmt-midtown.ts'
import {MeshStandardMaterial} from 'three'
import type {BayContext} from './nyc-bay.ts'
import {type Batch,HALF,random,tint} from './geometry.ts'
import {canvasMap} from './materials.ts'

const pitch=1.524,iron=0x3d3a34
function scuff(b:Batch,n:number){
  const key='bmt-flaking-enamel-'+n
  b.ownSign(key)
  if(b.kit.has(key))return key
  const t=canvasMap(128,384,p=>{
    const rng=random(177161+n*33)
    // Group the exposed iron in small patches at the leading corners.
    for(let i=0;i<24;i++){
      const x=(rng()<.5?12:115)+21*(rng()-.5)
      const y=rng()**.48*374
      const size=rng()*8+2
      for(let j=0;j<14;j++){
        p.fillStyle=['#683924','#ae7351','#7f482e','#3c3532'][j%4]
        p.fillRect(x+rng()*size-size/2,y+rng()*size*1.65,rng()*4,rng()*6)
      }
    }
    for(let i=0;i<36;i++){
      p.fillStyle=i%2?'#b39775':'#583f31'
      p.fillRect(127*rng(),rng()*380,rng()*4,rng()*2)
    }
  })
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(t),roughness:.89,metalness:.08,alphaTest:.49}))
}

// Keep the plates, structural sections and walking envelope in the common
// column builder. Exposed rivet heads on the flanges and their angle irons
// distinguish the built-up BMT posts from the painted rolled sections.
export function bmtColumn(ctx:BayContext,d:number,x:number,s:number,i:number){
  const {b,f,y,id,plan}=ctx
  const sixth=id==='L02'||id==='L03',herald=id==='R17'
  const post=plan.site.post
  if(id>='R11'&&id<='R16')midtownColumn(ctx,d,x)
  if(!sixth&&!herald&&id!=='R11')return false
  for(const k of [-1,1]){
    const u=x+k*.17
    const shade=tint(post,1.08)
    for(const sign of [-1,1]){
      const at=d+sign*.106
      for(let n=0;n<11;n++){
        const h=f+.36+.246*n
        if(i%2===0&&Math.abs(h-f-1.65)<.205)continue
        b.rivet(at,u,h,shade,k<0?Math.PI:0,.021,.016)
      }
    }
    b.box('column',d,x+k*.194,y-.414,.038,.134,.456,post)
    b.box('column',d,x+k*.184,f+.208,.042,.063,.367,post)
    if(sixth){
      // Two rows on the recessed longitudinal web as well as the flange.
      for(const sign of [-1,1]){
        const v=x+sign*.096
        b.box('column',d+k*.039,v,f+1.649,.032,2.831,.072,post)
        for(let h=.36;h<2.96;h+=.216){
          if(Math.abs(h-1.65)>.223)b.rivet(d+k*.075,v,f+h,shade,k*HALF,.019,.016)
        }
      }
    }
  }
  const index=Math.round((d-ctx.deck.d)/4.572)*ctx.north
  if((index+2*s)%3===0)b.face(scuff(b,index%2?1:0),d,x+s*.175,f+.722,.313,.952,s*HALF)
  if(id==='L03')b.box('column',d,x,f+.104,.429,.208,.486,post)
  if(herald&&i%6===2){
    b.box('steel',d,x-s*.188,f+2.32,.054,.137,.11,0x515254)
    b.pole('steel',d,x-s*.188,(f+2.32+y)/2,.012,y-2.32-f,0xc7bdb5)
  }
  return false
}

function vault(ctx:BayContext){
  const {b,deck,y,id}=ctx
  const {a,z,left,right}=deck
  const herald=id==='R17',third=id==='L05',sixth=id==='L02',bridge=id==='Q01'
  const plaster=third?0xd6c7ab:herald?0xa69987:sixth?0xb6b0a0:bridge?0x494540:0xbcb4a2
  const trim=third?0xb4a891:herald?0x928476:sixth?0xada28c:bridge?0xa1947b:0x918c7f
  const spring=bridge?.03:third?.151:sixth?.072:herald?.144:.106
  // Match the phase of the continuous overhead frames, at five-foot pitch.
  for(let i=0,d=a+.65;d<z-.05;i++,d+=pitch){
    const end=Math.min(d+pitch,z)
    ceilingSpans(ctx,d,end,(l,r)=>{
      const mid=(d+end)/2
      b.place(arch,'cement',mid,(l+r)*.5,y-.044,r-l,spring,end-d,
        tint(plaster,.978+.087*Math.cos(i*17.49)))
      if(!sixth&&!bridge)return
      // Louver blades in the eastern service bays of the Sixth Avenue island.
      if(sixth&&(mid-deck.d)*ctx.north<-56){
        for(let j=1;j<10;j++){
          b.box('column',d+(end-d)*j/10,(l+r)*.5,y-.145,r-l,.08,.059,0xb6ad93)
        }
      }
    })
    ceilingSpans(ctx,d-.15,d+.15,(l,r)=>{
      const x=(l+r)*.5,w=r-l
      if(i%3){
        b.box('column',d,x,y-.145,w,.25,.057,trim)
        b.box('column',d,x,y-.255,w,.039,third?.248:.185,trim)
      }else{
        b.box('column',d,x,y-.274,w,.032,.272,trim)
      }
      if(third){
        // Splayed ends of the cream transverse ribs. They turn the corner
        // into the head of the mosaic directly above the platform wall.
        const s=-deck.inward,wall=s>0?left:right
        b.box('column',d,wall+s*.34,y-.32,.746,.142,.132,trim,0,0,s*.338)
      }
      if(sixth&&i%3===0){
        for(const side of [-1,1]){
          const edge=side<0?right:left
          const u=edge+side*ctx.plan.site.inset
          if(u<l+.35||u>r-.35)continue
          b.box('column',d,u,y-.293,.504,.075,.291,0x8e8069)
          for(const k of [-1,1])b.box('paint',d,u+k*.174,y-.348,.041,.043,.052,0xcab798)
        }
      }
    })
  }
}

// Fluorescent fixtures cross the passenger path at Herald Square and on
// the upper Canal platform. Keep both tubes and the hangers clear of the
// ascents and lifts, including the landing at either end.
export function crossLights(ctx:BayContext){
  const {deck,b,y,id}=ctx
  const {left,right,a,z,inward}=deck
  const center=(left+right)/2+inward*(deck.island?0:.54)
  const width=id==='R17'?2.81:id==='L03'?2.72:2.495
  const drop=id==='L03'?.286:0
  for(let i=0,d=a+1.412;d<z-.44;i++,d+=pitch*2){
    if(ctx.openings.some(q=>q.l<right&&q.r>left&&q.a-.58<d&&q.z+.58>d))continue
    const warm=Math.cos(i*71)>.62
    const tone=warm?0xffedc1:0xeaf2ff
    b.box('column',d,center,y-.36-drop,width+.13,.132,.237,0x504e46)
    for(const s of [-1,1]){
      b.box('steel',d,center+s*width*.374,y-.156-drop/2,.036,.305+drop,.036,iron)
      b.box('paint',d,center+s*width*.506,y-.42-drop,.045,.126,.228,0x786d62)
      b.box('lamp',d+s*.054,center,y-.43-drop,width,.052,.078,tone)
    }
    b.face('reflection',d,center,y-.47-drop,width,.64,0,tone,HALF)
  }
}

// Twin enclosures in green enamel beneath the girders on the 34 St
// platforms. Each contains six grilles and a stepped end cabinet.
function instrument(ctx:BayContext){
  const {b,f,deck,plan,north,y}=ctx
  const edge=deck.opposite?deck.left:deck.right
  const s=deck.opposite?1:-1
  const x=edge+s*(plan.site.inset+.292),h=f+2.389
  const d=deck.d-north*8.52
  const green=0x287866
  b.box('column',d,x,h,.236,.287,11.17,green)
  b.box('paint',d,x,h-.136,.254,.024,11.21,0x306956)
  for(const k of [-1,1]){
    b.box('column',d+k*5.57,x,h,.274,.307,.084,0x264e41)
    for(const offset of [.58,2.33,4.08]){
      const u=d+k*offset
      b.box('rubber',u,x+s*.122,h,.022,.211,.259,0x1c302b)
      for(let i=-2;i<=2;i++)b.box('paint',u,x+s*.141,h+.038*i,.026,.011,.246,0x286050)
      b.box('base',u+.46,x,h-.16,.112,.038,.076,0x1b2325)
      b.box('steel',u,x,(h+y)/2,.052,y-h,.05,0x4c6254)
      b.box('paint',u,x,h+.176,.253,.079,.088,green)
    }
  }
  b.box('paint',d+5.21,x,h+.33,.327,.8,.601,green)
  b.box('column',d+5.21,x+s*.171,h+.387,.034,.506,.512,0x205345)
}

// A two-leaf utility hatch lies flat in the grey paving at the quiet east
// end of the Sixth Avenue platform. Its corners are countersunk and bolted.
function hatch(ctx:BayContext){
  const {b,deck,f,north}=ctx
  const d=deck.d-70.34*north,x=(deck.left+deck.right)/2
  b.box('column',d,x,f+.004,2.193,.011,3.969,iron)
  for(const k of [-1,1]){
    b.box('bed',d,x+k*.533,f+.009,1.047,.011,3.9,0xb2a68d)
    b.box('base',d,x+k*1.076,f+.016,.037,.012,3.91,0x84817c)
    for(const s of [-1,1]){
      b.box('rubber',d+1.44*s,x+k*.191,f+.017,.061,.005,.203,iron)
      for(const u of [.947,.11])for(let m=0;m<6;m++){
        b.pole('steel',d+s*(.181+.332*m),x+k*u,f+.021,.023,.008,0x615e57)
      }
    }
  }
}

function northCurtain(ctx:BayContext){
  const {b,deck,north,blocks,f,y}=ctx
  const {left,right,inward}=deck
  const d=deck.d+north*89.95
  const x=inward>0?right:left,width=right-left-.974
  const c=x-inward*width/2
  // Visible from the passing express. The short return at the free end
  // stays behind the yellow line and clear of the last passenger doorway.
  b.box('cement',d,c,(f+y)/2,width,y-f,.132,0xbfb7a1)
  for(let j=0;j<5;j++)b.box('column',d,x-inward*(j+.38)*width/5,(f+y)/2,.071,y-f,.155,0x63645d)
  b.box('column',d+north*1.97,x-inward*width,f+.603,.063,1.2,4.08,0x4a5252)
  blocks.push({a:d-.119,z:d+.119,l:c-width/2,r:c+width/2})
  const u=x-inward*width
  blocks.push({a:Math.min(d,d+4*north),z:Math.max(d,d+4*north),l:u-.056,r:u+.056})
}

export function bmtDetails(ctx:BayContext){
  if(ctx.id!=='R11'&&ctx.id!=='R15'&&ctx.id!=='R16')vault(ctx)
  if(ctx.id>='R11'&&ctx.id<='R16')midtownDetails(ctx)
  if(ctx.id==='R23'||ctx.id==='R17')crossLights(ctx)
  if(ctx.id==='R17')instrument(ctx)
  if(ctx.id==='L02')hatch(ctx)
  if(ctx.id==='R18')northCurtain(ctx)
}
