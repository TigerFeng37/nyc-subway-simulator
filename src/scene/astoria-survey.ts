// East and south follow the city tile grid. Heights are metres NAVD88.
export const parkwaySurvey=[
  [6504,-3840,11.46],[6390,-3864,9.01],[6240,-3895.5,6.46],
  [6184.5,-3913,5.47],[6141.4,-3937.95,4.82],[6117.3,-3960.1,5.12],
  [6056.21,-4018.19,8.45],[6019.98,-4052.65,10],[5997.73,-4073.81,10.1],
  [5945.49,-4123.49,12.9],[5917.81,-4149.82,14.51],[5803,-4259,20.36],
  [5744.5,-4315.5,23.38],[5692,-4375,26.25],[5628,-4475,30.48],
  [5445.1,-4790.9,43.62],[5339.85,-4973.55,47.92],[5234.6,-5156.2,43.62],
  [5132,-5334,36.1],[5050,-5470,32.7]
] as const

// The cut is wider than the traffic lanes and ends inside the shoulders.
// Reuse the road positions in both the street strip and district ground.
const trench=parkwaySurvey.slice(1,10)
const west=trench.at(-1)!,east=trench[0]

export const astoriaCutout=`
bool inAstoriaCut(vec2 p){
  if (p.x < ${west[0].toFixed(2)} || p.x > ${east[0].toFixed(2)} ||
      p.y < ${(west[1]-24).toFixed(2)} || p.y > ${(east[1]+24).toFixed(2)}) return false;
  float south = ${east[1].toFixed(2)};
  ${trench.slice(1).map(([x,z],i)=>{
    const [east,south]=trench[i]
    return `south += ${(z-south).toFixed(3)} * clamp((${east.toFixed(2)}-p.x)/${(east-x).toFixed(2)},0.,1.);`
  }).join('\n  ')}
  return abs(p.y-south) < mix(23.4,17.5,smoothstep(6140.,6250.,p.x));
}
`
