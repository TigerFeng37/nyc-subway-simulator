// NOAA fractional-year solar position equations, with longitude east-positive.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
// Use UTC throughout. Local daylight saving time affects the clock reading,
// never the sun's position. As in Course, +X is east and -Z is north.
const rad=Math.PI/180,lat=40.75*rad,lon=-73.98,day=86400000
const {sin,cos,acos,asin}=Math
export type SkyTime='real'|'dawn'|'day'|'golden'|'dusk'|'night'
function fade(low:number,high:number,x:number){
  const t=Math.min(1,Math.max(0,(x-low)/(high-low)))
  return t*t*(3-2*t)
}
function orbit(ms:number){
  const y=new Date(ms).getUTCFullYear()
  const start=Date.UTC(y,0,1)
  const g=2*Math.PI*(ms-start-day/2)/(Date.UTC(y+1,0,1)-start)
  const offset=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
  const decl=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
  return {decl,noon:720-4*lon-offset}
}

export function solarPosition(ms:number){
  const {decl,noon}=orbit(ms)
  const h=(ms%day/60000-noon)*rad/4
  const x=-cos(decl)*sin(h)
  const y=sin(lat)*sin(decl)+cos(lat)*cos(decl)*cos(h)
  const z=sin(lat)*cos(decl)*cos(h)-cos(lat)*sin(decl)
  const elevation=asin(y)/rad
  const twilight=fade(-10,2,elevation)*(1-fade(2,15,elevation))
  const skyLight=fade(-10,12,elevation)
  const windows=1-fade(-7,5,elevation)
  const direct=fade(-.84,5,elevation)*(.36+.64*Math.sqrt(Math.max(0,y)))
  return {x,y,z,elevation,twilight,skyLight,windows,direct,timestamp:ms}
}

export function startTime(mode:SkyTime,now:number){
  if(mode==='real')return now
  const date=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'})
  const [m,d,y]=date.format(now).split('/').map(Number)
  const midnight=Date.UTC(y,m-1,d)
  const {decl,noon}=orbit(midnight+17*3600000)
  // Golden hour starts with the disc still above the roofs, giving
  // direct light and long shadows even on a short winter afternoon.
  const angle=mode==='golden'?7:-1.6
  const arc=4*acos((sin(angle*rad)-sin(lat)*sin(decl))/(cos(lat)*cos(decl)))/rad
  const offset=mode==='night'?600:mode==='day'?0:mode==='dawn'?-arc:arc
  return midnight+(noon+offset)*60000
}

/** Bind the selected start once. Pausing, resuming and fast-forwarding use
 * exactly the same elapsed time as the train, even across midnight. */
export class SolarClock {
  private mode?:SkyTime
  private epoch=0
  private second=-Infinity
  private position=solarPosition(0)
  get timestamp(){return this.second*1000}
  sample(mode:SkyTime,elapsed:number,now=Date.now()){
    if(mode!==this.mode){
      this.epoch=startTime(mode,now)-elapsed*1000
      this.second=-Infinity
      this.mode=mode
    }
    const second=Math.floor(this.epoch/1000+elapsed)
    if(this.second!==second){
      this.second=second
      this.position=solarPosition(second*1000)
    }
    return this.position
  }
}
