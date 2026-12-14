import type {Batch} from './geometry.ts'
import {drawBullet} from '../nyc-brand.ts'
import {plate} from './union-signs.ts'
import {accessibility,arrow,center,enamel,exitModule,label,lines,panel,textLine,top} from './nyc-sign-graphics.ts'
import {streetAt} from './nyc-sign-exits.ts'

// The red Exit block and the street name flank a separate emissive display.
// The reverse face is read while descending to the boarding island.
export function sasExit(b:Batch,id:string,offset:number){
  const street=streetAt(id,offset).match(/E (\d+) St/)![1]
  const both=id==='Q03'&&Math.abs(offset)<40
  const copy=both?['72 Street','69 Street','2 Avenue']:[street+' Street &','2 Avenue']
  return plate(b,'nyc-sas-exit-'+(both?'72-69':street),1872,212,panel((p,w)=>{
    // Keep the center of the physical LED cabinet at 52.2% of the span.
    arrow(p,5.2,center,4.7)
    exitModule(p,10.5,w*.357-10.5)
    p.fillStyle='#070708';p.fillRect(w*.36,.8,w*.324,12.58)
    lines(p,copy,w*.697,w*.295)
  }))
}

export function sasDirections(b:Batch,id:string,northRight:boolean,insert=false){
  const terminal=id==='Q05'
  return plate(b,'nyc-sas-direction-'+[terminal,northRight].join('-')+(insert?'-led-well':''),1872,212,panel((p,w)=>{
    // The stair header is a single cabinet. The exit face has its module
    // at 52.2% across, so its back has the same opening at 47.8%.
    if(insert){
      p.fillStyle='#070708';p.fillRect(w*.316,.8,w*.324,12.58)
    }
    for(const dir of [-1,1]){
      const up=(dir>0)===northRight
      const left=dir<0
      arrow(p,left?6:w-6,center,5,dir)
      const words=terminal?['Track '+(up?'2':'1')]:up?['Uptown to','96 Street']:['Downtown &','Brooklyn']
      if(insert){
        const a=left?12:w*.651,z=left?w*.305:w-12
        lines(p,words,a,z-a,4.25,top,terminal&&!left?'right':'left')
      }else{
        drawBullet(p,'Q',left?17.75:w-17.75,center,5)
        lines(p,words,left?24:w/2+1,w/2-25,4.25,top,left?'left':'right')
      }
    }
  }))
}

export function sasStairs(b:Batch,id:string){
  const terminal=id==='Q05'
  return plate(b,'nyc-sas-stairs-'+terminal,1552,224,panel((p,w)=>{
    arrow(p,6,center,5,0,true)
    drawBullet(p,'Q',17.7,center,5)
    lines(p,terminal?['Downtown & Brooklyn']:['Uptown to 96 Street','Downtown & Brooklyn'],24,w-25)
  }))
}

// The Roosevelt Island blade uses a stacked arrow in the red field and a
// compact elevator pictogram beneath the station name.
export function rooseveltExit(b:Batch){
  return plate(b,'nyc-sas-roosevelt',1008,264,panel((p,w)=>{
    exitModule(p,0,12,true)
    textLine(p,'Roosevelt Island',12.65,top,w-13.15,3.95)
    accessibility(p,14.9,top+7.73,2.22)
    textLine(p,'Elev to street',17.85,top+5.66,w-18.35,3.66)
  }))
}

// This transfer is at street level. Point to the street intersection
// without implying that an internal passage is available.
export function lexingtonWalk(b:Batch){
  return plate(b,'nyc-sas-lex-walk',710,790,(p,w,h)=>{
    enamel(p,w,h)
    label(p,'For transfer to',19,127,88,668)
    for(const [i,r] of [...'456NRW'].entries())drawBullet(p,r,72+i*109,222,52)
    for(const [i,line] of ['walk to 60 St &','Lexington Av.','Transfer at','street level.'].entries())
      label(p,line,19,338+i*102,89,668)
  })
}
