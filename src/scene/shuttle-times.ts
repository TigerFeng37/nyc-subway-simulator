import {wallHelpPoint} from './nyc-help-points.ts'
import {HALF} from './geometry.ts'
import {fareControl} from './fare-control.ts'
import {ceramic} from './irt-surfaces.ts'
import {transferArcade} from './shuttle-arcade.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {exitSign,gateArrow,plate} from './union-signs.ts'
import {cross,legend,ticker} from './shuttle-signs.ts'
import {charcoal,faceWall,grille,ivory,lightRun,pavement,pier,rib,ribbonPanel,steel,timesRelic,wall} from './shuttle-finish.ts'
import {pitch,westHall,westJunction,type Hall} from './shuttle-plan.ts'

// The historical display under the replica Knickerbocker lintel is distinct
// from the passenger signs. Sketch the old platform and its curved plan in
// place of the archival photos (commons.wikimedia.org/wiki/File:TimesSquareHistoricalIRT.jpg).
function historyPanel(p:CanvasRenderingContext2D,w:number,h:number){
  const ink='#242323',paper='#eeeae1',font='px "Helvetica Neue",Helvetica,Arial,sans-serif'
  const text=(x:number,y:number,rows:string[],size=21,strong=false)=>{
    p.fillStyle=ink;p.textAlign='left';p.font=(strong?'700 ':'400 ')+size+font
    for(const [i,row] of rows.entries())p.fillText(row,x,y+i*size*1.18,501)
  }
  p.fillStyle=paper;p.fillRect(0,0,w,h)
  p.fillStyle='#403e39';p.fillRect(0,0,w,54)
  // Two perspectives of the original side platforms.
  for(const i of [0,1]){
    p.save();p.translate(i?w-51:51,147);if(i)p.scale(-1,1)
    p.beginPath();p.rect(0,0,510,263);p.clip()
    p.fillStyle='#d3d0c9';p.fillRect(0,0,510,263)
    p.fillStyle='#94918c';p.fill(new Path2D('M0 126L510 17V263H0Z'))
    p.fillStyle='#c0beb7';p.fill(new Path2D('M0 135L510 177V263H0Z'))
    p.fillStyle='#4b4846';p.fill(new Path2D('M0 135L510 217V263Z'))
    p.lineWidth=2;p.strokeStyle='#d0cdc5'
    p.stroke(new Path2D('M0 129L510 43M0 129L510 51M0 134L510 158M0 121L510 7'))
    for(let j=10;j>=0;j--){
      const t=1/(1+j*.61),u=t*(i?403:441),v=131-t*95
      p.fillStyle='#4b4946';p.fillRect(u,v,19*t,164*t);p.fillRect(u-13*t,v,44*t,12*t)
      p.fillStyle='#eeeae3';p.fillRect(u+4*t,v,5*t,164*t)
      p.fillStyle='#5c5955';p.fillRect(u*.81,v+38*t,46*t,87*t)
      p.fillStyle='#e1ded9';p.fillRect(u*.81+4*t,v+45*t,38*t,75*t)
      p.fillRect(u*.87,v-12*t,54*t,5*t)
      p.fillStyle='#76736d'
      for(let k=0;k<5;k++)p.fillRect(u*.81+10*t,v+(53+11*k)*t,26*t,(k===0?8:4)*t)
    }
    p.strokeStyle='#eeece4';p.lineWidth=3
    p.stroke(new Path2D('M0 136L510 211M0 136L510 237M0 136L510 259'))
    p.restore()
  }
  p.fillStyle='#b5a173';p.fillRect(152,23,848,164)
  p.fillStyle='#38404d';p.fillRect(159,30,834,150)
  p.strokeStyle='#978261';p.lineWidth=6;p.strokeRect(177,45,798,120)
  p.font='67'+font;p.letterSpacing='6px'
  p.textAlign='center';p.textBaseline='middle';p.fillStyle=paper;p.fillText('TIMES · SQUARE',w/2,109)
  p.letterSpacing='0px'
  text(51,445,['The Original 42nd Street','and Broadway Station'],35,true)
  text(51,548,['On October 27, 1904, the first subway in New',
    'York City opened between City Hall and 145th',
    'Street. The trains crossed Manhattan under',
    '42nd Street and turned north at Broadway.'])
  text(51,672,['Here, local trains served two side platforms.',
    'The express tracks ran between them. One',
    'door led straight into the Knickerbocker Hotel.',
    'Look up to see a copy of its carved lintel.'])
  text(589,440,['The 42nd Street Shuttle'],30,true)
  text(589,502,['In 1918, new lines on Lexington and Seventh',
    'Avenues opened for through service. A shuttle',
    'took over the short trip across town between',
    'Times Square and Grand Central.'])
  text(589,628,['In 2021, a wider island platform opened',
    'between tracks 1 and 4. Trains on both sides',
    'now have room for six cars.'])
  // Small period street elevation and track plan at the foot of the panel.
  p.fillStyle='#4b4a49';p.fillRect(51,804,510,292)
  for(let j=0;j<10;j++){
    const top=[881,932,861,903,839,950,940,901,925,887][j],u=51+j*51
    p.fillStyle=j%2?'#363536':'#29282a';p.fillRect(u,top,51,1096-top)
    p.fillStyle='#c5c1b6'
    for(let t=top+8;t<1082;t+=16)for(let k=0;k<4;k++)
      if((j+k*17+t)%3)p.fillRect(u+4+12*k,t,5,8)
  }
  p.fillStyle='#ced8da';p.fillRect(589,764,510,332)
  for(let i=0;i<6;i++){
    const platform=i===0||i===5
    p.strokeStyle=platform?'#fbf2d3':'#27364b';p.lineWidth=platform?27:13
    p.beginPath();p.arc(976,710,224+i*26,.42*Math.PI,.88*Math.PI);p.stroke()
    if(!platform){p.lineWidth=7;p.strokeStyle='#c4c7c8';p.stroke()}
  }
  text(875,820,['Original station','1904'],20,true)
  p.fillStyle='#fbf2d3';p.fillRect(613,1012,32,19)
  p.fillStyle='#27364b';p.fillRect(613,1048,32,12)
  p.fillStyle='#c4c7c8';p.fillRect(613,1051,32,6)
  text(656,1020,['Platforms'],17);text(656,1054,['Tracks'],17)
}

function relics(h:Hall){
  const {b,d,x,f,y,dir}=h
  // Behind the former Track 1 stopping point are the hotel doorway,
  // brown brick wainscot and a pair of surviving 42 mosaic panels.
  const v=11.795,u=-56.09
  wall(h,-59.01,-52.4,v)
  b.sweep(ceramic(b,'brick'),...h.span(-59.01,-52.4),[[x(v-.019),f],[x(v-.019),f+.848]],0xcaa073,.818)
  b.box('paint',d(-55.65),x(v-.042),f+.877,.058,.072,6.573,0x2c3c40)
  b.box('column',d(u),x(v-.12),f+1.098,.122,2.197,1.082,0x433a33)
  b.box('paint',d(u),x(v-.209),f+1.077,.069,2.133,.948,0x635951)
  b.box('steel',d(u+.377),x(v-.269),f+1.04,.106,.104,.082,steel)
  b.box('base',d(u),x(v-.118),f+2.283,.279,.245,1.531,0xb9a888)
  b.face(timesRelic(b,true),d(u),x(v-.261),f+2.286,1.492,.171,-dir*HALF)
  for(const offset of [-1.693,1.692]){
    b.face(timesRelic(b,false),d(u+offset),x(v-.051),f+1.827,.781,1.396,-dir*HALF)
    b.box('base',d(u+offset),x(v-.018),f+1.871,.052,1.567,.909,0xb0936b)
  }
  for(const height of [2.674,2.778])b.box('base',d(-55.65),x(v-.046),f+height,.059,.065,6.58,0x77532f)
  b.box('column',d(u),x(v-.54),y-.308,.161,.223,3.25,charcoal)
  b.box('lamp',d(u),x(v-.54),y-.432,.124,.046,3.12,0xfff1cf)
  const history=plate(b,'shuttle-history',1152,1152,historyPanel)
  const at=d(-52.41),panel=x(9.15)
  b.box('column',at,panel,f+1.266,1.903,1.903,.107,charcoal)
  flushPanel(b,history,at,panel,f+1.266,1.87,1.87,-dir*.059)
  b.box('base',at,panel,f+2.418,1.901,.238,.107,ivory)
  flushPanel(b,timesRelic(b,true),at,panel,f+2.418,1.876,.209,-dir*.059)
}

export function timesHall(h:Hall){
  const {b,d,x,f,y,dir,span,end,radius:r}=h
  // Access to adjoining routes remains west of the platform. Pedestrians
  // can walk on both sides of the surviving round piers in the old hall.
  pavement(h,-52.5,-end,-r,r,0x575452)
  pavement(h,westJunction+3.642,-52.5,-r,11.9,0x585551)
  b.sweep('cement',...span(westHall,-end),[[x(-r),y],[x(12),y]],0xaca597,2.134,.913)
  faceWall(h,-52.34,7.592,11.914)
  wall(h,-74.22,-69.53,11.9)
  wall(h,westHall,-86.874,11.9)
  wall(h,-52.5,-end,r)
  // Break the rail beside the track bumper for access to the wall unit.
  grille(h,-52.52,-51.96,r-.134)
  grille(h,-51.48,-end,r-.134)
  h.block(-52.52,-end,r-.201,r)
  wallHelpPoint(h,d(-51.72),x(r),dir)
  for(const v of [-2.45,1.745,5.92,9.673])lightRun(h,westJunction+3.642,v>4?-52.46:-end,v,y-.293)
  for(let i=0;i<8;i++){
    const u=-51.49-i*pitch
    const limit=i===0?r:11.86
    b.box('column',d(u),x((limit-r)*.5),y-.122,limit+r,.185,.148,0x726d65)
    if(i===0){rib(h,u,0);continue}
    for(const v of [0,7.472]){
      if(i===3&&v===0)continue
      pier(h,u,v,f,y-.157)
    }
    if(i%2===0)pier(h,u,3.739,f,y-.157)
  }
  for(const [u,w,name,lift] of [
    [-69.53,-59.01,'42 St & Broadway',undefined],
    [-86.874,-74.22,'43 St & Broadway','EL619']
  ] as const){
    const [a,z]=span(u,w)
    fareControl(h,{a,z,x:x(11.9),s:-dir,street:name,lift})
  }
  relics(h)
  // Small glass mosaic surround at the newer 43 Street entrance.
  b.face(ribbonPanel(b,6),d(-72.032),x(11.852),f+1.534,4.05,2.52,-dir*HALF)
  transferArcade(h)
  const exit=gateArrow(b,'43 St & Broadway',dir>0?-1:1,true)
  cross(h,-70.247,5.754,2.429,legend(b,'night'),exit,y-.236,f,.521)
  cross(h,-57.351,1.817,3.486,legend(b,'night'),legend(b,'times'),y-.205)
  cross(h,-60.243,9.833,2.386,exitSign(b,'42 St & Broadway'),legend(b,'west'),y-.216)
  ticker(h,-62.802,1.919)
}

export function timesHeaders(h:Hall){
  const {b}=h
  const west=legend(b,'times'),east=legend(b,'sixth')
  // The surviving web row down the island center is continuous. Split
  // transverse signs between the two clear aisles on either side of it.
  for(const u of [-39.012,-6.855,29.718]){
    for(const v of [-1.697,1.697])cross(h,u,v,2.1336,east,west)
  }
  for(const [u,v] of [[-20.574,-1.708],[2.286,1.708],[20.574,-1.708]])ticker(h,u,v)
}
