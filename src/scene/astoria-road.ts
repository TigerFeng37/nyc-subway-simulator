import * as T from 'three'
import {type Parkway,roadStart,roadEnd} from './astoria-alignment.ts'
import type {Surfaces} from './materials.ts'
import {hoytAvenues} from './astoria-hoyt.ts'

// Lane paint in local metric UVs keeps markings in register through
// curves and grades. Filtering the stripe edges avoids a moiré pattern
// on the rising roadway. The tire wear shifts gently along each lane.
const markings=`
float roadStripe(float distance,float halfWidth,float footprint){
  float aa=clamp(footprint*.58,.006,.42);
  return min(1.,halfWidth/aa)*(1.-smoothstep(max(0.,halfWidth-aa),halfWidth+aa,abs(distance)));
}
float roadRepeat(float x,float interval){
  return abs(mod(x+interval*.5,interval)-interval*.5);
}
`
const surface=`
  float d=vMapUv.y,side=sign(vMapUv.x),x=abs(vMapUv.x);
  vec2 footprint=fwidth(vMapUv);
  float fx=footprint.x,fd=footprint.y;
  float service=step(15.451,x);
  float offset=mix(.59,19.22,service);
  float width=mix(3.49,3.39,service);
  float boundary=roadRepeat(x-offset,width);
  float lane=roadRepeat(x-offset+.047*sin(d*.076)+.132*sin(d*.021),width);
  float tread=smoothstep(.42,.87,lane)*(1.-smoothstep(.87,1.18,lane));
  float dash=roadStripe(roadRepeat(d+1.61*side,9.16),1.53,fd);
  float gore=smoothstep(107.,173.,d);
  float travelEdge=15.39-4.33*gore;
  float white=0.,yellow=0.;
  if(x<15.451){
    float edge=d>166.?14.69:11.06;
    float inside=step(1.9,x)*(1.-step(edge-.24,x));
    float paint=abs(d)<66.?1.:dash;
    white=roadStripe(boundary,.075,fx)*inside*paint;
    white=max(white,roadStripe(x-edge,.101,fx));
    if(d>68.&&d<166.){
      float hatch=roadStripe(roadRepeat(d-side*1.24*x,4.23),.56,fd+fx);
      float mask=step(11.06,x)*(1.-step(travelEdge,x));
      white=max(white,max(roadStripe(x-travelEdge,.088,fx),mask*hatch));
    }
    yellow=roadStripe(x-.69,.093,fx);
  }else{
    float stop=abs(d)-16.25;
    float cross=step(0.,stop)*(1.-step(3.84,stop));
    cross=max(cross,1.-step(1.98,abs(d-190.)));
    white=cross*roadStripe(roadRepeat(x,1.28),.32,fx);
    white=max(white,roadStripe(stop-4.7,.22,fd));
    float bay=step(0.,side)*step(20.,d)*step(d,110.);
    float turn=step(80.,d)*step(d,104.8)*bay;
    float limit=32.8+6.4*bay;
    float terminal=mix(dash,1.,max(turn,step(0.,-side)*step(21.,d)*step(d,41.2)));
    white=max(white,step(5.,stop)*step(x,limit)*step(20.,x)*roadStripe(boundary,.077,fx)*terminal);
    white=max(white,bay*roadStripe(d-105.76,.244,fd)*step(18.,x));
    white=max(white,bay*roadStripe(x-38.18,.115,fx)*step(d,79.));
    white=max(white,bay*step(x,38.18)*step(35.,x)*step(23.,d)*step(d,44.)*
      roadStripe(roadRepeat(d-1.11*x,4.7),.147,fx+fd));
    white=max(white,step(d,100.)*step(25.,d)*step(-side,0.)*step(29.,x)*step(x,30.7)*
      roadStripe(x-29.39,.071,fx)*roadStripe(roadRepeat(d,3.7),.62,fd));
    float hatch=roadStripe(roadRepeat(d+side*.56*x,2.69),.125,fd+fx);
    yellow=max(roadStripe(x-19.24,.098,fx),hatch*step(x,19.24))*step(5.,stop)*(1.-smoothstep(102.,113.,d));
  }
  bool lot=side<0.&&x>34.315;
  if(lot){white=0.;yellow=0.;tread=0.;}
  float salt=texture2D(map,vMapUv*.152).r;
  float gravel=texture2D(map,vMapUv*.0425).g;
  float aggregate=texture2D(map,vMapUv*vec2(.166,.015)).r;
  float grain=clamp(.51+1.6*salt+.82*gravel+.74*aggregate,.59,1.45);
  vec3 pavement=mix(vec3(.116,.110,.105),vec3(.086,.085,.083),service);
  pavement*=grain*(1.-.172*tread-.136*roadStripe(boundary,.037,fx));
  float shoulder=1.-smoothstep(0.,2.25,min(abs(x-15.45),x));
  vec3 paint=mix(vec3(.79,.776,.72),vec3(.94,.566,.107),yellow);
  float approach=max(1.-smoothstep(11.,18.,abs(d)),1.-smoothstep(9.3,15.4,abs(d+84.)));
  approach=max(approach,1.-smoothstep(9.,16.,abs(d+261.+vMapUv.x*.41)));
  float overpass=(1.-service)*approach;
  float ao=(1.-.63*overpass)*(1.-.42*shoulder);
  if(service>.5){
    // Dirt and drain streaks gather against the gutter. Uneven curb-side
    // shading also keeps the exposed frontage apart from the express lanes.
    float edge=side>0.&&d>20.&&d<110.?42.26:34.28;
    float gutter=1.-smoothstep(.0,1.21,abs(edge-x));
    float urban=smoothstep(23.,39.,x)*(.73+.22*sin(d*.263)+.13*sin(d*.834));
    float flank=1.-smoothstep(.0,2.46,x-15.45);
    ao*=(1.-.47*gutter-.23*urban-.42*flank)*(1.-.36*approach);
    float seamWear=roadStripe(roadRepeat(x+.021*d,3.43),.087,fx);
    ao*=1.-.128*seamWear-.08*sin(1.841*x+.221*d)*aggregate;
    if(lot)ao*=.804;
  }
  // Dark streaks and patches collect along the curb and construction joints.
  float stain=(1.-smoothstep(.077,.146,aggregate))*(.14+.47*shoulder);
  ao*=1.-stain;
  ao*=1.-.17*roadStripe(roadRepeat(d+.032*vMapUv.x,20.17),.047,fd);
  diffuseColor.rgb*=ao*mix(pavement,paint*grain,clamp(max(white,yellow)*.88,0.,1.));
  float distLamp=roadRepeat(d-41.,42.);
  float pool=exp(-.0091*distLamp*distLamp-.013*pow(abs(x-mix(5.,28.,service)),2.));
  totalEmissiveRadiance*=diffuseColor.rgb*(.038+.74*pool);
`
function roadMaterial(kit:Surfaces){
  const name='astoriaAsphalt'
  if(!kit.has(name)){
    const map=kit.material(kit.has('asphalt')?'asphalt':'bed').map
    const m=new T.MeshStandardMaterial({roughness:.91,map,emissive:0xffe0b0,emissiveIntensity:0})
    m.customProgramCacheKey=()=>name
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=markings+shader.fragmentShader.replace('#include <map_fragment>',surface)
    }
    kit.set(name,m)
  }
  return name
}
const project=(d:number,x:number):[number,number]=>[x,d]
const sides=[-1,1]

function median(b:Parkway){
  b.sweep('cement',roadStart,roadEnd,[
    [-.46,-.06,.46],[-.37,.43,.82],[-.185,.68],[-.16,1.02],
    [.16,1.02],[.185,.68,.98],[.37,.43,.76],[.46,-.06,.43]
  ],0xc3b3a3,2.13,6)
  for(let d=-135;d<395;d+=6.2){
    b.box('base',d,0,.6,.712,.86,.024,0x554842)
    b.box('base',d,0,1.055,.26,.062,.11,0xffd587)
  }
}

function walls(b:Parkway){
  // The cut through Astoria extends below 31 St and 32 St. A solid
  // fascia also closes the end of each side street over the lower mesh.
  for(const side of sides){
    const x=side*15.36
    b.onHoyt(()=>{
      b.sweep('cement',roadStart,155,[
        [x,-7.2,.48],[x,-.6,.78],[x,.06],[x+side*.56,.06]
      ],0xe9d6bd,3.73,4)
      for(const [a,z] of [[roadStart,-94],[-74,-12.45],[12.45,115]]){
        b.sweep('cement',a,z,[
          [x-.04*side,-.26,.66],[x,.96],[x+.44*side,.96],[x+.54*side,.2],[x+.8*side,0,.61]
        ],0xdfc7ab,1.9,5)
        b.sweep('base',a,z,[[x,.96],[x,1.04],[x+.54*side,1.04]],0x817368,1,6)
        for(let d=a;d<z;d+=5.7)
          b.box('base',d,x+.16*side,.25,.414,1.48,.022,0x5c5248)
      }
      for(const [a,z] of side>0?[[roadStart,20],[110,295]]:[[roadStart,295]])
        b.sweep('cement',a,z,[
          [side*34.27,0],[side*34.27,.144],[side*36.4,.144],[side*36.4,-5,.55]
        ],0xe7ded1,3.14,5)
    })
    b.sweep('cement',roadStart,115,[
      [side*14.624,.025,.78],[side*14.77,.048],[side*15.28,.44,.78],[side*15.42,.45]
    ],0xa09b91,2.47,4)
    b.sweep('base',127,211,[[x,-3.3],[x,.015]],0x615f58,1,3.2)
    b.sweep('cement',170,238,[
      [side*14.84,0,.69],[side*15.05,.95],[side*15.52,.95],[side*15.52,-5,.64]
    ],0xcac4b1,3.57,5)
    b.sweep('base',238,roadEnd,[[side*14.78,0],[side*15.3,1.12],[side*15.65,1.12]],0x948e85,1,12)
  }
  for(const [d,width] of [[0,24.5],[-84,19.7],[-261,17.2],[-405,17.2]]){
    b.onHoyt(()=>{
      // The trackside street builder supplies the top of 31 Street.
      const yaw=d< -200?-.39:0
      b.box('cement',d,0,-.49,36.8,.9,width,0xbfb5a8,yaw)
      if(d)b.box(b.kit.has('asphalt')?'asphalt':'bed',d,0,-.32,74,.71,width,0xbebbb5,yaw)
      for(const s of sides){
        const u=d+s*(width/2-.17)*Math.cos(yaw),x=-s*(width/2-.17)*Math.sin(yaw)
        b.box('base',u,x,-.48,34.6,.84,.72,0x5a686a,yaw)
        b.box('cement',u,x,.39,33.8,.97,.56,0xe0d2bd,yaw)
        b.box('base',u,x,1.12,33.8,.086,.12,0x818482,yaw)
        for(let j=-16;j<=16;j+=2)
          b.box('base',u+j*Math.sin(yaw),x+j*Math.cos(yaw),1,.12,.52,.11,0x565b5c)
      }
    })
  }
}

export function roadway(b:Parkway){
  const asphalt=roadMaterial(b.kit)
  for(const [a,z,step] of [[roadStart,252,2.3],[252,700,6.1],[700,roadEnd,15]])
    b.sweep(asphalt,a,z,[[-15.45,0],[15.45,0]],0xffffff,1,step,undefined,undefined,project)
  b.onHoyt(()=>{
    b.sweep(asphalt,20,110,[[34.25,.013],[42.24,.013]],0xffffff,1,2.3,undefined,undefined,project)
    for(const side of sides)
      b.sweep(asphalt,roadStart,295,[[15.448*side,0],[34.31*side,0]],0xffffff,1,2.3,undefined,undefined,project)
  })
  hoytAvenues(b,asphalt)
  median(b)
  walls(b)
  return b.kit.material(asphalt,true) as T.MeshStandardMaterial
}
