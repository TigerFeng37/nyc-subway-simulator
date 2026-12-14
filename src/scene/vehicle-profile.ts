import {models,type Kind} from './road-fleet.ts'
import type {Point} from './vehicle-parts.ts'

export const sides=[-1,1]
export function span(n:number){return Array.from({length:n+1},(_,i)=>i/n)}
export function mix(a:number,b:number,t:number){return a+(b-a)*t}
const clamp=(t:number)=>Math.max(0,Math.min(1,t))

// The fenders, hood, roof and glazing share boundary curves. Keep the
// coordinates in metres, including the few mm for seals and panel gaps.
// u traverses the car from -1 to 1, t runs front to rear and v runs up.
export function profile(kind:Kind){
  const m=models[kind],{front,back,rake,crown,axle,rear,w,end,belt,roof}=m
  const truck=kind==='truck'||kind==='tanker'||kind==='ambulance'
  const bed=back<1,van=kind==='van'||kind==='verizon',heavy=bed||van
  const saloon=m===models.sedan,wagon=kind==='suv'||kind==='patrol',hatch=kind==='hatch'
  const cut=heavy?.14:wagon?.261:.286
  const ground=heavy?.236:wagon?.218:.172
  const begin=-end+cut,stop=end-cut
  const slope=bed?0:van?.009:wagon?.039:.048
  const upper=w*(van?.898:bed?.861:wagon?.824:.768)
  const camber=heavy?.045:wagon?.056:.062
  function sill(z:number){
    const nose=clamp((front-z)/(front-begin))
    return belt+Math.min(back,Math.max(front,z))*slope-(heavy?.065:saloon?.117:.101)*nose**1.75
  }
  // Scale along the rocker, lower door crease, shoulder, then roll over
  // into the base of the glazing. The lips flare just above the tyres.
  const breaks=[0,.092,.183,.562,.771,.836,.935,1]
  const widths=heavy?[.938,.957,.974,.986,.988,.992,.971,.945]:
    [.891,.964,.983,.974,.997,1,.978,.925]
  function flank(z:number,y:number){
    const v=clamp((y-ground)/(sill(z)-ground))
    let i=1
    while(breaks[i]<v)i++
    const regular=mix(widths[i-1],widths[i],(v-breaks[i-1])/(breaks[i]-breaks[i-1]))
    const delta=Math.min(Math.abs(z-axle),Math.abs(z-rear))
    const flare=Math.exp(-3*delta*delta)*(.026+.055*(1-v))*(1-v**4)
    return Math.min(w+.008,w*regular+flare)
  }
  const side=(s:number,z:number,y:number,lift=0):Point=>[s*(flank(z,y)+lift),y,z]
  // Small-radius wrap at each bumper corner, with the foremost point
  // at the impact strip and a second, softer return under the valance.
  function fascia(k:number,u:number,y:number,lift=0):Point{
    const z=k<0?begin:stop,v=clamp((y-ground)/(sill(z)-ground))
    const rounding=cut*(.243*u*u+.152*u**6+.605*u**22)
    const sweep=(heavy?.031:.071)*(1-u*u)*((v-.413)*1.85)**2
    return [u*flank(z,y),y,k*(end-rounding-sweep+lift)]
  }
  function sideWindow(s:number,t:number,v:number,lift=0):Point{
    const foot=mix(front,back,t),head=mix(rake,crown,t)
    const bow=Math.sin(v*Math.PI)
    const x=mix(flank(foot,sill(foot)),upper-(heavy?.014:.044)*(2*t-1)**2,v)+bow*(heavy?.017:.027)
    const arc=(heavy?.051:wagon?.066:.079)*(1-t)**3+(heavy?.026:wagon?.044:.084)*t**3-(heavy?.009:wagon?.014:.02)
    const y=mix(sill(foot),roof-camber-arc,v)+bow*(heavy?.013:.036)
    return [s*(x+lift),y,mix(foot,head,v)]
  }
  const screen=(k:number,u:number,v:number,lift=0):Point=>{
    const [w,y,z]=sideWindow(1,k<0?0:1,v)
    const c=1-u*u
    const flat=k>0&&heavy
    return [w*u,y+c*mix(flat?0:.038,camber,v),
      z+k*(c*mix(flat?.052:heavy?.136:.192,flat?.021:.065,v)+lift)]
  }
  const canopy=(u:number,t:number,lift=0):Point=>{
    const [w,y,z]=sideWindow(1,t,1),c=1-u*u
    return [w*u,y+c*camber+lift,z+c*((heavy?.021:.065)*t**3-.065*(1-t)**3)]
  }
  return {kind,m,bed,heavy,van,saloon,wagon,hatch,truck,ground,breaks,begin,stop,
    sill,side,flank,fascia,sideWindow,screen,canopy}
}
export type Profile=ReturnType<typeof profile>
