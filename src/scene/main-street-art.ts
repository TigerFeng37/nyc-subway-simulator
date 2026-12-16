import {type Batch,random} from './geometry.ts'
import {mosaic} from './bmt-ceramic.ts'

// Ik-Joong Kang's 1999 installation is a field of miniature scenes.
// The double-height wall gets new small drawings with their own glazes
// and grout. Seven soft pools of white light come from the top rail.
export function miniatures(b:Batch){
  const n=88,m=24,pitch=20
  return mosaic(b,'flushing-miniatures',n*pitch,m*pitch,(p,w,h)=>{
    const rng=random(1999)
    const dark=['#181e32','#24334a','#473036','#373646','#392331','#23384a','#2a353b','#254948','#65403e']
    const pale=['#b4bcc5','#b18571','#b9945b','#797b91','#9ac9d9','#bccdb7','#79aaab','#797aa3','#dab778','#b2676b']
    const select=(palette:string[])=>palette[Math.floor(rng()*palette.length)]
    const disc=(x:number,y:number,r:number,c:string)=>{
      p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fillStyle=c;p.fill()
    }
    p.fillStyle='#888481';p.fillRect(0,0,w,h)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      p.save();p.translate(i*pitch,j*pitch)
      const bright=rng()<.134,ink=select(bright?dark:pale),bg=select(bright?pale:dark)
      p.fillStyle=bg;p.fillRect(.5,.5,19,19)
      p.lineWidth=1.461;p.strokeStyle=ink;p.fillStyle=ink
      const d=6+rng()*7
      switch(Math.floor(rng()*7)){
        case 0:
          p.beginPath();p.moveTo(5,11);p.lineTo(10,4);p.lineTo(16,11)
          p.lineTo(14,11);p.lineTo(14,16);p.lineTo(6,16);p.lineTo(6,11);p.fill()
          p.fillStyle=bg;p.fillRect(9,11,2.9,5)
          break
        case 1:
          p.beginPath();p.moveTo(3,16);p.lineTo(d,6);p.lineTo(14,16);p.stroke()
          disc(14,5,2.54,select(pale));break
        case 2:
          p.fillRect(3,10,14,4);p.fillRect(6,7,7,4)
          for(const x of [6,14])disc(x,14,1.9,'#161918')
          break
        case 3:
          disc(10,10,6+rng(),ink)
          for(const x of [7,13])disc(x,8,1.1,bg)
          p.strokeStyle=bg;p.beginPath();p.arc(10,10,4,.41,2.73);p.stroke()
          break
        case 4:
          p.fillRect(9,8,2,9);disc(10,7,5,ink)
          for(let i=0;i<3;i++)disc(7+rng()*6,5+rng()*4,1.52,select(pale))
          break
        case 5:
          for(let i=0;i<4;i++){
            p.fillStyle=select(pale)
            const height=3+rng()*11
            p.fillRect(3+i*3.44,17-height,2.243,height)
          }
          break
        default:
          p.beginPath()
          p.moveTo(3,13);p.bezierCurveTo(6,0,10,15,16,d);p.stroke()
          disc(7,d,2.19,ink)
      }
      p.restore()
    }
    for(let i=0;i<7;i++){
      const x=w*(i+.5)/7
      const cone=p.createRadialGradient(x,44,4,x,54,h*.774)
      cone.addColorStop(0,'#f9ffdca8');cone.addColorStop(.28,'#c8e9ef47')
      cone.addColorStop(.52,'#b2d0e622');cone.addColorStop(1,'#9eb5c200')
      p.fillStyle=cone;p.fillRect(0,0,w,h)
    }
  },pitch)
}
