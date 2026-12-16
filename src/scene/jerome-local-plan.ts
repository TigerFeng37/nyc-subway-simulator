// Landings of the street stairs in the station grid. Positive d is
// north, positive x east. A zero direction descends across the railway.
export type Stair=[d:number,x:number,direction:-1|0|1]
export type LocalPlan={
  street:string;center:number;south:number;north:number
  stairs:Stair[]
  signs?:number[]
}
export const localPlans:Record<string,LocalPlan>={
  '411':{street:'Mt Eden Av & Jerome Av',center:15.58,south:-1.829,north:33.596,
    stairs:[[27.58,-11.57,1],[3.58,10.647,-1]],signs:[-18.578,48.524]},
  '410':{street:'E 176 St & Jerome Av',center:-4.58,south:-21.48,north:12.32,
    stairs:[[-17.68,-10.64,-1],[8.52,10.82,1]],signs:[-36.52,31.207]},
  '409':{street:'Burnside Av & Jerome Av',center:-.54,south:-19.005,north:16.435,
    stairs:[[21.28,-11.59,1],[22.67,10.658,1],[-23.2,-12.01,-1],[-23.01,10.658,-1]]},
  '408':{street:'W 183 St & Jerome Av',center:-4.625,south:-21.523,north:12.488,
    stairs:[[1.72,-21.36,0],[12.62,10.647,1],[-21.9,-10.647,-1]]},
  '407':{street:'Fordham Rd & Jerome Av',center:-10.487,south:-27.756,north:7.496,
    stairs:[[-3.05,-28.75,0],[10.03,23.07,0],[-14.2,22.92,0],[-37.31,-10.744,-1]]},
  '406':{street:'Kingsbridge Rd & Jerome Av',center:-5.111,south:-22.142,north:11.534,
    stairs:[[10.35,10.645,1],[-12.45,10.645,-1],[-25.18,-10.645,-1]],signs:[-38.07,31.046]}
}
export const fordham=(side:number)=>({d:side>0?-.847:-16.498,code:side>0?'EL187':'EL188'})
export function controls(id:string,s:number){
  const d=id==='407'?s>0?-11.657:-5.863:id==='406'&&s>0?-1.133:localPlans[id].center
  const w=id==='407'?5.786:id==='409'?11.83:id==='406'?6.832:7.814
  return {d,w,x:s*8.654,booth:s<0?d+w/2+1.117:undefined}
}
export function localRun(id:string){
  const plan=localPlans[id]
  return plan&&[plan.south-4.73,plan.north+4.73] as const
}
export function keepClear(id:string,d:number){
  const plan=localPlans[id]
  if(!plan)return false
  if(id==='407'&&(Math.abs(d+4.06)<4.555||Math.abs(d+19.84)<4.566))return true
  if(id==='409'&&Math.abs(d-plan.center)<4.059)return true
  return plan.signs?.some(x=>Math.abs(d-x)<4.34)??false
}
