import {canvasMap} from './materials.ts'

// Small original stencils, all on one sheet. Text reads in the same
// direction on the two flanks. The plate row allows four registrations.
export const stamp={
  plates:0,taxi:4,roofLight:5,patrol:6,patrolRear:7,unit:8,
  ambulance:9,ems:10,medic:11,coned:12,verizon:13,mta:14,
  caution:15,chevrons:16,workStripes:17,grille:18,compartment:19
}
const columns=4,rows=5
export function stencilUV(id:number,u:number,v:number){
  return [(id%columns+.008+.984*u)/columns,1-(Math.floor(id/columns)+.982-.964*v)/rows]
}

export function lettering(){
  const w=512,h=160
  return canvasMap(columns*w,rows*h,p=>{
    const blue='#124582',red='#c72721',paper='#eff1ed',yellow='#ffb512',ink='#17191b'
    const rect=(c:string,x=0,y=0,a=w,b=h)=>{p.fillStyle=c;p.fillRect(x,y,a,b)}
    const word=(s:string,y:number,size:number,c:string,width=w-26,x=w/2,weight=900)=>{
      p.font=weight+' '+size+'px Arial, sans-serif'
      p.textAlign='center';p.textBaseline='middle';p.fillStyle=c
      p.fillText(s,x,y,width)
    }
    const tile=(id:number,c:string,draw:()=>void)=>{
      p.save()
      p.translate(id%columns*w,Math.floor(id/columns)*h)
      p.beginPath();p.rect(0,0,w,h);p.clip()
      rect(c)
      draw()
      p.restore()
    }
    for(const [i,registration] of ['KZB•8734','JTJ•1286','HFD•3951','LBR•4173'].entries()){
      tile(i,i===2?'#f2ae3b':'#f3f2e9',()=>{
        for(const y of [0,147])rect(blue,0,y,w,13)
        word('NEW YORK',28,28,blue)
        word(registration,91,111,'#122a48')
        for(const x of [61,443])rect('#575d61',x,26,10,6)
      })
    }
    tile(stamp.taxi,yellow,()=>{
      word('NYC',86,124,ink,296,151)
      p.beginPath();p.arc(397,80,75,0,Math.PI*2);p.fill()
      word('T',90,128,yellow,130,397)
    })
    tile(stamp.roofLight,'#fff2c9',()=>word('7T42',87,143,ink))
    tile(stamp.patrol,paper,()=>{
      rect(blue,0,0,w,20)
      rect(blue,0,139,w,21)
      word('NYPD',88,138,blue,422)
    })
    tile(stamp.patrolRear,blue,()=>word('POLICE',85,132,paper))
    tile(stamp.unit,paper,()=>word('4 7 2 8',86,156,blue))
    tile(stamp.ambulance,paper,()=>{
      word('F D N Y',58,106,red)
      rect(red,0,108,w,52)
      word('A M B U L A N C E',135,43,paper)
    })
    tile(stamp.ems,red,()=>word('AMBULANCE',86,117,paper))
    tile(stamp.medic,paper,()=>{
      p.save();p.translate(w/2,80);p.scale(w/h,1)
      for(let i=0;i<3;i++){
        rect(blue,-19,-73,38,146)
        p.rotate(Math.PI/3)
      }
      p.restore()
      p.beginPath();p.moveTo(256,28);p.lineTo(256,132)
      p.lineWidth=8;p.strokeStyle=paper;p.stroke()
      p.beginPath();p.moveTo(277,48);p.bezierCurveTo(177,40,177,67,259,73)
      p.bezierCurveTo(365,83,213,92,238,109);p.stroke()
    })
    tile(stamp.coned,paper,()=>{
      word('conEdison',68,107,'#1669a5')
      rect('#1483bb',0,119,w,41)
      word('ELECTRIC OPERATIONS',140,29,paper)
    })
    tile(stamp.verizon,paper,()=>{
      word('verizon',88,141,ink,401,219)
      p.strokeStyle='#df241c';p.lineWidth=14
      p.beginPath();p.moveTo(416,63);p.lineTo(442,114);p.lineTo(495,14);p.stroke()
    })
    tile(stamp.mta,paper,()=>{
      p.fillStyle='#104b93';p.beginPath();p.arc(85,80,75,0,Math.PI*2);p.fill()
      word('MTA',85,74,paper,128,85)
      word('New York City',52,51,'#123c71',328,337)
      word('Transit',106,63,'#123c71',320,337)
    })
    tile(stamp.caution,'#ffcc16',()=>{
      word('CAUTION',52,86,ink)
      rect(ink,0,98,w,62)
      word('FREQUENT STOPS',130,46,'#ffcf26')
    })
    for(const i of [stamp.chevrons,stamp.workStripes])tile(i,'#e7ef49',()=>{
      p.lineWidth=45;p.strokeStyle=i===stamp.chevrons?red:'#282d2b'
      for(let j=-2;j<=3;j++){
        const y=j*96
        p.beginPath();p.moveTo(-12,y+171);p.lineTo(256,y);p.lineTo(524,y+171);p.stroke()
      }
    })
    tile(stamp.grille,'#0c0e10',()=>{
      for(let y=2;y<h;y+=13)for(let x=(y%2)*11;x<w;x+=22){
        rect('#42484c',x,y,17,7);rect('#191d1e',x+2,y,13,5)
      }
    })
    tile(stamp.compartment,'#9ea4a7',()=>{
      for(let y=0;y<h;y+=12){
        rect('#6f7477',0,y,w,3);rect('#dae0df',0,y+3,w,3)
      }
      for(const x of [6,500])rect('#50555a',x,0,6,h)
      rect('#484949',186,129,140,18)
    })
  })
}
