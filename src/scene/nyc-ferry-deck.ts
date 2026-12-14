import {black,part,rail,sides,white,type FerryMesh,type XYZ} from './ferry-mesh.ts'
import {destination,grille,nameplate,radarZ} from './nyc-ferry-paint.ts'

const glass=0x172832,frame=0x202832

function fence(g:FerryMesh,start:XYZ,end:XYZ,posts:number,height=1.06,wires=4){
  const [x,y,z]=start
  function point(t:number,h:number):XYZ{
    return [x+t*(end[0]-x),y+t*(end[1]-y)+h,z+t*(end[2]-z)]
  }
  for(let i=0;i<=posts;i++)g.tube(point(i/posts,0),point(i/posts,height),.027)
  for(let i=1;i<=wires;i++)g.tube(point(0,height*i/wires),point(1,height*i/wires),i===wires?.033:.013)
}

function buoy(g:FerryMesh,x:number,y:number,z:number){
  for(let i=0;i<24;i++){
    const p=(t:number):XYZ=>[x+.331*Math.cos(t*Math.PI/12),y+.331*Math.sin(t*Math.PI/12),z]
    g.tube(p(i),p(i+1),.064,i%6===0?white:0xec4c22,0,7)
  }
}

function doorway(g:FerryMesh,x:number,z:number,floor:number){
  const s=Math.sign(z)
  g.box(x,floor+1.092,z,.988,2.184,.111,0x939da0)
  g.end(z+s*.062,x,floor+1.091,.907,2.098,white)
  g.end(z+s*.071,x,floor+1.447,.542,.827,black)
  g.end(z+s*.079,x,floor+1.447,.464,.744,glass,part.bridge)
  g.box(x+.282,floor+.892,z+s*.1,.178,.048,.085,0x464e55,part.metal)
  for(const y of [.22,1,1.88])g.box(x-.456,floor+y,z+s*.066,.087,.126,.064,rail,part.metal)
  g.box(x,floor+2.234,z+s*.139,.413,.07,.185,0xfff2db,part.lamp)
}

function foredeck(g:FerryMesh){
  // Forward cabin bulkhead, bicycle hooks and the port companionway.
  g.box(0,3.072,-7.079,7.486,2.363,.133,0xd5dcda)
  doorway(g,1.339,-7.173,1.93)
  g.end(-7.157,2.931,3.264,1.306,1.327,frame)
  g.end(-7.169,2.931,3.264,1.203,1.218,glass,part.bridge)
  g.box(2.88,2.347,-7.524,1.45,.797,.724,0x979fa3)
  g.end(-7.891,2.88,2.36,1.251,.618,0xffffff,0,grille)
  for(let i=0;i<3;i++){
    const x=.352-i*.813
    g.box(x,3.349,-7.24,.119,.83,.164,black)
    g.tube([x,3.454,-7.317],[x,3.454,-7.727],.029,black)
    g.tube([x,3.454,-7.727],[x,2.975,-7.71],.023,black)
  }
  for(let i=0;i<13;i++){
    const z=-10.407+(i+.5)*.252,y=2.0+(i+1)*.1889
    g.box(-2.892,y-.058,z,1.247,.111,.27,0x888e8c)
    g.box(-2.892,y-.009,z-.112,1.251,.033,.057,0xbfc2b7)
  }
  for(const x of [-3.528,-2.258]){
    g.plate(x,.074,[[-10.58,1.978],[-10.377,2.243],[-7.095,4.581],[-7.11,4.21],[-10.223,1.978]],white)
    fence(g,[x,2.052,-10.446],[x,4.463,-7.132],4,.994,3)
    fence(g,[x,4.463,-7.132],[x,4.463,-5.016],2,.994,4)
  }
  g.box(0,4.681,-6.93,1.892,.503,.23,0x475058)
  g.end(-7.056,0,4.681,1.777,.396,0xffffff,part.board,destination)
  fence(g,[2.01,4.464,-7.09],[3.63,4.464,-7.09],2)
  fence(g,[3.63,4.464,-7.09],[3.63,4.464,-4.97],2)
  buoy(g,2.887,5.001,-7.147)
  for(const s of sides){
    const a:XYZ=[s*.016,2.051,-12.286],b:XYZ=[s*1.602,2.051,-12.286]
    fence(g,a,b,1,1.115,7)
    fence(g,b,[s*3.421,2.031,-11.682],2,1.099,4)
    fence(g,[s*3.421,2.031,-11.682],[s*3.58,1.963,-8.086],3,1.099,4)
    g.tube([s*1.67,2.044,-12.241],[s*1.67,3.487,-12.241],.073)
    g.tube([s*1.67,3.443,-12.241],[s*1.67,4.111,-8.852],.07)
    g.tube([s*1.67,2.277,-12.241],[s*1.67,3.682,-11.018],.039)
    g.box(s*1.67,2.197,-12.232,.38,.231,.382,0x414c50)
  }
  buoy(g,2.151,2.648,-11.955)
}

function stern(g:FerryMesh){
  g.box(0,3.035,10.373,7.494,2.425,.271,0xc8d0d2)
  doorway(g,.098,10.561,1.837)
  for(const s of sides){
    g.box(s*2.643,2.343,10.959,1.55,1.023,.881,0xbfc5c6)
    g.end(11.405,s*2.643,2.321,1.347,.811,0xffffff,0,grille)
    g.end(10.518,s*2.628,3.501,1.53,.885,frame)
    g.end(10.527,s*2.628,3.501,1.415,.795,glass,part.bridge)
    fence(g,[s*3.752,1.851,10.49],[s*3.752,1.851,12.645],2)
    fence(g,[s*3.752,1.851,12.645],[s*.596,1.851,12.645],3)
    g.box(s*3.768,2.177,11.645,.124,.694,2.088,white)
    g.box(s*3.23,1.287,12.825,.24,.715,.216,black)
  }
  fence(g,[-.596,1.851,12.645],[.596,1.851,12.645],1,1.05,5)
  buoy(g,-1.513,2.389,12.702)
  g.box(0,4.247,11.793,7.585,.384,.104,white)
  g.end(11.852,0,4.248,2.173,.282,0xffffff,part.name,nameplate)
  g.box(0,5.549,10.689,.221,.142,.136,0xfffcf0,part.lamp)
}

export const seatX=[-2.86,-2.32,-1.78,1.78,2.32,2.86]
export const seatZ=[.164,1.067,1.97,2.873,3.776,4.679,5.582]

function upperDeck(g:FerryMesh){
  // Open-air seating faces the wheelhouse, with a central aisle and
  // space for the break between the machinery trunks at the stern.
  for(const z of seatZ){
    for(const s of sides){
      g.box(s*2.32,4.706,z,1.538,.098,.101,0x444e56)
      for(const x of [1.89,2.75]){
        g.box(s*x,4.631,z,.091,.354,.173,rail,part.metal)
        g.box(s*x,4.474,z,.19,.031,.417,0x4a5456)
      }
    }
    for(const x of seatX){
      const c=0x425b6f
      g.plate(x,.476,[[z-.233,4.887],[z-.209,4.929],[z+.152,4.893],[z+.214,4.964],
        [z+.282,5.406],[z+.35,5.412],[z+.274,4.863],[z+.145,4.816],[z-.207,4.852]],c,part.seat)
      g.tube([x-.22,5.407,z+.319],[x+.22,5.407,z+.319],.032,0x849199)
    }
  }
  for(const s of sides){
    fence(g,[s*3.744,4.461,9.242],[s*3.744,4.461,10.675],2)
    for(let j=0;j<10;j++){
      const z=-3.26+j*1.211
      g.tube([s*3.74,5.114,z],[s*3.74,5.539,z],.029)
    }
    g.tube([s*3.74,5.532,-5.03],[s*3.74,5.532,7.786],.035)
    g.box(s*2.55,4.736,7.418,1.528,.554,1.236,0xd7dad5)
    g.box(s*2.55,5.024,7.418,1.563,.052,1.273,0xa8b2b0)
    g.box(s*1.927,4.716,9.744,2.42,.504,.622,0x8b989b)
    g.box(s*1.927,4.994,9.744,2.442,.089,.65,0x516878)
    g.box(s*1.927,5.202,10.073,2.442,.456,.11,0x516878)
    g.box(s*1.927,5.12,8.732,1.319,.065,.659,0xd9d8cb)
    g.tube([s*1.927,4.46,8.732],[s*1.927,5.101,8.732],.058)
  }
  fence(g,[-3.744,4.46,10.675],[3.744,4.46,10.675],7)
  buoy(g,2.257,5.01,10.739)
  g.box(0,4.89,-1.504,4.96,.871,1.353,0xd1d5d2)
  g.box(0,5.333,-1.504,5.033,.068,1.396,0x828c8a)
  g.end(-.816,.473,4.907,3.211,.568,0xffffff,0,grille)
}

function wheelhouse(g:FerryMesh){
  // Successive horizontal sections describe a flared skirt, reverse-
  // raked, wraparound wheelhouse windows and the overhanging sun visor.
  const outline=(y:number,front:number,back:number,x:number,cut:number):XYZ[]=>[
    [-x,y,back],[-x,y,front+cut+.244],[-x+.236,y,front+cut-.173],
    [-x+cut,y,front+.081],[-.708,y,front],[.708,y,front],[x-cut,y,front+.081],
    [x-.236,y,front+cut-.173],[x,y,front+cut+.244],[x,y,back],[-x,y,back]
  ]
  const sill=outline(4.458,-6.74,-2.019,2.172,.623)
  const lower=outline(5.234,-5.574,-2.023,2.584,.866)
  const upper=outline(6.403,-5.956,-2.023,2.584,.866)
  const roof=outline(6.64,-6.127,-1.472,2.804,.94)
  const lip=outline(6.503,-6.132,-1.469,2.808,.945)
  for(let i=0;i<lower.length-1;i++){
    const j=i+1
    g.quad(sill[i],sill[j],lower[j],lower[i],white)
    g.quad(lower[i],lower[j],upper[j],upper[i],glass,part.bridge)
    g.quad(upper[i],upper[j],lip[j],lip[i],0xcbd2d5)
    g.quad(lip[i],lip[j],roof[j],roof[i],white)
    g.tube(lower[i],upper[i],.052,frame)
    for(const row of [lower,upper])g.tube(row[i],row[j],.045,frame)
    if(i>=3&&i<=5){
      const x=(lower[i][0]+lower[j][0])*.5
      g.tube([x,6.371,-5.981],[x-.263,5.602,-5.746],.018,black)
      g.tube([x-.506,5.602,-5.73],[x+.115,5.602,-5.76],.022,black)
    }
  }
  for(let i=0;i<4;i++)g.quad(roof[i],roof[i+1],roof[8-i],roof[9-i],white)
  for(const s of sides){
    g.box(s*2.552,5.439,-3.836,.124,1.962,.841,0x9ca7ac)
    g.flank(s*2.625,-3.836,5.439,.758,1.862,white)
    g.flank(s*2.633,-3.836,5.741,.491,.797,frame)
    g.flank(s*2.641,-3.836,5.741,.413,.721,glass,part.bridge)
    g.box(s*2.662,5.278,-3.589,.064,.042,.197,rail,part.metal)
    // The two flying buttresses splay out to the bulwarks ahead of
    // the seats. Leave full headroom down both rows.
    const brace=(q:number):XYZ[]=>[[s*(2.467+q),6.259,-2.44],[s*(2.467+q),6.485,-2.44],
      [s*(3.684+q),5.382,-.142],[s*(3.684+q),5.197,-.345]]
    const a=brace(-.074),b=brace(.074)
    g.quad(a[0],a[1],a[2],a[3],white)
    g.quad(b[0],b[1],b[2],b[3],white)
    for(let i=0;i<3;i++)g.quad(a[i],b[i],b[i+1],a[i+1],white)
    g.box(s*2.602,6.277,-2.184,.18,.252,.345,0x263037)
    g.box(s*2.681,6.293,-2.225,.136,.139,.18,s<0?0xff2717:0x14ff62,part.lamp)
    for(const z of [-5.13,-2.074])g.tube([s*1.428,6.639,z],[s*1.428,6.767,z],.081)
  }
  g.tube([0,6.645,-3.983],[0,7.87,-3.224],.141,white,0,8,.077)
  g.tube([0,6.65,-2.812],[0,7.586,-3.42],.072,white,0)
  g.box(0,7.281,-3.671,.331,.111,.947,white)
  g.tube([0,7.27,radarZ],[0,7.48,radarZ],.194,0xc8cfcf,0,12)
  g.box(0,7.509,radarZ,1.449,.131,.227,white,part.scanner)
  g.box(0,7.711,-3.218,1.659,.085,.094,white)
  g.tube([0,7.708,-3.229],[0,8.619,-3.229],.046,white,0)
  g.box(0,8.686,-3.229,.139,.185,.141,0xfffcef,part.lamp)
  for(const s of sides){
    g.tube([s*1.479,6.641,-2.784],[s*1.479,6.883,-2.784],.066)
    g.tube([s*1.479,6.883,-2.784],[s*1.497,9.433,-2.766],.023,white,0,6,.011)
    g.tube([s*.781,7.749,-3.218],[s*.781,7.966,-3.218],.072,white,0)
    g.tube([s*.781,7.958,-3.218],[s*.781,8.011,-3.218],.087,0xcdcfcb,0,8,.024)
    g.box(s*1.532,6.694,-5.064,.299,.127,.211,0xabb8c0)
    g.end(-5.177,s*1.532,6.693,.222,.102,0xfff8dd,part.lamp)
    g.tube([s*2.154,6.78,-2.164],[s*2.154,6.796,-2.617],.055,white,0,8,.159)
    g.end(-2.623,s*2.154,6.796,.188,.188,0x445669)
  }
}

export function ferryDeck(g:FerryMesh){
  foredeck(g)
  stern(g)
  upperDeck(g)
  wheelhouse(g)
}
