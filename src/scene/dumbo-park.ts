import * as T from 'three'
import type {Course} from '../course.ts'
import {Batch,random,tint} from './geometry.ts'
import type {Surfaces} from './materials.ts'
import {tree} from './streetscape.ts'
import {banks,patch} from './dumbo-bank.ts'
import {janesCarousel} from './janes-carousel.ts'

const ellipse=new T.CircleGeometry(1,24).rotateX(-Math.PI/2)
const cap=new T.SphereGeometry(1,7,5)
const shadow=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const benchColor=0x81583c,metal=0x4c5252

function landscape(b:Batch){
  const rng=random(32372022)
  const lawn=b.kit.has('grass')?'grass':'bed'
  // Empire Fulton Ferry Lawn, the picnic grove and the Main Street mound.
  patch(b,[[-311,3413],[-287,3403],[-258,3398],[-244,3407],[-230,3422],[-239,3438],
    [-277,3446],[-294,3443],[-306,3431]],2.861,0x95a460,lawn,'Empire Fulton Ferry Lawn')
  patch(b,[[-30,3375],[-16,3359],[0,3361],[26,3367],[48,3383],[45,3404],[18,3408],
    [10,3416],[-25,3411]],2.293,0x8c9d5a,lawn,'Main Street Lawn')
  patch(b,[[15,3413],[46,3404],[69,3401],[75,3425],[66,3457],[21,3454]],2.289,0x838947,lawn)
  function patchOf(x:number,z:number,y:number,w:number,l:number,color:number,key:string){
    b.add(ellipse,key,new T.Matrix4().makeScale(w,1,l).setPosition(x,y,z),color)
  }
  function plant(x:number,z:number,y:number,h:number){
    if(b.kit.has('cityTree'))tree(b,x,y,z,h,rng,'mid')
    if(b.kit.has('shadow'))b.add(shadow,'shadow',new T.Matrix4().makeScale(h*.94,1,h*.87).setPosition(x,y+.078,z),0xffffff)
  }
  for(const [x,z] of [[-288,3394],[-278,3394],[-240,3416],[-220,3431],[-210,3430],[-201,3428],[-178,3438]]){
    patchOf(x,z,2.847,6.44,4.1,0x696937,lawn)
    plant(x,z,2.85,6.12+rng()*4.2)
  }
  for(let i=0;i<11;i++)plant(-297+i*7.48,3446+rng()*4.53,2.766,6.2+rng()*4)
  for(let i=0;i<8;i++)plant(-172+i*4.03,3441+rng()*5,2.13,4.87+rng()*4.41)
  for(let i=0;i<12;i++){
    const x=-60+i*2.83,z=3427+rng()*7
    plant(x,z,2.275,6.3+rng()*5.8)
  }
  for(const [x,z] of [[-22,3380],[-21,3397],[-15,3363],[4,3361],[24,3369],[33,3371],[18,3415],
    [19,3428],[29,3421],[34,3434],[27,3457],[60,3439]])plant(x,z,2.29,5.39+rng()*5.21)
  for(let i=0;i<9;i++)plant(-39+i*6,3459+rng()*3,2.25,6.2+rng()*6.2)
  for(const [x,z,y] of [[-262,3383,2.81],[-224,3381,2.82],[-185,3380,2.81],[-184,3416,2.76],
    [-179,3439,2.29],[-131,3452,2.08],[-85,3456,2.08],[-26,3407,2.25],[-19,3361,2.25],[30,3372,2.25]]){
    b.rod('paint',new T.Vector3(x,y,z),new T.Vector3(x,y+5.2,z),.085,metal)
    b.block('base',x,y+5.281,z,.721,.154,.572,metal)
    b.block('cityLamp',x,y+5.171,z,.623,.085,.512,0xffe6b7)
  }
  const bench=(x:number,z:number,y:number,yaw:number)=>{
    b.block('base',x,y+.462,z,4.85,.151,.587,benchColor,yaw)
    for(const k of [-1,1])b.block('paint',x+k*1.86*Math.cos(yaw),y+.215,z-k*1.86*Math.sin(yaw),.22,.429,.584,metal,yaw)
  }
  for(let j=0;j<3;j++)bench(-204.74+j*8.85,3378.85,2.824,.012)
  for(let j=0;j<6;j++)bench(-282.15+j*8.495,3382.05,2.82,.014)
  for(let j=0;j<6;j++)bench(-22.54+j*2.1,3367.95+j*4.682,2.295,-1.135)
  for(let j=0;j<4;j++)bench(-182.39,3390.71+j*4.952,2.804,Math.PI*.5)
  // Granite treads down from the carousel to the warehouse promenade.
  for(let i=0;i<5;i++)b.block('cement',-197,2.693-i*.142,3443.25+i*.41,17.21,.198,.433,0xbcb2a3)
}

function publicSpace(b:Batch){
  const rng=random(19222011)
  const coats=[0x242d39,0xeeeeea,0x51514a,0x295183,0x902a28,0x4b6556,0xe0b545,0x394353,0xddd5bb]
  const visitor=(x:number,z:number,y:number,sit=false)=>{
    const h=.79+.26*rng(),yaw=rng()*6.28
    const pants=tint(0x303945,.58+rng()*.7)
    const skin=[0xc39372,0x74533e,0xcc9276,0x8a5d40][Math.floor(rng()*4)]
    const coat=coats[Math.floor(rng()*coats.length)]
    const feet=sit?.48:.766
    const body=feet+.284
    const disk=(key:string,dy:number,w:number,dh:number,d:number,col:number|T.Color)=>{
      const m=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w*h,dh*h,d*h))
      b.add(cap,key,m.setPosition(x,y+dy*h,z),col)
    }
    disk('base',feet*.5,.134,feet*.55,.095,pants)
    disk('base',body,.213,.391,.171,coat)
    disk('base',body+.536,.139,.178,.145,skin)
    disk('base',body+.612,.146,.104,.152,0x3a302a)
    if(b.kit.has('shadow'))b.add(shadow,'shadow',new T.Matrix4().makeScale(1.13,1,1.29).setPosition(x,y+.026,z),0xffffff)
  }
  for(let i=0;i<13;i++){
    visitor(-211.69+21*rng(),3415.5+2.11*rng(),2.79)
    const x=-289+105*rng()
    visitor(x,x< -212?3380.1+2.15*rng():3376.1+1.2*rng(),2.817)
    const a=.187+.603*rng()
    visitor(-66.09+35.56*Math.cos(a),3388.22+35.56*Math.sin(a),1.815,true)
    if(i%2===0)visitor(-57+14*rng(),3416.87+2.24*rng(),1.21)
  }
  for(let i=0;i<18;i++){
    visitor(-15+42*rng(),3372.5+24*rng(),2.295,i%3===0)
    visitor(-202.5+12.51*rng(),3387.2+2*rng(),2.79)
    visitor(-191.23+105*rng(),3453.377+Math.max(i-7,0)*.18,2.087)
  }
}

export function dumboPark(c:Course,kit:Surfaces){
  const b=new Batch(c,kit,'Brooklyn Bridge Park • Main Street and Empire Fulton Ferry')
  banks(b)
  landscape(b)
  publicSpace(b)
  const ride=janesCarousel(b)
  const group=b.finish().group
  group.traverse(o=>{o.castShadow=false})
  return {group,update:ride.update,dispose(){ride.dispose();group.removeFromParent();b.dispose()}}
}
