// Unlit R62A consists stabled off the two running tracks. Each car is
// attached to the streamed interval containing its center, even when a
// switch or chunk boundary falls through its body.
import {CylinderGeometry,MeshStandardMaterial} from 'three'
import {yardOffset,type Layup,type UpperWest} from '../nyc-broadway-yard.ts'
import {canvasMap} from './materials.ts'
import type {Batch} from './geometry.ts'

const wheel=new CylinderGeometry(.37,.37,.143,10).rotateZ(Math.PI/2)
function panels(b:Batch,route:'1'|'6'){
  const pelham=route==='6'
  const flank=pelham?'pelham-r62a-sheet':'137-r62a-sheet'
  const end=pelham?'pelham-r62a-front':'137-r62a-front'
  for(const side of [true,false]){
    const name=side?flank:end
    b.ownSign(name)
    if(b.kit.has(name))continue
    const map=b.kit.keep(canvasMap(side?1536:256,256,(p,w,h)=>{
      const metal=p.createLinearGradient(0,0,0,h)
      for(const [i,c] of ['#838486','#c0c2bf','#9a9995','#c8c6be','#e4e4dc','#bbbcb9','#a6a8a6','#535452'].entries())
        metal.addColorStop(i/7,c)
      p.fillStyle=metal;p.fillRect(0,0,w,h)
      const rect=(x:number,y:number,w:number,h:number,s:string,r=0)=>{
        p.fillStyle=s;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()
      }
      const glass=(x:number,y:number,w:number,h:number)=>{
        rect(x-4,y-4,w+8,h+8,'#18191b',8)
        rect(x,y,w,h,'#273136',5)
        rect(x+1,y+2,w-2,5,'#596063',2)
        rect(x+2,y+13,w-4,2,'#484643')
      }
      const dot=(x:number,y:number,r:number,c:string)=>{
        p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()
      }
      p.textAlign='center';p.textBaseline='middle'
      if(side){
        for(let i=0;i<18;i++){
          rect(0,143+i*5,w,2,'#646665')
          rect(0,145+i*5,w,1,'#dfded7')
        }
        for(const x of [29,317,432,547,890,1005,1120,1399]){
          glass(x,49,105,84)
          rect(x+1,73,103,3,'#c3c2be')
        }
        for(const x of [224,768,1312]){
          rect(x-68,30,136,201,'#393839',4)
          for(const dx of [-64,2]){
            rect(x+dx,33,62,198,'#a8a9a6')
            rect(x+dx+1,36,60,5,'#d2d4d2')
            glass(x+dx+11,55,40,73)
            rect(x+dx+23,151,16,3,'#72757a')
          }
          rect(x-69,230,138,4,'#dddddb')
        }
        for(const x of [117,1412]){
          dot(x,164,14,'#184478')
          p.fillStyle='#ffffff';p.font='bold 10px sans-serif';p.fillText('MTA',x,164)
        }
        rect(333,45,81,77,'#121416')
        p.font='bold 14px sans-serif';p.fillStyle='#f6efdc';p.fillText(pelham?'Pelham':'Broadway',374,60)
        dot(373,92,20,pelham?'#087451':'#b4262c')
        p.font='bold 32px sans-serif';p.fillStyle='#f7f7f5';p.fillText(route,373,93)
      }else{
        for(const x of [13,177]){
          glass(x,57,65,88)
          for(const y of [34,183])for(const dx of [18,47]){
            dot(x+dx,y,12,'#333432')
            dot(x+dx,y,8,y===34?'#811f27':'#c8bc98')
          }
        }
        rect(88,35,80,198,'#4a4948',4);rect(91,39,74,194,'#b6b7b5')
        glass(101,60,54,84)
        for(const x of [95,160])rect(x,119,3,105,'#676864')
        for(const y of [164,199])rect(90,y,76,4,'#6a6a68')
        rect(10,53,71,96,'#15191b',9)
        dot(45,97,26,pelham?'#07734a':'#bb2930')
        p.font='bold 44px sans-serif';p.fillStyle='#f4f3ee';p.fillText(route,45,98)
        rect(0,228,w,16,'#494949')
      }
    }))
    b.kit.set(name,new MeshStandardMaterial({map,metalness:.19,roughness:.48,emissiveMap:map,
      emissive:0xffffff,emissiveIntensity:.055}))
  }
  return {flank,end}
}

export function parkedIRT(b:Batch,a:number,z:number,p:UpperWest,q:Layup){
  const first=q.name==='B'?182:q.name==='D'?244:undefined
  if(!first)return
  const f=b.course.line.train
  for(let i=0;i<10;i++){
    const d=p.mark-p.dir*(first+(i+.5)*f.length)
    if(d<a||d>=z)continue
    const x=yardOffset(p,q,d)
    parkedCar(b,d,x)
  }
}

export function parkedCar(b:Batch,d:number,x:number,route:'1'|'6'='1'){
  const f=b.course.line.train,L=f.length-.398,W=f.width
  const {flank,end}=panels(b,route)
  const slope=Math.atan((b.frame(d+L/2).y-b.frame(d-L/2).y)/L)
  b.box(flank,d,x,2.065,W,2.398,L,0xffffff,0,slope)
  b.box('steel',d,x,3.338,W-.113,.163,L-.027,0x888985,0,slope)
  b.box('steel',d,x,3.469,W-.428,.145,L-.029,0x777775,0,slope)
  b.box('grime',d,x,.774,W-.076,.214,L+.015,0x484443,0,slope)
  b.box('grime',d,x,.456,W-.424,.467,6.6,0x383633,0,slope)
  for(const sign of [-1,1]){
    const edge=d+sign*(L/2+.012)
    b.face(end,edge,x,2.065,W,2.399,sign>0?Math.PI:0,0xffffff,-sign*slope)
    b.box('grime',edge,x,.602,.394,.246,.438,0x454342)
    const truck=d+sign*f.truckSpacing/2
    b.box('grime',truck,x,.452,2.13,.365,2.11,0x373532)
    for(const s of [-1,1])for(const v of [-1,1])
      b.place(wheel,'grime',truck+v*.77,x+s*.756,.37,1,1,1,0x555351)
  }
}
