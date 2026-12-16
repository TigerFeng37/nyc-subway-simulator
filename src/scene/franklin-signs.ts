import {drawBullet,drawMtaLogo} from '../nyc-brand.ts'
import type {Batch} from './geometry.ts'
import {arrow,center,exitModule,lines,panel,textLine,top} from './nyc-sign-graphics.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {label,plate} from './union-signs.ts'
import {iron} from './franklin-plan.ts'

// Each bullet precedes its own destination. Following the C in the
// wrong direction here means walking back across Fulton Street.
export function bridgeBoard(b:Batch){
  return plate(b,'franklin-crossing',1344,218,panel((p,w)=>{
    arrow(p,6,center,5)
    const mid=12+(w-12)*.458
    drawBullet(p,'C',15,top+2.262,2.53)
    textLine(p,'To Euclid Av',18.25,top,mid-19,4.1)
    drawBullet(p,'S',mid+2.67,top+2.262,2.53)
    lines(p,['Shuttle to','Prospect Park'],mid+6,w-mid-6.4,4.05)
  }))
}

export function lobbyBoard(b:Batch){
  return plate(b,'franklin-24-hour',1344,218,panel((p,w)=>{
    arrow(p,6,center,5)
    exitModule(p,12)
    textLine(p,'Franklin Av & Fulton St',37,top,w-37.3,2.94)
    drawBullet(p,'S',38.756,top+5.458,1.763)
    textLine(p,'Shuttle',41.041,top+4,w-41.514,2.94)
    textLine(p,'24 hour booth',37,top+7.914,w-37.37,2.94)
  }))
}

export function galleryBoard(b:Batch){
  return plate(b,'franklin-exit-euclid',1344,218,panel((p,w)=>{
    arrow(p,6,center,5,0,true)
    exitModule(p,12)
    drawBullet(p,'C',39.241,top+2.47,2.673)
    textLine(p,'To Euclid Av',42.621,top,w-43,4.162)
  }))
}

export function serviceDoor(b:Batch,d:number,x:number){
  const sign=plate(b,'franklin-no-access',480,112,(p,w,h)=>{
    p.fillStyle='#16171b';p.fillRect(0,0,w,h)
    label(p,'Employees Only',w/2,h*.523,51,w-31,'#fff','center')
  })
  b.box('steel',d+.037,x,1.083,1.108,2.166,.109,0x938e82)
  b.box('column',d+.097,x,1.046,.985,2.092,.044,0xb3ab95)
  b.box('steel',d+.123,x,.11,.91,.189,.021,0x747571)
  b.box('steel',d+.148,x+.32,.974,.219,.036,.06,0x8b8780)
  b.box('steel',d+.119,x+.394,.961,.093,.315,.041,0x9d9383)
  b.box('base',d+.123,x,1.723,.522,.126,.033,iron)
  flushPanel(b,sign,d,x,1.723,.514,.119,.144)
}

// A compact original diagram for the station information case. The
// only intermediate stop on the shuttle without a transfer is Park Pl.
export function shuttleMap(b:Batch,d:number,x:number){
  const guide=plate(b,'franklin-guide',800,920,(p,w,h)=>{
    p.fillStyle='#efece2';p.fillRect(0,0,w,h)
    p.fillStyle='#1f2e4f';p.fillRect(0,0,w,128)
    drawMtaLogo(p,66,64,43)
    label(p,'Franklin Avenue',140,65,71,578)
    drawBullet(p,'S',86,208,39)
    label(p,'Franklin Av Shuttle',148,208,62,624,'#141c20')
    p.fillStyle='#71757d';p.fillRect(76,313,20,440)
    const stops=[['Franklin Av','C'],['Park Pl',''],['Botanic Garden','2345'],['Prospect Park','BQ']]
    for(const [j,[stop,routes]] of stops.entries()){
      const y=323+j*137
      p.beginPath();p.arc(86,y,19,0,2*Math.PI)
      p.fillStyle=routes?'#fff':'#111';p.fill()
      p.strokeStyle='#181d25';p.lineWidth=6;p.stroke()
      label(p,stop,146,y,54,361,'#131819')
      for(const [i,route] of [...routes].entries())drawBullet(p,route,541+62*i,y,26)
      if(!j)label(p,'You are here',146,y+46,32,314,'#b62f28')
    }
    p.fillStyle='#c9c7bf';p.fillRect(34,815,w-68,4)
    label(p,'Subway service information',36,865,39,w-72,'#171d24')
  })
  b.box('column',d+.055,x,1.334,1.198,1.402,.103,0x282929)
  b.box('steel',d+.116,x,1.334,1.123,1.304,.034,0x9e998d)
  flushPanel(b,guide,d,x,1.334,1.072,1.241,.146)
  for(const k of [-1,1])b.box('steel',d+.115,x+k*.576,1.334,.032,.084,.046,0x807e71)
}
