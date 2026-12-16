// Centre track datum. Keep the long inclined stair and the upper
// escalator heads in the same coordinate system as the glass passages.
export const drop=5.46,doorway=-12.38,underpass=6.344,control=-16.69
export const west=-19.953,east=17.367
export const landing=[[-1,west,-17.719],[1,east,-16.428]] as const
export function bridge(k:number,v:number,u:number){
  const start=k*9.535,end=v-k*1.302
  const dx=end-start,dd=u-doorway
  const slope=dd/dx,half=1.814*Math.abs(dx)/Math.hypot(dd,dx)
  return {start,end,slope,half}
}
export const belts=[
  {foot:9.043,head:-15.945,v:west,code:'ES102'},
  {foot:-42.625,head:-19.451,v:west,code:'ES101'},
  {foot:-43.918,head:-18.123,v:east,code:'ES103'}
] as const
export const stair={
  door:-8.794,start:9.685,arm:east-.826,turn:-14.634,lower:1.104,end:16.607,
  down:4.483,upperWidth:1.932,lowerWidth:1.967
}
