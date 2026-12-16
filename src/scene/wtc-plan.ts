// Grid north runs up Church Street. The E and the through A/C island
// overlap only at the extreme ends. Park Place is below both track beds.
import {roomFrame} from './hub-plan.ts'
import {greenwich} from './oculus-plan.ts'

export const eighth=-7.256,local=6.032
export const chambersY=201.144,terminalY=16.944
export const mezz=5.275,park=-6.238,parkU=23.718,parkV=82.938
// ES301 and ES302 both run 30 ft up from the 2/3. The Broadway
// controls and the IND mezzanine occupy separate levels.
export const broadway=park+9.144,split=park+4.777
export const parkBlades=[-56.263,-3.376,36.08]
export const parkMotors=[
  {d:51.879,code:'ES301',down:false},
  {d:92.482,code:'ES302',down:true}
]
export const under=-5.885
export const wtcServices={A36:'A',E01:'E','228':'2',R25:'R','138':'1'} as const
export const church=(h=0)=>roomFrame(31.413,-271.223,h,-.0651)
export const place=(h=park)=>roomFrame(parkU,parkV,h,-Math.PI/2)
export const transit=(id:string)=>id==='138'?greenwich():id==='228'?place():id==='R25'?church():
  id==='A36'?roomFrame(eighth,chambersY,0):roomFrame(local,terminalY,0)

export const gateNorth=91.851,gateSouth=86.643
export const expressStairs:[number,number][]=[
  [106.223,-1],[119.464,1],[137.624,1],[172.548,1],
  [218.533,-1],[241.154,-1],[263.816,-1],[287.214,-1]
]
export const localStairs:[number,number][]=[[101.934,-1],[71.687,1],[58.354,-1]]
export const railEnd=terminalY-93.5
export const underFoot=2.784
export const vertical=10.393
export const railPlatforms=13.288
