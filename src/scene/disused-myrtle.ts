// The shutter is stationary. The moving passenger looks through 228
// narrow apertures at a second surface farther away. The coloured arcs
// are original drawings, not reproductions of Bill Brand's paintings.
import {atSite,type Ruin} from '../nyc-disused.ts'
import {PI,type Batch} from './geometry.ts'
import {canvasMap} from './materials.ts'

export const slits=228
const pitch=.381,span=slits*pitch,height=1.064,rows=12,cols=19
type Axis=(d:number)=>number

function film(b:Batch){
  const key='myrtle-motion'
  b.ownSign(key)
  if(b.kit.has(key))return key
  const w=84,h=142
  const sheet=canvasMap(w*cols,h*rows,p=>{
    for(let j=0;j<slits;j++){
      const t=2*PI*j/slits
      p.save()
      p.translate((j%cols)*w,Math.floor(j/cols)*h)
      p.beginPath();p.rect(0,0,w,h);p.clip()
      p.fillStyle='#063260';p.fillRect(0,0,w,h)
      p.translate(w/2,h/2)
      for(let k=0;k<4;k++){
        const a=6*t+k*PI/2,r=26+9*Math.cos(t*4)
        p.beginPath()
        p.arc(12*Math.sin(t*4)+r*Math.sin(a),35*Math.cos(a),10+6*Math.sin(a+t*2),0,2*PI)
        p.fillStyle=['#fffac7','#fc4525','#48f2eb','#ffc42e'][k];p.fill()
      }
      for(let i=0;i<3;i++){
        p.strokeStyle=['#7bfbff','#ff8621','#fffad4'][i]
        p.lineWidth=4.3;p.beginPath()
        p.arc(0,0,14+i*8+9*Math.cos(3*t),t*7+i,t*7+3+i);p.stroke()
      }
      p.restore()
    }
  })
  // A single video frame freezes what the eye integrates over a moving
  // interval of about one pitch. Project the rear painting onto the metal
  // between the slits as this interval fills up. At rest the apertures
  // alone reveal the real second surface. No clock drives the picture.
  b.kit.sign(key,sheet,2.62)
  const material=b.kit.material(key),speed=b.kit.cameraSpeed
  material.customProgramCacheKey=()=>key
  material.onBeforeCompile=shader=>{
    shader.uniforms.speed=speed
    const frame='varying vec3 toEye, across;\n'
    shader.vertexShader=frame+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      toEye=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;
      across=mat3(modelMatrix)*normal;
    `)
    shader.fragmentShader=frame+'uniform float speed;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      if(vMapUv.y<1.5){
        #include <map_fragment>
      }else{
        vec3 n=normalize(across);
        float range=max(.06,abs(dot(toEye,n)));
        float angle=dot(toEye,vec3(n.z,0.,-n.x))/range;
        float pos=vMapUv.x;
        float x=.5+angle*.69/.381;
        float y=vMapUv.y-2.-toEye.y/range*.649;
        // A very oblique sightline spans several cells of the scroll.
        float cell=clamp(floor(pos)-floor(x),0.,227.);
        vec2 pixel=vec2(fract(x),clamp(.16+.68*y,.015,.985));
        vec2 uv=(vec2(mod(cell,19.),11.-floor(cell/19.))+.018+.964*pixel)/vec2(19.,12.);
        vec4 ink=texture2D(map,uv);
        float persist=smoothstep(1.4,8.7,speed)*(1.-smoothstep(.76,1.87,abs(angle)));
        diffuseColor.rgb=mix(vec3(.0045,.004,.004),diffuseColor.rgb*ink.rgb*.48,persist);
      }
    `)
  }
  return key
}

export function myrtleBox(b:Batch,site:Ruin,a:number,z:number,s:number,f:number,lip:Axis,wall:Axis){
  const start=(site.length-span)/2
  const front=(d:number)=>lip(d)+s*1.83,back=(d:number)=>front(d)+s*.69
  const y=f+1.224
  // Short, dark returns at the ends of the enclosure. Include the
  // casing outside the image run in the nominal 300 ft overall length.
  const lo=Math.max(a,site.a+(site.length-91.44)/2),hi=Math.min(z,site.z-(site.length-91.44)/2)
  if(hi<=lo)return
  for(const k of [-1,1]){
    const v=y+k*height/2
    b.sweep('column',lo,hi,[[s*.72,v],[0,v],[-s*.03,v+k*.094],[0,v+k*.53]],0x332f29,1,.77,front)
    b.sweep('steel',lo,hi,[[-.046*s,v],[-.046*s,v+k*.049]],0x927656,1,.77,front)
    if(k<0)b.sweep('grime',lo,hi,[[0,v-.52],[0,f],[s*.72,f]],0x4b4339,1.56,.86,front)
    else b.sweep('liner',lo,hi,[[0,v+.52],[0,v+.935],[s*2.35,v+.935]],0x4e4433,1.52,.86,front)
  }
  for(const u of [start,start+span]){
    const d=atSite(site,u)
    if(d<a||d>=z)continue
    const k=(u===start?-1:1)*site.dir,w=(91.44-span)/2
    b.box('column',d+k*w/2,front(d)+s*.345,y,.7,2.42,w,0x3f3a33)
    b.box('column',d+k*w,wall(d)-s*.73,f+1.39,1.46,2.78,.18,0x504536)
  }
  const art=film(b)
  for(let j=0;j<slits;j++){
    const d=atSite(site,start+pitch*(j+.5))
    if(d<a||d>=z)continue
    const x=front(d),i=slits-j-1
    // Both sides of the half-inch aperture follow the curve. In the
    // material, UVs above the sheet distinguish metal from paint.
    for(const leaf of [-1,1])b.ribbon(art,0xffffff,1,(t,k)=>{
      const step=leaf*(pitch+.0127)/4+(t-.5)*(pitch-.0127)/2
      const v=d+step*site.dir
      return [b.coord(v,front(v),y+(k-.5)*height),i+.5-step/pitch,2+k]
    })
    if(j%4===0){
      b.box('steel',d-pitch/2*site.dir,x-s*.018,y,.045,height+.13,.026,0x5a4939)
      b.box('column',d,x+s*.079,f+.394,.078,.789,.069,0x3c3731)
    }
    b.ribbon(art,0xffffff,1,(t,k)=>{
      const v=d+(t-.5)*site.dir*pitch
      return [b.coord(v,back(v),y+(k-.5)*(height+.521)),
        (i%cols+.012+t*.976)/cols,1-(Math.floor(i/cols)+.99-k*.98)/rows]
    })
  }
}
