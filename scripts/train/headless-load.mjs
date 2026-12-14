// Three's glTF reader uses browser blob URLs even for embedded textures.
// In Node, read RGB8 PBR sheets and the RGBA8 cab-route cutouts.
import { Blob, resolveObjectURL } from 'node:buffer'
import { inflateSync } from 'node:zlib'
import { DataTexture } from 'three'
import { GLTFLoader as ThreeLoader } from 'three/addons/loaders/GLTFLoader.js'

globalThis.self ??= globalThis
globalThis.Blob ??= Blob

function paeth(a,b,c) {
  const da=Math.abs(b-c), db=Math.abs(a-c), dc=Math.abs(a+b-2*c)
  return da<=db && da<=dc ? a : db<=dc ? b : c
}

export function decode(bytes) {
  const p=Buffer.from(bytes)
  const channels=p[25]===6?4:3
  if(p.toString('hex',0,8)!=='89504e470d0a1a0a'||!['0802000000','0806000000'].includes(p.toString('hex',24,29)))
    throw Error('Expected non-interlaced RGB8 or RGBA8 PNG')
  const width=p.readUInt32BE(16), height=p.readUInt32BE(20)
  // The continuous 2/5 and L + J/Z films are 3072 × 384. Keep the same total pixel budget.
  if(!width||!height||width>3072||height>2048||width*height>2048**2) throw Error('Invalid train texture dimensions')
  const stride=channels*width+1
  const chunks=[]
  for(let i=8;i+12<=p.length;) {
    const len=p.readUInt32BE(i)
    if(i+12+len>p.length)throw Error('Invalid PNG chunk')
    if(p.toString('ascii',i+4,i+8)==='IDAT')chunks.push(p.subarray(i+8,i+8+len))
    i+=12+len
  }
  const data=inflateSync(Buffer.concat(chunks),{maxOutputLength:stride*height})
  if(data.length!==stride*height) throw Error('Invalid PNG data length')
  const rgba=new Uint8Array(4*width*height)
  let i=0,j=0
  while(i<data.length) {
    const filter=data[i++]
    if(filter>4)throw Error('Invalid PNG filter')
    if(filter) for(let k=i;k<i+stride-1;k++){
      const a=k>=i+channels?data[k-channels]:0, b=k>=stride?data[k-stride]:0
      const c=k>=i+channels && k>=stride?data[k-stride-channels]:0
      data[k]+=filter===1?a:filter===2?b:filter===3?(a+b)>>1:paeth(a,b,c)
    }
    for(let x=0;x<width;x++){
      rgba[j++]=data[i++]
      rgba[j++]=data[i++]
      rgba[j++]=data[i++]
      rgba[j++]=channels===4?data[i++]:255
    }
  }
  return new DataTexture(rgba,width,height)
}

export class GLTFLoader extends ThreeLoader {
  constructor() {
    super()
    this.register(parser=>{
      const failures=[]
      parser.textureLoader={
        load(url,done,progress,fail) {
          const blob=resolveObjectURL(url)
          if(!blob) throw Error('Expected an embedded texture')
          blob.arrayBuffer().then(decode).then(done,error=>{
            failures.push(error)
            fail(error)
          })
        }
      }
      // GLTFLoader normally recovers by leaving a texture blank. Fail the
      // offline checks if a map cannot be read.
      return {name:'TrainPNG',afterRoot(){
        if(failures.length) throw failures[0]
      }}
    })
  }
}
