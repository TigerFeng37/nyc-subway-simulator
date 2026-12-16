// Original neighbourhood scenes for Utica's arched ceramic panels.
// The subway photographs informed the shapes, palette, grillwork and
// subjects. No mural or photograph is sampled by these textures.
import {HALF,PI,random,type Batch} from './geometry.ts'
import {mosaic,porcelain} from './bmt-ceramic.ts'
import {avenue,type Layout} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'

const navy='#202638',sky='#789fbd',gold='#e7ad45',brick='#9a3f36',pear='#96a85c'
function sketch(b:Batch,i:number){
  return mosaic(b,'utica-story-'+i,752,332,(p,w,h)=>{
    const rnd=random(1309+i)
    const fill=(color:string)=>{
      p.fillStyle=color;p.strokeStyle=navy;p.fill();p.stroke()
    }
    const disk=(x:number,y:number,r:number,color:string)=>{
      p.beginPath();p.arc(x,y,r,0,PI*2);fill(color)
    }
    const poly=(color:string,...xy:number[])=>{
      p.beginPath();p.moveTo(xy[0],xy[1])
      for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1])
      p.closePath();fill(color)
    }
    const line=(x:number,y:number,u:number,v:number,n=5)=>{
      const old=p.lineWidth
      p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.lineWidth=n;p.stroke();p.lineWidth=old
    }
    p.lineWidth=7
    p.save()
    p.beginPath()
    if(i<8){
      p.moveTo(3,h-5);p.bezierCurveTo(43,-97,w-43,-97,w-3,h-5)
    }else{
      p.moveTo(3,h/2);p.lineTo(w/2,7);p.lineTo(w-3,h/2);p.lineTo(w/2,h-7)
    }
    p.closePath();p.lineWidth=14;fill([sky,gold,'#879ba0','#d97846'][i%4])
    p.clip();p.lineWidth=5
    if(i>=8){
      const cx=w/2,cy=h/2
      for(let k=0;k<8;k++){
        const t=k*PI/4
        disk(cx+Math.cos(t)*81,cy+Math.sin(t)*72,42,k%2?gold:brick)
      }
      disk(cx,cy,53,i===8?sky:pear)
      for(const k of [-1,1])poly('#ffe49a',cx+k*141,cy,cx+k*192,cy-42,cx+k*289,cy,cx+k*183,cy+41)
    }else{
      const sun=203+rnd()*342
      disk(sun,85,52,'#edce5b')
      for(let j=0;j<9;j++){
        const x=j*91-29,y=119+rnd()*100
        const color=[brick,pear,'#efb865','#b18450'][(j+i)%4]
        poly(color,x-4,342,x,y,x+96,y-7,x+97,348)
        poly(navy,x-6,y,x+37,y-35,x+99,y-8)
        for(let k=0;k<3;k++)for(let l=0;l<2;l++){
          const v=x+14+k*24,u=y+12+l*34
          poly(rnd()>.48?'#a0bdc2':'#fad982',v,u,v+15,u-1,v+15,u+21,v,u+20)
        }
      }
      poly(i%2?pear:'#c3874d',-8,286,w+8,234,w+8,349,-6,349)
      for(const v of [108,633]){
        line(v,281,v-4,188,12)
        disk(v-5,178,44,pear);disk(v+17,150,42,'#56744c');disk(v-27,146,41,pear)
      }
      for(let j=0;j<3;j++){
        const x=225+j*146+rnd()*34,y=139+rnd()*45
        const tone=j%2?'#7b483a':'#9b6043'
        const coat=[gold,brick,'#2d6691'][(j+i)%3]
        line(x,y+67,x-27,289,12);line(x,y+66,x+30,289,12)
        line(x-17,y+38,x-58,y+11-45*rnd(),11)
        line(x+17,y+38,x+58,y-21+76*rnd(),11)
        poly(coat,x-23,y+20,x+24,y+18,x+39,y+87,x-41,y+84)
        disk(x,y-8,30,navy);disk(x,y+2,26,tone)
        for(const k of [-1,1])disk(x+9*k,y,1.8,navy)
        p.beginPath();p.arc(x,y+4,11,.33,2.72);p.stroke()
        if(j===i%3){
          poly('#fff2c2',x-52,y+48,x,y+56,x+49,y+45,x+46,y+84,x,y+96,x-49,y+90)
          line(x,y+56,x,y+93,2)
        }
      }
      for(const k of [-1,1])line(w/2,h,w/2+k*291,-12,4)
    }
    p.restore()
  },7,'fulton-')
}

export function uticaMarble({b,deck,f}:BayContext){
  const {a,z,left,right}=deck
  const span=.381,tile=porcelain(b),mid=(left+right)/2
  // A broken gray and sand checker through the center of each island.
  b.sweep(tile,a,z,[[left+.701,f+.006],[right-.701,f+.006]],0xc9bead,span*12)
  for(let j=-4;j<=4;j++)for(let d=a+.293;d<z;d+=span*6){
    const x=mid+j*span
    if(x<left+1.011||x>right-1.011)continue
    const q=d+(Math.abs(j)%3)*span
    if(q+span>z)continue
    b.box('base',q,x,f+.008,span-.009,.006,span-.009,(j+1)%3?0x9c9489:0x827b72)
  }
}

function grille(b:Batch,v:number,span:number){
  const iron=0x403f3b
  b.box('column',v,0,3.025,span*2,.122,.152,0x873a30)
  for(let i=0;i<20;i++){
    const at=(j:number)=>{
      const a=j*PI/10
      return b.coord(v,.318*Math.sin(a),2.651+.318*Math.cos(a))
    }
    b.rod('column',at(i),at(i+1),.017,iron)
  }
  for(const s of [-1,1]){
    let q=b.coord(v,s*.337,2.941)
    for(let j=1;j<=9;j++){
      const next=b.coord(v,s*(.337+(span-.337)*j/9),2.941-1.799*(j/9)**3)
      b.rod('column',q,next,.018,iron)
      q=next
    }
    for(const i of [0,1]){
      const x=s*(span-.216-i*.173),y=2.502+i*.17
      b.rod('column',b.coord(v,x,3.02),b.coord(v,x,y),.018,iron)
      b.rod('column',b.coord(v,x,y),b.coord(v,s*span,y),.018,iron)
    }
  }
}

export function festival(state:Layout,b:Batch,k:number,low:number,high:number,mid:number,
  toe:number,landing:number,exit:number,ramp:number){
  const start=k<0?landing:toe,rise=k<0?mid:low
  const index=k<0?0:4
  // A small turn of the grille spans the original ramp even where
  // the step-free passage occupies a separate lane to the north.
  b.onRail(d=>{
    const p=state.frame(avenue(rise),d)
    p.y+=(k*d-start)/(exit-start)*(high-rise)
    return p
  },()=>{
    for(const [i,s] of [-1,1].entries()){
      const wall=s>0&&k<0?ramp-2.016:s*ramp
      for(const j of [0,1]){
        const d=k*(j?exit-3.598:start+3.598)
        b.face(sketch(b,index+2*i+j),d,wall-s*.041,1.876,4.738,2.093,-s*HALF)
        b.box('column',d,wall-s*.041,.823,.079,.078,4.812,0x78342e)
        b.box('column',d,wall-s*.043,.512,.065,.042,4.812,0x3c3734)
      }
    }
    const d=k*(start+exit)/2
    b.face(sketch(b,k<0?8:9),d,-ramp+.048,1.731,2.756,1.213,HALF)
    for(const v of [start+.93,exit-.93])grille(b,k*v,ramp)
  })
}
