// The district mesh can cross an actual stair opening between a subway
// and an above-ground station. Punch only the land hidden by each house.
// Rectangles use city east / south coordinates, in metres.
import type {Course} from '../course.ts'
import {surveyBase as fulton} from '../nyc-broadway-junction.ts'
import {districtOrigins} from '../nyc-mixed-stations.ts'

// Distance along the tracks covered by the custom district pavement
// on either side of the elevated station centre.
export const districtApron=144

type Rectangle=[number,number,number,number]
const apertures:Record<string,Rectangle[]>={
  '621':[[fulton.x+95.28,fulton.z+4.87,13.889,11.681]]
}
const complexes:Record<string,string>={A51:'621',J27:'621',L22:'621'}
export function hubApertures(c:Course){
  const codes=new Set(c.scenery.map(st=>complexes[st.nyc?.id??'']).filter(Boolean))
  let code=''
  function cut([x,z,w,h]:Rectangle){
    code+='if(all(lessThan(abs(vMapUv*30.-vec2('+x.toFixed(3)+','+z.toFixed(3)+')),vec2('+
      w.toFixed(3)+','+h.toFixed(3)+')))) discard;\n'
  }
  for(const key of codes)for(const box of apertures[key])cut(box)
  for(const {site} of districtOrigins(c)){
    for(const [u,v,w,h] of site.voids??[])cut([site.x+u,site.z-v,w,h])
  }
  return code
}
