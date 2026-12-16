import {huntersPier} from './hunters-tile.ts'
import {vernonColumn} from './vernon-tile.ts'
import {hillside} from './hillside-tile.ts'
import {regoPitch} from '../nyc-rego.ts'
import {queensColumn} from './queens-finish.ts'
import {hoytColumn} from './hoyt-platform.ts'
import {fultonLocal} from './fulton-local.ts'
import {houstonColumn,broadwayPatch} from './second-system.ts'
import {bergenCurtain,nostrandColumn} from './nostrand-tiles.ts'
import {deckLighting} from './eastern-light.ts'
import {fultonPosts} from './nevins-posts.ts'
import {lincolnDetails,lincolnCore} from './lincoln-tile.ts'
import {ironCore} from './broadway-local-tile.ts'
import {numberPier} from './broadway-local-north-tile.ts'
import {collegePost} from './broadway-local-fossils.ts'
import {indPosts} from './atlas-fifty-third.ts'
import {flushingSteel,hatch} from './times-platform.ts'
import {atlanticVaultLights} from './atlantic-inlays.ts'
import {PlaneGeometry} from 'three'
import {flushPanel,postPair} from './nyc-sign-placement.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {HALF,PI,tint} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {BayContext} from './nyc-bay.ts'
import {secondAvenue,sasStation} from './atlas-sas-layout.ts'
import {lightChannel,seats} from './atlas-sas-gallery.ts'
import {rooseveltLights} from './atlas-roosevelt.ts'
import {lexingtonDetails} from './atlas-lexington.ts'
import {wilsonDetails} from './atlas-wilson.ts'
import {deepPlan} from './atlas-deep-layout.ts'
import {deepDetails} from './atlas-deep-structure.ts'
import {blockTile,initial,isOld} from './atlas-tiles.ts'
import {vaultHeight,vaultRise,ceilingDetails} from './atlas-vault.ts'
import {jayColumn} from './jay-platform.ts'
import {slopeColumn} from './slope-platform.ts'
import {windsorColumn} from './windsor-platform.ts'
import {churchColumn} from './church-platform.ts'
export {atlasFloor} from './atlas-floor.ts'
export {atlasWall} from './atlas-wall.ts'
export {atlasSoffit} from './atlas-vault.ts'

const bronze=0x685439,steel=0x343638
const eaves=new Set(['R32','R33','R34','R35'])
const isolated=new Set(['A44','A47','A50','A52','A53','A54','B04','D22','L12','245'])
const tiled=new Set(['111','112','A55','A57','F25','M21','L14','L21','D24','110','113','117','118','119'])
const round=new Set(['R39','R40','R42','R43','420','627','902','418','419'])
// At the front of a tiled pier U runs vertically, just as on the returns.
// Reuse a crop of the square porcelain sheet. The full sheet is 1.83 m
// wide and wrapping it onto a half-metre support produces hairline stripes.
const pierFront=new PlaneGeometry()
const uv=pierFront.getAttribute('uv')
for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*1.606,uv.getX(i)/3)

const centerRow=new Set(['A07','A15','A31','L17'])

function iron(ctx:BayContext,d:number,x:number,width:number,old:boolean){
  const {b,f,y,id,plan}=ctx
  const h=y-f-.31,paint=plan.site.post
  const r=Math.min(width*.46,old?.152:.174)
  const split=id==='419'
  const base=split?f+1.22:f+h
  b.pole('column',d,x,(f+base)*.5,r,base-f,split?0x282e2b:paint)
  if(split)b.pole('column',d,x,(base+y-.31)*.5,r,y-.31-base,0xccc7b9)
  const collar=split?0xdcd2bc:paint
  for(const [u,delta,size] of [[.063,1.34,.126],[.164,1.2,.077],[.227,1.07,.062],
    [h-.329,1.09,.052],[h-.206,1.16,.161],[h-.093,1.32,.068]]){
    b.pole('column',d,x,f+u,Math.min(delta*r,width/2),size,u<.5?paint:collar)
  }
  b.box('column',d,x,f+h-.013,width+.07,.113,.5,collar)
  if(old)for(const k of [-1,1]){
    b.box('steel',d+k*.222,x,f+h-.061,.259,.035,.054,tint(collar,1.24))
  }
}

function pier(ctx:BayContext,d:number,x:number,width:number,inscribed:boolean){
  const {b,f,y,id}=ctx
  const extension=id==='M21'?vaultHeight(id,ctx.plan,d,x):0
  const high=y-.34+extension,material=porcelain(b),r=width/2
  b.box('cement',d,x,f+.167,width+.022,.334,width+.022,id==='M21'?0x987569:0x67625a)
  // Sweep each side separately. UV length is in metres instead of the
  // unit-cube coordinates that would squash 12 tiles into one pier.
  const shade=id==='A57'?0xb5d3ba:id==='M21'?0xe5d4b4:0xf1eee1
  const label=id==='A55'?'EUCLID':id==='A57'?'GRANT':id==='L14'?'MORGAN':id==='L21'?'BUSHWICK':initial(atlasStops[id])
  const vertical=id==='A55'||id==='A57'
  for(const k of [-1,1]){
    const u=x+k*r
    b.sweep(material,d-r,d+r,[[u,f+.309,.6],[u,f+1.3],[u,high,.86]],shade,1.829)
    const pieces=extension>0?2:1
    const section=(high-f-.309)/pieces
    for(let j=0;j<pieces;j++){
      b.place(pierFront,material,d+k*r,x,f+.309+(j+.5)*section,width,section,1,shade,k>0?PI:0)
    }
    if(!inscribed)continue
    if(vertical){
      let n=0
      for(const c of label)flushPanel(b,blockTile(b,atlasStops[id],c,true),d,x,f+2.22-.204*n++,.17,.189,k*(r+.012))
    }else if(['110','113','L14','L21'].includes(id)){
      flushPanel(b,blockTile(b,atlasStops[id],label,true),d,x,f+1.326,width*.923,.148,k*(r+.012))
    }
  }
  b.box('column',d,x,high-.072,width+.087,.146,width+.093,0xc5bba9)
  if(extension){
    b.box('column',d,x,high+.085,width+.167,.483,width+.167,0xd4c4aa)
    for(const v of [.29,.48])b.box('paint',d,x,y-v,width+.08,.072,width+.08,0xc2aa7e)
  }
  if(vertical){
    const tone=id==='A55'?0x806b91:0x336253
    b.box('paint',d,x,f+2.518,width+.029,.327,width+.029,tone)
    b.box('base',d,x,f+2.708,width+.034,.054,width+.034,0x302331)
  }
}

export function atlasColumn(ctx:BayContext,d:number,x:number,s:number,i:number,signedBay=i){
  const {b,id,deck,f,openings,blocks,y,plan}=ctx
  if(regoPitch[id])return queensColumn(ctx,d,x,signedBay,plan.site.post)
  const row=hillside[id]
  if((row&&!(id==='F04'&&(d-deck.d)*ctx.north>47))||id==='G08'||id==='F06'||id==='F07')
    return queensColumn(ctx,d,x,signedBay,row?.post)
  if(id==='A42')return hoytColumn(ctx,d,x,s,signedBay)
  if(fultonLocal(id))return true
  if(id==='F24')return slopeColumn(ctx,d,s,signedBay)
  if(id==='F25'||id==='F26')return windsorColumn(ctx,d,x,signedBay)
  if(id==='F27')return churchColumn(ctx,d,s,signedBay)
  if(id==='F14'&&houstonColumn(ctx,d,x,signedBay))return true
  if(id==='233'||id==='234')return fultonPosts(ctx,d,x,s,signedBay)
  if(id==='236'||id==='241')return nostrandColumn(ctx,d,x,s,signedBay)
  if(id==='701')return true // The two islands have separate steel and tiled column schedules.
  if(id==='720')return huntersPier(ctx,d,x)
  if(id==='721')return vernonColumn(ctx,d,x,signedBay)
  if(id==='R29'||id==='A41'&&!deck.uptown)return jayColumn(ctx,d,x,s,signedBay)
  const stop=atlasStops[id]
  if(!stop)return false
  const {left,right}=deck
  const north=(d-deck.d)*ctx.north
  const offset=Math.abs(north)
  const end=Math.min(d-deck.a,deck.z-d)
  const near=()=>openings.some(o=>o.l<right&&o.r>left&&d>o.a-5.2&&d<o.z+5.2)
  if((id==='111'||id==='112')&&vaultHeight(id,plan,d,x)>0)return true
  if(id==='A05'||id==='F12'||sasStation(id))return true
  if(['D14','621','626','250','248','249','232','128','A07','A10','A11','A14','A15','A16','A17','A28','A18','A19','A20','A21','A22'].includes(id)
    &&openings.some(q=>q.a<d+1.71&&q.z>d-1.71))return true
  if(isolated.has(id)&&!near()&&offset>5)return true
  if(eaves.has(id)&&north<51)return true
  if(id==='A46'&&ctx.station.st.nyc?.level==='lower')return true
  // The northbound platforms were built over a future trackway.
  if((id==='R42'||id==='R43')&&deck.uptown)return true
  if(id==='615'&&end>28||(id==='248'||id==='244')&&offset>38)return true
  const centered=deck.island&&(centerRow.has(id)||id==='613'&&end<26||id==='A55'&&end<24)
  if(centered){
    if(s<0||id==='A15'&&end<13)return true
    x=(left+right)/2
    if(openings.some(o=>d>o.a-.45&&d<o.z+.45&&x>o.l-.51&&x<o.r+.51))return true
  }
  const old=ironCore(id,north)??lincolnCore(id,north)??(id==='235'?!deck.island&&(!deck.uptown||north<38):id!=='423'&&isOld(stop)&&offset<51)
  const ceramic=tiled.has(id)||id==='M20'||id==='114'||id==='115'||id==='F15'&&deck.uptown||
    id==='A42'&&!deck.uptown||id==='G14'&&i%6===3||id==='F04'&&north>47
  const cast=old||round.has(id)&&!(near()&&id.startsWith('R'))||id==='302'&&north<33
  const boxed=/concrete|wide piers|large square/i.test(stop.column??'')||id==='R30'
  if(!centered&&!ceramic&&!cast&&!boxed){
    if(id==='A20'||id==='A22')b.box('paint',d,x,f+.117,.348,.237,.346,0xe5b333)
    return false
  }
  // Limit the cladding to the free edge envelope on narrow islands.
  // Keep a clear through lane behind Sutphin's wide northern piers.
  if(id==='F04')x-=s*.088
  const limit=Math.min(x-left,right-x)-.749
  const width=Math.min(id==='115'?.729:ceramic?.572:cast?.438:boxed?.492:.373,limit*2)
  if(width<.286)return centered
  // Keep the original glazed letters in the bays between enamel signs.
  const numbered=id==='113'||id==='114'||id==='115'||id==='117'||id==='118'||id==='119'
  if(id==='115')collegePost(ctx,d,x,width)
  else if(numbered)numberPier(ctx,d,x,width)
  else if(ceramic)pier(ctx,d,x,width,signedBay%2!==0)
  else if(cast)iron(ctx,d,x,width,old)
  else{
    const mid=id==='R30'?f+1.508:y-.29
    b.box('column',d,x,(mid+f)*.5,width,mid-f,width,plan.site.post)
    if(id==='R30')b.box('column',d,x,(y+mid-.28)*.5,width,y-mid-.28,width,0xd9cfb8)
    b.box('cement',d,x,f+.097,width+.035,.194,width+.035,steel)
    b.box('column',d,x,y-.331,width+.09,.16,width+.09,id==='R30'?0xd0c5ad:plan.site.post)
  }
  if(centered)b.box('column',d,x,y-.166,width,.333,width,plan.site.post)
  if(signedBay%2===0&&!numbered){
    const {pole,alternatePole}=deck.panels
    const key=signedBay%4===2&&alternatePole?alternatePole:pole
    const depth=cast&&!ceramic?2*Math.min(width*.46,old?.152:.174):width
    postPair(b,key,d,x,f+1.673,depth,Math.min(.337,width),.341)
  }
  b.face('shadow',d,x,f+.016,1.45,1.31,0,0xffffff,-HALF)
  blocks.push({a:d-width*.5-.035,z:d+width*.5+.035,l:x-width*.5-.023,r:x+width*.5+.023})
  return true
}

export function atlasDetails(ctx:BayContext){
  const {deck,b,y,id,openings}=ctx
  if(id==='235')return atlanticVaultLights(ctx)
  if(id==='236')return bergenCurtain(ctx)
  if(id==='241')deckLighting(ctx)
  if(id==='F11')return indPosts(ctx)
  const deep=deepPlan(b)
  if(deep){
    deepDetails(ctx,deep,(d,x)=>y+vaultHeight(id,ctx.plan,d,x))
    return
  }
  if(secondAvenue(id)){lightChannel(ctx);seats(ctx);return}
  if(id==='B08'){lexingtonDetails(ctx);return}
  if(id==='L20'&&ctx.station.st.nyc)return wilsonDetails(ctx)
  if(id==='F12')return
  if(id==='B06'){
    rooseveltLights(ctx,x=>ctx.y+vaultHeight(id,ctx.plan,deck.d,x))
    return
  }
  if(id==='A27')hatch(ctx)
  if(id==='G30')broadwayPatch(ctx)
  if(id==='725')flushingSteel(ctx)
  ceilingDetails(ctx)
  if(id==='124'||id==='126')return lincolnDetails(ctx)
  if(vaultRise(id)>0)return
  const {left,right,a,z}=deck
  // Additional transverse twin fixtures occur largely between IND island
  // post rows. Omit them in the stair bays and at shaft mouths.
  const ind=atlasStops[id].division==='IND'
  const wide=right-left>4.5
  if(!wide&&(!ind||!deck.island))return
  const width=Math.max(1.02,Math.min(right-left-2.69,2.85))
  const x=(left+right)*.5
  for(let d=a+1.43;d<z-.36;d+=ind?4.572:6.096){
    if(openings.some(o=>o.l<right&&o.r>left&&d>o.a-.54&&d<o.z+.54))continue
    b.box('column',d,x,y-.341,width+.137,.102,.23,0x534e44)
    for(const k of [-1,1]){
      b.box('steel',d,x+k*width*.331,y-.164,.037,.342,.029,steel)
      b.box('light',d+k*.048,x,y-.401,width,.039,.071,0xfdf9e9)
    }
    if(id==='D17'&&deck.uptown){
      b.box('steel',d,x+1.511,y-.505,.073,.622,.077,bronze)
      b.box('paint',d,x+1.516,y-.741,.423,.457,.109,0xb0362d)
    }
  }
}
