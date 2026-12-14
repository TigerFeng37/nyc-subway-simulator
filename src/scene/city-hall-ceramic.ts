import {SphereGeometry,type Vector3} from 'three'
import {lampGlow} from './city-hall-fittings.ts'
import {random,type Batch} from './geometry.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'

type Patch=(u:number,v:number,relief:number)=>Vector3

// A sloping arris on each edge leaves a narrow groove between adjacent
// pieces. Each face reads a small patch of glaze without crossing the
// printed grout. These strips are merged by material with the room.
export function reliefTile(b:Batch,t:CityHallTiles,shade:number,patch:Patch,depth=.009,steps=1){
  const dark=shade<0x999999
  const key=dark?t.border:t.white
  bevel(b,key,shade,patch,depth,steps,(u,v)=>[.011+.042*u,.008+.063*v])
}

function bevel(b:Batch,key:string,shade:number,patch:Patch,depth:number,steps:number,
  uv:(u:number,v:number)=>[number,number]){
  const face=(u:number,v:number,height:number,light:number):[Vector3,number,number,number]=>
    [patch(u,v,height),...uv(u,v),light]
  const lo=.029,a=.005,stretch=(u:number,pad:number)=>pad+u*(1-2*pad)
  b.ribbon(key,shade,steps,(u,k)=>face(stretch(u,lo),stretch(k,lo),depth,1))
  for(const bank of [0,1]){
    b.ribbon(key,shade,steps,(u,k)=>{
      const pad=k?lo:a
      return face(stretch(u,pad),stretch(bank,pad),k*depth,k?.96:.48)
    })
    b.ribbon(key,shade,1,(u,k)=>{
      const pad=k?lo:a
      return face(stretch(bank,pad),stretch(u,pad),k*depth,k?.97:.63)
    })
  }
}

// Around the light well every other key is a single small ivory square
// between two long green tiles. Its neighbours have two longer ivory
// tiles with short green ends. Use the same cut pieces on the spokes.
const runs=[[0,.394,.606,1],[0,.206,.502,.789,1]]
const columns=13
export function lampTiles(p:CanvasRenderingContext2D,w:number,h:number){
  const step=w/columns,rng=random(10427)
  p.fillStyle='#967d5b';p.fillRect(0,0,w,h)
  for(let i=0;i<columns;i++){
    const joints=runs[i%2]
    for(let k=0;k<joints.length-1;k++){
      const x=i*step,y=joints[k]*h,l=(joints[k+1]-joints[k])*h
      const green=k===0||k+2===joints.length
      const colors=green?['#213d27','#203420','#2d4122','#24341c']:['#968160','#a58861','#9f8057','#927657']
      p.fillStyle=colors[Math.floor(4*rng())]
      p.fillRect(x+.7,y+.64,step-1.4,l-1.22)
      p.fillStyle='#fff6c128';p.fillRect(x+.87,y+.93,step-2,1)
    }
  }
  // Bake each incandescent bulb's local light on the tiles. Keep the
  // four dynamic sources free for the sealed skylights and room fill.
  const pool=(x:number,y:number,r:number,a:string,b:string)=>{
    const grad=p.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,a);grad.addColorStop(.44,b);grad.addColorStop(1,'#ffb94a00')
    p.fillStyle=grad;p.fillRect(x-r,y-r,2*r,2*r)
  }
  p.save();p.globalCompositeOperation='lighter'
  pool(w*.5,h*.5,h*.645,'#ffdd91','#8a642c9e')
  pool(w*.5,h*.749,h*.13,'#fff0acbd','#ffe29e41')
  p.restore()
  for(let i=0;i<8200;i++){
    p.fillStyle=rng()<.53?'#19140c43':'#fff6da27'
    p.fillRect(w*rng(),h*rng(),.6+rng()*1.85,.5+2*rng())
  }
  for(let i=0;i<132;i++){
    const x=w*rng(),y=rng()<.64?rng()**3*h:rng()*h
    p.fillStyle=i%2?'#221e1c32':'#f4e3c837'
    for(let j=0;j<19;j++)p.fillRect(x+rng()*11,y+rng()*13,rng()*4,rng()*3)
  }
}

export function litArch(b:Batch,t:CityHallTiles,count:number,sockets:number[],point:Patch){
  const rng=random(1945)
  b.ribbon('column',0x726146,count*2,(u,k)=>[point(u,k,-.009),u,k])
  for(let i=0;i<count;i++){
    const distance=Math.min(...sockets.map(j=>Math.abs(i-j)))
    const col=6+Math.min(4+distance%2,distance)
    const joints=runs[i%2]
    for(let j=0;j+1<joints.length;j++){
      const a=joints[j],z=joints[j+1]
      const color=rng()<.3?0xe4e1da:0xffffff
      bevel(b,t.crown,color,(u,v,h)=>point((u+i)/count,a+(z-a)*v,h),.006+.006*rng(),2,
        (u,v)=>[(col+(i%2?u:1-u))/columns,1-a-(z-a)*v])
    }
  }
}

export function checkedArch(b:Batch,t:CityHallTiles,count:number,point:Patch){
  b.ribbon('column',0x544333,count*2,(u,k)=>[point(u,k,-.004),u,k])
  const green=[0x567352,0x42664e,0x597c55,0x587253]
  for(let i=0;i<count;i++){
    for(const [j,[a,z]] of [[0,.29],[.29,.71],[.71,1]].entries()){
      const light=!!(i%2)===(j===1)
      const color=light?(i%3?0xffedce:0xf9e3bc):green[(i+3*j)%4]
      reliefTile(b,t,color,(u,v,h)=>point((i+u)/count,a+v*(z-a),h),.008+(i+j)%3*.0015,2)
    }
  }
}

const ivory=0xf5e3b9,bronze=0x936d35
const bulb=new SphereGeometry(1,10,6)

export function lamp(b:Batch,d:number,x:number,y:number,wall=false){
  const mount=(h:number)=>wall?b.coord(d,x+h,y):b.coord(d,x,y+h)
  for(const [a,z,r,c] of [[.029,.057,.034,0x6d4528],[.057,.081,.052,bronze],
    [.081,.106,.065,ivory],[.106,.142,.083,0x986d40]])
    b.rod(c===ivory?'paint':'steel',mount(a),mount(z),r,c)
  b.place(bulb,'lamp',d,x,y,.048,.051,.048,0xffde9a)
  lampGlow(b,d,x,y,.971)
}

