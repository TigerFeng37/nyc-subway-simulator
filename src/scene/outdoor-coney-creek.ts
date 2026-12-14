// The creek narrows between the concrete and salvage lots and an open
// grassy site. Short piers support independent D and N girder decks.
import {Vector3} from 'three'
import {coneyClear,coneySurvey} from '../nyc-coney.ts'
import {type Batch,coord,random,tint} from './geometry.ts'
import {roadVehicle,tree} from './streetscape.ts'
import {axis,type Axis,member} from './outdoor-frame.ts'
import {coastData,creekRing,unpack} from './outdoor-coney-data.ts'
import {coneySurface} from './outdoor-coney-yard.ts'

const stone=0x968b77,clay=0x7b6854,rust=0x754535,green=0x506153
const signs=[-1,1]
function span(b:Batch){
  for(const line of ['D','N'] as const){
    for(const u of [397,416.5,436,455.5,475]){
      const q=coneySurvey(line,false,u),wall=u===397||u===475
      const at=(x:number,y:number)=>coord(q,x+1.93,y-q.y)
      const h=q.y-1.82
      member(b,'cement',at(-4.563,h-.377),at(4.563,h-.377),wall?2.791:1.77,.926,stone)
      member(b,'cement',at(-4.223,.735),at(4.223,.735),wall?3.168:1.87,2.38,clay)
      if(wall){
        member(b,'cement',at(-4.341,h*.46),at(4.341,h*.46),2.781,h,stone)
      }else{
        for(const s of signs){
          const p=at(2.078*s,0)
          b.block('cement',p.x,h*.53,p.z,2.313,h-.91,1.597,0x827c70,q.yaw)
          b.block('base',p.x,h-.144,p.z,2.215,.208,.541,0x46403b,q.yaw)
          for(const offset of [.23,1.079,1.937]){
            const x=s*(3.694+offset)
            b.rod('sleeper',at(x,-.81),at(x,2.711-offset*.16),.227,0x493e33)
            b.rod('sleeper',at(x,.11),at(x,.711),.234,0x302e27)
          }
        }
      }
    }
  }
}
function edge(b:Batch){
  const rng=random(521)
  for(let i=1;i<creekRing.length;i++){
    const [x,z]=creekRing[i-1],[a,c]=creekRing[i]
    if(x<400||x>1150||z<16650)continue
    const bank=axis(b,new Vector3(x,.192,z),new Vector3(a,.192,c))
    const {box,at,run}=bank
    const turf=i>=99&&i<=124||i>=130&&i<=146
    const h=turf?.856:1.643
    box('cement',run/2,-.354,h/2-.517,.953,h+1.152,run+.12,turf?clay:stone)
    box('base',run/2,.132,.117,.119,.478,run+.04,0x383c31)
    box('base',run/2,-1.963,h-.119,4.353,.268,run+.41,turf?0x665b3a:stone)
    for(let u=0;u<run;u+=1.582+rng()*1.732){
      if(turf){
        box('stone',u,.13,.273,.975+rng(),.382+.814*rng(),1.27+rng()*1.841,rng()<.44?0x80796f:0x675f56)
        const p=at(u,-2.773,h)
        if(rng()>.55&&b.kit.has('cityTree')&&coneyClear(p.x,p.z,2,2,0))
          tree(b,p.x,p.y-.77,p.z,2.36+rng()*3.124,rng)
      }else{
        box('sleeper',u,.237,.867,.273,h+.657,.267,0x544637)
        box('sleeper',u,.264,.196,.274,.64,.278,0x37362d)
      }
    }
  }
}

function striping(a:Axis,w:number,l:number,pitch:number){
  const {box}=a
  for(const i of signs){
    box('base',0,i*w/2,.032,.152,.029,l,0xccc9b4)
    box('base',i*l/2,0,.032,w,.028,.156,0xccc9b4)
  }
  for(let d=0;d<l*.5;d+=pitch){
    for(const k of signs)box('base',d*k,0,.032,w,.027,.119,0xc7cdb7)
  }
}
function openSpace(b:Batch){
  const grass=unpack(coastData.grass)
  coneySurface(b,grass,()=>1.894,'stone',0x7e9756,15.246)
  const rng=random(4029)
  for(let j=1;j<grass.length;j++){
    const [x,z]=grass[j-1],[a,c]=grass[j]
    const q=axis(b,new Vector3(x,1.898,z),new Vector3(a,1.898,c))
    for(let d=0;d<q.run;d+=3.892){
      q.box('base',d,.052,.79,.113,1.69,.113,green)
      const shrub=q.at(d,2.655,0)
      if(rng()<.18&&b.kit.has('cityTree'))tree(b,shrub.x,1.32,shrub.z,2.546+rng()*2.157,rng)
    }
    q.box('base',q.run/2,.052,1.493,.082,.078,q.run,green)
  }
  // The school pitches on the far side of the Sea Beach line are
  // particularly visible through the western shop flyover.
  for(const [j,g] of coastData.pitches.entries()){
    const p=unpack(g),[u,v]=p[0],[x,z]=p[1]
    const center=new Vector3((u+p[2][0])/2,2.647,(v+p[2][1])/2)
    const q=axis(b,center,center.clone().add(new Vector3(x-u,0,z-v)))
    const width=Math.hypot(p[2][0]-x,p[2][1]-z)
    q.box('base',0,0,-.263,width+.981,.531,q.run+1.203,j===0?0x587648:j===1?0x62804e:0x57727a)
    striping(q,width-.427,q.run-.512,j===0?9.144:53.428)
    if(j===0){
      for(const s of signs){
        q.box('base',s*45.72,0,.063,width-.733,.054,.253,0xd6ba7b)
        q.box('base',s*53.957,0,1.447,.249,3.14,.26,0xedce56)
        q.box('base',s*53.957,0,3.048,5.739,.118,.128,0xedce56)
        for(const k of signs)q.box('base',s*53.957,k*2.826,5.131,.127,4.277,.119,0xedce56)
      }
    }
  }
}

function mixer(b:Batch,x:number,z:number,yaw:number,color:number){
  const h=2.039,s=Math.sin(yaw),c=Math.cos(yaw)
  const q=axis(b,new Vector3(x,h,z),new Vector3(x+s,h,z+c))
  q.box('base',0,0,.698,2.37,.519,8.338,0x383939)
  q.box('base',-3.149,0,1.613,2.429,1.754,2.419,color)
  q.box('base',-3.248,0,2.036,2.475,.756,2.278,0x34434a)
  q.box('base',-3.331,0,2.509,2.484,.289,2.465,color)
  q.box('base',-4.124,0,.807,2.462,.298,.617,0xaaa69f)
  q.box('base',-4.361,0,1.31,1.44,.641,.26,0x383938)
  for(const u of [-3.129,2,3.157])q.box('base',u,0,.477,2.557,.993,.994,0x313432)
  for(const [a,d,r] of [[-1.645,-1.131,.921],[-1.13,2.421,1.111],[2.421,2.918,.981],[2.918,3.426,.691]]){
    const at=(t:number)=>q.at(t,0,2.136+.137*t)
    b.rod('base',at(a),at(d),r,color)
  }
  q.box('base',3.552,0,3.264,1.759,1.017,1.093,0x80786b)
  q.box('base',3.612,0,1.162,1.714,.271,.977,0x897a6d)
}

function salvage(b:Batch){
  const pavement=[[636,16883],[760,16908],[750,17003],[729,17024],[706,17002],[644,16941],[636,16883]]
  coneySurface(b,pavement,()=>2.032,'cement',0xb5ad9d,4.762)
  const rng=random(24752),colors=[0xaf5342,0xafaba3,0xe1e0dc,0x234462,0x5a5252,0x7c7c7a]
  for(let j=0;j<4;j++){
    for(let i=0;i<27;i++){
      const x=656+j*23+3.068*i,z=16922+19.341*j
      if(x>743||rng()<.115)continue
      roadVehicle(b,x,2.038,z,rng()*.416-.077,colors[Math.floor(6*rng())],rng()>.764)
      if(rng()>.883)roadVehicle(b,x,3.467,z,.45,colors[Math.floor(6*rng())])
    }
  }
  for(let i=0;i<5;i++)mixer(b,726.334+i*4.461,16996.1,.261,i%2?0xe7b631:0x994836)
  for(const [x,z] of [[702,16912],[722,16916],[741,16917],[705,16988]]){
    b.block('base',x,3.283,z,4.251,2.585,12.993,tint(rust,.83+rng()*.285),-.12)
    b.block('base',x,4.668,z,4.449,.197,13.12,0xa49683,-.12)
  }
  const fence=axis(b,new Vector3(755.5,1.987,16914),new Vector3(744.7,1.987,17006))
  for(let j=0;j<fence.run;j+=3.038){
    fence.box('base',j,0,1.302,.132,2.634,.122,green)
    fence.box('base',j+.091,0,.922,.071,1.936,2.965,j%3<1?0x6d7264:0x858679)
  }
}

export function coneyCreek(b:Batch){
  span(b);edge(b);openSpace(b);salvage(b)
}
