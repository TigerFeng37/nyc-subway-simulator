// South from Neck Rd. The old Sheepshead Bay race-track connection
// left BOTH sides of the local tracks. The west leg descended to pass
// underneath. The east shelf shared a bank with the LIRR. Approximate
// cross sections from the city LiDAR, fitted to the four live tracks.
import {smoothstep,mix} from './lines.ts'
import {brightonSites} from './nyc-brighton-kings.ts'

export const neckBegin=-brightonSites.D38.lo,neckEnd=426
export const neckSpur=(u:number,pad=0)=>u>neckBegin-pad&&u<neckEnd+pad
export function neckProfile(u:number,west:boolean){
  const ease=(a:number,b:number)=>smoothstep(a,b,u)
  const fade=ease(neckBegin,151)*(1-ease(371,neckEnd))
  const pocket=ease(279,327)*(1-ease(331,371))
  // Return to the regular Brighton shoulder beyond the filled crossing.
  // Widths are measured from the outside fence, depth from railhead.
  const shoulder=west?.58+.623*ease(214,301):3.035-.812*pocket
  const reach=west?5.812-.912*ease(313,372):6.263+1.887*pocket
  const depth=west?.571+3.493*ease(137,297)-2.581*ease(319,345):
    1.432+.695*ease(167,269)+1.79*pocket
  return {fade,inner:shoulder*fade,outer:mix(3.69,reach,fade),drop:mix(.38,depth,fade)}
}
