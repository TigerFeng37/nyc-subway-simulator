import {midtownWall} from './bmt-midtown-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,PI,tint} from './geometry.ts'
import {direction,frieze,lettering,monogram,porcelain,tablet} from './bmt-ceramic.ts'
import {wallVignette} from './bmt-art.ts'
import {plate} from './union-signs.ts'

const course=.1524,iron=0x353536
const darkRed=0x77332d,bronze=0x69583d
const mod=(v:number,m:number)=>(v%m+m)%m

// The two Canal levels share colours but not the same pattern. The bridge
// platforms have long unbroken runs of wainscot and inset upper name panels.
// The local platforms include separate smaller tablets on the white field.
function coating(ctx:BayContext,a:number,z:number,x:number,s:number){
  const {b,id,f,y,deck}=ctx
  const canal=id==='Q01'||id==='R23',track=deck.island
  const tile=porcelain(b,id==='R22'),height=canal?4*course:track?0:course
  const glow=(d:number)=>.9+.36*Math.cos((d-deck.d)*PI/4.572)**2
  if(track){
    b.sweep('cement',a,z,[[x,-.42,.24],[x,f-.23,.47],[x,f,.62]],0x484640,2,1.1)
    b.sweep('base',a,z,[[x+s*.008,f-.04],[x+s*.008,f+.053]],0x282628)
  }else if(canal){
    b.sweep(tile,a,z,[[x,f,.52],[x,f+.22,.95],[x,f+height,1.21]],
      deck.uptown?0x216460:0x8c3b37,12*course,.96,undefined,glow)
  }else{
    b.sweep('cement',a,z,[[x,f,.48],[x,f+height]],id==='L05'?0x96908a:0xa59e8f,1.2,.94)
  }
  const trim=canal?y:f+(id[0]==='L'?2.889:2.782)
  b.sweep(tile,a,z,[[x,f+height,.69],[x,f+height+.305,.94],[x,f+1.63,1.22],[x,trim,.88]],
    track?0xf4eee1:0xfffcf3,12*course,.88,undefined,glow)
  if(trim<y)b.sweep('cement',a,z,[[x,trim,.78],[x,y,.52]],track?0x8d7b65:0xdbcfb2,1.68,.95,undefined,glow)
  if(id==='R22'){
    // The steel figures share a dark hairline in a single mortar joint.
    b.sweep('steel',a,z,[[x+s*.009,f+1.167],[x+s*.009,f+1.175]],0x6f675b)
  }
  if(track||canal||id==='L05')return
  // The short low dado is separate from the broad decorated cornice.
  const color=id==='R21'?0xac4c31:id==='R19'?0x9f824d:0x3e6450
  for(const [h,w,shade] of [[0,.076,color],[.076,.024,0x30334d]]){
    b.sweep(tile,a,z,[[x+s*.009,f+2*course+h],[x+s*.009,f+2*course+h+w]],shade,12*course,1)
  }
}

function trackPosts(ctx:BayContext,x:number,s:number,d:number,slot:number,pitch:number){
  const {b,f,y,id}=ctx
  const red=id==='R17'
  const tint=red?0x7b483a:0x292724
  const face=x+s*.077
  // Posts disappear behind the kick strip. The gusset at the head tapers
  // away from the trains and stops short of the fluorescent trough.
  b.box('column',d,face,(f+y)/2,.142,y-f,.084,tint)
  b.box('column',d,x+s*.152,(f+y)/2,.036,y-f,.16,tint)
  b.box('column',d,x+s*.159,y-.48,.067,.42,.241,tint)
  b.rod('column',b.coord(d,x+s*.127,y-.72),b.coord(d,x+s*.62,y-.218),.044,tint,.122)
  b.box('steel',d,x+s*.207,f+.11,.028,.22,.192,iron)
  if(red)b.face(lettering(b,'34'),d+pitch/2,x+s*.015,f+1.283,course,course,s*HALF)
  if(!red&&slot%17===1){
    b.box('steel',d,face+s*.11,f+.77,.13,.54,.36,0x5f594d)
    b.box('column',d,face+s*.182,f+.77,.02,.31,.31,0x232825)
    for(let j=-1;j<=1;j++)b.box('steel',d,face+s*.213,f+.77+j*.064,.036,.034,.235,0x6d6352)
  }
}

function posters(ctx:BayContext,x:number,s:number,d:number,slot:number){
  const {b,f}=ctx
  for(const k of [-1,1]){
    const at=d+.766*k
    b.box('column',at,x+s*.044,f+1.316,.087,1.473,1.474,0x202022)
    b.box('steel',at,x+s*.089,f+1.316,.021,1.437,1.436,0x99978c)
    b.face('ad'+mod(slot+k+1,4),at,x+s*.106,f+1.316,1.383,1.383,s*HALF,tint(0xffffff,.79))
    b.box('base',at,x+s*.117,f+2.023,.04,.033,1.44,iron)
  }
}

function maintenanceDoor(ctx:BayContext,x:number,s:number,d:number){
  const {b,f}=ctx
  b.box('column',d,x+s*.053,f+1.038,.106,2.075,1.024,0x514a40)
  b.box('paint',d,x+s*.106,f+1.009,.044,2.017,.933,0x969079)
  b.box('rubber',d,x+s*.134,f+.347,.015,.308,.672,0x2a292a)
  for(let i=0;i<7;i++)b.box('paint',d,x+s*.157,f+.228+.04*i,.034,.027,.672,0x746f62)
  b.box('rubber',d,x+s*.138,f+1.448,.018,.182,.371,0x383631)
  b.box('paint',d,x+s*.15,f+1.489,.018,.07,.34,0xa4432c)
  b.box('steel',d+s*.331,x+s*.161,f+.986,.11,.055,.158,0xc1c1b2)
}

// The Broadway guide records a newsstand on each side of 8 St by fare
// control. A closed concession gives the platform its shallow shuttered
// recess without claiming present-day opening hours or a particular tenant.
function newsstand(ctx:BayContext,x:number,s:number,d:number){
  const {b,f,blocks}=ctx
  const edge=x+s*.484
  b.box('column',d,x+s*.213,f+1.064,.427,2.128,3.144,0x575956)
  b.box('base',d,x+s*.417,f+.445,.104,.89,3.063,0x4c5252)
  b.box('steel',d,edge,f+.879,.162,.058,3.134,0xc0c1b8)
  b.box('rubber',d,x+s*.443,f+.129,.027,.258,3.058,0x262725)
  for(const k of [-1,1]){
    b.box('column',d+1.47*k,edge,f+1.038,.114,2.076,.122,0x4e5050)
    b.box('steel',d+1.47*k,edge+s*.069,f+1.038,.036,2.076,.064,0xafafa3)
    for(let j=0;j<3;j++){
      b.box('column',d+k*(.24+j*.45),edge,f+.52,.034,.534,.394,0x373c3d)
      b.box('steel',d+k*(.24+j*.45),edge+s*.026,f+.52,.026,.476,.367,0x939797)
    }
  }
  for(let j=0;j<17;j++){
    const h=f+.934+.052*j
    b.box('steel',d,x+s*.444,h,.039,.05,2.847,0xb6b4ac)
    b.box('base',d,x+s*.465,h+.017,.008,.009,2.848,0x757571)
  }
  b.box('column',d,edge,f+.951,.059,.059,.293,iron)
  b.box('steel',d,edge+s*.023,f+.917,.073,.113,.084,0xa4a38e)
  b.box('steel',d,x+s*.294,f+1.989,.596,.35,3.265,0xacab9e)
  const key=plate(b,'bmt-R21-newsstand',1024,112,(p,w,h)=>{
    p.fillStyle='#203943';p.fillRect(0,0,w,h)
    p.fillStyle='#cba064'
    for(const y of [41,56,71])for(const x of [26,w-228])p.fillRect(x,y,202,5)
    p.textAlign='center';p.textBaseline='middle';p.fillStyle='#eddfbc'
    p.font='bold 78px Helvetica,Arial,sans-serif';p.fillText('NEWSSTAND',w/2,h*.53,514)
  })
  b.face(key,d,x+s*.596,f+1.985,3.17,.29,s*HALF)
  const v=x+s*.602
  blocks.push({a:d-1.63,z:d+1.63,l:Math.min(x,v),r:Math.max(x,v)})
}

// Tile bays are indexed geographically, not from the start of the trip.
// A platform-level fare opening cuts through the grid without stretching
// a sign or changing the phase of the remaining panels past the opening.
export function bmtWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,id,north,deck,openings}=ctx
  const third=id==='L05',canarsie=third||id==='L02'
  const herald=id==='R17',canal=id==='Q01'||id==='R23'
  const pitch=canarsie?4.1148:4.572
  const h=canarsie?.47:canal?.367:.351
  const under=f+course*(canal?14:16)
  const color=herald?0x64483b:canarsie?0x766343:canal?0x566681:bronze
  if(id>='R11'&&id<='R16')return midtownWall(ctx,x,s,a,z,maintenanceDoor)
  const band=frieze(b,id)
  coating(ctx,a,z,x,s)
  for(const height of [under,under+h]){
    const u=x+s*.017
    b.sweep('base',a,z,[[u,height-.009],[u,height+.009]],color,1,1)
  }
  // A row of wires and brackets sits immediately above the raised band.
  // The restored local stations have a narrower painted service pipe.
  const pipes=deck.island?[.14,.239,.355]:canal?[.115,.206]:[.121]
  for(const off of pipes){
    const u=x+s*.081,cy=under+h+off,r=deck.island?.048:.033
    b.sweep('column',a,z,[[u,cy-r],[u+r*s,cy-r*.52],[u+r*s,cy+r*.57],[u,cy+r]],
      deck.island?0x353332:0x968f80)
  }
  for(let i=Math.floor((a-deck.d)/pitch);deck.d+i*pitch<z-.001;i++){
    const first=deck.d+i*pitch
    const d=first+pitch/2
    const slot=north>0?i:-1-i
    const l=Math.max(a,first),r=Math.min(z,first+pitch),w=r-l
    if(w<.001)continue
    const full=w>pitch-.001
    const face=(key:string,m:number,cy:number,width:number,height:number,depth=.031)=>
      b.face(key,m,x+s*depth,cy,width,height,s*HALF)
    const free=!openings.some(o=>o.l-.59<x&&o.r+.59>x&&d>o.a-2&&d<o.z+2)
    const tone=tint(0xffffff,.83+.125*Math.sin(slot*87.4))
    if(w>pitch*.61){
      b.face(band,(l+r)*.5,x+s*.016,under+h/2,w+.009,h,s*HALF,tone)
    }else{
      b.box('base',(l+r)/2,x+s*.007,under+h/2,.022,h,w,color)
      // On the last few tiles beside a gate only the field and border
      // return to the jamb. Never compress a number into this short space.
      if(w>.082){
        b.box('paint',(l+r)/2,x+s*.017,under+h/2,.012,h-.048,w-.044,canal?0x414c6c:0x314153)
        b.box('paint',(l+r)/2,x+s*.024,under+h/2,.011,h-.083,w-.071,canal?0x8bc4b7:0xbba267)
      }
    }
    if(full)b.box('steel',first,x+s*.133,under+h+.174,.046,.346,.047,iron)
    if(deck.island){
      for(let j=0;j<3;j++){
        const u=first+j*pitch/3
        if(u>=a&&u+pitch/3<z+.01)trackPosts(ctx,x,s,u,i*3+j,pitch/3)
      }
      if(herald&&full)face(monogram(b,id),d,under+.077,.51,.51)
      continue
    }
    if(id==='R21'&&slot===9&&d-l>1.67&&r-d>1.67){
      newsstand(ctx,x,s,d+north*.198)
      continue
    }
    if(!full)continue
    if(canal){
      if(mod(slot,4)===1&&id==='Q01'){
        face(tablet(b,id),d,under+h/2,2.97,.512,.039)
      }else face(monogram(b,id),d,under+h/2,.457,.457)
      if(!free)continue
      if(mod(slot,5)===3&&id==='R23')face(tablet(b,id),d,f+1.626,2.724,.459)
      if(mod(slot,13)===6)maintenanceDoor(ctx,x,s,d)
      continue
    }
    if(!free)continue
    const u=north*(d-deck.d)
    if(third){
      if(mod(slot,4)===0)face(tablet(b,id),d,f+13*course,17*course,4*course)
      else if(mod(slot,4)===2)posters(ctx,x,s,d,slot>>2)
      else if(mod(slot,4)===3&&u<50)face(direction(b,id,'TO STREET',s*north>0),d,f+1.92,1.55,.39)
      else if(mod(slot,9)===5)maintenanceDoor(ctx,x,s,d)
      continue
    }
    if(mod(slot,4)===0){
      const width=id==='R21'?3.08:id==='R22'?2.92:3.285
      const height=width*.225
      const py=under-height/2-course
      face(tablet(b,id),d,py,width,height)
      if(id==='R18'||id==='R21'){
        // Two mosaic straps tie these tablets to the frieze above them.
        for(const k of [-1,1]){
          const cx=d+k*width*.338
          b.box('paint',cx,x+s*.016,under-.074,.03,.17,.19,bronze)
          b.box('paint',cx,x+s*.034,under-.074,.012,.17,.088,id==='R21'?0x315451:0x344156)
        }
      }
    }else if(id==='R21'&&mod(slot,8)===1){
      face(lettering(b,'NEW YORK UNIVERSITY'),d,f+1.936,2.71,.368)
    }else if(id==='R21'&&u<-39&&mod(slot,4)===2){
      face(direction(b,id,'TO WAVERLY PL',s*north<0),d,f+1.859,1.79,.439)
    }else if(id==='R18'&&mod(slot,8)===6){
      face(direction(b,id,'TO 28TH STREET',s*north*(u+18)<0),d,f+1.914,1.97,.492)
    }else if(mod(slot,15)===7)maintenanceDoor(ctx,x,s,d)
    else wallVignette(ctx,x,s,d,slot)
  }
  if(deck.island){
    // Insulated cable ledge close to the rail.
    for(const h of [.37,.5,.63]){
      const u=x+s*.107
      b.sweep('rubber',a,z,[[u,h-.048],[u+s*.069,h-.039],[u+s*.069,h+.039],[u,h+.048]],iron)
    }
    return
  }
  // A pale rolled soffit follows the ramp at the east of the bridge line.
  if(id==='Q01'){
    const from=deck.d-north*49
    const l=north>0?a:Math.max(a,from),r=north>0?Math.min(z,from):z
    if(r-l>.4)b.sweep('cement',l,r,[[x,under+h+.06],[x+s*.18,y-.67],[x+s*.52,y-.348],
      [x+s*.88,y-.201],[x+s*1.43,y-.139]],0xddceae,1.72,.94)
  }
  // Keep an uninterrupted hand-finished line at wall/floor joints.
  b.sweep('base',a,z,[[x+s*.014,f],[x+s*.014,f+.055]],canal?darkRed:0x4a4643)
}
