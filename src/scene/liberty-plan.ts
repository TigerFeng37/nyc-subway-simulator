// Former Fulton elevated, from the old junction with the Pitkin
// Avenue line to Ozone Park. Positive v is west, toward Manhattan.
import {extent,type House} from './mcdonald-plan.ts'
const west={route:'A',north:'Manhattan',south:'Lefferts Blvd & Far Rockaway'}
const east={...west,south:'Lefferts Blvd'}
const terminus={...west,south:'Manhattan'}

export const liberty:Record<string,House[]>={
  A59:[
    {street:'80 St & Liberty Av',v:-67.487,front:-1,signs:west,
      stairs:[[-88.04,-8.89,-1],[-88.31,6.97,-1]]},
    {street:'77 St & Liberty Av',v:90.6,front:1,signs:west,unattended:true,bypass:'both',
      stairs:[[114.18,-6.9,1],[113.91,8.95,1]]}
  ],
  A60:[
    {street:'88 St & Liberty Av',v:-58.869,front:-1,signs:west,
      stairs:[[-78.07,-8.07,-1],[-78.16,7.79,-1]]},
    {street:'86 St',v:87.529,front:1,closed:true,signs:west,stairs:[]}
  ],
  A61:[
    {street:'Cross Bay Blvd & Woodhaven Blvd',v:86.51,front:1,signs:west,
      stairs:[[110.66,-5.57,1],[108.47,10.63,1]]},
    {street:'96 St & Liberty Av',v:-91.963,front:-1,unattended:true,
      signs:west,timber:true,bypass:'both',stairs:[[-114.3,-7.07,-1],[-113.19,8.67,-1]]}
  ],
  A63:[
    {street:'104 St & Liberty Av',v:-58.911,front:-1,signs:east,
      stairs:[[-79.73,-6.83,-1],[-78.44,7.78,-1]]},
    {street:'102 St & Liberty Av',v:89.111,front:1,signs:east,unattended:true,
      stairs:[[113.43,-2.35,1],[109.89,12.56,1]]}
  ],
  A64:[
    {street:'111 St & Liberty Av',v:-91.519,front:-1,signs:east,
      stairs:[[-112.94,-8.47,-1],[-113.55,8.24,-1]]},
    {street:'109 St & Liberty Av',v:48.229,front:1,signs:east,unattended:true,bypass:'both',
      stairs:[[68.46,-10.07,1],[66.13,6.65,1]]}
  ],
  A65:[
    {street:'Lefferts Blvd & Liberty Av',v:-105.417,front:-1,signs:terminus,
      stairs:[[-125.9,-9.87,-1],[-121.67,14.44,-1]]},
    {street:'116 St & Liberty Av',v:85.583,front:1,signs:terminus,unattended:true,
      stairs:[[107.61,6.72,1],[107.28,-10.03,1]]}
  ]
}
export function libertyBent(id:string,v:number){
  return liberty[id]?.some(q=>{
    const {a,z}=extent(id,q)
    return v>a-1.1&&v<z+1.1||Math.abs(v-q.v)<16
  })
}
