import {circleTile} from './columbus-tile.ts'
import {franklinTile} from './botanic-tiles.ts'
import {easternWall} from './eastern-tiles.ts'
import {nostrandWall} from './nostrand-tiles.ts'
import {verdiWall} from './verdi-finish.ts'
import {lincolnWall} from './lincoln-tile.ts'
import {pelhamWall} from './pelham-tiles.ts'
import {melroseWall} from './wpr-universe.ts'
import {mainStreetTile} from './main-street-tile.ts'
import {heraldWall} from './herald-tile.ts'
import {huntersWall} from './hunters-tile.ts'
import {vernonWall} from './vernon-tile.ts'
import {fortWall} from './fort-washington-tile.ts'
import {broadwayWall} from './broadway-96-tile.ts'
import {localWall,tileBreaks} from './broadway-local-tile.ts'
import {northWall} from './broadway-local-north-tile.ts'
import {heightsWall} from './broadway-local-heights-tile.ts'
import {hoytWall} from './hoyt-platform.ts'
import {dumboWall} from './dumbo-tiles.ts'
import {nevinsWall} from './nevins-tiles.ts'
import {williamWall} from './wall-street-tiles.ts'
import {chambersWall} from './chambers-irt-tiles.ts'
import {hoytIRTWall} from './hoyt-irt-tiles.ts'
import {hillside,hillsideWall} from './hillside-tile.ts'
import {regoFinish,regoWall} from './rego-tile.ts'
import {queensWall} from './queens-finish.ts'
import {pennWall} from './penn-tiles.ts'
import {lawrenceWall} from './jay-platform.ts'
import {bergenWall} from './bergen-local.ts'
import {fultonLocal,localWall as fultonLocalWall} from './fulton-local.ts'
import {expressFinish} from './fulton-islands.ts'
import {grantGlaze,grantMarker} from './liberty-grant.ts'
import {carrollWall} from './carroll-tile.ts'
import {slopeWall} from './slope-platform.ts'
import {windsorWall} from './windsor-platform.ts'
import {hamiltonWall} from './hamilton-tile.ts'
import {churchWall} from './church-platform.ts'
import {boroughWall} from './borough-tiles.ts'
import {wyckoffTile} from './wyckoff-tile.ts'
import {courtEly,crosstownTile} from './court-square-tile.ts'
import {hostosWall} from './hostos-finish.ts'
import {foldedSeats} from './river-slide.ts'
import {atlanticTile} from './atlantic-inlays.ts'
import {timesWall} from './times-platform.ts'
import {atlanticLines,eastOpening,westOpening} from './atlantic-plan.ts'
import {sasStation} from './atlas-sas-layout.ts'
import {sasWall} from './atlas-sas-surfaces.ts'
import {deepPlan} from './atlas-deep-layout.ts'
import {historicWall} from './atlas-deep-wall.ts'
import {fifthWall} from './atlas-fifth.ts'
import {sideRecesses} from './atlas-stack-wings.ts'
import {stackedCeramic} from './atlas-stack-ceramic.ts'
import {wilsonWall} from './atlas-wilson.ts'
import {yorkvilleWall} from './atlas-yorkville.ts'
import {alcoves,cityHall,fossil} from './atlas-inlays.ts'
import {atlasStops,type AtlasStop} from '../nyc-atlas.ts'
import {atlasPalette} from '../nyc-palette.ts'
import type {BayContext} from './nyc-bay.ts'
import {type Shade,HALF,tint} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import {ceramic} from './irt-surfaces.ts'
import {indLocalWall} from './ind-harlem-art.ts'
import {blockTile,ceramicName,isOld,legend,marker,monogram,ornament} from './atlas-tiles.ts'

const six=.1524,foot=.3048,panel=5*foot,ink=0x272727
const mod=(i:number,n:number)=>((i%n)+n)%n
const printed=new Set(['R26','R31','R32','R33','R34','R35','R39','R40','R42','R43'])
const second=new Set(['Q03','Q04','Q05','B08'])
const concrete=new Set(['F11','R29'])
const modern=new Set(['B04','B06','B10','G05','G06','G07','D17','D22','F01','138','142','420','726','901'])
const noAds=new Set(['A52','A53','A54','A05','A06','A21','F11','111','112','138','M21'])
const longWallNames=new Set(['R30','R45','M21','M23','D25','L14','L21','138','901'])

export function interiorStyle(stop:AtlasStop){
  const id=stop.gtfs
  if(printed.has(id))return 'blockwork'
  if(second.has(id))return 'stainless'
  if(concrete.has(id))return 'exposed'
  if(modern.has(id))return 'panels'
  if(stop.division==='IND')return 'ind'
  if(id==='111'||id==='112')return 'deep'
  if(isOld(stop))return 'classic'
  if(stop.line==='Canarsie')return 'canarsie'
  return 'dual'
}
export function bandRows(stop:AtlasStop){
  if(stop.gtfs==='D14')return 6
  if(stop.gtfs==='F25')return 3
  if(!stop.band)return 0
  return Number(stop.note?.match(/Chart height (\d+)/)?.[1]??(stop.gtfs==='A36'?3:2))
}

export type Wall=ReturnType<typeof faceTools>
function faceTools(ctx:BayContext,x:number,s:number,a:number,z:number){
  const stop=atlasStops[ctx.id]
  const {b,deck,f}=ctx
  const style=interiorStyle(stop)
  const track=deck.island||Math.min(Math.abs(x-deck.left),Math.abs(x-deck.right))>.061
  const illumination=(d:number)=>.84+.315*Math.cos(Math.PI*(d-deck.d)/4.572)**2
  const line=(lo:number,hi:number,color:number,depth=.012,key='base',pitch=1.829)=>{
    const edge=x+s*depth
    b.sweep(key,a,z,[[edge,f+lo],[edge,f+hi]],color,pitch,1.04,undefined,illumination)
  }
  const face=(key:string,d:number,h:number,w:number,height:number,depth=.029,color:Shade=0xffffff)=>
    b.face(key,d,x+s*depth,f+h,w,height,s*HALF,color)
  const box=(key:string,d:number,h:number,w:number,height:number,depth:number,color:Shade,offset=depth/2)=>
    b.box(key,d,x+s*offset,f+h,depth,height,w,color)
  const name=(d:number,h=1.82,w=2.816)=>{
    box('steel',d,h,w+.044,w/4.8+.048,.083,0x474846)
    box('rubber',d,h,w+.024,w/4.8+.022,.028,ink,.093)
    face(deck.panels.name,d,h,w,w/4.8,.113)
  }
  // The same logical bay receives each marker on both directions. Clipping
  // gate openings must never squeeze a station name into a half-length bay.
  const bays=(pitch:number,callback:(d:number,i:number,free:boolean,width:number)=>void)=>{
    for(let j=Math.floor((a-deck.d)/pitch);deck.d+j*pitch<z-.002;j++){
      const p=deck.d+j*pitch,l=Math.max(a,p),r=Math.min(z,p+pitch)
      const d=(l+r)/2,i=ctx.north>0?j:-1-j
      const blocked=ctx.openings.some(o=>o.l-.74<x&&o.r+.74>x&&o.a-2<d&&o.z+2>d)
      callback(d,i,!blocked&&r-l>=pitch-.005,r-l)
    }
  }
  return {ctx,x,s,a,z,track,style,stop,illumination,line,face,box,name,bays,...atlasPalette(stop)}
}

function backing(w:Wall){
  const {ctx:{b,f,y,id},x,s,a,z,track,style,line,illumination}=w
  if(track){
    // The lip of the wall stands behind the jointed diagonal safety stripe.
    b.sweep('liner',a,z,[[x,-.45,.19],[x,f-.26,.56],[x,f+.164,.79]],0x59514a,2.14,1)
    const cable=x+s*.105
    for(const h of [.338,.468,.605]){
      b.sweep('rubber',a,z,[[cable,h-.044],[cable+s*.064,h-.041],[cable+s*.064,h+.041],
        [cable,h+.046]],0x302e2c,1,1.27)
    }
  }
  if(style==='exposed'||track&&(id==='L20'||id==='F12')){
    b.sweep('liner',a,z,[[x,f,.4],[x,f+.83,.6],[x,f+2.42,.94],[x+s*.079,y,.53]],0x55514b,2.5,.86)
    for(const h of [.46,.613,.763,1.584,2.149,2.283,2.904]){
      const u=x+s*.147
      b.sweep('rubber',a,z,[[u,f+h-.059],[u+s*.088,f+h-.036],[u+s*.088,f+h+.031],[u,f+h+.06]],0x252324)
    }
    for(let d=a+.43;d<z;d+=panel){
      w.box('steel',d,1.672,.058,2.88,.046,0x625c54,.251)
    }
    return
  }
  const block=style==='blockwork'
  const modern=style==='panels',old=style==='classic',deep=style==='deep'
  const archer=id==='G05'||id==='G06'||id==='G07'
  const lower=track?six:old?.647:deep?1.78:.1524
  const h=modern||block?y-f:2.874
  const brick=id==='B04'||id==='G05'||id==='420'
  const large=block||id==='A55'||id==='A57'||archer||id==='726'||brick||id==='R27'||id==='F18'
  const key=id==='A57'?grantGlaze(b):id==='A15'?ceramic(b,'upright'):deep?ceramic(b,'brick'):large?porcelain(b,true):old?ceramic(b,'subway'):porcelain(b)
  const color=id==='A15'?0xd4b890:deep?0xe9c591:id==='G05'?0xcca778:id==='G06'?0xbab6ae:id==='G07'?0xcf652d:id==='B04'?0xb65f42:
    id==='420'?0xc04932:id==='F01'?0xe4d4bb:id==='A57'?0xc8ddc3:id==='A55'?0xf4ecd6:
    id==='M21'?(w.s*w.ctx.north>0?0xf8efdf:0xe6d7a2):0xfffcf3
  if(!track){
    const marble=['235','418','419','423','M21'].includes(id)
    const floor=deep||old?(marble?ceramic(b,'marble'):ceramic(b,'brick')):'cement'
    b.sweep(floor,a,z,[[x,f,.59],[x,f+lower,.95]],deep?0xbb6b48:old?0xefd8b9:0x837c72,1.829,1)
    if(deep||old)line(lower-.099,lower+.035,0xede2cd,.014,ceramic(b,'marble'))
  }
  const middle=(lower+h)*.5
  const repeat=id==='A57'||id==='A55'?3.048:brick?2.4384:large?4.8768:1.8288
  b.sweep(key,a,z,[[x,f+lower,.76],[x,f+middle,1.22],[x,f+h,.89]],color,repeat,
    1.01,undefined,illumination)
  if(f+h<y-.01){
    b.sweep('cement',a,z,[[x,f+h,.76],[x,y,.51]],deep?0xd5b28e:track?0x817a6e:0xb8ac98,2.236)
    for(const pos of track?[.126,.246,.333]:[.146]){
      const u=x+s*.084,h0=f+h+pos
      b.sweep('column',a,z,[[u,h0-.047],[u+s*.043,h0-.038],[u+s*.043,h0+.036],[u,h0+.046]],
        track?0x393a38:0x9d9382,1,1.41)
    }
  }
  if(!track)line(0,.057,0x39342f)
}

function poster(w:Wall,d:number,i:number){
  if(w.track||noAds.has(w.stop.gtfs))return
  for(const s of [-1,1]){
    const u=d+s*.751
    w.box('column',u,1.346,1.448,1.459,.084,0x2c2a28)
    w.box('steel',u,1.346,1.417,1.441,.025,0x807b72,.084)
    w.face('ad'+mod(i+s,4),u,1.346,1.374,1.393,.102,0xdddcd7)
  }
}

// A black frame on the earlier branch walls, inverse dark tablet and
// color frame along Queens Boulevard. The IND color chart distinguishes
// markers without trim, two- and three-row fields and later repairs.
function independent(w:Wall){
  if(indLocalWall(w))return
  const {stop,ctx:{b,id},track,line,face,name,bays,band,border}=w
  if((id==='A05'||id==='A06')&&!track){alcoves(w);return}
  if(id==='F12')return
  if(id==='F24')return slopeWall(w)
  if(id==='A48'||id==='A55')return expressFinish(w)
  if(id==='A57')return grantMarker(w)
  if(id==='F25')return windsorWall(w)
  if(id==='F26')return hamiltonWall(w)
  if(id==='F27')return churchWall(w)
  if(id==='A32'||id==='D20')line(.153,.484,0x343231,.017,porcelain(b))
  const rows=id==='A21'&&!track?0:bandRows(stop)
  const pitch=id==='D14'?.0762:id==='A21'?w.ctx.deck.level===1?.053975:.10795:six
  const under=id==='D18'?1.806:id==='A21'&&track?
    w.ctx.deck.level===1?2.36:1.962:track?2.072:2.338
  const height=rows*pitch
  if(rows){
    const surface=porcelain(b)
    const levels=id==='D18'?[under,2.584]:[under]
    for(const base of levels){
      const edge=id==='A21'?.0254:.052
      line(base-edge,base+height+edge,border,.012,surface,pitch*12)
      line(base,base+height,band,.019,surface,pitch*12)
    }
    if(id==='A41')line(under+height*.36,under+height*.64,0x20365b,.025,surface)
  }
  if(id==='A27'){timesWall(w);return}
  const table=!track
  const text=legend(stop)
  const width=Math.min(3.94,Math.max(1.91,.225*Math.max(...text.split('|').map(s=>s.length))+.539))
  const heightPlate=text.includes('|')?.776:.528
  bays(4.572,(d,i,free)=>{
    if(!free)return
    if(id==='D11'&&i===-7&&!track)return foldedSeats(w,d)
    const phase=mod(i,4)
    const tablet=table&&phase===0
    if(tablet){
      const mid=rows?text.includes('|')&&id==='G32'?under-.064:under-heightPlate/2-.173:2.027
      // A full name breaks through the band on paired-street tablets.
      face(ceramicName(b,stop),d,mid,width,heightPlate,.045)
    }else if(!track&&id==='A21'){
      const mode=mod(i,3)
      face(fossil(b,mode),d,1.274,mode===0?3.546:3.85,mode===0?1.776:1.426,.039)
      return
    }else if(!track&&phase===2)poster(w,d,i)
    else if(!track&&phase===3&&mod(i,12)===7&&!noAds.has(id))name(d,1.38,2.42)
    const value=marker(stop,i)
    if(id==='D14'&&mod(i,6)===2){
      face(blockTile(b,stop,'7TH AVENUE'),d,1.847,1.548,.17,.046)
      return
    }
    const h=tablet?(rows?under-heightPlate-.291:2.027-heightPlate/2-.148):(rows?under-.202:1.868)
    // Leave the bays over advertising clear of tiles at poster height.
    if(!track&&phase===2&&!noAds.has(id))return
    if(tablet&&!rows&&!['A10','A17','A21','A30'].includes(id))return
    if(tablet&&['A10','A17','A20','A22','A30','D09','F02','G10','G18','G28','G29'].includes(id)){
      const label='← '+value+' →'
      face(blockTile(b,stop,label),d,h,.146*label.length,.148,.051)
      return
    }
    const size=id==='G14'||id==='G21'?2*six:six
    const length=Math.min(2.59,Math.max(.3048,value.length*six))
    const light=id==='A31'||id==='A57'
    face(blockTile(b,stop,value,light),d,h,length,size,.057)
    if(id==='D18'&&track)face(blockTile(b,stop,value),d,2.38,length,.151,.046)
  })
}

function traditional(w:Wall){
  const {ctx:{b,id,f,y},stop,s,x,a,z,track,style,line,face,box,bays,band,border}=w
  const old=style==='classic',deep=style==='deep',can=style==='canarsie'
  const step=can?4.1148:4.572,under=deep?1.861:can?2.373:2.398
  const h=can?.47:deep?.41:.343
  const borderKey=ornament(b,stop)
  line(under-.048,under,border,.009)
  line(under+h,under+h+.06,old?band:border,.013)
  if(old||deep){
    line(under+h+.054,under+h+.129,0xe7c99b,.025)
    line(under+h+.129,under+h+.172,border,.041)
  }
  const bareNorth=id==='R41'||id==='R45'||id==='R44'
  bays(can?step:panel,(d,i,free,width)=>{
    const bare=bareNorth&&(d-w.ctx.deck.d)*w.ctx.north*(id==='R44'?-1:1)>62
    if(bare){
      box('liner',d,1.48,width,2.63,.062,0x484440)
      return
    }
    face(borderKey,d,under+h*.5,width+.007,h,.023,tint(0xffffff,.83+.116*Math.cos(33*i)))
    const pos=d-width*.5
    if(track&&pos>a+.028){
      const iron=0x4b4943
      box('column',pos,(y-f+.156)*.5,.123,y-f-.156,.113,iron)
      box('column',pos,y-f-.548,.168,.751,.16,iron)
      b.rod('column',b.coord(pos,x+s*.152,y-.731),b.coord(pos,x+s*.709,y-.198),.036,iron,.121)
    }
    if(!free||deep)return
    if(!can&&mod(i,3)!==1)return
    if(id==='123'&&i%2!==0)return
    const size=can?.467:old?.524:.429
    face(id==='R24'?cityHall(b):monogram(b,stop),d,under+h*.486,size,size,.055)
    if(old){
      for(const k of [-1,1]){
        const edge=x+s*.013,u=d+k*.649
        if(u-.055<=a||u+.055>=z)continue
        b.sweep(porcelain(b),u-.054,u+.054,[[edge,f+.67],[edge,f+under-.021]],band,1.8288)
        box('base',u,under-.076,.136,.152,.069,border)
      }
    }
  })
  if(track&&!longWallNames.has(id))return
  const text=legend(stop)
  bays(step,(d,i,free)=>{
    if(!free)return
    if(mod(i,4)===0){
      const width=Math.min(3.68,Math.max(2.17,text.length*.198))
      const height=text.includes('|')?.762:old?.659:.555
      face(ceramicName(b,stop),d,deep?under+h+height/2+.231:under-height/2-.198,width,height,.072)
    }else if(mod(i,4)===2)poster(w,d,i)
    else if(id==='R25'&&mod(i,8)===3)face(blockTile(b,stop,'HUDSON TUBES'),d,1.83,2.27,.209)
    else if(id==='416')face(blockTile(b,stop,'MOTT HAVEN'),d,1.84,1.96,.196)
  })
}

function panels(w:Wall){
  const {ctx:{id,b},stop,style,line,bays,box,face,name,band}=w
  const block=style==='blockwork'
  if(id==='B04'){
    line(2.446,2.534,0x3b3129);line(2.534,3.552,0x9f7746,.009,porcelain(b))
    line(1.823,2.446,0x614631,.014)
  }else if(id==='D22')line(1.728,2.254,band,.018)
  else if(id==='B10'){
    for(const h of [2.199,2.348])line(h,h+.116,0x5b5752,.017)
  }else if(id==='138')line(.074,.172,0x373838)
  else if(id==='G06'){
    // The lower ribbon sits on vertically jointed acoustic cladding.
    // It continues behind the backlit wall names and into the end bays.
    line(.055,3.607,0xbbb7ac,.022,'column')
    line(.418,.665,0x974338,.038)
    line(.671,.707,0xd9ab83,.031)
    for(let d=w.a+.133;d<w.z;d+=.616){
      box('column',d,1.821,.027,3.564,.033,0x484545,.036)
    }
  }else if(id==='G07'){
    line(.335,.591,0x994434);line(2.029,2.334,0xd58448)
  }
  bays(4.572,(d,i,free,width)=>{
    if(id==='726'){
      for(const k of [-1,1])box('steel',d+k*width*.468,1.823,.049,3.363,.037,0x595954)
      if(free&&mod(i,2)===1){
        box('paint',d,1.67,.932,.93,.061,0x727876)
        face(blockTile(b,stop,'34'),d,1.67,.868,.517,.076)
      }
      return
    }
    if(!free)return
    if(block&&mod(i,3)===0){
      const width=id==='R31'?2.54:1.968
      box('base',d,1.479,width+.075,2.732,.034,0x3d3a35)
      const x=w.x+w.s*.069
      b.sweep(porcelain(b,true),d-width/2,d+width/2,[[x,w.ctx.f+.137],[x,w.ctx.f+2.821]],band,4.8768)
      box('steel',d,2.276,width+.476,.476,.071,0x343435,.083)
      face(w.ctx.deck.panels.name,d,2.276,width+.447,.454,.129)
    }else if(id==='D22'&&mod(i,2)===0)face(blockTile(b,stop,'GRAND ST'),d,1.985,2.02,.283,.044)
    else if(!block&&mod(i,3)===1)name(d,1.978,2.93)
    else if(mod(i,3)===2)poster(w,d,i)
  })
}

export function atlasWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  if(z-a<.007)return
  if(ctx.id==='230')return williamWall(ctx,x,s,a,z)
  if(ctx.id==='137')return chambersWall(ctx,x,s,a,z)
  if(ctx.id==='A42')return hoytWall(ctx,x,s,a,z)
  if(ctx.id==='F20')return bergenWall(ctx,x,s,a,z)
  if(fultonLocal(ctx.id)||ctx.id==='A46')return fultonLocalWall(ctx,x,s,a,z)
  if(ctx.id==='F21')return carrollWall(ctx,x,s,a,z)
  if(ctx.id==='R29')return lawrenceWall(ctx,x,s,a,z)
  if(ctx.id==='235'){
    const line=atlanticLines.get(ctx.b)
    if(line){
      const north=ctx.north
      const cut=(x-line.axis.x)*north>0?eastOpening:westOpening
      const lo=ctx.deck.d+north*cut[north>0?0:1],hi=ctx.deck.d+north*cut[north>0?1:0]
      if(a<hi&&lo<z){
        atlasWall(ctx,x,s,a,Math.min(lo,z))
        atlasWall(ctx,x,s,Math.max(hi,a),z)
        return
      }
    }
  }
  if(ctx.id==='626'){
    const tileChange=ctx.deck.d-60.96*ctx.north
    if(a<tileChange&&z>tileChange){
      atlasWall(ctx,x,s,a,tileChange)
      atlasWall(ctx,x,s,tileChange,z)
      return
    }
  }
  if(sasStation(ctx.id))return sasWall(ctx,x,s,a,z)
  const wing=s===-ctx.deck.inward&&sideRecesses(ctx.b)?.find(q=>q.a<z&&q.z>a)
  if(wing){
    atlasWall(ctx,x,s,a,Math.min(z,wing.a))
    atlasWall(ctx,x,s,Math.max(a,wing.z),z)
    return
  }
  const deep=deepPlan(ctx.b)
  const shaft=deep?.lobby
  if(shaft&&shaft.side===-s&&shaft.a<z&&shaft.z>a){
    atlasWall(ctx,x,s,a,Math.min(z,shaft.a))
    atlasWall(ctx,x,s,Math.max(a,shaft.z),z)
    return
  }
  if(deep&&!ctx.id.startsWith('A'))return historicWall(ctx,x,s,a,z)
  if(ctx.id==='L20'&&ctx.deck.level===0&&ctx.station.st.nyc)return wilsonWall(ctx,x,s,a,z)
  for(const d of tileBreaks[ctx.id]??[]){
    const end=ctx.deck.d+ctx.north*d
    if(a<end&&end<z){
      atlasWall(ctx,x,s,a,end)
      atlasWall(ctx,x,s,end,z)
      return
    }
  }
  const w=faceTools(ctx,x,s,a,z)
  if(localWall(w)||northWall(w)||heightsWall(w))return
  if(hostosWall(w))return
  if(ctx.id==='L17')return wyckoffTile(w)
  if(ctx.id==='F09')return courtEly(w)
  if(boroughWall(w)||dumboWall(w))return
  if(ctx.id==='234')return nevinsWall(w)
  if(ctx.id==='233')return hoytIRTWall(w)
  if(ctx.id==='F12'&&!w.track)return fifthWall(ctx,x,s,a,z)
  if(ctx.id==='120')return broadwayWall(w)
  if(ctx.id==='123')return verdiWall(w)
  if(ctx.id==='124'||ctx.id==='126')return lincolnWall(w)
  if(ctx.id==='221')return melroseWall(w)
  if(pelhamWall(w))return
  if(ctx.id==='701')return mainStreetTile(w)
  if(ctx.id==='720')return huntersWall(w)
  if(ctx.id==='721')return vernonWall(w)
  backing(w)
  if(ctx.id==='D17')return heraldWall(w)
  if(ctx.id==='G22')return crosstownTile(w)
  if(ctx.id==='A09')return fortWall(w)
  if(ctx.id==='239')return franklinTile(w)
  if(ctx.id==='237'||ctx.id==='238')return easternWall(w)
  if(ctx.id==='236'||ctx.id==='241')return nostrandWall(w)
  if(ctx.id==='128'||ctx.id==='A28')return pennWall(w)
  if(hillside[ctx.id])return hillsideWall(w)
  if(regoFinish[ctx.id])return regoWall(w)
  if(ctx.id==='G08'||ctx.id==='F06'||ctx.id==='F07')return queensWall(w)
  if(ctx.id==='235'||ctx.id==='D24'){
    atlanticTile(w)
    if(ctx.id==='235')w.bays(4.572,(d,i,free)=>{
      if(free&&mod(i,8)===2)poster(w,d,i)
    })
    return
  }
  if(ctx.id==='127'||ctx.id==='725')return timesWall(w)
  if(ctx.id==='626')return yorkvilleWall(w)
  if(ctx.id==='125'||ctx.id==='A24')return circleTile(w)
  if(stackedCeramic(w))return
  if(w.track&&ctx.id==='L20')return
  switch(w.style){
    case 'ind':independent(w);break
    case 'exposed':break
    case 'panels':case 'blockwork':panels(w);break
    default:traditional(w)
  }
}
