// Physical sites are in local Mercator metres, +X east and +Z south.
// Keep the old array layout for the renderer and its near-track clearance
// tests. The supplementary file only adds missing towers and site metadata.
import * as T from 'three'
import {unzip} from '../city.ts'

export const districtSize=164
export const districtId=(i:number,j:number)=>i*65536+j
export const districtAt=(x:number,z:number)=>districtId(Math.floor(x/districtSize),Math.floor(z/districtSize))
export type Districts={
  blocks:Int32Array
  all:Map<number,number[]>
  storeys:Uint8Array
  roofs:Map<number,Int16Array[]>
  tanks?:Map<number,Int16Array[]>
  canopy:Int16Array
  trees:Map<number,number[]>
  distant:number[]
}

function signature(data:Int32Array){
  // Same Adler-32 as the offline builder. Comparing only lengths could
  // silently give a replaced building the footprint of a different site.
  const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  let a=1,b=0
  for(let start=0;start<bytes.length;start+=5552){
    const end=Math.min(start+5552,bytes.length)
    for(let i=start;i<end;i++){a+=bytes[i];b+=a}
    a%=65521;b%=65521
  }
  return ((b<<16)|a)>>>0
}

function append(index:Map<number,number[]>,cell:number,value:number){
  const current=index.get(cell)
  if(current)current.push(value)
  else index.set(cell,[value])
}

export function districts(original:Int32Array,supplement?:ArrayBuffer):Districts{
  const all=new Map<number,number[]>(),trees=new Map<number,number[]>(),roofs=new Map<number,Int16Array[]>()
  let tanks:Map<number,Int16Array[]>|undefined
  let blocks=original,storeys:Uint8Array=new Uint8Array(0),canopy:Int16Array=new Int16Array(0)
  if(supplement){
    const [version,checksum,extra,plants,profiles]=new Uint32Array(supplement,0,5)
    if(version!==0x3143594e||checksum!==signature(original))throw Error('NYC district supplement and building survey differ')
    blocks=new Int32Array(original.length+8*extra)
    blocks.set(original)
    blocks.set(new Int32Array(supplement,20,extra*8),original.length)
    let cursor=20+extra*32
    storeys=new Uint8Array(supplement,cursor,blocks.length/4)
    cursor+=storeys.byteLength
    canopy=new Int16Array(supplement,cursor,plants*3)
    for(let i=0;i<canopy.length;i+=3)append(trees,districtAt(canopy[i],canopy[i+1]),i)
    cursor+=canopy.byteLength
    const data=new DataView(supplement)
    for(let i=0;i<profiles;i++){
      const site=data.getUint32(cursor,true)*8,count=data.getUint16(cursor+4,true)
      const zones:Int16Array[]=[]
      cursor+=6
      for(let j=0;j<count;j++){
        const zone=new Int16Array(supplement,cursor,3+2*data.getUint16(cursor+4,true))
        zones.push(zone)
        cursor+=zone.byteLength
      }
      roofs.set(site,zones)
    }
    if(cursor+8<=data.byteLength&&data.getUint32(cursor,true)===0x32325457){
      const count=data.getUint32(cursor+4,true)
      cursor+=8
      if(cursor+count*14!==data.byteLength)throw Error('Truncated water tank inventory')
      tanks=new Map()
      for(let j=0;j<count;j++,cursor+=14){
        const k=data.getUint32(cursor,true)*8
        if(k>=blocks.length)throw Error('Unknown roof in water tank inventory')
        const row=new Int16Array(supplement,cursor+4,5),others=tanks.get(k)
        if(others)others.push(row)
        else tanks.set(k,[row])
      }
    }
    if(cursor!==supplement.byteLength)throw Error('Unexpected district data')
  }
  const distant:number[]=[]
  for(let i=0;i<blocks.length;i+=8){
    append(all,districtAt(blocks[i]*.25,blocks[i+1]*.25),i)
    if(blocks[i+5]>=350)distant.push(i)
  }
  return {all,blocks,storeys,roofs,tanks,canopy,trees,distant}
}

let shared:Promise<Districts>|undefined
async function read(){
  const file=(name:string)=>unzip(T.DefaultLoadingManager.resolveURL('/data/nyc-'+name+'.bin'))
  const [bytes,extra]=await Promise.all([file('buildings'),file('districts').catch(e=>{
    console.warn('Missing NYC district data',e)
    return undefined
  })])
  const blocks=new Int32Array(bytes)
  try{return districts(blocks,extra)}
  catch(e){console.warn('Using building survey alone',e);return districts(blocks)}
}
export function loadDistricts(){
  return shared??=read().catch(e=>{shared=undefined;throw e})
}
