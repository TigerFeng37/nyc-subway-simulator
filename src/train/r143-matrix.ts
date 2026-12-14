// Inward-facing message panel. Physical pixels have red and green dies,
// lit together for amber. Artwork uses integer lamp coordinates throughout.
import {Sheet} from './ntt-sheet.ts'
import {getR160Glyph} from './r160-led.ts'

export const MATRIX_SECONDS=7.5
const palette=['#272723','#ff4121','#a2ef39','#ffae34']

export function matrixArt(skyline=false){
  const p=new Sheet(),w=160,h=32
  const cells=new Uint8Array(w*h)
  function dot(x:number,y:number,colour:number){
    if(x>=0&&x<w&&y>=0&&y<h)cells[y*w+x]=colour
  }
  function box(x:number,y:number,width:number,height:number,colour:number){
    for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++)dot(i,j,colour)
  }
  if(skyline){
    // Moon, eight-point stars and office lights inspired by the R143
    // night-time interlude. Everything is drawn on the same dot grid.
    for(const [x,y] of [[12,17],[31,5],[131,8],[146,23]]){
      for(let i=-3;i<=3;i++){
        dot(x+i,y,3);dot(x,y+i,3)
        if(Math.abs(i)<2){dot(x+i,y+i,3);dot(x+i,y-i,3)}
      }
    }
    for(let i=1;i<45;i++)dot((i*47)%w,(i*17)%h,i%4===0?1:3)
    for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)
      if(Math.hypot(x,y)<4.5&&Math.hypot(x-2,y+1)>3.8)dot(87+x,6+y,3)
    for(const [x,y,b,lean] of [[32,23,10,1],[43,14,11,-1],[57,7,12,-1],[71,16,12,1],
      [86,13,12,1],[100,10,14,0],[117,16,9,-1]]){
      for(let j=y;j<h;j++){
        const u=x+Math.round((j-y)*lean*.22)
        box(u,j,b,1,2)
        for(let i=2;i<b-1;i+=3)if((j-y)%4<2&&j>y+1)
          box(u+i,j,2,1,(i+j)%9<2?1:3)
      }
      if(y<12){
        box(x+2,y-2,b-4,2,2)
        box(x+Math.floor(b/2),y-6,1,5,2)
        dot(x+Math.floor(b/2),y-6,1)
      }
    }
  }else{
    for(const x of [6,23]){
      box(x,2,14,28,2);box(x+1,3,12,26,0)
      box(x+3,5,8,11,2);box(x+4,6,6,9,0)
    }
    for(const s of [-1,1]){
      for(let i=0;i<10;i++)dot(21+s*(i+2),22,1)
      for(let i=1;i<=3;i++)for(const dy of [-1,1])dot(21+s*(2+i),22+dy*i,1)
    }
    function words(label:string,y:number,colour:number){
      let x=100-Math.floor((label.length*9-2)/2)
      for(const ch of label){
        const glyph=getR160Glyph(ch)
        if(glyph)for(let j=0;j<11;j++)for(let i=0;i<7;i++)
          if(glyph[j]&(64>>i))dot(x+i,y+j,colour)
        x+=9
      }
    }
    words('PLEASE KEEP',3,3)
    words('DOORS CLEAR',18,1)
  }
  p.box(0,0,640,128,'#111413')
  const banks:number[][]=palette.map(()=>[])
  for(let i=0;i<cells.length;i++)banks[cells[i]].push((i%w)*4+2,Math.floor(i/w)*4+2)
  for(const [i,xy] of banks.entries()){
    if(i)p.ops.push(['diodes',xy,2.4,palette[i]+'45'])
    p.ops.push(['diodes',xy,i?1.62:1.34,palette[i]])
  }
  return p.ops
}
