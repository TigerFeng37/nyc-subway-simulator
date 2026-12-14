import {drawBullet,drawMtaLogo,routeColor} from '../nyc-brand.ts'
import {HALF,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'
import {destinations} from './nyc-sign-content.ts'

type Ctx=CanvasRenderingContext2D
type Due={route:string;minutes:number;uptown:boolean}
type Stop=[string,string?]

const ink='#0c111a',white='#f7fbff',blue='#244773'
const width=576,height=1024

// A section of the arriving train's strip map, starting at 49 St. The
// through local and express routes have different stops south of 34 St.
const queens:Stop[]=[['57 St–7 Av','Q'],['5 Av/59 St'],['Lexington Av/59 St','456']]
const astoria:Stop[]=[['Queensboro Plaza','7'],['39 Av–Dutch Kills'],['36 Av'],['Broadway'],
  ['30 Av'],['Astoria Blvd'],['Astoria–Ditmars Blvd']]
const forestHills:Stop[]=[['Queens Plaza','EF'],['36 St','M'],['Steinway St','M'],['46 St','M'],
  ['Northern Blvd','M'],['65 St','M'],['Jackson Hts–Roosevelt Av','EFM7']]
const downtown:Stop[]=[['Times Sq–42 St','ACES1237'],['34 St–Herald Sq','BDFM']]
const local:Stop[]=[['28 St'],['23 St'],['14 St–Union Sq','L456'],['8 St–NYU'],['Prince St'],
  ['Canal St','JZ6'],['City Hall'],['Cortlandt St','ACE23'],['Rector St'],['Whitehall St','1']]
const express:Stop[]=[['14 St–Union Sq','L456'],['Canal St','JZ6'],['Atlantic Av–Barclays Ctr','BDQR2345'],
  ['36 St','DR'],['59 St','R'],['8 Av'],['Fort Hamilton Pkwy'],['New Utrecht Av','D'],['18 Av'],['20 Av']]
function strip({route,uptown}:Due){
  return uptown?queens.concat(route==='R'?forestHills:astoria):downtown.concat(route==='N'?express:local)
}

function type(p:Ctx,value:string,x:number,y:number,size:number,w:number,align:CanvasTextAlign='left',bold=false){
  p.font=(bold?'700 ':'500 ')+size+'px "Helvetica Neue",Helvetica,Arial,sans-serif'
  p.fillStyle=white;p.textBaseline='middle';p.textAlign=align
  p.fillText(value,x,y,w)
}

function section(p:Ctx,title:string,y:number,tail=''){
  p.fillStyle=blue;p.fillRect(0,y,width,44)
  type(p,title,16,y+23,26,382)
  if(tail)type(p,tail,width-18,y+23,24,150,'right')
}

function header(p:Ctx){
  p.fillStyle=ink;p.fillRect(0,0,width,height)
  drawMtaLogo(p,35,41,22)
  type(p,'Welcome to 49 St',67,42,29,356,'left',true)
  type(p,'Weekdays',width-17,42,23,126,'right')
}

function services(p:Ctx){
  header(p)
  section(p,'Service information',89)
  const lines=[
    ['N','Broadway Express','Express between 34 St–Herald Sq','and Canal St on weekdays'],
    ['R','Broadway Local','To Bay Ridge via Lower Manhattan','and the Montague St tunnel'],
    ['W','Broadway Local','To Whitehall St–South Ferry','weekdays only']
  ]
  for(const [i,[route,title,a,b]] of lines.entries()){
    const y=176+i*134
    drawBullet(p,route,47,y,25)
    type(p,title,92,y,30,458,'left',true)
    type(p,a,92,y+37,23,451)
    type(p,b,92,y+67,23,451)
    p.fillStyle='#4f5662';p.fillRect(18,y+95,width-36,2)
  }
  section(p,'Late nights',560)
  drawBullet(p,'N',47,654,25)
  type(p,'Local in Manhattan',92,654,31,458,'left',true)
  type(p,'Via Whitehall St and Lower Manhattan',92,700,22,451)
  section(p,'Accessibility',789)
  type(p,'Elevator to the Queens-bound platform',25,879,26,width-50,'left',true)
  type(p,'Northeast corner of W 49 St and 7 Av',25,926,25,width-50)
  type(p,'No transfer between platforms at 49 St',25,982,22,width-50)
}

function arrivals(p:Ctx,rows:Due[]){
  const [first,next]=rows
  const {route,uptown}=first
  const stops=strip(first)
  const destination=(row:Due)=>destinations[row.route][Number(row.uptown)]
  const wait=(row:Due)=>row.minutes?row.minutes+' min':'Now'
  header(p)
  section(p,'Next train',89,'Status')
  drawBullet(p,route,57,191,40)
  type(p,'to '+destination(first),116,177,30,325,'left',true)
  type(p,uptown?'Uptown & Queens':route==='W'?'Downtown':'Downtown & Brooklyn',116,214,21,315)
  type(p,wait(first),549,183,27,94,'right',true)
  const step=46
  const x=212,y=278
  p.fillStyle=routeColor(route);p.fillRect(x-4,y,8,stops.length*step+5)
  type(p,'49 St',x+26,y,25,270,'left',true)
  p.fillStyle='#42a8ea';p.fillRect(x-13,y-13,26,26)
  for(const [index,[name,links]] of stops.entries()){
    const v=y+(index+1)*step
    p.fillStyle=white;p.beginPath();p.arc(x,v,7,0,Math.PI*2);p.fill()
    type(p,name,x+26,v,23,317)
    if(links)for(let i=0;i<links.length;i++){
      drawBullet(p,links[i],x-30-23*(links.length-i-1),v,11)
    }
  }
  if(uptown&&route==='R'||!uptown&&route!=='W'){
    type(p,'Continues to '+destination(first),x+26,y+(stops.length+1)*step,19,309)
  }
  section(p,'Later train',902,'Status')
  drawBullet(p,next.route,34,984,23)
  type(p,'to '+destination(next),75,984,26,361)
  type(p,wait(next),549,984,25,99,'right')
}

// The two portrait screens share a bank on the orange brick wall. Only
// the train display changes, and it follows the same rows as the LCDs.
export function informationPair(b:Batch,d:number,x:number,f:number,s:number,clock:string,rows:Due[]){
  for(const side of [-1,1]){
    const key=side<0?'nyc-r15-service':clock+'-information'
    b.ownSign(key)
    if(!b.kit.has(key)){
      b.kit.sign(key,canvasMap(width,height,p=>side<0?services(p):arrivals(p,rows)),1.1)
    }
    const at=d+side*s*.405
    b.box('steel',at,x+s*.078,f+1.37,.092,1.369,.783,0x9a9c9e)
    b.box('rubber',at,x+s*.124,f+1.37,.024,1.36,.776,0x111317)
    b.face(key,at,x+s*.139,f+1.37,.738,1.312,s*HALF)
    b.box('light',at,x+s*.138,f+.7,.004,.004,.008,0x94d6cf)
  }
}

export function updateInformation(b:Batch,clock:string,rows:Due[]){
  const key=clock+'-information'
  if(!b.kit.has(key))return
  const tex=b.kit.material(key).map!
  arrivals((tex.image as HTMLCanvasElement).getContext('2d')!,rows)
  tex.needsUpdate=true
}
