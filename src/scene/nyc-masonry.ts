import * as T from 'three'
import {textureAnisotropy} from '../ios.ts'
import type {Surfaces} from './materials.ts'
export {runningBond} from './nyc-running-bond.ts'

// These optional maps belong to one renderer. A missing detail file
// never removes a building or fails route loading.
export type Masonry={
  prewar?:T.Texture;modern?:T.Texture;fronts?:T.Texture;trades?:T.Texture
  rooms?:T.Texture;entries?:T.Texture;brick?:T.Texture;joints?:T.Texture;retail?:T.Texture
}
const libraries=new WeakMap<Surfaces,Masonry>()
export function masonry(kit:Surfaces){return libraries.get(kit)}

export async function loadMasonry(kit:Surfaces,low=false){
  const loader=new T.TextureLoader()
  const library:Masonry={}
  async function load(name:keyof Masonry,url='/art/nyc-'+name+'.webp'){
    try{
      const tex=kit.keep(await loader.loadAsync(url))
      if(name!=='joints')tex.colorSpace=T.SRGBColorSpace
      if(name==='brick'||name==='joints')tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.anisotropy=textureAnisotropy(8)
      library[name]=tex
    }catch(e){console.warn('Missing optional facade map',url,e)}
  }
  if(low)await load('retail')
  else await Promise.all([load('prewar'),load('modern'),load('fronts'),load('trades'),
    load('rooms'),load('entries'),
    load('brick','/materials/red_brick_03_Diffuse.jpg'),load('joints','/materials/red_brick_03_nor_gl.jpg')])
  libraries.set(kit,library)
}
