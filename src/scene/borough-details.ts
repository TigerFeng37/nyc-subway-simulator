import {type Batch,PI} from './geometry.ts'
import {plate,label,transferFace} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'

export function arrowTo(b:Batch,title:string,routes:string,side:number){
  return plate(b,'borough-guide-'+title+routes+side,1344,218,transferFace(title,routes,side))
}

// Equipment numbers sit on the frame, clear of the moving door leaves.
export function liftTag(b:Batch,code:string,d:number,x:number,k:number){
  const key=plate(b,'borough-id-'+code,256,64,(p,w,h)=>{
    p.fillStyle='#0d1518';p.fillRect(0,0,w,h)
    label(p,code,w/2,h/2,51,w-12,'#fff','center')
  })
  flushPanel(b,key,d,x+k*.822,2.277,.258,.064,-k*.052)
}

// Wrap small square tiles around the rounded supports. The widener
// above the blue field bears on a pair of narrow steel collars.
export function bluePier(b:Batch,d:number,x:number,h:number){
  const size=.264,n=24
  b.ribbon(porcelain(b),0x386888,n,(t,k)=>{
    const a=2*PI*t
    return [b.coord(d+size*Math.cos(a),x+size*Math.sin(a),h*k),2*t,1.5*h*k,k?1.07:.726]
  })
  b.pole('base',d,x,.128,.309,.256,0x536473)
  b.pole('steel',d,x,.281,.315,.062,0x919692)
  b.pole('base',d,x,h-.207,.338,.403,0x385462)
  for(const y of [h-.395,h-.277])b.pole('steel',d,x,y,.347,.036,0x869295)
}
