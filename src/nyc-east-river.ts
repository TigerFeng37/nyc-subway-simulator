// Railhead, roadway and walkway run on different vertical curves on the
// Williamsburg Bridge. Metres from mid-channel and metres NAVD88. East
// River and its bridge parks share the same zero as the city terrain.
// USGS NY_NewYorkCity returns at 40 m intervals, rounded and smoothed.
// Interpolate railhead over visible ties, or the lower roadway on the
// Manhattan Bridge where the upper deck hides both outer track pairs.
import {elevation,type Track} from './course.ts'
import {mix,smoothstep} from './lines.ts'

const step=40
const manhattan=[36.03,37.13,38.32,39.69,40.99,42.11,43.07,43.74,44.23,44.55,
  44.71,44.73,44.59,44.27,43.81,43.17,42.36,41.16,39.87,38.57,37.32]
const williamsburg=[36.96,37.79,38.66,39.60,40.48,41.23,41.91,42.60,43.30,44.01,
  44.37,44.21,43.71,43.05,42.28,41.53,40.79,40.03,39.19,38.28,37.29]
const road=[33.09,34.53,36,37.35,38.65,39.93,41.13,42.27,43.31,44.07,
  44.35,44.14,43.57,42.69,41.56,40.44,39.33,38.08,36.73,35.31,33.89]
const reach=step*(manhattan.length-1)/2
export function bridgeCrest(man:boolean){return (man?manhattan:williamsburg)[reach/step]}

function curve(a:number[],u:number){
  const t=(u+reach)/step,i=Math.floor(t)
  if(i<0)return a[0]+t*(a[1]-a[0])
  if(i>=a.length-1)return a.at(-1)!+(t-a.length+1)*(a.at(-1)!-a.at(-2)!)
  const x=t-i,left=a[i],right=a[i+1]
  const start=i===0?right-left:(right-a[i-1])/2
  const end=i+2===a.length?right-left:(a[i+2]-left)/2
  return mix(left,right,x*x*(3-2*x))+x*(1-x)*((1-x)*start-x*end)
}

export function williamsburgRoad(u:number){
  return mix(curve(road,u)-curve(williamsburg,u),-.112,smoothstep(465,786,Math.abs(u)))
}
export function williamsburgWalk(u:number){
  // Over the two anchorages the red paths separate and ramp again.
  return mix(Math.max(.81,williamsburgRoad(u)+4.8),3.46,smoothstep(404,562,Math.abs(u)))
}

// Ease out of the measured arc, follow a steady grade and flatten before
// reaching each station. Include the lower express track at Canal Street.
export function riverRails(profile:Track['profile'],mid:number,sign:number,man:boolean,local?:Track['railLevel']){
  const i=profile.findIndex(([d])=>Math.abs(mid-d)<1)
  const sample=man?manhattan:williamsburg
  function approach(side:number){
    const [d,y,r]=profile[i+side*sign]
    const edge=d-r*side*sign
    const start=curve(sample,side*reach),end=y+(local?.(edge)??0)
    const length=Math.abs(mid-edge)-reach
    const slope=(start-curve(sample,side*(reach-step)))/step
    const ease=70,grade=(end-start-slope*ease*.5)/(length-ease)
    return (x:number)=>{
      if(x>=length)return
      if(x<ease)return start+x*(slope+(grade-slope)*x/(2*ease))
      if(x>length-ease)return end-grade*(length-x)**2/(2*ease)
      return start+ease*(slope-grade)*.5+x*grade
    }
  }
  const before=approach(-1),after=approach(1)
  return (d:number)=>{
    const u=(d-mid)*sign
    const height=u< -reach?before(-u-reach):u>reach?after(u-reach):curve(sample,u)
    return height===undefined?local?.(d)??0:height-elevation(profile,d)
  }
}
