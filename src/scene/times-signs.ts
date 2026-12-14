import type {Batch} from './geometry.ts'
import {across,flushPanel} from './nyc-sign-placement.ts'
import {arrow,bullets,center,dot,exitModule,lines,panel} from './nyc-sign-graphics.ts'
import {plate} from './union-signs.ts'
import {passagePanels} from './times-panels.ts'
export {updatePassage} from './times-panels.ts'

const pitch=1.524
const beam=(i:number)=>-245.573+i*pitch

export const eastboundTransfers='NQRWS1237'

// An original series of eight lines and a final small illustration.
// The real installation uses white enamel on about every fifth beam,
// read on the walk from Eighth Avenue toward Times Square.
const verse=['AT SIX,','THE CITY','IS STILL','HALF ASLEEP.','TWO RAILS','HUM LOW.','A THOUSAND','SHOES KEEP TIME.']
function porcelain(b:Batch,index:number){
  return plate(b,'times-41-porcelain-'+index,768,102,(p,w,h)=>{
    p.fillStyle='#f6f3e9';p.fillRect(0,0,w,h)
    p.fillStyle='#202024'
    if(index<verse.length){
      p.textAlign='center';p.textBaseline='middle'
      p.font='bold 84px "Times New Roman",serif'
      p.fillText(verse[index],w*.5,55,w-66)
    }else{
      // A pair of shoe prints tap out the last beat.
      for(const side of [-1,1]){
        p.save();p.translate(w/2+side*47,h/2+side*9);p.rotate(.71)
        p.fill(new Path2D('M-12 12C-14 -2 -25 -37 -3 -39C18 -41 19 -9 11 12Z M-12 19H11V29Q0 42 -12 29Z'))
        p.restore()
        for(let j=-1;j<=1;j++){
          p.lineWidth=3;p.strokeStyle='#202024'
          p.beginPath();p.moveTo(w/2+side*86,h/2+9*j+side*10)
          p.lineTo(w/2+side*113,h/2+18*j+side*10);p.stroke()
        }
      }
    }
    for(const u of [12,w*.5,w-12])for(const y of [10,h-10]){
      dot(p,u,y,3.76,'#77756e');dot(p,u-.91,y-.98,2.3,'#ccc9b6')
    }
  })
}

function overhead(b:Batch,east:boolean){
  return plate(b,east?'times-41-east':'times-41-west',1920,218,panel((p,w)=>{
    arrow(p,6,center,5)
    if(east){
      bullets(p,eastboundTransfers,66,center,5,12)
    }else{
      exitModule(p,12)
      lines(p,['8 Avenue','Port Authority','Bus Terminal'],36.5,w-73,3)
      bullets(p,'ACE',w-18,center,5,12)
    }
  }))
}

export function passageSigns(b:Batch,at:(u:number)=>number,x:(v:number)=>number,
                            h:(u:number)=>number,north:number,_active:string){
  passagePanels(b,at,x,h,north)
  for(const i of [23.5,78.5]){
    const u=beam(i),f=h(u),east=overhead(b,true),west=overhead(b,false)
    across(b,{d:at(u),x:x(0),floor:f,roof:f+2.96,width:3.048,height:.3461,clearance:2.219},
      north>0?east:west,north>0?west:east)
  }
  for(let i=0;i<=verse.length;i++){
    const u=beam(31+i*5),f=h(u),v=x(.465)
    b.box('steel',at(u)-north*.03,v,f+2.819,1.21,.166,.016,0x5e5f5b)
    flushPanel(b,porcelain(b,i),at(u),v,f+2.819,1.2,.159,-north*.044)
  }
}
