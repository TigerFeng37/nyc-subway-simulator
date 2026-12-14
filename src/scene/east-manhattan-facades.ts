// A continuous bay coordinate runs across each elevation, including
// the folds of 8 Spruce Street. Shading the panes in the same draw as
// their wall avoids thousands of small, nearly coplanar rectangles.
import * as T from 'three'
import type {Surfaces} from './materials.ts'

export const glass=1,bronze=2,ribbon=3,silver=4,limestone=5,vents=6,office=7,slits=8,skeleton=9,flutes=10,pearl=11,channel=12
export type PlanPoint=[number,number]

export function rect(w:number,l:number,x=0,z=0):PlanPoint[]{
  return [[x-w/2,z-l/2],[x+w/2,z-l/2],[x+w/2,z+l/2],[x-w/2,z+l/2]]
}

export class RiverFaces{
  private xyz:number[]=[]
  private color:number[]=[]
  private uv:number[]=[]
  private indices:number[]=[]
  private x=0
  private z=0
  private co=1
  private si=0
  at(x:number,z:number,yaw=0){
    this.x=x;this.z=z;this.co=Math.cos(yaw);this.si=Math.sin(yaw)
  }
  private put([x,z]:PlanPoint,y:number,c:T.Color,u:number,v:number,k:number){
    this.xyz.push(this.x+x*this.co+z*this.si,y,this.z+z*this.co-x*this.si)
    this.color.push(c.r,c.g,c.b);this.uv.push(u,v,k)
  }
  wall(low:number,high:number,a:PlanPoint,b:PlanPoint,paint:number,kind=0,cols=1,rows=1,
       topA=a,topB=b,u=0,v=0){
    const id=this.xyz.length/3,c=new T.Color(paint)
    this.put(a,low,c,u,v,kind);this.put(topA,high,c,u,v+rows,kind)
    this.put(topB,high,c,u+cols,v+rows,kind);this.put(b,low,c,u+cols,v,kind)
    this.indices.push(id,id+1,id+2,id,id+2,id+3)
  }
  cap(y:number,loop:PlanPoint[],paint:number){
    const id=this.xyz.length/3,c=new T.Color(paint)
    for(const p of loop)this.put(p,y,c,0,0,0)
    // All roof loops here are convex and wound clockwise in plan.
    for(let i=2;i<loop.length;i++)this.indices.push(id,id+i,id+i-1)
  }
  prism(low:number,high:number,ring:PlanPoint[],paint:number,kind=0,bay=2.9,rows=1,
        top=ring,lid=0x636466){
    for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length,a=ring[i],b=ring[j]
      const cols=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/bay))
      this.wall(low,high,a,b,paint,kind,cols,rows,top[i],top[j],i*23)
    }
    this.cap(high,top,lid)
  }
  box(low:number,high:number,w:number,l:number,paint:number,kind=0,bay=2.9,rows=1,x=0,z=0){
    this.prism(low,high,rect(w,l,x,z),paint,kind,bay,rows)
  }
  drum(low:number,high:number,r:number,s:number,paint:number,kind=0,rows=1,x=0,z=0,sides=12){
    const ring=(radius:number)=>Array.from({length:sides},(_,i):PlanPoint=>{
      const a=2*Math.PI*(i+.5)/sides
      return [x+radius*Math.cos(a),z+radius*Math.sin(a)]
    })
    this.prism(low,high,ring(r),paint,kind,12,rows,ring(s),paint)
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    g.setAttribute('bays',new T.Float32BufferAttribute(this.uv,3))
    g.setIndex(this.indices);g.computeVertexNormals();g.computeBoundingSphere()
    return g
  }
}

const functions=`
varying vec4 frontage;
uniform float eastNight;
uniform sampler2D eastSky;
float eastSeed(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
// Average each band into its true coverage as a bay becomes sub-pixel.
float band(float at,float span,float pixel){
  float cover=1.-smoothstep(span-pixel*.48,span+pixel*.48,abs(fract(at)-.5));
  return mix(cover,span*2.,smoothstep(.35,1.,pixel));
}
`

const panels=`
  float k=frontage.z;
  vec2 grid=frontage.xy,cell=floor(grid),px=max(fwidth(grid),vec2(.001));
  float crisp=1.-smoothstep(.49,1.62,max(px.x,px.y));
  float pane=0.,coat=.0,transmit=.0;
  vec3 baseTint=diffuseColor.rgb;
  float r=eastSeed(cell),zone=eastSeed(floor(grid*vec2(.38,1.))+11.);
  float row=eastSeed(vec2(cell.y+20.,10.));
  if(k>.5){
    float frame=band(grid.x,.484,px.x)*band(grid.y,.482,px.y);
    if(k==1.){
      // 252 South. A scattered secondary layer of narrow, alternating
      // bright and dark lights behind the continuous silver-blue glass.
      float rhythm=mod(cell.x+mod(cell.y,2.)*2.+floor(cell.y/8.),4.);
      float accent=1.-step(.5,rhythm);
      float dark=accent*step(.64,r)*crisp;
      float gleam=accent*(1.-step(.24,r))*crisp;
      float opaque=band(grid.y+.5,.054,px.y);
      float sash=band(grid.x*2.,.48,2.*px.x);
      diffuseColor.rgb*=mix(.38,1.,frame)*mix(.76,1.,sash);
      diffuseColor.rgb*=(1.+crisp*(.54*(r-.5)+.17*(row-.5))+.14*opaque);
      diffuseColor.rgb*=1.-.81*dark+.94*gleam;
      coat=(.42+.46*frame)*(1.-.89*dark+.35*gleam);
      pane=frame*(1.-opaque)*(1.-.55*dark);
      transmit=.33;
    }else if(k==2.||k==3.||k==7.){
      float span=k==2.?.429:k==3.?.355:.472;
      float lite=band(grid.y-.021,span,px.y);
      pane=lite*band(grid.x,.473,px.x);
      vec3 rail=k==2.?vec3(.068,.051,.041):baseTint*.49;
      diffuseColor.rgb=mix(rail,baseTint*(1.+crisp*(.25*(r-.5)+.31*(row-.5))),pane);
      coat=(.18+.82*pane)*(k==3.?.32:.445);
      transmit=k==2.?.29:.57;
    }else if(k==4.){
      float sash=band(grid.x*2.,.455,2.*px.x);
      pane=band(grid.x,.342,px.x)*band(grid.y,.404,px.y)*sash;
      diffuseColor.rgb*=mix(vec3(.85,.89,.92),vec3(.04,.056,.073)*(.51+r*.59),pane);
      roughnessFactor=.39;metalnessFactor=.32;
      coat=.029+.086*pane;transmit=.31;
    }else if(k==5.||k==8.){
      pane=band(grid.x,k==5.?.246:.176,px.x)*band(grid.y,k==5.?.342:.456,px.y);
      diffuseColor.rgb*=mix(vec3(1.+.046*(r-.5)*crisp),vec3(.074,.088,.095)*(.81+r*.43),pane);
      diffuseColor.rgb*=.86+.14*band(grid.y,.47,px.y);
      coat=.124*pane;transmit=k==8.?.0:.39;
    }else if(k==6.){
      diffuseColor.rgb*=.54+.57*band(grid.y,.34,px.y);
    }else if(k==10.){
      float rib=band(grid.x,.373,px.x);
      diffuseColor.rgb*=.079+.921*rib;
    }else if(k==11.){
      // The long exchange floors have braced, two-storey glass bays.
      vec2 p=abs(fract(grid*vec2(.2,1.))-.5);
      float beam=1.-smoothstep(.01,.025+.53*px.y,abs(p.x-p.y));
      float truss=beam*step(.67,row)*crisp;
      float edge=1.-band(grid.y,.458,px.y);
      pane=(1.-edge)*band(grid.x,.478,px.x);
      diffuseColor.rgb*=.65+(.28*row+.22*r)*crisp;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.42,.414),max(edge,truss));
      coat=.13*pane;transmit=.35;
    }else if(k==12.){
      float lite=band(grid.x,.332,px.x);
      float joint=band(grid.y,.485,px.y);
      diffuseColor.rgb*=.064+lite*joint*(.694+.266*r*crisp);
      coat=.18*lite;pane=lite*joint;transmit=.38;
      totalEmissiveRadiance+=vec3(.056,.151,.27)*lite*eastNight;
    }else{
      float dark=band(grid.x,.42,px.x)*band(grid.y,.439,px.y);
      diffuseColor.rgb*=1.-.89*dark;
    }
    // Daylight from the same HDR environment as the train windows.
    // A slight bend to individual panels breaks up long cloud reflections.
    if(coat>.0){
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float offset=0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 lightDir=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
        offset=atan(lightDir.z,lightDir.x);
      #endif
      float u=.59961+(atan(ray.z,ray.x)-offset)*.15915494;
      float h=.318309886*asin(clamp(ray.y+.033*crisp*(r-.5),0.,1.));
      vec3 probe=textureLod(eastSky,vec2(fract(u),.5+h+.089*sin(h*6.2831853)),0.).rgb;
      float sky=smoothstep(.53,1.,probe.r/max(.01,probe.b)-.1*smoothstep(.7,2.1,probe.g));
      vec3 skyColor=mix(vec3(.114,.285,.56),vec3(.68,.786,.896),sky);
      float clear=smoothstep(-.21,.14,ray.y+.00065*frontage.w+.032*(row-.5));
      vec3 mirror=mix(vec3(.048,.054,.069),skyColor,clear);
      totalEmissiveRadiance+=mirror*coat*(1.-eastNight*.989)*(.47+.23*(r-.5)*crisp);
      roughnessFactor=mix(roughnessFactor,.24,min(coat,1.));
      metalnessFactor=mix(metalnessFactor,.58,min(coat,1.));
    }
    if(eastNight>0.&&transmit>0.){
      float lit=step(1.-transmit,zone);
      float blind=mix(.27,1.,band(grid.y,.327,px.y));
      vec3 temp=mix(vec3(1.,.56,.23),vec3(.78,.874,1.),step(.71,eastSeed(cell+74.)));
      float curtains=band(grid.x*3.+r,.399,px.x*3.);
      float ceiling=.61+.42*fract(grid.y)+.63*band(grid.y-.344,.046,px.y);
      vec3 room=temp*(.094+.481*r)*lit*blind*ceiling*(.56+.44*curtains);
      totalEmissiveRadiance+=eastNight*pane*mix(vec3(.22,.166,.119)*transmit,room,crisp);
    }
    diffuseColor.rgb*=.72+.28*smoothstep(1.,44.,frontage.w);
  }
`

export function riverMaterial(kit:Surfaces,night:T.Uniform<number>){
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.61,metalness:.056})
  material.name='East River • architectural glass and masonry'
  material.onBeforeCompile=shader=>{
    shader.uniforms.eastNight=night
    shader.uniforms.eastSky={value:kit.sky}
    shader.vertexShader='attribute vec3 bays; varying vec4 frontage;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nfrontage=vec4(bays,position.y);')
    shader.fragmentShader=functions+shader.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+panels)
  }
  material.customProgramCacheKey=()=>'east-river-facades-v1'
  return material
}
