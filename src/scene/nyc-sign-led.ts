import {getR160Glyph} from '../train/r160-led.ts'

type Ctx=CanvasRenderingContext2D
const columns=192,rows=48,pitch=6
export const lampWidth=columns*pitch,lampHeight=rows*pitch

// The two-line insert is narrower than the enamel sign. Compose the
// message in whole lamps first, independent of viewing distance or font.
// 0 = off, 1 = red, 2 = green. Pitch and character size are visual fits.
export function nextTrainLamps(side:number,end:string,minutes:number,second:number){
  const cells=new Uint8Array(columns*rows)
  const advance=(ch:string)=>ch===' '?5:9
  const width=(s:string)=>[...s].reduce((n,ch)=>n+advance(ch),-2)
  function write(s:string,y:number,color:number,x=Math.floor((columns-width(s))/2)){
    for(const ch of s){
      const glyph=getR160Glyph(ch)
      if(glyph)for(const [v,mask] of glyph.entries()){
        for(let u=0;u<7;u++)if(mask&(64>>u))cells[(y+v)*columns+x+u]=color
      }
      x+=advance(ch)
    }
  }
  if(Math.floor(second/5)%2){
    const destination=end.toUpperCase().replace(/[–—]/g,'-').replace(/^CONEY ISLAND.*/,'CONEY ISLAND')
    write(destination.slice(0,20),7,1)
    write(minutes?minutes+' MIN':'NOW',29,2)
  }else{
    const message='NEXT TRAIN'
    write(message,7,1,side>0?columns-26-width(message):26)
    // Reflect the pointer and move the text with it. The glyphs themselves
    // always read left to right, even when viewed through the other bezel.
    for(let y=-5;y<=5;y++)for(let x=0;x<15;x++){
      if(Math.abs(y)<=1||x>=Math.abs(y)&&x<=Math.abs(y)+2)
        cells[(12+y)*columns+(side>0?columns-1-7-x:7+x)]=1
    }
  }
  return cells
}

function grid(p:Ctx,w:number,h:number,ink:string,background:string,radius:number){
  const lens=document.createElement('canvas')
  lens.width=lens.height=pitch
  const c=lens.getContext('2d')!
  c.fillStyle=background;c.fillRect(0,0,pitch,pitch)
  c.beginPath();c.arc(pitch/2,pitch/2,radius,0,Math.PI*2);c.fillStyle=ink;c.fill()
  p.fillStyle=p.createPattern(lens,'repeat')!;p.fillRect(0,0,w,h)
}

export function drawLamps(p:Ctx,cells:Uint8Array){
  grid(p,lampWidth,lampHeight,'#1b1919','#060708',2.32)
  const red:number[]=[],green:number[]=[]
  for(let i=0;i<cells.length;i++)if(cells[i])(cells[i]===1?red:green).push(i)
  // Keep paths short. The faint halo carries energy through the texture
  // mip levels, while up close the core and black gaps remain distinct.
  function layer(on:number[],radius:number,color:string){
    p.fillStyle=color
    for(let k=0;k<on.length;k+=16){
      p.beginPath()
      for(let j=k;j<Math.min(on.length,k+16);j++){
        const x=(on[j]%columns+.5)*pitch,y=(Math.floor(on[j]/columns)+.5)*pitch
        p.moveTo(x+radius,y);p.arc(x,y,radius,0,2*Math.PI)
      }
      p.fill()
    }
  }
  layer(red,4.18,'#ff0b1a59');layer(green,4.18,'#61ff4852')
  layer(red,2.33,'#ff101c');layer(green,2.33,'#59ef3d')
  layer(red,1.43,'#ff6047');layer(green,1.43,'#c4ff8a')
}

// Wider countdown clocks also carry route symbols and mixed-case names.
// Sample the whole face down to one colour per lamp before masking it.
// No smooth text or diagonal arrow can show through between the lenses.
export function matrix(p:Ctx,w:number,h:number){
  const sample=document.createElement('canvas')
  sample.width=w/pitch;sample.height=h/pitch
  const c=sample.getContext('2d')!
  c.imageSmoothingQuality='medium'
  c.drawImage(p.canvas,0,0,sample.width,sample.height)
  p.save()
  p.imageSmoothingEnabled=false
  p.drawImage(sample,0,0,w,h)
  p.globalCompositeOperation='destination-in'
  grid(p,w,h,'#fff','#ffffff25',2.39)
  p.globalCompositeOperation='destination-over'
  p.fillStyle='#050807';p.fillRect(0,0,w,h)
  p.restore()
}
