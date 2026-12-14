import type {Course,Platform} from '../course.ts'
import {coneySite} from '../nyc-coney.ts'
import {physicalNorth} from '../nyc-decks.ts'
import type {Lookout} from './nyc-lookouts.ts'

// The F and Q reach Stillwell from Surf Avenue, the D and N from the
// creek. Use the station's physical north rather than the service direction.
export function coneyLookouts(c:Course,st:Platform,betweenTrains:boolean):Lookout[]{
  const id=st.nyc?.id
  if(id!=='D43'&&id!=='D42')return []
  const site=coneySite(c)
  if(!site)return []
  const north=physicalNorth(c,id)
  const shot=(name:string,u:number,x:number,bearing:number,tilt:number,fov:number)=>
    ({name,offset:u*north,x,bearing,tilt,fov})
  if(id==='D42'){
    // The Manhattan-bound side looks straight over the ocean. The opposite
    // side looks across both tracks, past the front of a stopped Q.
    if(site.line==='Q')return c.dir===-1?[
      shot('The Cyclone',-91.55,2.24,210,0,27),
      shot('Parachute Jump',-91.5,2.41,242,0,19),
      shot('Surf Avenue',-91.5,3.2,226,-.4,36),
      shot('Atlantic Ocean',-89.85,5.05,179,0,22)
    ]:[shot('The Cyclone',-91.45,2.15,209,-1.25,25)]
    return c.dir===-1?[shot('Luna Park',-91.5,3.54,228,1,24)]:
      [shot('Under the Brighton Line',-91.54,3.53,221,.1,20)]
  }

  // Mirror a viewpoint about the middle of the boarding island when the
  // train changes track. The terminal's open ends extend beyond a full set.
  const x=(v:number)=>north<0?v:-11.244-v
  const shed=shot('Stillwell train shed',90,x(-2.58),172,4,38)
  const yard=site.line==='N'?shot('Coney Island Yard',96.8,x(-2.2),356,0,16):
    shot('Coney Island Yard',96.8,x(-7.6),7,0,18)
  switch(site.line){
    case 'Q':case 'F':{
      const bearing=site.line==='Q'?151:149
      return [
        shot('Wonder Wheel',-97,x(-8.67),bearing,-.05,18.7),
        shot('Brighton & Culver',-97,x(-8.67),bearing-15,-1.45,33),
        shed
      ]
    }
    case 'D':return [
      shot('Stillwell Avenue',96.9,x(-2.58),353,.3,14),yard,shed,
      ...betweenTrains?[shot('Wonder Wheel',-97,x(-9),149,1.15,21)]:[]
    ]
    case 'N':return [shot('Wonder Wheel',-97,x(-8.55),153,1,19),yard,shed]
  }
}
