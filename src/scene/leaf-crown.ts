import * as T from 'three'
import {random} from './geometry.ts'
import {blendTrees} from './grove-detail.ts'

// Folded leaves carry normals from the crown envelope. Lighting the flat
// triangles directly makes whole branches flash black as the train passes.
export function crownMaterial(map:T.Texture,bark:T.Texture,time:T.Uniform<number>){
  const material=new T.MeshStandardMaterial({map,roughness:.93,alphaTest:.36,alphaToCoverage:true})
  material.customProgramCacheKey=()=> 'nyc-branches'
  material.onBeforeCompile=shader=>{
    blendTrees(shader)
    shader.uniforms.barkMap={value:bark}
    shader.uniforms.breezeTime=time
    const vary='varying vec4 vGrowth; varying float vHeight;\n'
    shader.vertexShader=vary+'attribute vec4 growth; uniform float breezeTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vHeight=position.y+.5;
      vGrowth=growth;
      #ifdef USE_INSTANCING
        vec3 across=normalize(instanceMatrix[0].xyz),depth=normalize(instanceMatrix[2].xyz);
        float beat=breezeTime*1.07+dot(instanceMatrix[3].xz,vec2(.146,.209));
        float flex=max(0.,growth.z);
        float gust=.006*sin(beat)*vHeight*vHeight
          +.003*sin(beat*2.77+dot(position,vec3(8.,13.,5.)))*flex*flex;
        vec3 motion=vec3(.82,0.,.57)*gust;
        transformed.xz+=vec2(dot(across,motion),dot(depth,motion));
      #endif
    `)
    shader.fragmentShader=vary+'uniform sampler2D barkMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      bool limb=vGrowth.z<0.;
      if(limb){
        // Mirror a small opaque trunk sample along the arc length of
        // each limb, with a finer grain to avoid a stretched stripe.
        vec2 fibre=abs(fract(vGrowth.xy)-.5);
        vec2 detail=abs(fract(vGrowth.xy*vec2(3.,2.27)+.36)-.5);
        vec3 bark=texture2D(barkMap,vec2(.236,.514)+vec2(.06,.162)*fibre).rgb;
        vec3 grain=texture2D(barkMap,vec2(.237,.524)+vec2(.058,.127)*detail).rgb;
        diffuseColor.rgb*=vec3(.052,.041,.031)+mix(bark,grain,.44)*vec3(.68,.58,.5);
      }else{
        #include <map_fragment>
        float value=dot(diffuseColor.rgb,vec3(.25,.65,.1));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(value),.203)
          *(.56+.44*smoothstep(.17,.91,vHeight));
      }
      diffuseColor.rgb*=vGrowth.w;
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      if(!limb)normal=normalize(vNormal+.16*normalize(vViewPosition));
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        if(!limb){
          float rim=max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.);
          totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.18,1.,.57)
            *directionalLights[0].color*(.047+.158*rim*rim*rim);
        }
      #endif
    `)
  }
  return material
}

// One reusable, indexed tree per habit and detail level. The trunk, forks
// and individual sprays live in the same draw. The unit trunk starts at
// -.5 so its placement agrees with the distant whole-tree silhouette.
export function leafCrown(sheet:T.PlaneGeometry,species:number,compact=false){
  const rng=random(39089+species*1277)
  const uv=sheet.getAttribute('uv')
  const p:number[]=[],n:number[]=[],st:number[]=[],growth:number[]=[],indices:number[]=[]
  const vertex=(pos:T.Vector3,normal:T.Vector3,u:number,v:number,s:number,t:number,flex:number,light:number)=>{
    p.push(pos.x,pos.y-.5,pos.z)
    n.push(normal.x,normal.y,normal.z)
    st.push(T.MathUtils.lerp(uv.getX(0),uv.getX(1),u),T.MathUtils.lerp(uv.getY(2),uv.getY(0),v))
    growth.push(s,t,flex,light)
  }
  const quad=(a:number,b:number,c:number,d:number)=>indices.push(a,b,c,a,c,d)
  const polar=(a:number,r:number,h:number)=>new T.Vector3(Math.cos(a)*r,h,Math.sin(a)*r)
  // Differently tapered, faceted rings with smooth radial normals. The
  // bark comes from an opaque strip of the tree sheet. Sample the centre
  // of the leaf tile for solid coverage in the renderer's depth pass.
  function limb(centers:T.Vector3[],radii:number[],sides:number){
    const phase=rng()*Math.PI*2
    const wraps=Math.ceil(radii[0]*59)
    let length=0
    let tangent=new T.Vector3(1,0,0)
    for(let j=0;j<centers.length;j++){
      const node=centers[j],r=radii[j]
      if(j)length+=node.distanceTo(centers[j-1])
      const axis=centers[Math.min(j+1,centers.length-1)].clone().sub(centers[Math.max(0,j-1)]).normalize()
      if(Math.abs(tangent.dot(axis))>.98)tangent.set(0,0,1)
      const bitangent=axis.clone().cross(tangent).normalize()
      tangent=bitangent.clone().cross(axis)
      for(let k=0;k<=sides;k++){
        const a=phase+k*Math.PI*2/sides
        const normal=tangent.clone().multiplyScalar(Math.cos(a)).addScaledVector(bitangent,Math.sin(a))
        const pos=node.clone().addScaledVector(normal,r*(1+(.061+(node.y===0?.21:0))*Math.sin(5*a)))
        if(node.y===0)pos.y=0
        vertex(pos,normal,.5,.5,wraps*k/sides+phase,length*2.65+phase,-1,node.y<.012?.47:.86+.18*Math.cos(a*5))
        if(j&&k){const i=p.length/3-1;quad(i-sides-2,i-sides-1,i,i-1)}
      }
    }
  }
  const radius=[.436,.485,.407,.334][species],base=[.254,.313,.237,.279][species]
  const lean=polar(6*rng(),.037+.037*rng(),0)
  const center=(y:number)=>new T.Vector3(lean.x*y+.013*Math.sin(9*y),y,lean.z*y-.008*Math.sin(12*y))
  const levels=compact?[0,base,.7]:[0,.025,.11,base,.422,.59,.721]
  const thickness=species===1?.79:species===2?1.09:1
  const r=compact?[.027,.016,.002]:[.042,.026,.021,.018,.012,.007,.0018]
  limb(levels.map(center),r.map(v=>v*thickness),compact?4:9)

  // Fold each leaf cluster twice. Blend the normal of its own rounded
  // silhouette into the overall crown, independent of the camera.
  const crown=center(.634)
  function spray(root:T.Vector3,tip:T.Vector3,width:number,turn:number){
    const branch=tip.clone().sub(root)
    width=Math.min(width,branch.length()*1.81)
    const axis=branch.clone().normalize()
    const along=new T.Vector3(axis.z,0,-axis.x).normalize().applyAxisAngle(axis,turn)
    const normal=axis.clone().cross(along)
    const curl=(rng()-.5)*.48,shade=.78+rng()*.36
    const rows=compact?1:2
    for(let j=0;j<=rows;j++)for(let i=0;i<=2;i++){
      const t=j/rows,s=i-1
      // The stem ends about 8% above the transparent bottom of its
      // atlas crop. Bury that margin in the fork before folding the tip.
      const pos=root.clone().addScaledVector(branch,t*1.08-.08).addScaledVector(along,s*width*(.39+.11*t))
      pos.addScaledVector(normal,width*t*(.1-.19*s*s+curl*t))
      const outward=pos.clone().sub(crown).multiplyScalar(2.2).addScaledVector(along,s*.39)
      outward.y+=.32+t*.26
      const ao=.57+.43*Math.min(1,outward.length())
      vertex(pos,outward.normalize(),i*.5,.095+.838*t,0,0,t,shade*ao)
      if(i&&j){const k=p.length/3-1;quad(k-4,k-3,k,k-1)}
    }
  }
  const limbs=compact?10:15
  for(let i=0;i<limbs;i++){
    const level=(i+.4)/limbs
    const yaw=i*2.39996+rng()*.46
    const height=base+.106+(.91-base-.106)*level+(rng()-.5)*.107
    const spread=radius*Math.sqrt(1-((height-.604)/.427)**2)*(.88+.16*rng())
    const root=center(base+level*.386)
    const end=center(height).add(polar(yaw,spread,0))
    const joint=root.clone().lerp(end,compact?.33:.44).add(polar(yaw+1.57,.017+.029*rng(),.012))
    if(compact){
      limb([root,joint],[.01,.004],3)
      spray(joint,end,.393,.47)
      spray(joint,end.clone().add(polar(yaw-1.84,.103,.083)),.381,-.91)
      spray(joint,end.clone().add(polar(yaw+2.27,.107,.094)),.335,1.32)
      continue
    }
    const bend=root.clone().lerp(joint,.45).add(polar(yaw+1.74,.018*rng(),.037))
    limb([root,bend,joint],[.014-level*.004,.009,.005],4)
    for(let arm=-1;arm<=1;arm++){
      const turn=yaw+arm*(.37+.136*rng())
      const high=height+(rng()-.39)*.12
      const terminal=center(high).add(polar(turn,spread*(1-.141*Math.abs(arm)),0))
      const fork=joint.clone().lerp(terminal,.335).add(polar(turn+1.58,.03*rng(),.017))
      limb([joint,fork],[.005,.002],3)
      const width=.207+.096*rng()
      spray(fork,terminal,width,.372+(rng()-.5)*1.26)
      spray(fork,terminal.clone().add(polar(turn+1.57,.059,.063*rng())),width*.92,-1.31+.29*rng())
      if(arm===0||rng()>.56){
        const tuft=fork.clone().add(polar(turn+.49,.117+.048*rng(),.113+.04*rng()))
        spray(joint,tuft,width*.93,.673)
      }
    }
  }
  // Top-facing tufts close the centre when looking down from an el.
  // Smaller, shaded sprays connect the outer clusters to the leader.
  const count=compact?4:17
  for(let i=0;i<count;i++){
    const yaw=i*2.39996+.43*rng(),tier=i%3
    const root=center(.71-tier*.066)
    const target=center(.984-tier*.088-.044*rng()).add(polar(yaw,.075+tier*.042+.05*rng(),0))
    spray(root,target,compact?.44:.242+.056*rng(),(rng()-.5)*2.97)
  }
  const shape=new T.BufferGeometry()
  shape.userData.streetTree=!compact
  shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
  shape.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  shape.setAttribute('growth',new T.Float32BufferAttribute(growth,4))
  shape.setIndex(indices)
  shape.computeBoundingSphere()
  return shape
}
