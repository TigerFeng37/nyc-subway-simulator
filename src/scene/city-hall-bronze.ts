import {MeshStandardMaterial} from 'three'
import {hall,type CityHallLoop} from '../nyc-city-hall.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {spring,trackWall} from './city-hall-shapes.ts'
import {Relief,box,ellipse,type Point} from './city-hall-bronze-relief.ts'
import {inscriptions} from './city-hall-bronze-lettering.ts'

// Proportions from the period engravings of the three City Hall tablets
// in the Chamber of Commerce history (plates 23a, 26a and 29a).
const sides=[-1,1]
function garland(r:Relief,path:Point[],w:number,z:number){
  r.reed(path,z,w*.81,w*.73)
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y
    const l=Math.hypot(dx,dy)
    for(const s of sides)
      r.leaf(x,y,dx*1.12-s*.65*w*dy/l,dy*1.12+s*.65*w*dx/l,w*.47,z+.35*w,w*.85,s*.17*w)
  }
}

function portrait(r:Relief,x:number,y:number,s:number,k:number){
  const face:Point[]=[[-4,1],[-2,4],[2.5,4],[4.4,2.3],[4.3,.55],[5.65,-1.5],
    [4.27,-1.83],[3.6,-4.7],[1,-4.88],[-2,-3.8],[-4,-1.4]]
  r.plate(face.map(([u,v])=>[x+s*u*k,y+v*k]),14,9)
  r.oval(x,y,k*4.08,k*4.46,13,3.5)
  r.oval(x+2.5*s*k,y-1.1*k,k*1.96,k*1.61,14,1.76)
  r.leaf(x+3.4*s*k,y+1.2*k,s*1.97*k,-2.76*k,k*.86,14,1.94)
  r.reed([[x+4.4*s*k,y+1.15*k],[x+.9*s*k,y+1.6*k,.45]],15,.67*k,1.57)
  r.reed([[x+3.7*s*k,y+.3*k,.44],[x+1.45*s*k,y+.6*k]],15.6,.46*k,.44,false,.29)
  r.reed([[x+3.93*s*k,y-2.38*k],[x+1.7*s*k,y-2.77*k,.32]],14.8,.41*k,.43,false,.43)
  r.oval(x-4.03*s*k,y+3.15*k,k*3.2,k*2.89,12,4.4)
  for(let i=0;i<4;i++)
    r.leaf(x+(4.36-i*.32)*s*k,y+(2.48+i*.77)*k,-(7.64+i*.42)*s*k,
      (-2.95+i*.44)*k,1.37*k,14.8,2.05,-s*1.69*k)
}

function crest(r:Relief,y:number,k:number,city:boolean){
  // A shield in a laurel wreath, a tied ribbon below and the eagle above.
  const shield:Point[]=[[0,-17],[-9,-13],[-13,-6],[-14,7],[-5,8],[0,11],[5,8],[14,7],[13,-6],[9,-13]]
  const outline=shield.map(([u,v]):Point=>[u*k,y+v*k])
  r.plate(outline,14,8,.74)
  r.reed(outline,14,1.44*k,2.1,true)
  r.reed([[-22*k,y-19*k],[22*k,y-19*k]],9,1.57*k,2.4)
  const radius=city?29:22
  for(const s of sides){
    garland(r,ellipse(0,y,s*k*radius,31*k,11,-HALF,PI),4.52*k,11)
    r.reed([[s*1*k,y-30*k],[s*10*k,y-27*k],[s*16*k,y-30*k],[s*11*k,y-34*k],
      [s*1*k,y-30*k],[s*23*k,y-33*k,.45]],14,1.51*k,2.6)
    if(city){
      // The two supporters and the crossed sails of the city arms.
      const x=19*s*k
      portrait(r,x,y+12*k,-s,.71*k)
      r.reed([[x,y+9*k,.65],[x,y+6*k],[x,y-.3*k,.74],[x,y-5*k,.94]],10,4.8*k,5.4)
      r.reed([[x-3*k,y-17*k,.42],[x,y-3*k],[x+3.2*k,y-17*k,.46]],10,2.52*k,4)
      r.reed([[x,y+6*k],[s*11*k,y+8*k,.63]],13,1.85*k,2.5)
      r.leaf(x-3*k*s,y+6*k,6*s*k,-9*k,1.27*k,14,2.12)
      for(const j of sides){
        r.reed([[0,y-2*k],[s*10*k,y+(j*9-2)*k]],14,.72*k,1.6)
        r.leaf(s*1.2*k,y+(j-2)*k,s*7.4*k,j*6.6*k,1.91*k,14,2.4,s*j*1.97*k)
      }
      r.oval(9*s*k,y-2*k,1.86*k,2.63*k,14,1.82)
      r.oval(0,y+(s*8-2)*k,3.36*k,1.45*k,14,1.83)
    }else{
      r.leaf(s*12*k,y+2*k,-s*12*k,-6*k,3*k,14,2.2)
      r.reed([[-9*k,y-6*k],[9*k,y-6*k]],14,1.1*k,1.6)
    }
    r.reed([[0,y+20*k],[s*10*k,y+26*k],[s*19*k,y+24*k,.28]],14,2.28*k,3.6)
    for(let j=0;j<5;j++)
      r.leaf(s*(10-1.81*j)*k,y+(25-1.14*j)*k,s*(12-j)*k,-(3.84+j*1.49)*k,1.94*k,13,4.2,1.86*s*k)
  }
  r.oval(0,y-30*k,4*k,3.6*k,14,5.5)
  r.oval(0,y+18*k,4.4*k,6.2*k,14,4.25)
  r.reed([[0,y+19*k],[0,y+24*k],[-4*k,y+25*k,.84],[-7*k,y+23*k,.12]],14,2.4*k,4)
  r.oval(0,y-2*k,2.4*k,2.4*k,14,3.5)
}

function figures(r:Relief,s:number){
  // Model the folded drapery, heads and arms of the reclining pair above
  // the inscription and the two seated figures below the roundels.
  const x=76*s
  portrait(r,78*s,179,s,1.06)
  r.reed([[x,176,.46],[x,170,.89],[x+s*3,162,.75],[x+s*2,152],[x+s*6,147,1.29]],8,7.52,8.5)
  r.reed([[x,170],[x-8*s,161,.86],[x-17*s,146,.52],[x-23*s,144,.37]],11,3.26,6.54)
  r.reed([[x+3*s,169],[x+9*s,157,.81],[x+19*s,156,.51]],11,3.05,4.7)
  r.oval(x-1.63*s,169,3.83,4.41,13.3,4.25)
  r.oval(x+18*s,156,2.5,1.67,11,4.1,7)
  for(let i=0;i<4;i++)r.leaf(x-19*s,146-i*.5,-5*s,-i*.56,.69,13.4,1.4)
  for(let i=0;i<3;i++)r.leaf(x-4*s,164-i*3,s*(10+i),-6+i,1.57,14,2.7,-s*2.13)
  r.reed([[x,151,.53],[x+8*s,148,.92],[x+27*s,148,.6],[x+52*s,143,.19]],9,7.3,7.8)
  for(let j=0;j<4;j++)
    r.leaf(x+(j*6+1)*s,155-j*1.5,s*(19+j*4),-12+j,2.3,13,3.7,-s*3.4)
  r.reed([[54*s,141],[135*s,141,.42]],8,1.5,2.4)
  r.reed(box(109*s,155.7,13.7,6.7),8,1.35,2.1,true)

  const a=193*s
  portrait(r,193*s,60,s,1.1)
  r.reed([[a,56,.41],[a,51,.99],[a+3*s,44,.94],[a,32,.85],[a,27,1.16]],8,7.65,8.57)
  r.reed([[a-2*s,52],[a+7*s,44,.92],[a+11*s,53,.64],[a+10*s,61,.45]],12,3.6,6.2)
  r.oval(a-2*s,51,3.8,4.4,13.3,4.3)
  r.reed([[a-4*s,50],[a-7*s,39,.8],[a-2*s,29,.45]],11,2.74,3.9)
  for(let i=0;i<3;i++)r.leaf(a-2*s,40-i*3,s*10,-7+i,1.58,14,2.7,-s*2.13)
  r.oval(a+10*s,60,2.23,3.12,10,5.22,7)
  r.reed([[a+10*s,61,.23],[a+5*s,74],[a+1*s,78,.79],[a+1.4*s,81,.25]],8,3.54,5)
  r.reed([[a,26,.91],[a+11*s,32,.76],[a+15*s,32,.66],[a+18*s,17,.45],[a+23*s,14,.37]],9,7.58,7.6)
  r.oval(a+14*s,33,4.3,4.2,12,4.94,8)
  for(let j=0;j<3;j++)
    r.leaf(a+(-6+j*4)*s,31+j*3,s*(12+j*2),-13,3.3,12,4.1,-s*3.2)
  r.reed([[a-8*s,14],[a+22*s,14,.46]],8,2.2,3.8)
}

function roundel(r:Relief,s:number){
  const x=158*s
  for(const radius of [18.7,21.3])
    r.reed(ellipse(x,99,radius,radius,26).slice(0,-1),8,1.24,2.37,true)
  r.oval(x,99,17.5,17.5,8,2,20,.77)
  r.reed([[x-8,88],[x+8,88]],10,1.1,1.55)
  if(s<0){
    // State seal. The supporters hold the shield under an eagle.
    r.reed([[x,91],[x-5,94],[x-6,103],[x+6,103],[x+5,94]],10,1.04,2.32,true)
    r.oval(x,99,2.39,2.39,10,2.5,8)
    r.reed([[x-4,96],[x+4,96]],10,1.21,2.63)
    r.oval(x,107,1.9,2.87,10,2.53,7)
    for(const j of sides){
      const u=x+j*8.62
      r.leaf(x,107,j*7.59,3.98,1.68,10,2.97,1.41*j)
      r.oval(u,103.5,1.91,2.07,10,2.61,7)
      r.reed([[u,102,.6],[u,97,.8],[u,89]],10,2.46,2.88)
      r.reed([[u,100],[x+4*j,102,.52]],11,1.17,2.37)
    }
  }else{
    // Chamber seal. A winged figure carries a caduceus and shield.
    r.oval(x,109,2.7,2.98,10,3.36,8)
    r.reed([[x,107,.41],[x,105,.92],[x,101,.76],[x,96]],10,4.37,3.76)
    for(const j of sides){
      r.leaf(x,110,5.22*j,2.99,1.62,11,2.61,1.89*j)
      r.reed([[x+2*j,105],[x+6*j,101,.71],[x+10*j,100,.55]],10,1.42,2.76)
      r.reed([[x+2*j,97],[x+1.5*j,89,.62]],10,1.44,2.72)
      r.reed([[x+10,100],[x+8+1.6*j,103],[x+8-1.7*j,106],[x+6+1.76*j,109,.44]],11,.74,2.64)
    }
    r.reed([[x-12,100],[x-7,100],[x-7,95],[x-9.5,93],[x-12,95]],10,.85,2.62,true)
  }
}

function municipal(r:Relief){
  // Full half-round bronze, nested fillets around the stepped text panel.
  const edge=ellipse(0,0,242,229,52,0,PI)
  r.plate(edge,8,-8)
  r.profile(edge,[[0,6,.29],[2,11,.66],[7,11,1.2],[10,8,.26],[12,8,.21]],true)
  const panel:Point[]=[[-181,11],[181,11],[181,76],[135,76],[135,130],[-135,130],[-135,76],[-181,76]]
  r.profile(panel,[[-3.5,8,.24],[-1,11,.91],[.3,11,1.54],[1.5,8,.47]],true)
  for(const s of sides){
    garland(r,ellipse(0,4,236*s,219,33,0,HALF),4.7,10)
    garland(r,Array.from({length:22},(_,i)=>[s*(235-11.2*i),5.15]),4.54,10)
    roundel(r,s)
    r.reed(box(43*s,172,14.2,18),8,1.32,2,true)
    for(let j=0;j<6;j++)r.reed([[s*32,159+j*5.45],[s*54,159+j*5.45]],8,.85,1.5)
    figures(r,s)
  }
  crest(r,177,1.04,true)
}

function cornice(r:Relief){
  // The ears of each flanking tablet are open scrolls. Leave the brick
  // visible through the centre instead of painting the recess opaque.
  const edge:Point[]=[[-145,-9],[-108,-9],[-108,0],[108,0],[108,-9],[145,-9],[145,135],
    [108,135],[108,127],[53,127],[53,144],[-53,144],[-53,127],[-108,127],[-108,135],[-145,135]]
  r.plate(edge,8,-5)
  r.profile(edge,[[-1,5,.28],[0,10.7,1.24],[4,11,1.15],[5.2,8,.29]],true)
  r.profile(box(0,63.5,129,49.6),[[-6,8,.22],[-4,10.9,.86],[-3,10.9,1.38],[-2,8,.4],
    [0,8,.58],[1,11.9,1.44],[3,11.9,1.23],[4,8,.42]],true)
  for(const s of sides){
    const ear=ellipse(s*113,63,s*61,47,21,-1.09,2.18)
    r.profile(ear,[[-s*4,-5,.12],[-s*4,11,1.38],[s*1,11,.78],[s*4,9,.42],[s*4,-5,.16]])
    garland(r,ellipse(s*113,63,s*65,52,13,-1.08,2.16),4.6,7)
    r.oval(s*178,63,5.33,6.32,8,5.8)
    for(const t of sides){
      const y=t<0?3.2:122.9
      r.oval(s*131,y,4,3.78,10,4.56)
      r.reed([[s*129,y],[s*133,y-2*t],[s*137,y+1*t],[s*135,y+5*t],[s*126,y+5*t],[s*119,y-2*t],
        [s*114,y-2*t],[s*111,y+2*t,.51]],8,1.7,4.41)
      r.leaf(143*s,63+t*10,s*11,t*6,4.5,7,4.61,-s*t*2)
      r.reed([[s*144,63],[s*154,63+4*t],[s*157,63+12*t],[s*154,63+21*t],
        [s*148,63+23*t],[s*146,63+18*t],[s*151,63+16*t,.4]],6,2.15,4.1)
      for(let i=0;i<6;i++)r.oval(s*(10+i*20),y-t*6,2,1.23,10,2.6,6)
    }
    for(let j=0;j<5;j++)r.oval(s*132,18+22.5*j,1.44,2.76,10,2.83,6)
    r.reed([[s*22,133],[s*29,135],[s*36,129],[s*44,131],[s*45,136],[s*41,138],[s*36,136,.51]],8,2.21,4.5)
  }
  crest(r,137,.78,false)
}

export function tablets(b:Batch,loop:CityHallLoop){
  for(let i=0;i<3;i++){
    const center=i===1,d=loop.bay(hall.stairs-1+i)
    const r=center?new Relief(496,240,-6):new Relief(370,192,-17)
    if(center)municipal(r)
    else cornice(r)
    const key=inscriptions(b,r,i)
    const metal=b.kit.material(key,true)
    if(metal instanceof MeshStandardMaterial)metal.metalness=.33
    const mesh=b.ownMesh(r.geometry(),metal)
    // The inside of the curve has the shortest wall panels. Fit the
    // half-round casting between the returns, clear of the tile border.
    const width=2*(hall.radius+trackWall)*Math.sin(loop.pitch/(2*hall.radius))-.44
    mesh.scale.set(center?width/4.84:.86,center?1:.89,1)
    mesh.position.copy(b.coord(d,trackWall,center?spring+.035:2.68))
    mesh.rotation.y=b.frame(d).yaw+HALF
    mesh.receiveShadow=true
  }
}
