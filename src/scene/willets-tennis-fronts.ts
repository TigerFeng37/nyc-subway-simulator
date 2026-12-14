import {TennisBatch,brick,cream,iron,skin,steel} from './willets-tennis-shell.ts'

// The elevated line looks at the back of the stadiums across the yard.
// Keep the lower service elevations separate from the park entrances.
function wall(b:TennisBatch,x:number,z:number,width:number,lo:number,hi:number,key:string,repeat:number,color=0xffffff){
  const a=x-width/2,c=x+width/2
  b.panel([a,lo,z],[c,lo,z],[c,hi,z],[a,hi,z],color,key,repeat)
}

export function asheNorth(b:TennisBatch){
  // Stepped low roofs between the two outer tripods and the original
  // bowl. The old laser scan picks up the ledges at roughly 10 and 13 m.
  for(const [x,width,depth,h,col] of [[-26,22,10,10.7,0x72544b],[-3,24,13.8,12.78,0x715047],
    [24,30,11.9,10.82,0x886257],[42,6,14,12.36,0x64544e]]){
    const z=-63.1-depth
    b.block('base',x,h/2,-63.1-depth/2,width,h,depth,col)
    b.block('base',x,h,-63.1-depth/2,width+.24,.49,depth+.34,0xa5a096)
    b.block('base',x,h-.49,z,width,.35,.51,0x4d4844)
    wall(b,x,z-.09,width-.73,4.1,h-.72,skin.clay,width/7.4,0x998b87)
    for(let i=0;i<Math.floor(width/5);i++){
      const p=x-width*.5+3.31+4.79*i
      b.block('base',p,6.39,z-.18,3.45,4.82,.36,0x494842)
      wall(b,p,z-.44,3.14,4.1,8.47,skin.shade,1,0x828881)
      b.block(i%2?'base':skin.lamp,p,9.16,z-.48,1.17,.26,.32,0xaaa89f)
    }
  }
  for(const x of [-28,-21,18,22,32,41]){
    b.block('base',x,11.12,-69,3.8,1.72,3.38,0x686864)
    b.block('base',x,12.02,-69,4.04,.23,3.69,0x999d99)
  }
  // Upper passage, equipment room, metal stack risers and a projecting
  // gallery. Open corners let the sloping seating soffit read above it.
  wall(b,0,-64.4,73.87,18,21.62,skin.glass,21,0xaca596)
  b.block('base',0,17.8,-65,74.52,.48,2.96,0xbbac98)
  b.block('base',0,21.34,-65,74.52,.61,2.98,0x53504b)
  for(let i=-5;i<=5;i++){
    b.block('base',i*6.35,19.75,-66.12,.5,4.1,.57,0x868781)
    b.block(skin.lamp,i*6.35+2.16,20.9,-65.32,.91,.31,.51,cream)
  }
  for(const [x,w,h,z] of [[-26.24,12.78,19.77,-70.16],[-6.5,22.1,22.83,-69.77],[22,20.5,17.76,-68.29]]){
    b.block('base',x,(h+8)/2,z+4.08,w,h-8,8.16,brick)
    wall(b,x,z-.06,w,10.82,h,skin.clay,w/7.98,0xccb5ac)
    b.block('base',x,h,z+3.72,w+.7,.39,8.47,0x898782)
    b.block('base',x,h-.55,z-.21,w,.52,.52,0x664941)
    wall(b,x,z-.21,w*.81,h-5.79,h-2.42,skin.glass,w/4.51,0x9ea8a6)
    b.block('base',x,h-5.98,z-.12,w*.87,.27,.56,0x948f84)
  }
  for(let i=0;i<3;i++){
    const x=-12.81+1.24*i
    b.block('base',x,17.82,-70.35,.65,10.7,.64,0xa8a8a0)
    b.block('base',x,23.47,-70.35,1.04,.58,.96,0x555654)
  }
  for(const x of [-33,7.89,29]){
    b.block('base',x,13.71,-76.54,.19,18.94,.19,0x91948d)
    b.block(skin.lamp,x,23.16,-76.54,1.24,.42,.84,cream)
  }
}

// Clad stair towers, a long promenade above the portals, recessed
// glazing and diagonal flights below Armstrong's terra-cotta screen.
export function armstrongPromenade(b:TennisBatch,ax:number,z:number,s:number){
  const face=z+s*8.62,edge=z+s*7.12
  for(const side of [-1,1]){
    const x=ax+side*47
    b.block('base',x,12.43,z+s*3.63,15.92,20.08,9.91,0x804b3d)
    wall(b,x,face,15.92,7.57,22.48,skin.clay,2)
    b.block('base',x,22.53,z+s*3.61,16.25,.23,10.23,0xa9a49a)
    b.block('base',x,7.53,face,16,.41,.55,0x533e37)
    wall(b,x,face+s*.15,14.83,3.31,7.29,skin.shade,4,0xa0a9b1)
    wall(b,x-side*5.16,face+s*.17,4.12,7.77,14.12,skin.shade,1,0x675d5a)
    const p=x-side*7.92,q=p-side*10.86,run=z+s*5.85
    b.spar([p,12.9,run],[q,8.82,run],.77,0xb6b2a9)
    b.spar([p,14.24,run],[q,10.19,run],.17,cream)
    b.block('base',p-side*5.72,10.78,z+s*1.63,.52,5.65,.61,0xa89f91)
    for(let i=0;i<4;i++){
      const t=(i+.5)/4
      b.block('base',p+(q-p)*t,13.56-4.05*t,run,.096,1.37,.12,0xb6b4a7)
    }
  }
  for(let i=-4;i<=4;i++){
    const x=ax+i*8.5
    wall(b,x,z-s*1.64,8.45,3.22,7.88,i%3?skin.shade:skin.glass,2,0x979796)
    wall(b,x,z-s*1.62,8.45,8.81,13.21,i%2?skin.glass:skin.shade,2,0xb5b4aa)
    b.block('base',x,5.91,edge-s*1.35,.71,5.7,.95,0x96938d)
    b.block('base',x,9.49,edge,.117,1.6,.117,cream)
    b.block(skin.lamp,x,7.91,edge-s*.84,.8,.13,.45,cream)
    b.spar([x,12.89,z],[x+(i%2?2.9:-2.9),8.65,z],.31,0xa49987)
  }
  b.block('base',ax,8.37,z+s*3.12,101,.74,8,0x8f8274)
  wall(b,ax,edge+s*.08,79,7.91,9.18,skin.clay,10)
  for(const h of [9.23,10.3])b.block('base',ax,h,edge,79,.14,.16,0xa6a79d)
  if(s>0)wall(b,ax,edge+.2,44,8.03,9.47,skin.sign,1)
  else{
    b.block('base',ax,5.5,edge-.49,36,4.68,4.36,steel)
    wall(b,ax,edge-2.72,35,3.33,7.64,skin.shade,9,0xbbc2c6)
    b.block('base',ax,7.88,edge-.62,36.35,.34,4.93,iron)
  }
}
