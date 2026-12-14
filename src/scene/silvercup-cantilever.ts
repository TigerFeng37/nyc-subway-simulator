import * as T from 'three'
import type {Batch} from './geometry.ts'

// Longitudinal survey of the Ed Koch Queensboro Bridge. The lower road
// climbs on both anchor arms and levels off over Roosevelt Island.
const center=(z:number)=>85.46+.0863*z
const grade=(z:number)=>44.28-.0334*Math.max(0,z+850,-1340-z)
const width=9.38
const gap=6.53
export function bridgeProfile(upper:boolean){
  const row:[number,number,number][]=[]
  for(const z of [-2053,-1820,-1678,-1460,-1372,-1340,-1308,-895,-850,-824,-701,-567,-430,-333,-252]){
    row.push([center(z),z,grade(z)+(upper?gap:0)])
  }
  return row
}

// Sampled top chord above the two channels, including the short flat
// section across the island. The four finials rise above these saddles.
const crown=[
  [-1678,46.1],[-1645,52.1],[-1617,60.1],[-1584,73.1],[-1549,91.3],
  [-1528,79.1],[-1500,69.7],[-1464,63.4],[-1420,58.9],[-1371,55.3],
  [-1328,59.6],[-1282,65.7],[-1240,74.3],[-1213,85.2],[-1191.5,98],
  [-1169,84.2],[-1150,79.2],[-1044,79.2],[-1023,84.2],[-1000,98.1],
  [-974,82.1],[-945,72.2],[-907,63.7],[-850.4,56.6],[-803,60.6],
  [-760,68.4],[-728,79.7],[-701,93.1],[-672,77.4],[-640,64.2],
  [-608,55.6],[-576,48.1],
]

export function cantilever(b:Batch){
  const paint=0x685854,light=0x81716a,dark=0x4d4847,stone=0x8b8175
  const both=[-1,1],yaw=Math.atan(.0863)
  const p=(z:number,x:number,y:number)=>new T.Vector3(center(z)+x,y,z-x*.0863)
  const block=(z:number,x:number,y:number,w:number,h:number,d:number,c:number,k='base')=>{
    const v=p(z,x,y)
    b.block(k,v.x,y,v.z,w,h,d,c,yaw)
  }
  const girder=(from:T.Vector3,to:T.Vector3,w:number,color:number)=>b.rod('base',from,to,w/2,color,w)
  // Build an open double cantilever. Intermediate joints land on the
  // chord between survey samples. No subdivision straddles a tower.
  let index=0
  for(let i=1;i<crown.length;i++){
    const [z,h]=crown[i-1],[z1,h1]=crown[i],n=Math.round((z1-z)/14.2)
    for(let j=0;j<n;j++,index++){
      const a=z+(z1-z)*j/n,d=z+(z1-z)*(j+1)/n
      const h0=h+(h1-h)*j/n,ht=h+(h1-h)*(j+1)/n
      for(const s of both){
        const x=width*s,k=grade(a),l=grade(d),u=p(a,x,h0),v=p(d,x,ht)
        girder(u,v,1.17,light)
        girder(p(a,x,k-1.1),u,.81,paint)
        girder(p(a,x,k-1.1),p(d,x,l-1.1),1.12,dark)
        girder(p(a,x,k+gap),p(d,x,l+gap),.94,paint)
        girder(p(a,x,k),p(d,x,l+gap),.51,paint)
        if(index%2)girder(p(a,x,k+gap),v,.61,paint)
        else girder(u,p(d,x,l+gap),.61,paint)
        if(index%2===0)girder(u,p(d,-x,ht),.4,paint)
      }
      girder(p(a,-width,h0),p(a,width,h0),.73,light)
      if(index%4===0){
        block(a,0,grade(a)-1.39,28.8,1.17,.79,paint)
        for(const s of both)block(a,s*width,grade(a)+1.15,.51,.48,.66,0xe8bc80,
          b.kit.has('cityLamp')?'cityLamp':'light')
      }
    }
  }
  function pier(z:number){
    const h=grade(z)-1.3
    block(z,0,(h-10)*.5,22.5,h+10,11.4,stone)
    block(z,0,1.09,26.4,7.98,15.7,0x716b63)
    block(z,0,h-3.6,23.9,4.33,12.22,0xa49c8a)
    block(z,0,h-1.01,25.15,1.36,13.26,0x62594f)
    for(const s of both)block(z,s*width,h/2,5.41,h,13.2,0x938679)
  }
  for(const [z,h] of crown){
    if(h<90)continue
    pier(z)
    const road=grade(z),top=h+3.72
    for(const s of both){
      const x=width*s
      block(z,x,(top+road)/2,2.14,top-road,4.17,paint)
      for(const side of both){
        const toe=p(z+side*14.1,x,road)
        girder(toe,p(z,x,h),1.72,paint)
        girder(toe,p(z,x,h-18),.87,light)
        block(z+side*1.97,x,top-2.76,2.43,7.21,1.75,light)
      }
      block(z,x,top+.25,3.14,1.19,5.62,dark)
      block(z,x,top+2.02,2.15,2.75,3.6,light)
      block(z,x,top+3.53,2.45,.61,4.1,dark)
      block(z,x,top+5.1,1.04,3.31,1.41,paint)
      block(z,x,top+7.97,.28,4.18,.29,paint)
      block(z,x,top+10.09,.59,.43,.57,0xd63123,b.kit.has('cityLamp')?'cityLamp':'light')
    }
    for(const y of [top,top-4.6,top-8,road+14.5])block(z,0,y,19.4,1.22,2.14,paint)
    for(const s of both)girder(p(z,width*s,top-9.3),p(z,-width*s,road+15),.92,light)
  }
  pier(-1678);pier(-576)
  // Steel viaducts continue down both banks beyond the anchor piers.
  for(const [start,end,count] of [[-2053,-1678,11],[-576,-252,10]]){
    for(let i=0;i<count;i++){
      const a=start+(end-start)*i/count,d=start+(end-start)*(i+1)/count
      // The northeast edge of the viaduct spans the BMT tunnel mouth.
      // Carry these last portals outside the descending pair of tracks.
      const h=grade(a),v=grade(d),east=a> -576?24.2:13.7
      for(const s of both){
        const x=s>0?east:-13.7
        if(i||a!==-576){
          block(a,x,(h-4.41)/2,.94,h+4.41,.98,paint)
          girder(p(a,x,a> -576?8.3:3.6),p(a,s>0?-13.7:east,h-1.71),.62,paint)
          girder(p(a,x,h-10.2),p(a,x*.41,h-1.7),.85,paint)
        }
        girder(p(a,s*10.69,h-1.3),p(a,s*10.69,h+gap),.82,light)
        girder(p(a,s*10.69,h+gap),p(d,s*10.69,v-1.3),.55,paint)
      }
      block(a,(east-13.7)*.5,h-1.62,east+16,1.63,1.42,dark)
    }
  }
}
