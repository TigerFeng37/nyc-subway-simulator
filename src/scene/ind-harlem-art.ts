// Two different glass-mosaic commissions, interpreted with new drawings.
// Keep the white field of the renovated 163rd Street walls visible through
// the foliage. At Cathedral Parkway the ochre, clay and jade fill each bay.
import type {Harlem} from '../nyc-ind-harlem.ts'
import {harlemIds} from '../nyc-ind-harlem.ts'
import {PI,random,type Batch} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'
import {blockTile,ceramicName} from './atlas-tiles.ts'
import type {Wall} from './atlas-wall.ts'

type Paint=CanvasRenderingContext2D
const sea=['#073e48','#268883','#2ba7a2','#005876','#6c983c','#a5b940','#2f7750','#17704f']
const warm=['#c93f28','#fd993b','#f9cf5a','#cc4a8d','#774d8b','#ef6841']
function fill(p:Paint,ink:string){
  p.closePath();p.fillStyle=ink;p.fill()
}
function eye(p:Paint,x:number,y:number,w:number,h:number,ink:string,angle=0){
  p.beginPath();p.ellipse(x,y,w,h,angle,0,PI*2);fill(p,ink)
}
function stem(p:Paint,x:number,y:number,a:number,s:number,seed:number){
  const rand=random(seed+3)
  p.save();p.translate(x,y);p.rotate(a);p.scale(s,s)
  p.strokeStyle=sea[3];p.lineWidth=5
  p.beginPath();p.moveTo(0,0);p.bezierCurveTo(52,-20,117,-164,207,-127);p.stroke()
  for(let i=0;i<14;i++){
    const t=i/14,k=i%2?-1:1,c=(i+seed)%8
    const size=(1-t)*.66+rand()*.54+.22
    p.save()
    p.translate(198*t,-125*t*t*(3-2*t)-14*t)
    p.rotate(-.584+t*t*.621)
    p.scale(size,size*k)
    p.beginPath();p.moveTo(0,1)
    p.bezierCurveTo(12,-11,47,-2,82,-118)
    p.bezierCurveTo(43,-105,9,-89,0,1);fill(p,sea[c])
    p.beginPath();p.moveTo(0,0)
    p.bezierCurveTo(24,-76,49,-66,82,-118)
    p.bezierCurveTo(66,-39,22,-71,0,0);fill(p,c%2?sea[(c+3)%8]:'#f6cf5f')
    if(!(i%3))for(let j=0;j<7;j++)eye(p,42+j*3.8,-82-j,2.34,3.57,warm[(i+j)%6],-.6)
    p.restore()
  }
  p.restore()
}
function garden(p:Paint,w:number,h:number,n:number){
  const rand=random(16375+n)
  p.fillStyle='#f1f0ed';p.fillRect(0,0,w,h)
  if(n%2){p.translate(w,0);p.scale(-1,1)}
  const x=664+n*46
  for(let i=0;i<78;i++){
    const u=rand()*w
    eye(p,u,187+Math.sin(u/87)*64+rand()*91-45,rand()*9+3,rand()*11+4,warm[i%6],rand())
  }
  for(let i=0;i<8;i++){
    const k=i%2?-1:1,x0=x+k*(29+i*57)
    stem(p,x0,224+Math.sin(i*2)*81,k<0?PI+.82-rand()*1.41:rand()*1.82-.56,.63+rand()*.59,n*12+i)
  }
  const clay=n<2?'#f69525':'#35b9ae',shade=n<2?'#da431e':'#085980'
  p.beginPath();p.moveTo(x-152,365);p.bezierCurveTo(x-46,276,x-142,175,x-21,146)
  p.bezierCurveTo(x+107,129,x+105,304,x+210,306)
  p.bezierCurveTo(x+211,347,x+26,279,x-152,365);fill(p,clay)
  eye(p,x-8,119,47,63,shade,.52)
  for(let i=0;i<18;i++){
    const a=i/17*PI
    eye(p,x+78*Math.cos(a),80-29*Math.sin(a),7+5*rand(),27+24*rand(),warm[i%6],a-PI/2+.23)
  }
  for(let i=0;i<151;i++){
    const dx=rand()*122-61
    eye(p,x+dx,237-63*Math.sin(i*.38)-dx*.2,5.1,9.9,(i%4?sea:warm)[i%6],i)
  }
  for(const d of [-20,13]){
    eye(p,x+d,120,12,7,'#e8dcbd',-.23);eye(p,x+d+3,119,5,7,sea[0])
  }
}
const sand='#d99d36',rice='#f3dea0',red='#a43c20',jade='#206747',black='#1b2a30',moss='#94933e'
function wheels(p:Paint,w:number,h:number,n:number){
  p.fillStyle=n%2?moss:sand;p.fillRect(0,0,w,h)
  const home=n%2?352:1092
  for(let i=0;i<6;i++){
    const o=i*308-100
    eye(p,o,111*(i%2)+108,109+i*14,269,[red,jade,moss,rice][(n+i)%4],.27)
    p.beginPath();p.moveTo(o-152,403);p.lineTo(o+24,104);p.lineTo(o+214,393);fill(p,i%2?red:jade)
  }
  for(let i=0;i<4;i++){
    const x=128+i*413,y=i%2?271:132,r=64+(i*73+n*123)%72
    eye(p,x,y,r,r,black);eye(p,x,y,r-19,r-19,i%2?sand:rice)
    for(let j=0;j<7;j++){
      p.save();p.translate(x,y);p.rotate(j*PI*2/7+n)
      p.fillStyle=black;p.fillRect(-6,0,13,r-9);p.restore()
    }
    eye(p,x,y,21,21,black);eye(p,x,y,11,11,red)
  }
  for(let j=0;j<3;j++){
    p.beginPath();p.moveTo(-17,145)
    p.bezierCurveTo(475,542,564,-189,1002,187);p.bezierCurveTo(1196,389,1289,267,w+23,105)
    p.lineWidth=[92,75,57][j];p.strokeStyle=[black,red,rice][j];p.stroke()
  }
  p.fillStyle=black
  for(const k of [-1,1])p.fillRect(home+k*64,140,15,229)
  for(let j=0;j<8;j++)p.fillRect(home-57,191+j*22,123,9)
  p.fillRect(home-85,84,177,111)
  p.beginPath();p.moveTo(home-116,91);p.lineTo(home+5,11);p.lineTo(home+113,91);fill(p,black)
  p.fillStyle=rice;p.fillRect(home-26,112,54,82)
  p.fillStyle=sand;p.fillRect(home-64,114,23,31);p.fillRect(home+47,114,23,31)
  for(let j=0;j<10;j++){
    const x=j*53+302,y=163+82*Math.sin(x*.007)+11*(j%2)
    eye(p,x,y,16,10,black,-.37);eye(p,x-20,y+8,8,8,black)
    for(let i=0;i<4;i++)eye(p,x+17+i,y+3-i*5,3,3,black)
  }
  p.save();p.translate(w-home,59)
  for(let i=0;i<4;i++){
    p.rotate(PI/2);p.beginPath();p.moveTo(-14,0);p.lineTo(0,62);p.lineTo(14,0);fill(p,rice)
  }
  p.restore()
}
export function commission(b:Batch,id:'A10'|'A17',n:number){
  return mosaic(b,'harlem-'+id+'-'+n,1536,384,(p,w,h)=>(id==='A10'?garden:wheels)(p,w,h,n),5,'atlas-')
}
const names={A10:'163',A11:'155',A14:'135',A16:'116',A17:'110'}
function passage(id:Harlem,i:number,east:boolean){
  if(id==='A10')return i< -13?[-1,'161 ST.']:[i< -7?1:-1,'162 ST.']
  if(id==='A11')return [i<1?1:-1,'155 ST.']
  if(id==='A14')return [i<0?-1:1,i<0?'135 ST.':'137 ST.']
  if(id==='A17')return !east&&i>4?[i<9?1:-1,'110 ST.']:[i< -8?1:-1,'109 ST.']
  return [i< -13?1:-1,'116 ST.']
}
export function indLocalWall(w:Wall){
  const {ctx:{b,deck},track,face,stop,bays,box,name}=w
  const id=stop.gtfs as Harlem
  if(track||!harlemIds.includes(id))return false
  const east=deck.uptown,esi=id==='A10'||id==='A17'
  bays(4.572,(d,i,free)=>{
    if(!free)return
    const n=(i%4+4)%4
    if(id==='A10'&&i===(east?-11:-10)){
      face(commission(b,id,east?0:1),d,1.434,4.55,1.679,.031)
      return
    }
    if(id==='A11'&&i>=14&&i<=16){
      box('base',d,1.482,4.554,2.872,.04,0x22282a)
      if(i===15){
        box('steel',d,1.273,1.842,2.55,.044,0x57554b,.076)
        for(const k of [-1,1]){
          box('paint',d+k*.443,1.283,.845,2.45,.046,0x746854,.103)
          box('steel',d+k*.135,.942,.066,.421,.04,0xbab6aa,.152)
        }
        face(blockTile(b,stop,'NO ADMITTANCE'),d,1.723,1.481,.125,.142)
      }else for(let j=0;j<15;j++)box('column',d,.212+j*.178,4.496,.102,.076,0x60625b,.083)
      return
    }
    if(!n){
      const mid=esi?1.981:1.942
      face(ceramicName(b,stop),d,mid,esi?3.804:2.282,esi?.813:.542,.029)
      const [k,label]=passage(id,i,east)
      const right=(k===1)!==east
      const s=right?label+' →':'← '+label
      face(blockTile(b,stop,s),d,mid-(esi?.542:.437),s.length*.153,.154,.039)
    }else if(n===2&&(i+26)%8===0)name(d,1.583,2.426)
    else face(blockTile(b,stop,names[id]),d,1.875,.461,.154,.03)
  })
  return true
}
