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
export function hubApertures(c:Course,avenue=false){
  const codes=new Set(c.scenery.map(st=>complexes[st.nyc?.id??'']).filter(Boolean))
  let code=''
  function cut([x,z,w,h]:Rectangle){
    code+='if(all(lessThan(abs(vMapUv*30.-vec2('+x.toFixed(3)+','+z.toFixed(3)+')),vec2('+
      w.toFixed(3)+','+h.toFixed(3)+')))) discard;\n'
  }
  if(!avenue)for(const key of codes)for(const box of apertures[key])cut(box)
  for(const {site} of districtOrigins(c)){
    // The asphalt crosses EL132 on River Avenue and EL420 at Roosevelt.
    // Other districts supply their own pavement around the entrances.
    if(avenue&&!site.cutPavement&&site.site!=='604'&&site.site!=='616'&&site.site!=='606')continue
    if(!avenue)for(const [u,v,w,h] of site.voids??[])cut([site.x+u,site.z-v,w,h])
    // Project the district pavement into each open cut's own frame.
    // A single rotated rectangle keeps the coping straight on a skew.
    for(const [id,start,end,width,offset=0] of site.trenches??[]){
      const {u,v,angle}=site.tracks[id],s=Math.sin(angle),k=Math.cos(angle)
      const middle=(start+end)/2
      const x=site.x+u+s*middle+k*offset,z=site.z-v-k*middle+s*offset
      code+=`{
        vec2 fromCut = vMapUv * 30. - vec2(${x.toFixed(3)}, ${z.toFixed(3)});
        vec2 alongCut = vec2(${s.toFixed(7)}, ${(-k).toFixed(7)});
        if (abs(dot(fromCut, alongCut)) < ${((end-start)/2).toFixed(3)}
          && abs(dot(fromCut, vec2(-alongCut.y, alongCut.x))) < ${width.toFixed(3)}) discard;
      }\n`
    }
  }
  return code
}
