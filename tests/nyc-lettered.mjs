// Optional export check. Run after lettered.py with
// node tests/nyc-lettered.mjs [--ntt|--pilot-4060] [lettered folder] [raw folder] [review sheets]
// The normal simulator tests don't require generated review artwork.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'

const args=process.argv.slice(2),pilot=args.includes('--pilot-4060'),ntt=pilot||args.includes('--ntt')
const [dest=pilot?'artifacts/nyc-4060-lettered':ntt?'artifacts/nyc-ntt-lettered':'artifacts/nyc-smee-lettered',
       raw=pilot?'artifacts/nyc-4060-pilot':process.env.TRAIN_MODELS||'public/models/trains',
       signs='artifacts/nyc-review-signs']=args.filter(x=>x!=='--ntt'&&x!=='--pilot-4060')
const manifest=JSON.parse(readFileSync(join(dest,'manifest.json')))
const series=pilot?['R211A']:ntt?['R142','R142A','R188','R143','R160','R160A','R160B','R179','R211A','R211T','R211S']
  :['R62','R62A','R46','R68','R68A']
assert.deepEqual(Object.keys(manifest).sort(),series.toSorted())

function glb(path){
  const bytes=readFileSync(path),n=bytes.readUInt32LE(12)
  const doc=JSON.parse(bytes.subarray(20,20+n))
  return {bytes,doc,bin:bytes.subarray(28+n)}
}

// A vertex shared between mirrored UV islands may have two tangent signs.
// Check every remapped index against its original raw vertex, in draw order.
function checkSeams(doc,bin,rawPart,p){
  assert.equal(p.material,rawPart.material)
  const src=rawPart.attributes,attrs=p.attributes
  const acc=id=>doc.accessors[id]
  const view=id=>doc.bufferViews[acc(id).bufferView]
  const start=id=>(view(id).byteOffset||0)+(acc(id).byteOffset||0)
  const index=id=>{
    const size={5121:1,5123:2,5125:4}[acc(id).componentType],base=start(id)
    return i=>bin.readUIntLE(base+size*i,size)
  }
  const original=acc(src.POSITION).count,count=acc(attrs.POSITION).count
  const t=attrs.TANGENT
  assert.equal(acc(t).componentType,5126)
  assert.equal(acc(t).type,'VEC4')
  assert.equal(acc(t).count,count)
  if(p.indices===rawPart.indices){
    assert.deepEqual(attrs,{...src,TANGENT:t})
    return
  }
  const before=index(rawPart.indices),after=index(p.indices)
  const copies=new Map(),sign=i=>bin.readFloatLE(start(t)+16*i+12)
  assert.equal(acc(rawPart.indices).count,acc(p.indices).count)
  for(let i=0;i<acc(p.indices).count;i++){
    const a=before(i),b=after(i)
    if(a===b)continue
    assert(b>=original&&b<count)
    assert.equal(sign(a),-sign(b))
    if(copies.has(b))assert.equal(copies.get(b),a)
    copies.set(b,a)
  }
  assert.equal(copies.size,count-original)
  for(const [key,id] of Object.entries(src)){
    const out=attrs[key],stride=view(id).byteStride||view(id).byteLength/original
    assert.deepEqual(acc(out),{...acc(id),bufferView:acc(out).bufferView,count})
    assert.equal(stride,view(out).byteStride)
    const rows=(id,i,n)=>bin.subarray(view(id).byteOffset+i*stride,view(id).byteOffset+(i+n)*stride)
    assert(rows(id,0,original).equals(rows(out,0,original)),key)
    for(const [b,a] of copies)assert(rows(id,a,1).equals(rows(out,b,1)),key)
  }
}

function checkTangents(scene){
  const n=new Vector3(),t=new Vector3(),p=new Vector3(),e=new Vector3(),f=new Vector3()
  const u=new Vector3(),b=new Vector3()
  let alignment=0,corners=0
  scene.traverse(obj=>{
    if(!obj.isMesh)return
    const {index,attributes:{position,normal,tangent,uv}}=obj.geometry
    assert.equal(!!tangent,!!obj.material.normalMap,obj.name)
    if(!tangent)return
    for(let i=0;i<tangent.count;i++){
      n.fromBufferAttribute(normal,i)
      t.fromBufferAttribute(tangent,i)
      assert(Math.abs(t.length()-1)<1e-6&&Math.abs(t.dot(n))<1e-6)
      assert.equal(Math.abs(tangent.getW(i)),1)
    }
    for(let at=0;at<index.count;at+=3){
      const i=index.getX(at),j=index.getX(at+1),k=index.getX(at+2)
      const du=uv.getX(j)-uv.getX(i),dv=uv.getY(j)-uv.getY(i)
      const fu=uv.getX(k)-uv.getX(i),fv=uv.getY(k)-uv.getY(i)
      const det=du*fv-dv*fu,w=tangent.getW(i)
      assert.equal(tangent.getW(j),w)
      assert.equal(tangent.getW(k),w)
      p.fromBufferAttribute(position,i)
      e.fromBufferAttribute(position,j).sub(p)
      f.fromBufferAttribute(position,k).sub(p)
      n.fromBufferAttribute(normal,i)
      if(Math.abs(det)<1e-14){
        // On a floor edge with one collapsed projection, the surviving
        // coordinate must still increase along its corresponding axis.
        t.fromBufferAttribute(tangent,i)
        b.crossVectors(n,t).multiplyScalar(w)
        if(du||fu)assert(du*t.dot(e)+fu*t.dot(f)>0)
        if(dv||fv)assert(dv*b.dot(e)+fv*b.dot(f)>0)
        continue
      }
      assert.equal(w,Math.sign(det*b.crossVectors(e,f).dot(n)))
      for(const v of [i,j,k]){
        n.fromBufferAttribute(normal,v)
        t.fromBufferAttribute(tangent,v)
        u.copy(e).multiplyScalar(fv/det).addScaledVector(f,-dv/det).projectOnPlane(n).normalize()
        alignment+=u.dot(t)
        corners++
      }
    }
  })
  // Smooth surfaces average neighboring tangents. A constant fallback
  // tangent perpendicular to the normals would fail this UV alignment test.
  assert(corners>0&&alignment/corners>.99,'Tangents misaligned with +U')
}

function checkImages(doc,bin,code,role){
  const sheets={
    ad_cove:'public/art/car-ads.png',ad_poster:'public/art/posters.png',
    storm_notices:join(signs,'door_notices.png'),door:join(signs,'door_notices.png'),
    smee_placards:join(signs,'smee_placards.png'),rider_map:join(signs,'rider_map.png')
  }
  for(const key of ['end_decals','ad_cove_wide','ad_screen','ad_screen_wide','ad_screen_poster','rider_art','rider_art_short']){
    sheets[key]=join(signs,key+'.png')
  }
  sheets.rider_map_screen=sheets.rider_map
  const tech=ntt?['ntt_placards','ntt_cab_labels','mta_roundel','display_aisle','display_ad','cab_speed','cab_systems']:[]
  for(const key of [...tech,'rider_guide','rider_notices','sign_car_number','cab_screen','cab_velocity',
    'display_door','strip_map','sign_front_destination','sign_front_route','sign_end_route',
    'sign_side_destination','sign_side_destination_in']){
    const second=role==='coach'&&['sign_car_number','rider_notices'].includes(key)
    sheets[key]=join(signs,code+(second?'-coach-':'-')+key+'.png')
  }
  const packed=new Map()
  function check(part,key){
    const mat=doc.materials[part.material]
    assert(!('COLOR_0' in part.attributes),key+' tinted by placeholder color')
    assert('TEXCOORD_0' in part.attributes)
    const tex=mat.pbrMetallicRoughness.baseColorTexture
    const image=doc.textures[tex.index].source
    if(!packed.has(image)){
      const v=doc.bufferViews[doc.images[image].bufferView]
      assert(bin.subarray(v.byteOffset,v.byteOffset+v.byteLength).equals(readFileSync(sheets[key])),key)
      packed.set(image,sheets[key])
    }
    assert.equal(packed.get(image),sheets[key])
    const route=key==='sign_front_route'||key==='sign_end_route'
    if(route||key==='mta_roundel'){
      const v=doc.bufferViews[doc.images[image].bufferView]
      const rgba=bin[v.byteOffset+25]===6
      if(!ntt||key==='mta_roundel')assert(rgba)
      assert.equal(mat.alphaMode||'OPAQUE',rgba?'MASK':'OPAQUE')
      if(rgba)assert.equal(mat.alphaCutoff,.5)
    }
    if(key.startsWith('ad_screen')||key==='rider_map_screen'){
      assert.equal(mat.emissiveTexture.index,tex.index)
      assert(mat.emissiveFactor.every(v=>v>=.6))
    }
    if(route||key.startsWith('cab_')||key.startsWith('display_')||key==='sign_side_destination'){
      assert.equal(mat.emissiveTexture.index,tex.index)
      assert(mat.emissiveFactor.every(v=>v>0&&v<=1))
    }
  }
  for(const mesh of doc.meshes){
    const key=mesh.name.split('.')[0]
    if(key in sheets)for(const p of mesh.primitives)check(p,key)
    if(!key.startsWith('door_'))continue
    let count=0
    for(const p of mesh.primitives){
      const mat=doc.materials[p.material].name
      if(mat!=='door_notices'&&mat!=='paint')continue
      const labeled=mat==='door_notices'
      const uv=doc.accessors[p.attributes.TEXCOORD_0],view=doc.bufferViews[uv.bufferView]
      const a=doc.accessors[p.indices],index=doc.bufferViews[a.bufferView]
      if(labeled){
        check(p,'door')
        count+=a.count
      }else assert('COLOR_0' in p.attributes)
      const bytes={5121:1,5123:2,5125:4}[a.componentType]
      for(let i=0;i<a.count;i++){
        const j=bin.readUIntLE(index.byteOffset+a.byteOffset+i*bytes,bytes)
        const u=bin.readFloatLE(view.byteOffset+uv.byteOffset+j*view.byteStride)
        assert.equal(u>0,labeled)
      }
    }
    assert.equal(count,12,mesh.name+' should carry four text triangles')
  }
}

for(const code of series)for(const role of ['cab','coach']){
  const file=manifest[code][role]
  assert.equal(file,code+(pilot?'-pilot-':'-')+role+'.glb')
  const source=glb(join(raw,file))
  const {bytes,doc,bin}=glb(join(dest,file))
  assert.deepEqual(doc.scenes,source.doc.scenes)
  assert.deepEqual(doc.nodes,source.doc.nodes)
  assert(!doc.extensionsRequired)
  assert(doc.buffers.length===1&&!doc.buffers[0].uri)
  assert(doc.images.every(i=>i.mimeType==='image/png'&&i.bufferView!=null&&!i.uri))
  assert(bin.subarray(0,source.bin.length).equals(source.bin),'Source geometry or PBR data changed')
  for(const key of ['accessors','bufferViews','textures','images','materials']){
    const src=source.doc[key]
    assert.deepEqual(doc[key].slice(0,src.length),src)
  }
  // Each decal split must cover exactly the same index bytes, in order.
  for(const [i,mesh] of source.doc.meshes.entries()){
    const parts=doc.meshes[i].primitives
    let next=0
    for(const rawPart of mesh.primitives){
      if(source.doc.materials[rawPart.material].normalTexture){
        checkSeams(doc,bin,rawPart,parts[next++])
        continue
      }
      const src=source.doc.accessors[rawPart.indices]
      let count=0
      while(count<src.count){
        const p=parts[next++],a=doc.accessors[p.indices]
        for(const attr of ['POSITION','NORMAL','TEXCOORD_0']){
          assert.equal(p.attributes[attr],rawPart.attributes[attr])
        }
        if(p.material<source.doc.materials.length){
          assert.equal(p.material,rawPart.material)
          assert.equal(p.attributes.COLOR_0,rawPart.attributes.COLOR_0)
        }
        assert.equal(a.bufferView,src.bufferView)
        assert.equal(a.componentType,src.componentType)
        assert.equal(a.byteOffset,src.byteOffset+count*({5121:1,5123:2,5125:4}[a.componentType]))
        count+=a.count
      }
      assert.equal(count,src.count)
    }
    assert.equal(next,parts.length)
    if(!ntt&&mesh.name==='mta_roundel')assert.deepEqual(doc.meshes[i],mesh)
  }
  checkImages(doc,bin,code,role)
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  checkTangents(scene)
  const cab=role==='cab',r211=code.startsWith('R211'),retrofit=['R143','R160'].includes(code)
  const lcd=r211&&code!=='R211S',digitalCove=lcd&&!pilot,hood=code.startsWith('R62')
  assert.equal(scene.userData.interior==='pilot-4060',pilot)
  const panels={
    sign_car_number:true,rider_notices:true,rider_guide:!ntt,end_decals:!r211&&!hood,
    ad_poster:true,ad_cove:!r211||!digitalCove&&!cab,
    ad_cove_wide:!digitalCove&&!retrofit,ad_screen_poster:r211||retrofit,
    ad_screen_wide:digitalCove||retrofit,ad_screen:code==='R160',
    rider_art:ntt&&!r211&&!retrofit,rider_art_short:r211,
    rider_map:code!=='R211T',rider_map_screen:lcd,
    display_aisle:ntt,display_ad:code==='R143',display_door:ntt||hood,
    strip_map:hood||ntt&&!r211&&!['R142','R143'].includes(code)
  }
  if(ntt)Object.assign(panels,{mta_roundel:true,cab_systems:cab,cab_speed:cab,
    cab_screen:cab,ntt_cab_labels:cab,sign_front_route:cab})
  for(const [key,present] of Object.entries(panels)){
    const panel=scene.getObjectByName(key)
    assert.equal(!!panel,present,file+' '+key)
    if(panel)assert(panel.material.map?.image.width>0,key)
  }
  if(panels.ad_cove)assert(!scene.getObjectByName('ad_cove').material.emissiveMap)
  for(const key of ntt?['sign_front_route','mta_roundel']:['sign_front_route','sign_end_route']){
    const face=scene.getObjectByName(key)
    if(!face)continue
    if(ntt&&key==='sign_front_route'&&!face.material.alphaTest)continue
    assert.equal(face.material.alphaTest,.5)
    const {data}=face.material.map.image
    assert.equal(data[3],0)
    assert(data.some((v,i)=>i%4===3&&v===255))
  }
  console.log(file,doc.images.length,'embedded images verified')
}
