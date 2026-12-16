// East end of Jamaica LIRR. The railroad is scenery for the subway
// simulator. Keep platform access separate from a subway boarding edge.
import type {Rect} from './nyc-bay.ts'
import type {Gallery} from './archer-gallery.ts'
import {HALF,type Batch,PI} from './geometry.ts'
import {plate,label} from './union-signs.ts'
import {warningPanels} from './tactile.ts'
import {rect} from './atlas-deep-layout.ts'
import {m7} from './jamaica-coaches.ts'
import {guard} from './willets-point-steel.ts'

export const platformHeight=16.758
const concrete=0xaba89d,oxide=0x5c5d57,beam=0x909897
const sides=[-1,1]
const bed=-1.336,start=-263.8,end=43.2
// Track 2 is used from A and B. Track 7 is used from D and E.
// Two through tracks separate the principal platforms from the
// newer Brooklyn platform. Interpolate their spacing at the bridge.
export const lirrTracks=[44.61,54.61,64.594,68.836,78.83,82.904,92.434,101.682,105.708,109.732,113.753,123.092]
export const lirrIslands=[1,2,4,6,7,11].map((n,i)=>{
  const l=lirrTracks[n-1]+1.678,r=lirrTracks[n]-1.678
  return {n,l,r,x:(l+r)/2,code:'ABCDEF'[i],a:i===5?-262.24:start,z:i===5?-12.631:end}
})

type Island=(typeof lirrIslands)[number]
function trainBoard(b:Batch,code:string,track:number){
  return plate(b,'jamaica-lirr-track-'+code+track,1082,224,(p,w,h)=>{
    p.fillStyle='#143d6a';p.fillRect(0,0,w,h)
    p.fillStyle='#eeeeea';p.fillRect(16,15,w-32,5)
    label(p,'Jamaica',36,114,125,498)
    label(p,'Track '+track,w-199,115,98,322,'white','center')
    p.fillStyle='#e9912f';p.fillRect(542,23,186,179)
    label(p,code,634,118,144,108,'#fff','center')
  })
}

function ways(b:Batch){
  // Deck and stiffeners under the tracks. The ground-level entrance
  // is outside this span on the north side of the underpass.
  const a=-286,z=77
  b.sweep('cement',a,z,[[41.717,-2.337],[41.717,bed],[126.842,bed],[126.842,-2.337],
    [41.717,-2.337]],concrete,3.33,15.92)
  for(const k of [41.84,126.74]){
    b.box('column',(a+z)/2,k,-1.237,.223,1.643,z-a,oxide)
    guard(b,a,z,k,-.464)
  }
  for(const x of lirrTracks){
    b.sweep('bed',a,z,[[x-1.56,bed+.024],[x-1.56,bed+.045],[x+1.56,bed+.045],[x+1.56,bed+.024]],0xa8a6a1,2.15,8.34)
    for(const k of sides){
      const r=x+k*.752
      b.sweep('steel',a,z,[[r-.064,bed+.047],[r-.036,bed+.079],[r-.036,bed+.211],
        [r+.036,bed+.211],[r+.036,bed+.079],[r+.064,bed+.047]],0x9a8f7e,1.318,9.26)
      b.sweep('chrome',a,z,[[r-.034,bed+.214],[r+.034,bed+.214]],0xece9dc,1.452,9.26)
    }
    for(let d=-58.5;d<z;d+=.697)b.box('sleeper',d,x,bed+.076,2.647,.079,.231,0x716f69)
  }
  for(let u=42.179;u<127;u+=1.833){
    b.box('column',9.56,u,-2.594,.103,.572,36.38,oxide)
    b.box('steel',9.56,u,-2.906,.351,.068,36.38,beam)
  }
}

function island(g:Gallery,q:Island){
  const {a,z,l,r,x,n,code}=q,w=r-l,mid=(a+z)/2
  const blocks:Rect[]=[]
  g.plane(platformHeight,b=>{
    b.box('cement',mid,x,-.441,w,.874,z-a,0x858783)
    b.sweep('cement',a,z,[[l,-.214],[l,0],[r,0],[r,-.214]],concrete,2.277,3.124)
    for(const side of sides){
      const edge=side<0?l:r
      warningPanels(b,a,z,edge,-side,.009,a,3.352)
      const board=trainBoard(b,code,side<0?n:n+1)
      for(let d=a+9.6;d<z-1;d+=20.32){
        if(d> -21&&d<7)continue
        const u=edge-side*.869
        b.box('column',d,u,2.806,.102,.542,2.435,0x152431)
        b.face(board,d,u+side*.057,2.806,2.397,.493,side*HALF)
        for(const k of sides)b.box('steel',d+k*.91,u,3.364,.036,.647,.036,oxide)
      }
    }
    for(const d of [a+.16,z-.16]){
      b.box('steel',d,x,.57,w,1.142,.067,oxide)
      const key=plate(b,'jamaica-end',657,162,(p,w,h)=>{
        p.fillStyle='#b1392d';p.fillRect(0,0,w,h)
        label(p,'No Exit',w/2,h/2,114,w-38,'#fff','center')
      })
      b.face(key,d+(d<0?.044:-.044),x,.873,1.05,.263,d<0?PI:0)
    }
    // Cross girders bear on steel bents between the two edge paths.
    // The west end of the overpass reaches beyond the end of F.
    for(const d of code==='F'?[-20.765,-15.145]:[-8.955,1.146]){
      b.box('column',d,x,5.138,9.984,.407,.39,oxide)
      for(const side of sides){
        const u=x+side*1.891
        b.box('column',d,u,2.519,.28,5.038,.334,oxide)
        for(const k of sides)b.box('steel',d+k*.165,u,2.476,.36,4.952,.039,beam)
        b.box('cement',d,u,.224,.493,.448,.483,0x93928b)
        b.box('steel',d,u,4.86,.682,.169,.574,beam)
        blocks.push(rect(d-.246,d+.246,u-.251,u+.251))
        if(code==='F'&&d< -20)b.box('column',-9.202,u,5.179,.395,.327,23.593,oxide)
      }
    }
    // Shed roofs stop short of the deep glass truss at the crossover.
    for(const [i,j] of [[a,-23.53],[8.76,z]]){
      if(i>=j)continue
      b.sweep('column',i,j,[[l-.116,4.084],[x,3.737],[r+.116,4.084]],0x777d78,1.757,5.08)
      for(const k of sides){
        const u=x+k*(w/2-.05)
        b.box('column',(i+j)/2,u,3.929,.181,.322,j-i,beam)
      }
      for(let d=i+2.854;d<j-.272;d+=10.16){
        b.box('column',d,x,1.858,.202,3.716,.278,oxide)
        b.box('column',d,x,3.638,w+.288,.193,.178,beam)
        b.box('cement',d,x,.19,.381,.38,.435,0x7f7d77)
        for(const k of sides){
          b.rod('column',b.coord(d,x,2.787),b.coord(d,x+k*w*.304,3.722),.063,beam)
          b.box('lamp',d,x+k*1.141,3.51,.158,.088,2.087,0xfff3d8)
        }
        blocks.push(rect(d-.219,d+.219,x-.194,x+.194))
      }
    }
  })
  // F stops west of the other islands. Leave both sides of every
  // stair open, with no imaginary subway door or boarding prompt.
  g.level(platformHeight,[rect(a+.583,z-.583,l+.387,r-.387)],blocks)
}

export function railroadPlatforms(g:Gallery){
  g.plane(platformHeight,b=>{
    ways(b)
    m7(b,lirrTracks[1],23.49,8,'PENN STATION')
    m7(b,lirrTracks[6],-27.96,8,'BABYLON')
    m7(b,lirrTracks[10],-21.86,6,'ATLANTIC TERM')
  })
  for(const q of lirrIslands)island(g,q)
}
