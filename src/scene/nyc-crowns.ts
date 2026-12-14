// Architectural landmarks for which a footprint's roof height loses
// information about spires, cut-outs, crowns or several shared parcels.
// These are original massing studies, with dimensions in metres.
// References and dates are in docs/nyc-stations/Scenery.md.
import {Envelope,skin,type Point2} from './nyc-envelope.ts'

function facets(e:Envelope,w:number,l:number,q:number){
  const x=w/2,z=l/2,a=x*q,b=z*q
  return [e.local(-x+a,-z),e.local(x-a,-z),e.local(x,-z+b),e.local(x,z-b),
    e.local(x-a,z),e.local(-x+a,z),e.local(-x,z-b),e.local(-x,-z+b)]
}

function oneWorld(e:Envelope){
  // Eight planes interpolate from a square plinth to a diamond.
  const face=(t:number)=>facets(e,62,62,.002+.996*t)
  const bands=[61,185,337,385,406,417]
  e.box(-18,61,62,62,skin.louver)
  for(let i=1;i<bands.length;i++){
    const a=bands[i-1],b=bands[i]
    e.layer(a,b,face((a-61)/356),i===5?skin.steel:skin.crystal,face((b-61)/356))
  }
  e.shaft(417,422,34,32,skin.louver)
  e.shaft(422,437,9,7);e.shaft(430,434,34,34,skin.steel)
  e.shaft(437,490,5.5,3.2);e.shaft(490,511,3.7,2.6,skin.crown)
  e.shaft(511,540,2.4,1.5);e.shaft(540,541.32,2.35,1.45,skin.beacon)
}

function empireState(e:Envelope){
  const levels=[[0,25,142,55],[25,65,90,53],[65,91,76,50],[91,227,60,45],
    [227,259,56,42],[259,285,49,40],[285,300,42,36],[300,313,38,30],[313,320,31,26]]
  for(const [a,b,w,l] of levels)e.box(a||-20,b,w,l,a>=285?skin.crown:skin.deco)
  e.shaft(320,327,25,19,skin.crown)
  e.shaft(327,358,18,12,skin.crown)
  e.shaft(358,370,12,10);e.shaft(370,378,14,14,skin.louver)
  e.shaft(378,381,14,8,skin.crown)
  e.shaft(381,396,9,5);e.shaft(396,423,4.7,3.8)
  e.shaft(423,441,2.5,1.7);e.shaft(441,443.2,2.05,1.72,skin.beacon)
}

function chrysler(e:Envelope){
  e.box(-20,53,58,58,skin.limestone);e.box(53,100,49,48,skin.deco)
  e.box(100,217,36,35,skin.deco);e.box(217,236,32,31,skin.deco)
  // A series of convex, overlapping stainless-steel arches above the
  // observation gallery. Rotate each up-and-over roof through four faces.
  for(let j=0;j<7;j++){
    const w=31-j*3.78,h=235+7.48*j
    e.layer(h,h+8,facets(e,w,w,.32),skin.steel,facets(e,w-2.8,w-2.8,.47))
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.5,r=w*.49
      const arc=(k:number)=>e.local(r*(Math.cos(a)-Math.sin(a)*k),r*(Math.sin(a)+Math.cos(a)*k))
      const ring:Point2[]=[arc(-.68),arc(.68),e.local(0,0)]
      e.layer(h,h+12,ring,skin.crown,[arc(-.03),arc(.03),e.local(0,0)])
    }
  }
  e.shaft(287,306,4.36,1.72)
  e.shaft(306,319,1.7,.34,skin.crown)
}

function oneVanderbilt(e:Envelope){
  e.box(-18,56,64,61,skin.glass,0,0,64,61)
  e.box(56,303,64,61,skin.glass,0,0,48,46,-2,-2)
  e.box(303,335,49,47,skin.smoke,-2,-2,46,45,-3,-3)
  e.box(335,356,40,40,skin.glass,-1,-4,37,38,-2,-4)
  e.box(356,375,29,30,skin.glass,-4,-5,25,27,-5,-6)
  e.box(375,388,21,22,skin.louver,-6,-6,17,18,-7,-7)
  e.box(388,397,14,14,skin.crown,-7,-8)
  e.shaft(397,427,3.34,.94,skin.crown,-7,-8)
}

function parkAvenue(e:Envelope){
  e.box(-18,16,61,44,skin.limestone)
  const tiers=[16,86,157,227,298,367,425.5]
  for(let j=0;j<6;j++){
    const a=tiers[j],b=tiers[j+1]-(j===5?0:7.6)
    e.box(a,b,28.4,28.4,skin.porcelain)
    if(j<5){
      e.box(b,b+7.6,13,13,skin.louver)
      for(const x of [-13.3,13.3])for(const z of [-13.3,13.3])
        e.box(b,b+7.6,1.65,1.65,skin.porcelain,x,z)
    }
  }
}

function chase(e:Envelope){
  // 270 Park. A fan-shaped transfer storey, stepped brass ribbons and
  // diamonds on the two narrow ends. Each brace is a raked extrusion.
  e.box(-18,24,61,29,skin.louver,0,0,108,51)
  for(const [a,b,x] of [[24,156,108],[156,242,91],[242,317,73],[317,373,56],[373,407,38],[407,423,25]]){
    e.box(a,b,x,51,skin.bronze)
    const bays=Math.max(1,Math.round((b-a)/68)),span=(b-a)/bays
    for(const end of [-1,1]){
      const u=end*(x/2+.29)
      for(let j=0;j<bays;j++){
        const y=a+j*span
        for(const side of [-1,1]){
          const edge=side*24.7
          e.box(y,y+span*.5,.96,1.87,skin.brass,u,0,.96,1.87,u,edge)
          e.box(y+span*.5,y+span,.96,1.87,skin.brass,u,edge,.96,1.87,u,0)
        }
      }
      for(const s of [-1,1])e.box(a,b,1.14,1.38,skin.brass,u,s*25.01)
    }
    e.box(b-3.9,b,x+.14,51.14,skin.louver)
    e.box(b-1.23,b+.07,x+.73,51.55,skin.brass)
  }
}

function sutton(e:Envelope){
  // The point nearest the Queensboro crossing is the *east* face.
  // Three wide window openings, stone side piers and a golden crown.
  e.box(-10,29,17.9,26,skin.stonePier)
  e.box(29,43,17.9,16.9,skin.stonePier,0,0,26.4,16.9)
  e.box(43,234,26.4,16.9,skin.stonePier)
  for(const x of [-12.8,12.8])for(const z of [-8.15,-2.79,2.79,8.15]){
    e.box(43,234,1.15,.83,skin.porcelain,x,z)
  }
  for(const y of [91,154,216,233])e.box(y,y+1.6,26.87,17.05,skin.steel)
  e.box(234,258.2,26.4,16.9,skin.brass)
  for(const x of [-13.26,13.26])for(let i=-6;i<=6;i++)e.box(234,258.2,.24,.17,skin.louver,x,i*1.32)
}

function parkFins(e:Envelope){
  // 425 Park. Its old footprint points up the avenue. Step back two
  // sections on the street side, leaving the three fins on the core.
  e.box(-10,55,58,42,skin.glass)
  e.box(55,68,58,42,skin.steel,0,0,58,32,0,-5)
  e.box(68,128,58,32,skin.glass,0,-5)
  e.box(128,144,58,32,skin.steel,0,-5,58,24,0,-9)
  e.box(144,223,58,24,skin.glass,0,-9)
  e.box(223,231,57,23,skin.louver,0,-9)
  for(const x of [-21,0,21]){
    e.box(8,231,7.6,3.3,skin.steel,x,-20)
    e.box(231,262.2,2.35,12.5,skin.crown,x,-15.5,2.35,9,x,-16)
  }
}

function fifth(e:Envelope){
  // 520 Fifth Avenue. Successive setbacks are concentrated on the
  // street side. The arched glazing is evaluated once per window bay.
  e.box(-13,60,26,38,skin.stonePier)
  for(const [a,b,w,l] of [[60,137,25.8,31],[137,212,24,27],[212,256,22,24],[256,281,20,21],[281,304.8,16,18]]){
    e.box(a,b,w,l,a>=281?skin.crown:skin.stonePier,0,3)
    e.box(b-1,b,w+.49,l+.48,skin.steel,0,3)
  }
}

function courtSquare(e:Envelope,orchard:boolean){
  const {w,l,h}=e.site
  if(orchard){
    e.box(-6,18,58,29,skin.concrete)
    e.box(18,h-11,w,l,skin.glass)
    e.box(h-11,h,w-.4,l-.25,skin.louver)
    for(const side of [-1,1]){
      for(let i=-4;i<=4;i++)e.box(18,h,1.11,.81,skin.steel,i*5.92,side*l*.5)
      for(let i=0;i<5;i++){
        const p=18+i*(h-18)/5
        e.box(p,p+1.44,w+.39,l+.64,skin.aluminium)
      }
    }
  }else{
    e.box(-6,13,60,34,skin.block)
    e.box(13,h-9,w,l,skin.apartment)
    for(const side of [-1,1]){
      const z=side*l*.5
      for(let j=-1;j<2;j++)e.box(13,h,6.1,.97,skin.glass,j*17.86,z)
      for(const x of [-.487,-.362,-.26,-.109,.109,.26,.362,.487]){
        e.box(13,h,.89,.83,skin.concrete,x*w,z)
      }
    }
    e.box(h-9,h,w,l,skin.louver)
    e.box(h-1,h,w+.6,l+.6,skin.steel)
  }
}

function brooklynTower(e:Envelope){
  e.box(-18,42,80,44,skin.limestone)
  const shape=(r:number)=>Array.from({length:6},(_,i)=>e.local(Math.sin(i*Math.PI/3)*r,Math.cos(i*Math.PI/3)*-r))
  for(const [a,b,r] of [[42,133,26],[133,235,23],[235,285,21],[285,304,16],[304,322,10]])
    e.layer(a,b,shape(r),a>=285?skin.louver:skin.bronze)
  for(let i=0;i<6;i++){
    const x=Math.sin(i*Math.PI/3),z=-Math.cos(i*Math.PI/3)
    e.box(283,305+i%3*7,2.5,2.5,skin.bronze,x*15,z*15)
  }
}

function downtown(e:Envelope,type:'woolworth'|'pine'|'wall',zones?:Int16Array[]){
  // Centres of the highest occupied sections in the city's solids, in
  // metres east/south of the lot. These are all off-centre street towers.
  const [dx,dz,start]=type==='woolworth'?[14.6,9.7,201]:type==='wall'?[10.8,7.4,214]:[5.2,5,228]
  const c=Math.cos(e.site.yaw),s=Math.sin(e.site.yaw)
  const x=dx*c-dz*s,z=dx*s+dz*c
  if(zones)e.surveyed(zones,start)
  else{
    e.box(-15,87,e.site.w,e.site.l,skin.limestone)
    e.box(87,start,25,25,skin.deco,x,z)
  }
  if(type==='pine'){
    // Nine small setbacks terminate in a glazed lantern and a slender
    // steel pinnacle. A pyramidal roof hides the needle at this distance.
    const level=zones?start*zones[zones.length-1][1]/e.site.h:0
    const floor=zones?.find(a=>a[0]<level&&a[1]>=level)
    const ring=(f:number)=>{
      if(!floor)return e.rect(22*f,22*f,x,z)
      const points:Point2[]=[]
      for(let i=3;i<floor.length;i+=2)
        points.push([dx+(floor[i]*.1-dx)*f,dz+(floor[i+1]*.1-dz)*f])
      return points
    }
    for(let i=0;i<9;i++){
      const a=228+2.72*i,f=1-.091*i
      e.layer(a,a+2.51,ring(f),skin.deco)
      e.layer(a+2.51,a+2.72,ring(f+.016),skin.steel)
    }
    e.shaft(252.48,260.7,7.02,5.1,skin.crown,x,z)
    e.shaft(260.7,290.3,4.72,.68,skin.steel,x,z)
  }else if(type==='wall'){
    // Two terraces under the patinated copper pyramid.
    e.box(214,229,22.74,22.74,skin.deco,x,z)
    e.box(229,237.6,21.4,21.4,skin.deco,x,z)
    e.box(237.6,241.4,19.9,19.9,skin.copper,x,z,17.5,17.5)
    e.box(241.4,261.3,17.5,17.5,skin.copper,x,z,5.42,5.42)
    e.box(261.3,265.8,5.42,5.42,skin.crown,x,z,4.37,4.37)
    e.shaft(265.8,282.6,1.44,.41,skin.steel,x,z)
  }else{
    e.box(201,213,17.3,17.3,skin.deco,x,z)
    e.box(213,234.6,16.48,16.48,skin.copper,x,z,5.9,5.9)
    for(const u of [-1,1])for(const v of [-1,1]){
      e.box(201,218,2,2,skin.deco,x+u*8.18,z+v*8.18)
      e.shaft(218,222.7,2.1,.15,skin.copper,x+u*8.18,z+v*8.18,4)
    }
    e.shaft(234.6,241.4,5.91,.78,skin.crown,x,z)
  }
}

export function signatureTower(e:Envelope,zones?:Int16Array[]){
  // Site keys use quarter-metre survey coordinates, not file indices.
  const {east,south,h,w,l}=e.site
  const at=(x:number,z:number)=>east===x&&south===z
  if(at(-1954.5,2447.5))oneWorld(e)
  else if(at(357.5,-1501.25))empireState(e)
  else if(at(1236,-1850.75))chrysler(e)
  else if(at(965.75,-2001))oneVanderbilt(e)
  else if(at(1546.5,-2954.25))parkAvenue(e)
  else if(at(1601,-2832.5))parkFins(e)
  else if(at(2423.25,-2590.5))sutton(e)
  else if(at(790.5,-2168))fifth(e)
  else if(at(3881.5,-1532)||at(4285.25,-1445.25))courtSquare(e,at(4285.25,-1445.25))
  else if(at(1182.5,-2337.75))chase(e)
  else if(at(1517.5,-2980))e.box(-12,18,w,l,skin.limestone) // annex at 432 Park
  else if(at(649.5,4964.75))brooklynTower(e)
  else if(at(-1546.75,2508.5))downtown(e,'woolworth',zones)
  else if(at(-1495.25,3174.75))downtown(e,'pine',zones)
  else if(at(-1670,3112.75))downtown(e,'wall',zones)
  else if(at(768,-3496)){
    // Central Park Tower, including the east cantilever.
    e.box(-16,65,w,l,skin.glass)
    e.box(65,92,29,33,skin.smoke,-5)
    e.box(92,314,42,32,skin.glass,-5,-5)
    e.box(314,428,34,31,skin.glass,-5,-7)
    e.box(428,456,27,30,skin.glass,-5,-9)
    e.box(456,h,26,29,skin.crown,-5,-9)
  }else if(at(1049.25,-3335.5)){
    // The 111 W 57th parcel contains Steinway Hall and the slender tower.
    e.box(-12,72,w,l,skin.limestone)
    e.box(72,242,27,18,skin.glass,-8)
    for(let i=0;i<10;i++)e.box(242+19.33*i,242+19.33*(i+1),25-2.35*i,18,
      i>=8?skin.crown:skin.glass,-9-i*1.175)
  }else if(at(999,-2984.75)){
    // 53 West 53. The two tapered volumes rise from a shared base.
    e.box(-15,117,w,l,skin.diagrid)
    e.box(117,244,w,l,skin.diagrid,0,0,23,35,4,-4)
    const ring=e.rect(23,35,4,-4)
    e.layer(244,320,ring,skin.diagrid,e.rect(5,15,11,-9),[320,318,293,301])
  }else if(at(266.75,-1850)){
    e.box(-8,41,w,l,skin.limestone)
    e.box(41,232,24,24,skin.glass)
    e.box(232,h,22,23,skin.steel)
  }else if(at(1689.75,-2600.75)){
    // Citigroup Center. The roof is a single inclined plane.
    e.box(-15,26,w,l,skin.block)
    e.box(26,232,50,50,skin.aluminium,23)
    const ring=e.rect(50,50,23)
    e.layer(232,279,ring,skin.steel,ring,[234,234,279,279])
  }else if(at(-921.75,-2065)){
    // The base of 30 Hudson Yards shares a large retail concourse.
    e.box(-18,42,w,l,skin.block)
    e.box(42,319,64,75,skin.glass,-16,-24,53,55,-19,-30)
    e.box(319,330,57,56,skin.smoke,-19,-30)
    const ring=e.rect(52,54,-19,-30)
    e.layer(330,387,ring,skin.glass,e.rect(43,49,-20,-31),[387,349,349,387])
  }else if(at(-1829.5,2673)){
    e.box(-14,60,w,l,skin.glass)
    e.box(60,231,71,54,skin.glass)
    e.box(231,298,62,50,skin.glass)
    e.box(298,317,56,48,skin.glass);e.box(317,329,55,47,skin.steel)
  }else if(at(-1857.75,2746.25)){
    e.box(-14,186,w,l,skin.glass)
    e.box(186,298,64,46,skin.glass,-4,2)
  }else return false
  return true
}
