import {escape} from './ui.ts'
import {stationName} from './i18n.ts'
import type {Line,Dir,Stop} from './lines.ts'
import {stationSign} from './trip-planner.ts'

// Same arrow and cap-height proportions as the boards on the platform.
// The sign manual's 10-inch arrow has a 2¼-inch stem.
export function arrow(direction:'left'|'right'|'up'|'down'='right',size=20){
  const angle={up:0,right:90,down:180,left:270}[direction]
  return `<svg class="sign-arrow" aria-hidden="true" width="${size}" height="${size}" viewBox="-5 -5 10 10"><path fill="currentColor" transform="rotate(${angle})" d="M0 -5 4.46 -.54 2.87 1.05 1.125 -.82V5H-1.125V-.82L-2.87 1.05 -4.46 -.54Z"/></svg>`
}

export function directionArrow(line:Line,dir:Dir){
  switch(line.code){
    case 'NYCL':case 'NYCS':return arrow(dir===1?'right':'left')
    case 'NYC7':case 'NYC7X':return arrow(dir===1?'left':'right')
    default:return arrow(dir===1?'down':'up')
  }
}

export function stationBoard(stop:Stop){
  const fields=stationSign(stop)
  if(!fields)return `<strong>${escape(stationName(stop))}</strong>`
  const [title,subtitle]=fields
  return `<strong>${escape(title)}</strong><small>${escape(subtitle).replaceAll('|','<br>')}</small>`
}
