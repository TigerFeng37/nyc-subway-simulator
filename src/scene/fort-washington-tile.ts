// The 168 St IND photograph shows only three numerals in a short
// black panel. Keep the chart's two burgundy courses above each panel.
import {plate} from './union-signs.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {Wall} from './atlas-wall.ts'

const six=.1524
export function fortWall(w:Wall){
  const {ctx:{b},line,face,box,bays,band,border}=w
  const key=plate(b,'fort-tile-168',366,122,(p,width,height)=>{
    p.fillStyle='#171719';p.fillRect(0,0,width,height)
    p.strokeStyle='#f3f1e7';p.lineWidth=13;p.lineCap='square';p.lineJoin='round'
    p.beginPath()
    p.moveTo(66,33);p.lineTo(88,19);p.lineTo(88,103);p.moveTo(64,103);p.lineTo(112,103)
    p.moveTo(206,23);p.bezierCurveTo(183,6,153,27,153,67)
    p.bezierCurveTo(153,117,207,117,207,78)
    p.bezierCurveTo(207,47,171,46,154,66)
    p.stroke()
    for(const [y,x,r] of [[39,23,21],[81,27,24]]){
      p.beginPath();p.ellipse(277,y,x,r,0,0,Math.PI*2);p.stroke()
    }
    p.fillStyle='#4e4a46'
    for(const x of [121,243])p.fillRect(x,0,2,height)
    p.fillStyle='#827867';p.fillRect(0,0,width,2);p.fillRect(0,height-2,width,2)
  })
  const tile=porcelain(b),y=2.1336
  line(y-.056,y+2*six+.056,border,.015,tile,12*six)
  for(const offset of [0,six])line(y+offset,y+offset+six-.003,band,.023,tile,12*six)
  bays(4.572,(d,i,free)=>{
    if(!free)return
    const center=y-.056-1.5*six
    face(key,d,center,six*3,six,.023)
    // Steel brackets carry the lower cable runs under the glaze.
    if(i%2)return
    box('steel',d,0,.043,.917,.046,0x625e54,.066)
    for(const h of [.338,.468,.605])box('column',d,h-w.ctx.f,.06,.034,.209,0x433e36,.108)
  })
}
