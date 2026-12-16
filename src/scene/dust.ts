import type {Preferences} from '../preferences.ts'
import {mix} from '../lines.ts'
import {minScalePercent} from './adaptive.ts'

export type DustTier={haze:boolean,halo:boolean,beam:boolean,motes:boolean}

export const STATION_DUST=.55

export function dustTier(quality:Preferences['quality'],mobile:boolean,scale:number):DustTier{
  if(quality==='low')return {haze:true,halo:false,beam:false,motes:false}
  if(mobile)return {haze:true,halo:true,beam:false,motes:false}
  const full=quality==='high'||scale>minScalePercent/100
  return {haze:true,halo:true,beam:full,motes:full}
}

export function dustDensity(s:{underground:boolean,outside:number,station:number}){
  // Continuous across portals: only a fully outdoor eye (outside===1) is forced dry,
  // since the underground flag flips partway through the portal ramp.
  return (s.underground||s.outside<1?mix(1,STATION_DUST,s.station):0)*(1-s.outside)
}

export const HAZE_MAX=.002
export function hazeCoefficient(density:number){return HAZE_MAX*density}

export function haloGain(density:number){return 1+1.6*density}
