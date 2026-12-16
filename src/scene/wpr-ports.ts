// On five Contract I stops the fare booths and doors are level with the
// running platforms. A traveller leaves the paid area to change direction.
export type Porch={
  d:number;lift?:{code:string;d:number;x:number}
  steps:[number,number,number][]
}
export const houses:Record<string,[Porch,Porch]>={
  '220':[
    {d:27.57,steps:[[.76,-13.15,-1],[54.38,-12.48,1]]},
    {d:-33.39,steps:[[-11.33,11.08,1],[-26.03,14.09,1]]}
  ],
  '219':[
    {d:6.107,steps:[[-13.89,-13.32,-1],[26.1,-22.81,1]]},
    {d:9.81,steps:[[31.13,10.91,1],[19,13.69,1],[-27.4,10.86,-1]]}
  ],
  '217':[
    {d:23.618,lift:{d:33.60,x:-21.95,code:'EL128'},steps:[[1.33,-12.29,-1],[47.5,-12.14,1]]},
    {d:2.282,lift:{d:-7.64,x:19.38,code:'EL127'},steps:[[-21.07,11.07,-1],[26.61,11.89,1]]}
  ],
  '216':[
    {d:17.994,steps:[[-8.68,-11.03,-1],[44.67,-16.01,1]]},
    {d:21.164,steps:[[15.36,32.29,0],[27.03,32.05,0]]}
  ],
  '215':[
    {d:9.94,steps:[[-9.73,-23.85,-1],[29.61,-22.83,1]]},
    {d:16.578,steps:[[7.3,11.44,-1],[25.85,31.11,0]]}
  ]
}
export const door=2.184,doorWidth=2.778,porch=6.081,depth=8.215
export function wprHouse(id:string,s:number){return houses[id]?.[s>0?1:0]}
export function wprDoor(id:string,d:number,up:boolean){
  const q=wprHouse(id,up?1:-1)
  return q&&(Math.abs(q.d-d)<porch+3.64||up&&id==='219'&&Math.abs(d+13.756)<2.614)
}
export function edge(id:string,s:number){
  return s*(id==='220'&&s>0?9.169:8.999)
}
export function liftSide(q:Porch){return Math.sign(q.lift!.d-q.d)}
