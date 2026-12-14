import {CatmullRomCurve3,Vector3} from 'three'

// East/south metres on the shoreline survey, independent of track and
// direction. The two branches of each circuit keep to starboard through
// the spans. The slower turns are outside the railway crossing.
type Point=[east:number,south:number]
const tracks:Record<string,Point[]>={
  manhattan:[
    [-140,3183],[246,3157],[644,3108],[890,3075],[979,3030],[994,2968],
    [934,2911],[742,2918],[356,2997],[-126,3037],[-389,3078],[-610,3184],
    [-858,3370],[-994,3538],[-1039,3671],[-977,3733],[-876,3689],
    [-763,3506],[-593,3331],[-388,3220]
  ],
  williamsburg:[
    [1600,2370],[1738,2048],[1861,1733],[1919,1473],[1890,1361],[1810,1338],
    [1744,1406],[1644,1734],[1524,2054],[1412,2358],[1263,2656],
    [1059,2821],[899,2921],[872,3009],[948,3068],[1083,3044],
    [1299,2939],[1473,2695]
  ],
  // Scenic Lower Bay passage, off Steeplechase, the boardwalk and
  // aquarium. There is no scheduled NYC Ferry landing at Coney Island.
  coney:[
    [1244,18211],[878,18264],[458,18329],[98,18381],[-218,18424],[-361,18489],
    [-376,18580],[-284,18648],[-55,18654],[466,18566],[1031,18478],
    [1569,18398],[1919,18326],[2097,18215],[2082,18126],[1973,18094],[1653,18144]
  ]
}
export type FerryReach='manhattan'|'williamsburg'|'coney'
const cruise=25*1852/3600

// Parameterise by travel time. A fixed angular speed in a tight turn
// gives very different results from a fast run down the channel. Limit
// lateral acceleration first, then work backwards from each bend so the
// vessel has room to slow down. Store the result once for both boats.
function timetable(reach:FerryReach){
  const points=tracks[reach]
  const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)),true)
  const n=points.length*32
  const samples=Array.from({length:n},(_,i)=>curve.getPoint(i/n))
  const length=samples.map((p,i)=>p.distanceTo(samples[(i+1)%n]))
  const limit=reach==='coney'?cruise:10.8
  const speed=samples.map(({x,z},i)=>{
    const j=(i+n-2)%n,k=(i+2)%n
    const a=samples[j],b=samples[k]
    const area2=Math.abs((a.x-x)*(b.z-z)-(a.z-z)*(b.x-x))
    const radius=a.distanceTo(b)*a.distanceTo(samples[i])*b.distanceTo(samples[i])/(2*area2+.00001)
    return Math.min(limit,Math.sqrt(.183*radius))
  })
  for(const dir of [1,-1])for(let j=0;j<2*n;j++){
    const i=(2*n+j*dir)%n,k=(i+n+dir)%n
    speed[k]=Math.min(speed[k],Math.sqrt(speed[i]**2+2*.122*length[dir>0?i:k]))
  }
  const time=[0]
  for(let i=0;i<n;i++)time.push(time[i]+2*length[i]/(speed[i]+speed[(i+1)%n]))
  const tangent=samples.map((_,i)=>new Vector3().subVectors(samples[(i+1)%n],samples[(i+n-1)%n])
    .setLength(speed[i]))
  const period=time[n]

  // Hermite interpolation also preserves velocity at the loop seam.
  function position(seconds:number,out:Vector3){
    const t=(seconds%period+period)%period
    let i=0,hi=n
    while(hi-i>1){
      const mid=(hi+i)>>1
      if(time[mid]>t)hi=mid
      else i=mid
    }
    const span=time[hi]-time[i],u=(t-time[i])/span,v=1-u,k=hi%n
    return out.lerpVectors(samples[i],samples[k],u*u*(3-2*u))
      .addScaledVector(tangent[i],span*u*v*v).addScaledVector(tangent[k],-span*v*u*u)
  }
  return {position,period}
}
const runs=new Map<FerryReach,ReturnType<typeof timetable>>()
export function ferryCourse(reach:FerryReach){
  if(!runs.has(reach))runs.set(reach,timetable(reach))
  return runs.get(reach)!
}
