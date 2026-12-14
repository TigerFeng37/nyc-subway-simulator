// MTA Brand Colors / Subway, SIR & ADA. The route here is the service
// printed on the train, independent of the simulation's internal line ID.
// https://www.mta.info/document/168976
export const MTA_BLUE='#08179C'
const palette:Record<string,string>={
  A:'#0062CF',C:'#0062CF',E:'#0062CF',
  B:'#EB6800',D:'#EB6800',F:'#EB6800',M:'#EB6800',
  G:'#799534',J:'#8E5C33',Z:'#8E5C33',L:'#7C858C',S:'#7C858C',
  N:'#F6BC26',Q:'#F6BC26',R:'#F6BC26',W:'#F6BC26',T:'#008EB7',
  1:'#D82233',2:'#D82233',3:'#D82233',4:'#009952',5:'#009952',
  6:'#009952',7:'#9A38A1',SIR:MTA_BLUE
}
export function routeColor(route:string){
  const label=route.replace(/^([67F])X$/,'$1')
  return Object.hasOwn(palette,label)?palette[label]:palette.S
}

type Ctx=CanvasRenderingContext2D
const font='Helvetica Neue,Helvetica,Arial,Inter Variable,sans-serif'
const svgStart='<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 100 100" role="img"'

// MTA perspective lettering, adapted from the CC0 Simple Icons outline.
// https://github.com/simple-icons/simple-icons/blob/develop/icons/mta.svg
// The left stroke of the M is flush with the edge of the roundel.
const letters='M1.077 5.323l3.307.583.91 6.965.066-.004.998-6.615 3.309.58v10.735l-2.089.367V13.32l.032-2.327-.092-.005-1.246 7.18-2.075.366L2.672 10.8l-.092-.007.112 2.707v5.298l-1.364.24A11.932 12 0 0 1 1.077 5.323Z'+
  'M15.171 10.07l-1.293-.109v6.861l-1.926.34-.004-7.371-1.637-.145V6.944l4.86.85Z'+
  'M18.839 15.954l-1.142.198-.134-1-1.113.145-.14 1.1-1.473.26 1.458-8.651 1.385.24Z'+
  'M17.359 13.462l-.305-2.642h-.068l-.31 2.682Z'

export function drawMtaLogo(c:Ctx,x:number,y:number,r:number,fill=MTA_BLUE,ink='#fff'){
  c.save()
  c.translate(x,y)
  c.scale(r/11.932,r/12)
  c.beginPath()
  c.ellipse(0,0,11.932,12,0,0,2*Math.PI)
  c.fillStyle=fill
  c.fill()
  c.translate(-10.991,-12)
  c.fillStyle=ink
  c.fill(new Path2D(letters),'evenodd')
  c.restore()
}

function bulletStyle(route:string){
  const diamond=/^[67F]X$/.test(route)
  const label=diamond?route[0]:Object.hasOwn(palette,route)?route:'?'
  const size=label==='SIR'?39:diamond?65:label==='Q'?69:76
  const ink=/^[NQRW]$/.test(label)?'#000':'#fff'
  const baseline=50+size*(label==='Q' ? .30 : .355)
  return {label,diamond,size,ink,baseline,fill:routeColor(label)}
}

export function drawBullet(c:Ctx,route:string,x:number,y:number,r:number){
  const {label,diamond,size,ink,baseline,fill}=bulletStyle(route)
  c.save()
  c.translate(x,y)
  c.scale(r/50,r/50)
  c.beginPath()
  if(diamond){
    c.moveTo(0,-50)
    c.lineTo(50,0)
    c.lineTo(0,50)
    c.lineTo(-50,0)
    c.closePath()
  }else c.arc(0,0,50,0,2*Math.PI)
  c.fillStyle=fill
  c.fill()
  c.fillStyle=ink
  c.font=`700 ${size}px ${font}`
  c.letterSpacing='0px'
  c.textAlign='center'
  c.textBaseline='alphabetic'
  c.fillText(label,0,baseline-50)
  c.restore()
}

export function bulletSvg(route:string){
  const {label,diamond,size,ink,baseline,fill}=bulletStyle(route)
  const shape=diamond?'<path d="M50 0 100 50 50 100 0 50Z"':'<circle cx="50" cy="50" r="50"'
  return `${svgStart} class="route-bullet" aria-label="${label}${diamond?' express':''}">${shape} fill="${fill}"/><text x="50" y="${baseline}" text-anchor="middle" fill="${ink}" font-size="${size}" font-family="${font}" font-weight="700">${label}</text></svg>`
}
