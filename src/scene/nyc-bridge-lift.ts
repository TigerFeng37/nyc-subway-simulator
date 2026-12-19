// The 1 occupies the top deck of the Broadway lift bridge over the Harlem
// River Ship Canal. The 304 ft moving panel is shown in its running position.
import {CylinderGeometry} from 'three'
import type {Course} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import {type Span,streetHeight,waterLevel} from '../nyc-land.ts'
import {HALF,PI,type Batch} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {both,center,middle,pale,grey,black,beam,lattice,catwalk,road,railing,
  rhythm,beacon,warningBar} from './nyc-bridge-steel.ts'

const x=-3.86,half=304*.3048/2,roadway=-7.781
const iron=0x70878e,trim=0x455b63,concrete=0x89887a,cladding=0x9bacae
const drum=new CylinderGeometry(.5,.5,1,28)

// The lift panel runs at a fixed distance below the rails. Its two fixed
// approaches have different lengths; ease independently to the actual
// Broadway pavement at each joint, including the grade on the street side.
export function liftRoad(c:Course,p:Span,d:number){
  const u=d-center(p)
  if(Math.abs(u)<=half)return roadway
  const end=u<0?p.from:p.to
  return mix(roadway,streetHeight(c,d),smoothstep(half,Math.abs(end-center(p)),Math.abs(u)))
}

function wheelHouse(b:Batch,d:number,k:number){
  const u=d+k*4.04,low=34.42,wall=38.286,r=4.337,w=22.25
  const skin=exteriorSkin(b,'tin')
  b.box('column',u,x,low-.327,w+.43,.659,r*2+.32,trim)
  b.box(skin,u,x,middle(low,wall),w,wall-low,r*2,cladding)
  for(let i=0;i<16;i++){
    const theta=(i+.5)*PI/16
    const y=wall+r*Math.sin(theta)
    b.box('column',u+r*Math.cos(theta),x,y,w+.185,.135,r*PI/16+.085,cladding,0,theta-HALF)
  }
  for(const s of both){
    const side=x+s*w*.5,face=u+s*(r+.049)
    b.place(drum,'column',u,side,wall,r*2,.153,r*2,cladding,0,0,HALF)
    for(let i=-3;i<=3;i++){
      const v=side+s*.11,t=i*1.07
      const top=wall+Math.sqrt(r*r-t*t)
      b.box('column',u+t,v,middle(low,top),.114,top-low,.087,0x869e9f)
    }
    for(let i=-5;i<=5;i++){
      const lane=x+1.875*i
      b.box('column',face,lane,low+1.817,1.03,1.72,.121,trim)
      b.box('paint',face+s*.077,lane,low+1.817,.79,1.475,.087,0x293941)
      b.box('column',face+s*.135,lane,low+1.787,.89,.073,.081,cladding)
    }
    for(const j of both){
      const v=x+j*(w*.5-.711),t=u+s*3.471
      b.pole('steel',t,v,wall+2.267,.061,1.789,grey)
      beacon(b,t,v,wall+3.167,true)
    }
  }
}

function tower(b:Batch,p:Span,k:number){
  const d=center(p)+k*half
  const h=waterLevel(p.kind)-b.frame(d).y
  const y=[roadway+.039,-.447,6.772,14.059,21.246,28.113,34.177]
  for(const s of both){
    const a=x+s*7.532,z=x+s*10.723,v=middle(a,z)
    const u=d+k*5.277
    const low=roadway-1.429
    b.box('cement',u,v,middle(h-1.23,low),5.638,low-h+1.23,13.882,concrete)
    b.box('cement',u,v,low,6.301,.889,14.287,0xb4ae97)
    b.box('column',u,v,roadway-.906,4.89,.982,12.276,trim)
    for(let j=0;j<14;j++){
      b.pole('sleeper',u-6.412+j*.988,v+s*2.961,h+.226,.313,4.111,0x716450)
    }
    for(const delta of [.11,.61,1.11,1.61]){
      b.box('sleeper',u,v+s*3.203,h+delta,.321,.407,14.935,0x5b533f)
      b.box('sleeper',u-k*7.169,v,h+delta,6.731,.418,.373,0x524837)
    }
    beacon(b,u-k*7.24,v,h+2.091,true)
    for(const side of [a,z]){
      for(let j=0;j<y.length-1;j++){
        const low=y[j],top=y[j+1]
        const left=d+k*.707
        const outer=(h:number)=>d+k*(11.81-5.155*(h-roadway)/(34.177-roadway))
        for(const sign of both){
          const post=sign>0?outer(low):left,tip=sign>0?outer(top):left
          b.rod('column',b.coord(post,side,low),b.coord(tip,side,top),.389,iron,.697)
          b.rod('column',b.coord(post,side+s*.37,low),b.coord(tip,side+s*.37,top),.443,pale,.084)
          const end=sign>0?left:outer(top)
          b.rod(lattice(b),b.coord(post,side,low),b.coord(end,side,top),.193,cladding,.419)
          b.box('column',post,side,low,.836,1.021,1.013,iron)
          b.box('steel',post,side,low,.873,.107,1.126,trim)
        }
        b.box('column',middle(left,outer(low)),side,low,.446,.372,Math.abs(outer(low)-left),grey)
        if(side===a){
          for(const sign of both){
            const u=sign===1?z:a,v=sign===1?a:z
            b.rod('column',b.coord(left,u,low),b.coord(left,v,top),.154,pale,.288)
            b.rod('column',b.coord(outer(low),u,low),b.coord(outer(top),v,top),.151,pale,.292)
          }
        }
      }
    }
    // Lift ropes disappear inside the rounded headhouse. The counterweight
    // is high in its guides when the span is down.
    for(let j=0;j<12;j++){
      const side=v+(j-5.5)*.214
      b.pole('steel',d-k*.417,side,18.238,.053,31.788,black)
      b.pole('steel',d+k*5.682,side,31.001,.052,6.734,black)
    }
    b.box('base',d+k*4.03,v,26.793,2.793,9.959,3.743,0x393f3d)
    for(let j=0;j<8;j++)b.box('column',d+k*4.03,v,22.133+1.277*j,2.898,.174,3.811,trim)
    b.box('column',d-k*.372,v,2.426,3.522,.862,1.713,iron)
    warningBar(b,d+k*.746,a-s*.441,1.695,-s)
    for(let i=1;i<6;i++){
      const t=y[i],u=d+k*.865
      b.box('steel',u,v,t,3.84,.187,1.875,trim)
      b.box('column',u+k*.772,v,t+1.024,3.487,.066,.062,pale)
      for(const w of [-1,0,1])b.box('column',u+k*.772,v+w*1.57,t+.492,.061,1.029,.06,pale)
    }
  }
  for(const h of [32.456,33.635])b.box('column',d+k*4.117,x,h,20.437,.444,6.828,iron)
  wheelHouse(b,d,k)
}

export function liftSkyline(b:Batch,p:Span){
  for(const k of both)tower(b,p,k)
}

export function liftSection(b:Batch,p:Span,a:number,z:number){
  const mid=center(p),pitch=2*half/16
  const v=Math.max(a,mid-half),w=Math.min(z,mid+half)
  const low=roadway-.463,top=3.556
  b.grade(d=>liftRoad(b.course,p,d),()=>{
    road(b,p,a,z,x,0,14.048,4,true)
    for(const k of both){
      catwalk(b,a,z,x+k*8.239,1.958,.127,pale)
      railing(b,p,a,z,x+k*9.167,.125,1.345,grey,true)
      beam(b,a,z,x+k*7.292,-.463,.941,.968,grey)
    }
  })
  for(const lane of [-7.72,-3.86,0])for(const k of both)
    beam(b,a,z,lane+k*.779,-.838,.319,.856,trim)
  for(const k of both){
    const inner=x+k*6.126,side=x+k*7.292
    catwalk(b,a,z,inner,1.263,-.064,grey)
    railing(b,p,a,z,inner+k*.575,-.059,1.252,iron)
    // The regular el rail sits 2.448 m outside its outermost track.
    // Return the wider lift walk's handrail into that narrower railing.
    for(const d of [p.from,p.to])if(d===a||d===z){
      const edge=inner+k*.575,approach=x+k*(3.86+2.448)
      b.box('column',d,edge,.568,.082,1.31,.083,iron)
      b.box('column',d,approach,.487,.076,1.178,.083,iron)
      for(const y of [.038,.536,1.044])
        b.box('column',d,middle(edge,approach),y,Math.abs(edge-approach),.056,.058,iron)
    }
    beam(b,a,z,side,-.635,.481,.917,iron)
    if(w<=v)continue
    beam(b,v,w,side,top,.671,.819,iron)
    rhythm(v,w,mid,pitch,(d,i)=>{
      const level=i%2===0?top:low,end=i%2===0?low:top
      b.rod('column',b.coord(d,side,level),b.coord(d+pitch,side,end),.302,iron,.459)
      for(const s of both)
        b.rod('column',b.coord(d,side+s*.261,level),b.coord(d+pitch,side+s*.261,end),.361,pale,.066)
      b.box('column',d,side,level,.727,1.051,1.196,grey)
      b.box('column',d,side,middle(top,low),.279,top-low,.244,iron)
      b.box('steel',d,side,-.722,.649,1.427,.909,pale)
      for(const offset of [-.41,-.047,.342])for(const h of [level-.262,level+.27])
        b.box('paint',d+offset,side-k*.394,h,.064,.078,.081,cladding)
      if(i%2===0){
        b.box('column',d,side-k*.192,top-.468,.247,.444,.438,trim)
        b.box('strip',d,side-k*.334,top-.498,.067,.174,.359,0xffe4c9)
      }
    })
  }
  rhythm(a,z,mid,pitch,(d,i)=>{
    b.box('column',d,x,-1.371,15.331,.537,.312,grey)
    b.box('steel',d,x,-1.628,15.419,.094,.527,trim)
    const pavement=liftRoad(b.course,p,d),bottom=pavement-.463
    b.box('column',d,x,bottom-.28,19.036,.739,.489,grey)
    if(Math.abs(i)<=9||i%3!==0)return
    for(const s of both){
      const h=waterLevel(p.kind)-b.frame(d).y
      const u=x+s*7.487
      b.box('column',d,u,middle(-1.484,pavement),.548,-pavement-1.413,.684,iron)
      b.box('cement',d,u,middle(bottom,h),2.012,bottom-h+.321,2.232,concrete)
      b.rod('column',b.coord(d,u,-4.03),b.coord(d,u-s*3.04,-1.309),.252,iron,.374)
    }
  })
}
