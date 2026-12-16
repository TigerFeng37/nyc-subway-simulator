// A shallow street view beyond the landing. The sidewalk and shop
// windows end the model, with the walkable floor inside the metal doors.
import {HALF,type Batch} from './geometry.ts'
import {label,plate} from './union-signs.ts'
import {ceramic} from './irt-surfaces.ts'
import {blade} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'

const iron=0x202629,steel=0xa3a5a1,brass=0xad8554,taupe=0x93846f
const tile=0xe6e4db,azure=0x6f99a3
const limit=19.347

// Former Food Emporium frontage, now street retail at 10 Union Square
// East. The cased glass panels read through to a second line of windows.
function corner(b:Batch,f:number,y:number,x:number,z:number){
  const span=limit-z,mid=(limit+z)/2
  const fascia=plate(b,'602-zeckendorf',1192,128,(p,w,h)=>{
    p.fillStyle='#2a2929';p.fillRect(0,0,w,h)
    label(p,'10  UNION SQUARE EAST',w/2,67,71,1097,'#f8efd8','center',500)
  })
  const street=plate(b,'602-e14',512,116,(p,w,h)=>{
    p.fillStyle='#205c4a';p.fillRect(0,0,w,h)
    label(p,'E  14 St',w/2,58,88,476,'#eee','center')
  })
  b.box('column',limit,0,f+y-.358,2*x,.717,.146,iron)
  b.face(fascia,limit-.078,0,f+y-.364,4.472,.48,0)
  b.box('base',limit+1.274,0,f-.117,2*x,.23,2.65,taupe)
  b.box('cement',limit+2.61,0,f+1.672,2*x,3.41,.146,tile)
  for(let j=-4;j<=4;j++){
    const u=j*1.133
    b.box('glass',limit,u,f+1.284,1.126,2.536,.054,0x73949a)
    if(j%3!==0){
      b.box('steel',limit-.053,u,f+.12,1.108,.241,.059,steel)
      b.box('steel',limit-.071,u,f+1.058,1.109,.085,.093,steel)
      b.box('column',limit-.121,u-Math.sign(j)*.414,f+1.059,.042,.515,.068,iron)
    }
    for(const k of [-1,1]){
      b.box('column',limit-.033,u+k*.554,f+1.348,.047,2.711,.161,iron)
      b.box('column',limit+1.488,u+k*.554,f+1.438,.054,2.871,.062,steel)
    }
    b.box('light',limit+2.423,u,f+1.572,.957,1.932,.069,j%3?0x9cbbbf:0xb5c4cb)
    b.box('lamp',limit+1.416,u,f+2.793,.489,.067,1.915,0xfff2cf)
    if(j%2===1)b.box('paint',limit+.961,u,f+.44,.528,.901,.458,0xa63332)
  }
  // Paired doors to the south sidewalk. The upper transom and display
  // mullions share the bronze finish of the recess along the building.
  b.box('column',mid,x,f+y-.424,.124,.854,span,iron)
  b.box('column',mid,x,f+.089,.163,.178,span,steel)
  for(let i=0;i<4;i++){
    const d=z+(i+.5)*span/4
    b.box('glass',d,x,f+1.296,.048,2.372,span/4,0x9bb2ba)
    for(const k of [-1,1])b.box('column',d+k*span/8,x,f+1.337,.16,2.702,.066,iron)
    b.box('steel',d,x-.078,f+1.083,.087,.071,.984,brass)
    b.box('paint',d,x-.049,f+1.573,.023,.031,.953,0xead9bf)
    if(i===1||i===2)b.box('steel',d+(i===1?.363:-.363),x-.123,f+1.129,.142,.454,.072,brass)
  }
  b.box('base',mid,x+2.951,f-.108,5.9,.216,span*3,0xaaa99c)
  b.box('column',mid,x+2.933,f+y,.3,.362,span*3,iron)
  b.box('lamp',mid,x+3.94,f+2.42,.222,5.82,span*3,0xbed1db)
  for(let i=-2;i<=2;i++){
    const d=mid+i*1.974
    b.box('column',d,x+3.027,f+1.831,.481,3.648,.489,0x624b41)
    b.box('paint',d,x+3.061,f+.314,.608,.628,.61,iron)
    b.box('glass',d+.977,x+3.414,f+1.39,.101,2.811,1.594,0x4a6061)
  }
  b.pole('column',mid-.56,x+1.94,f+1.569,.057,3.136,iron)
  b.box('paint',mid-.56,x+1.834,f+2.207,.063,.36,1.577,0x335943)
  b.face(street,mid-.56,x+1.799,f+2.207,1.545,.351,-HALF)
}

export function squareStorefront(b:Batch,f:number,y:number,x:number,a:number,z:number){
  const h=f+y,length=limit-a
  const slab=(a:number,z:number,l:number,r:number)=>{
    b.box('base',(a+z)/2,(l+r)/2,f-.1395,r-l,.269,z-a,0xaaa396)
    b.sweep(ceramic(b,'granite'),a,z,[[l,f],[r,f]],0xe3e2db,1.219,.731)
  }
  slab(a+2.48,z,-x,-2.424)
  slab(z,limit,-x,x)
  // The enclosed opening over the turnstiles rises to a glazed head.
  b.box('cement',a-.081,0,(h+2.91)/2,2*x,h-2.91,.166,0xbdb4a2)
  b.box('paint',a-.028,0,2.938,2*x,.248,.163,iron)
  b.box('column',a+1.241,-3.76,h-.213,2.736,.437,2.49,steel)
  b.box('tile',a+2.43,-3.76,f+2.879,2.745,.261,.136,tile)
  b.box('cement',(z+a)/2,0,-.166,2*x,.318,z-a,0x736e63)
  b.box('base',z-.019,0,f/2-.071,2*x,f-.144,.059,iron)
  for(const k of [-1,1]){
    const edge=k*(x+.019)
    const end=k<0?limit:z,mid=(end+a)/2
    b.sweep(ceramic(b,'square'),a,end,[[edge,0],[edge,f+1.81,1.15],[edge,h,.841]],tile,1.219,.773)
    for(const [y,t,c] of [[.153,.306,taupe],[f+.128,.256,taupe],[h-.715,.17,azure],[h-.581,.042,iron]])
      b.box('paint',mid,edge-k*.044,y,.069,t,end-a,c)
    for(let d=a;d<end;d+=3.041){
      b.box('column',d,edge-k*.083,h/2,.216,h,.278,iron)
      b.box('steel',d,edge-k*.105,f+.237,.273,.476,.324,brass)
    }
  }
  // High return along the landing, low polished rail over the escalators.
  for(let i=0;i<6;i++){
    const d=a+2.48+(z-a-2.48)*(i+.5)/6
    b.box('glass',d,-2.408,f+.523,.042,.974,1.095,0x95b2be)
    b.box('steel',d-.539,-2.406,f+.546,.071,1.092,.067,steel)
  }
  b.pipe('chrome',a+2.48,z,-2.402,f+1.089,.046,steel)
  b.box('cement',a+length/2,0,h+.077,2*x,.154,length,0x9d9c96)
  for(let i=0;i<11;i++)b.box('steel',a+i*length/10,0,h-.054,x*2,.073,.067,steel)
  for(const w of [-3.791,-1.367,1.374,3.849]){
    b.box('column',a+length/2,w,h-.089,.242,.109,length,iron)
    for(let i=0;i<5;i++)b.box('lamp',a+length*(i+.5)/5,w,h-.167,.179,.073,2.319,0xfff6df)
  }
  corner(b,f,y,x,z)
  b.grade(()=>f,()=>{
    const no=wayfinding(b,'No Entry'),down=wayfinding(b,'Subway','456LNQRW','',true)
    blade(b,z+.183,-1.379,y,1.559,wayfinding(b,'Exit 14 Street'),no)
    blade(b,z+.183,1.945,y,4.015,no,down)
  })
}
