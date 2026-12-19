// IND Rockaway crossings south of Howard Beach. North Channel has a fixed
// former swing span. The Beach Channel draw is in its rail traffic position.
import {DoubleSide,MeshStandardMaterial} from 'three'
import {smoothstep} from '../lines.ts'
import {type Span,streetHeight,waterLevel} from '../nyc-land.ts'
import {type Batch,PI,random,tint} from './geometry.ts'
import {openTrack} from './nyc-open.ts'
import {ballastBed,riprap} from './track-ballast.ts'
import {canvasMap} from './materials.ts'
import {saltGrass} from './understory.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {both,center,middle,pale,grey,black,beam,lattice,catwalk,railing,
  rhythm,beacon,warningBar} from './nyc-bridge-steel.ts'

const x=-1.93,concrete=0x9e9b8d,paint=0xa7c1c8,rust=0x725342

// Measured along the running line, rather than halfway along the trestle.
// NOAA Coast Pilot 2 ch 11 / USCG LNM 01, week 06 (see Bridges.md).
export const pivot=(p:Span,dir:number)=>center(p)+dir*(p.kind==='northChannel'?-48.64:3.27)

export function marshGrass(b:Batch){
  const key='bridge-reeds'
  if(b.kit.has(key))return key
  const map=canvasMap(512,224,(c,w,h)=>{
    const rng=random(381)
    for(let i=0;i<940;i++){
      const v=(.086+.828*rng())*w,u=(rng()-.39)*67
      const rise=Math.max(0,Math.sin(Math.PI*(v/w-.08)/.84))**.48
      const t=h*(.38+.62*rng())*(.69+.18*Math.sin(.042*v)+.061*Math.sin(.278*v))*rise
      c.strokeStyle=['#777644','#948d48','#6b773c','#82703c','#a49961'][i%5]
      c.lineWidth=1.1+rng()*2.1
      c.beginPath();c.moveTo(v,h);c.quadraticCurveTo(v-u*.05,h-t*.75,v+u,h-t);c.stroke()
      if(i%5===0){
        c.strokeStyle='#97834d';c.lineWidth=4.2
        c.beginPath();c.moveTo(v+u,h-t);c.lineTo(v+u*1.18,h-t-13);c.stroke()
      }
    }
  })
  return b.kit.set(key,new MeshStandardMaterial({map:b.kit.keep(map),roughness:.96,side:DoubleSide,alphaTest:.42,alphaToCoverage:true}))
}

function shoreRock(b:Batch,p:Span,a:number,z:number,s:number){
  const h=waterLevel(p.kind)-b.frame(middle(a,z)).y
  const rock=riprap(b.kit,waterLevel(p.kind))
  const u=x+s*6.166
  b.sweep('stone',a,z,[[u,-.48],[u+s*1.68,-.991],[u+s*3.915,h-.47,.46]],0x969087,1.173,2.49)
  b.sweep('cement',a,z,[[u+s*.113,-.679,.46],[u+s*.113,.146],[u+s*.081,.177],
    [u-s*.262,.177],[u-s*.294,.142],[u-s*.294,-.727,.43]],0x9b9a8c,1.716,1.82)
  rhythm(a,z,center(p),.839,(d,i)=>{
    const rng=random(9731+i*8917+17*s)
    const water=waterLevel(p.kind)-b.frame(d).y
    for(let j=0;j<4;j++){
      const v=(j+rng()*.923)*.247
      const y=-.538+(water+.4)*v
      const w=1.182+rng()*.856
      b.place(rock.shape,rock.key,d+.31*rng(),u+s*(v*3.77+.374),y,w,.599+rng()*1.144,1.362,
        tint(j===3?0x645f52:0x958774,.62+rng()*.57),rng()*PI,rng(),rng()*.83)
    }
    if(i%3===0)b.box('column',d,u,.019,.363,.388,.076,0x7b7665)
    if(i%4!==0)return
    const height=.612+.716*rng(),edge=6.761+rng()*1.312
    if(b.kit.has('cityWild')){
      saltGrass(b,d,x+s*edge,height*1.19,rng)
      return
    }
    b.box(marshGrass(b),d,x+s*edge,-.568+height*.379,.026,height,3.85,0xc9bd8c,(rng()-.5)*.5)
    if(rng()>.32)b.box(marshGrass(b),d-.289,x+s*(edge+.434),-.642+height*.404,
      .023,height*1.285,4.19,0xa7a971,(rng()-.5)*.673)
  })
}

function causeway(b:Batch,p:Span,a:number,z:number){
  const h=waterLevel(p.kind)-b.frame(middle(a,z)).y
  b.sweep('stone',a,z,[[x-6.132,h-.379],[x-6.132,-.567],[x-3.68,-.351],[x-.53,-.351,.72],
    [x+.53,-.351,.72],[x+3.68,-.351],[x+6.132,-.567],[x+6.132,h-.379]],0xa0988a,2.716,2.418)
  for(const lane of [0,-3.86])ballastBed(b,a,z,()=>lane)
  for(const s of both){
    shoreRock(b,p,a,z,s)
    const u=x+s*4.823
    b.sweep('cement',a,z,[[u-s*.372,-.468,.53],[u-s*.372,-.212],[u-s*.351,-.182],
      [u+s*.479,-.182],[u+s*.526,-.217],[u+s*.526,-.468,.49]],concrete,2.164,1.82)
    for(const y of [-.088,.025])b.sweep('rubber',a,z,[[u+s*.397,y-.045],
      [u+s*.397,y+.045],[u+s*.51,y+.045]],black)
    rhythm(a,z,center(p),2.298,(d,i)=>{
      b.box('steel',d,u+s*.444,-.114,.172,.451,.059,0x85888a)
      b.box('column',d,u+s*.348,-.156,.218,.057,.157,i%4?0x70675b:0x864931)
      b.box('steel',d,u+s*.283,-.114,.046,.047,.044,0x786e60)
      if(i%2===0)b.box('rubber',d,u-s*.017,-.182,.673,.009,.023,0x48433e)
    })
  }
  // Remains of earlier timber alignment, parallel to the live causeway.
  const west=b.course.dir
  rhythm(a,z,center(p),4.572,(d,i)=>{
    // Keep the old piles on the tidal reach. Farther inland the
    // alignment passes through the paved Howard Beach approach.
    if(p.kind==='northChannel'&&west*(d-(west===1?p.shore:p.farShore))< -501)return
    if(Math.sin(i*.176)<-.315)return
    const h=waterLevel(p.kind)-b.frame(d).y
    const rng=random(3281991+i*73)
    for(const u of [13.928,16.517,19.217]){
      if(rng()<.305)continue
      const height=.742+rng()*1.521
      b.pole('sleeper',d,x+west*u,h+height*.5-.486,.164,height,0x665d44)
      b.pole('sleeper',d,x+west*u,h-.239,.183,.608,0x3b4232)
    }
  })
}

// The swept stone bank has no end face of its own. Seat the steel spans
// on a transverse cap and retain the fill down past the waterline.
function abutment(b:Batch,p:Span,d:number,k:number){
  const bottom=waterLevel(p.kind)-b.frame(d).y-.64
  b.box('cement',d+k*.56,x,middle(bottom,-.43),12.38,-.43-bottom,1.16,concrete)
  b.box('cement',d+k*.18,x,-.679,12.61,.616,.914,0xb1ae9d)
  for(const s of both){
    b.box('cement',d+k*1.47,x+s*6.15,middle(bottom,.16),.394,.16-bottom,3.12,concrete)
    b.box('steel',d-k*.31,x+s*3.711,-1.311,1.424,.342,.779,grey)
  }
}

// Both the Far Rockaway and Rockaway Park legs leave the South Channel
// bridge on the Hammels viaduct, not a high bank of tidal riprap.
function hammels(b:Batch,a:number,z:number,shore:number){
  const c=b.course
  openTrack(b,a,z,()=>[0,-3.86])
  // Keep the marsh visible below the first bays. Widen the ground strip
  // to meet the regular 130 m street scene inland without paving the bay.
  const width=(d:number)=>8+57*smoothstep(0,220,(d-shore)*c.dir)
  b.grade(d=>streetHeight(c,d),()=>b.sweep(b.kit.has('grass')?'grass':'bed',a,z,
    [[-1.17,-5],[-1,-.15],[1,-.15],[1.17,-5]],b.kit.has('grass')?0xffffff:0x535f36,
    5.88,3.2,()=>x,undefined,(d,u)=>[(u-x)/5.88,(d-shore)/5.88],width))
}

function pier(b:Batch,p:Span,d:number){
  const h=waterLevel(p.kind)-b.frame(d).y
  b.box('cement',d,x,-1.617,10.972,.614,1.012,concrete)
  b.box('cement',d,x,-1.971,9.348,.214,.988,0x797564)
  const low=h-.794,top=-1.931
  for(const s of both){
    for(const u of [1.038,3.927]){
      const col=x+s*u
      b.pole('cement',d,col,middle(low,top),.381,top-low,0x878573)
      b.pole('cement',d,col,h+.117,.394,1.431,0x756856)
      b.pole('cement',d,col,h-.236,.406,.691,0x475349)
    }
    b.box('steel',d,x+s*3.699,-1.242,1.162,.236,.629,0x565749)
  }
}

function trestle(b:Batch,p:Span,a:number,z:number,mid:number,reach:number){
  const broad=p.kind==='broadChannel'
  const south=p.kind==='southChannel'
  const tall=south&&(middle(a,z)-mid)*b.course.dir>reach-.001
  const tone=broad?0x737667:paint
  for(const lane of [0,-3.86]){
    for(const k of both)beam(b,a,z,lane+k*.784,-.768,.337,.844,grey)
    if(broad)ballastBed(b,a,z,()=>lane)
  }
  for(const s of both){
    const u=x+s*4.081
    catwalk(b,a,z,u+.084*s,1.153,-.086,broad?rust:tone)
    beam(b,a,z,u+s*.506,-.652,.249,1.232,broad?rust:grey)
    if(!broad){
      b.sweep('column',a,z,[[u+s*.46,-.12],[u+s*.46,.228],[u+s*.613,.228],
        [u+s*.613,-.401]],tone,1,2.66)
      railing(b,p,a,z,u+s*.521,.117,1.178,tone,false,1.831)
      rhythm(a,z,center(p),1.831,d=>{
        b.box('column',d,u+s*.526,.641,.159,1.485,.124,tone)
        b.box('column',d,u+s*.526,.231,.203,.627,.189,tone)
      })
      if(tall){
        // Red and white striped sheeting on the Hammels approach.
        const w=u+s*.587
        b.sweep('column',a,z,[[w,.193],[w,1.143]],0xe1ded1,1,2.94)
        rhythm(a,z,center(p),.596,d=>b.box('paint',d,w,.667,.053,.992,.235,0xb74c40,0,.259))
      }
    }else railing(b,p,a,z,u+s*.521,-.061,1.127,0x836651)
  }
  rhythm(a,z,mid,3.048,(d,i)=>{
    b.box('column',d,x,-1.217,9.657,.279,.203,grey)
    if(i%5===0&&(broad||Math.abs(d-mid)>reach+5.26))pier(b,p,d)
  })
  if(broad)b.sweep('cement',a,z,[[x-4.541,-.351],[x+4.541,-.351],[x+4.541,-1.211],
    [x-4.541,-1.211],[x-4.541,-.351]],0x877b63)
}

function operatorHouse(b:Batch,d:number,y:number,c:number,north:boolean){
  const h=2.676,w=4.81,z=6.291
  const base=0x3f4e54,trim=north?pale:0xd6c698
  b.box('column',d,x,y,w+1.826,.328,z+1.589,c)
  b.box('column',d,x,y+h/2,w,h,z,trim)
  b.box('column',d,x,y+h,w+.637,.191,z+.526,base)
  for(const s of both){
    b.box('paint',d+s*z*.501,x,y+1.563,w-.212,1.222,.115,base)
    for(let i=-2;i<=2;i++)b.box('column',d+s*z*.516,x+i*.872,y+1.579,.061,1.344,.05,trim)
    b.box('paint',d,x+s*w*.501,y+1.573,.113,1.268,z-.296,base)
    for(let i=-3;i<=3;i++)b.box('column',d+i*.83,x+s*w*.517,y+1.579,.049,1.362,.065,trim)
    b.box('column',d+s*.601*z,x,y+.96,w+1.811,.055,.063,paint)
    for(let i=-3;i<=3;i++)b.box('column',d+s*.601*z,x+i*1.077,y+.51,.059,1.036,.061,paint)
    b.box(exteriorSkin(b,'tin'),d+s*1.57,x+s*.976,y+h+.449,1.133,.763,1.147,grey)
  }
  b.pole('column',d-.587,x-1.316,y+h+1.866,.051,3.933,grey)
  beacon(b,d-.587,x-1.316,y+h+3.878,true)
  b.box('steel',d-.587,x-1.316,y+h+3.337,1.269,.134,.059,grey)
}

function fenders(b:Batch,p:Span,d:number,radius:number){
  const water=waterLevel(p.kind)-b.frame(d).y
  const boxColor=0x75705b
  const height=-1.421-water+1.415
  if(radius>5){
    b.pole('cement',d,x,water-.894+height*.5,radius,height,boxColor)
    b.pole('cement',d,x,-1.397,radius+.108,.657,0xa2927a)
    b.pole('column',d,x,-.866,radius-.447,.417,0x554c3c)
  }else{
    b.box('cement',d,x,water-.914+height*.5,11.28,height,3.197,boxColor)
    b.box('cement',d,x,-1.375,11.339,.566,3.621,concrete)
  }
  // Long timber dolphins flank the channel, perpendicular to the line.
  const l=radius>5?23.16:15.75
  for(const s of both){
    for(let i=-6;i<=6;i++){
      const u=x+l*i/12,v=d+s*(radius+.173-.973*(i/6)**4)
      b.pole('sleeper',v,u,water+.337,.412,4.477,0x584938)
      b.pole('sleeper',v,u,water+.42,.429,.928,0x4a4e44)
      if(i===6)continue
      const w=x+l*(i+1)/12,z=d+s*(radius+.167-.973*((i+1)/6)**4)
      for(const h of [.26,.799,1.361,1.91])
        b.rod('sleeper',b.coord(v,u,water+h),b.coord(z,w,water+h),.177,0x655640,.361)
    }
    beacon(b,d,x+s*l/2,water+2.477,true)
  }
}

function throughSpan(b:Batch,p:Span,d:number,half:number){
  const north=p.kind==='northChannel'
  const c=north?0x798d92:0xd9caa6,edge=north?0x546771:0xa4936e
  const w=5.251,n=12,pitch=2*half/n
  const top=(i:number)=>i===0||i===n?.278:9.306+Math.max(0,2-Math.abs(i-n/2))*.604
  const low=.212
  fenders(b,p,d,5.768)
  for(const s of both){
    const u=x+w*s
    fenders(b,p,d+half*s,2.507)
    b.box('column',d+half*s,x,-1.186,10.917,.753,.896,edge)
    for(let i=0;i<n;i++){
      const a=d-half+pitch*i,z=a+pitch,t=top(i),h=top(i+1)
      const length=Math.max(t,h)
      const point=(d:number,y:number)=>b.coord(d,u,y)
      b.rod('column',point(a,t),point(z,h),.249,c,.439)
      b.rod('column',point(a,low),point(z,low),.411,c,.492)
      b.rod('column',point(a,low-.36),point(z,low-.36),.074,edge,.673)
      if(i>0){
        b.box('column',a,u,middle(low,t),.276,t-low,.279,c)
        b.box('column',a,u+s*.189,middle(low,t),.069,t-low,.323,edge)
        for(const y of [t,low]){
          b.box('column',a,u,y,.598,.938,1.013,c)
          for(const delta of [-.272,0,.272])for(const v of [-.269,.232])
            b.box('steel',a+delta,u-s*.317,y+v,.048,.052,.051,0xb1ada0)
        }
        if(i<n-1){
          const start=i%2===0?t:low,end=i%2===0?low:h
          b.rod('column',point(a,start),point(z,end),.181,c,.282)
          b.rod(lattice(b),b.coord(a,u+s*.167,start),b.coord(z,u+s*.167,end),.211,c,.069)
          b.rod('column',b.coord(a,u,t-.206),b.coord(z,x-s*w,h-.197),.085,edge,.157)
        }
        const frame=i===1||i===n-1||i===n/2
        b.rod('column',point(a,4.7),b.coord(a,u-s*2.282,t-(frame?2.819:.191)),.121,c,.263)
        b.box('column',a,u-s*.491,length-.711,.198,.223,.394,edge)
        b.box('strip',a,u-s*.514,length-.848,.152,.098,.313,0xffe4ac)
        if(frame){
          b.rod('column',point(a,t-2.781),b.coord(a,x-s*w,t-.239),.156,c,.301)
          if(i!==n/2)warningBar(b,a,u-s*.442,1.399,-s)
        }
        if(s>0){
          b.box('column',a,x,t-.158,2*w,.388,.328,c)
          if(frame)b.box('column',a,x,t-2.861,2*w,.279,.331,c)
        }
      }
    }
    // Instrument walk follows the sloping end post up to the first portal.
    for(const k of both){
      const a=d+k*half,z=d+k*(half-pitch)
      b.rod('steel',b.coord(a,u-s*.33,1.234),b.coord(z,u-s*.33,top(1)+1.021),.052,c)
      for(let j=0;j<16;j++){
        const t=j/16,v=a+(z-a)*t,y=low+(top(1)-low)*t
        b.box('steel',v,u-s*.356,y+.188,.481,.061,.352,c)
      }
    }
  }
  if(!north)operatorHouse(b,d,top(n/2)+.29,c,north)
  else{
    b.box('column',d,x,top(n/2)+.274,10.512,.356,3.661,edge)
    for(const s of both)beacon(b,d,x+s*4.633,top(n/2)+.587,true)
  }
}

export function baySection(b:Batch,p:Span,a:number,z:number){
  const broad=p.kind==='broadChannel'
  const mid=broad?center(p):pivot(p,b.course.dir)
  const reach=p.kind==='northChannel'?44.196:47.549
  const shore=p.shore-9.814,far=p.farShore+9.814
  for(const k of both){
    const d=k<0?shore:far
    const lo=k<0?a:Math.max(a,d),hi=k<0?Math.min(z,d):z
    if(p.kind==='southChannel'&&k===b.course.dir){
      if(hi>lo)hammels(b,lo,hi,d)
      if(a<=d&&d<z)pier(b,p,d)
    }else{
      if(hi>lo)causeway(b,p,lo,hi)
      if(a<=d&&d<z)abutment(b,p,d,k)
    }
  }
  const start=Math.max(shore,a),end=Math.min(far,z)
  if(end<=start)return
  const cuts=[start,end,...(broad?[]:[mid-reach,mid+reach].filter(v=>v>start&&v<end))].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++)trestle(b,p,cuts[i-1],cuts[i],mid,reach)
  if(!broad&&a<=mid&&mid<z)throughSpan(b,p,mid,reach)
}
