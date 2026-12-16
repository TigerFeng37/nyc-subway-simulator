import type {Texture} from 'three'

// The installed app, Safari and Home Screen share the same rendering budget.
// An iPad requesting the desktop site can identify itself as a touch Mac.
export function isIOS(userAgent:string,touchPoints:number){
  return /iPhone|iPod|iPad/.test(userAgent)||(/Macintosh/.test(userAgent)&&touchPoints>1)
}
export function isMobile(userAgent:string,touchPoints:number){
  return isIOS(userAgent,touchPoints)||/Android/i.test(userAgent)
}
export const bundledApp=globalThis.location?.protocol==='nycsubway:'
export const ios=bundledApp||isIOS(globalThis.navigator?.userAgent??'',globalThis.navigator?.maxTouchPoints??0)
export const mobile=bundledApp||isMobile(globalThis.navigator?.userAgent??'',globalThis.navigator?.maxTouchPoints??0)

// Resize only decoded photos and surface maps. Leave HDR, packed data,
// render targets and live canvas textures in their original formats.
export function fitImage(texture:Texture){
  if(!mobile||typeof OffscreenCanvas==='undefined')return
  const source=texture.image
  if(!(source instanceof HTMLImageElement)||Math.max(source.width,source.height)<1024)return
  const canvas=new OffscreenCanvas(Math.ceil(source.width/2),Math.ceil(source.height/2))
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  ctx.drawImage(source,0,0,canvas.width,canvas.height)
  texture.image=canvas
}

export function textureAnisotropy(desired=8,isMobileDevice=mobile){
  return isMobileDevice?Math.min(4,desired):desired
}
