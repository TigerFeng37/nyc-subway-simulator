// The storm doors and adjacent lockers share a sheet. Cabinet placards
// are small even on a 4K screen. Keep the silhouettes, dividers and
// headings legible, with rules for the fine print below each heading.
import {Sheet} from './ntt-sheet.ts'

export function endDecals(){
  const p=new Sheet(),black='#111216',white='#f4f2ed',red='#cb182a',gold='#ffdb30'
  p.box(0,0,1024,1024,black)
  // Upper left, crew compartment. The white bar belongs to the door.
  p.box(0,0,512,512,white)
  p.dot(256,202,190,red)
  p.box(100,158,312,88,white)
  p.box(0,398,512,114,black)
  p.text('Do not enter',256,453,78,462,white,800)
  // Upper right, octagonal sign on the inter-car glass.
  for(const [r,color] of [[247,white],[237,red],[220,white],[214,red]] as const){
    const cut=Math.round(r*.59)
    p.box(768-r,256-r+cut,r*2,2*(r-cut),color)
    for(let i=0;i<cut;i+=2){
      const half=r-cut+i
      for(const y of [256-r+i,254+r-i])p.box(768-half,y,2*half,2,color)
    }
  }
  p.text('STOP',768,124,103,273,white,850)
  p.line([768,185,768,338],white,6)
  for(const s of [-1,1]){
    const x=768+96*s
    p.box(x-66,198,132,128,black)
    p.box(x-56,208,112,108,white)
    p.box(x-45,220,90,70,black)
    p.dot(x-33,303,8,red);p.dot(x+33,303,8,red)
  }
  p.text('Do not pass',768,366,47,287,white,750)
  p.text('between cars',768,411,40,206,white,750)
  // Lower left, prohibition pictogram on the solid leaf.
  p.box(0,512,512,512,white)
  for(const x of [38,342]){
    p.box(x,621,132,227,black)
    for(const dx of [11,70])p.box(x+dx,635,49,90,white)
    p.box(x+11,820,110,12,white)
  }
  p.dot(253,629,30,black)
  p.line([256,683,256,757],black,51)
  p.line([180,703,256,683,335,703],black,26)
  p.line([212,834,256,745,303,832],black,32)
  const arc=(cx:number,cy:number,r:number,a:number,b:number,col:string,width:number)=>{
    const path:number[]=[]
    for(let j=0;j<=48;j++){
      const t=a+(b-a)*j/48
      path.push(cx+r*Math.cos(t),cy+r*Math.sin(t))
    }
    p.line(path,col,width)
  }
  arc(256,728,188,0,2*Math.PI,red,34)
  p.line([124,594,387,862],red,38)
  p.box(0,941,512,83,black)
  p.text('Keep door closed',256,981,55,468,white,680)
  // Lower right, tile 13 in the 2 × 10 header grid.
  p.text('Do not lean on door',773,665.6,48,468,white,650)
  // Two further labels share the lowest quarter, on a 4 × 4 grid.
  p.dot(863,808,23,white)
  p.line([866,846,883,927,960,927,990,982,1005,975],white,19)
  p.line([877,884,933,884],white,14)
  arc(875,935,65,.36,4.28,white,18)
  // Emergency instructions are printed on a 1.6:1 plaque. The texture
  // stretches in X on the locker, so compensate for the type and icons.
  p.box(521,774,239,3,white)
  p.text('Emergency Instructions',523,799,29,236,white,750,true)
  const heads=['Fire','Medical','Police','Evacuation']
  for(let i=0;i<4;i++){
    const x=521+60*i
    p.box(x,821,56,165,'#222527')
    p.box(x+4,827,20,32,gold)
    p.box(x+6,830,16,26,['#c3292d','#127045','#1b4894','#ca2c26'][i])
    if(i===1){p.box(x+12,834,4,18,white);p.box(x+8,840,12,6,white)}
    else if(i===3){
      p.line([x+8,851,x+19,835],white,2)
      p.line([x+11,835,x+19,835,x+19,846],white,2)
    }else p.text(i===0?'F':'P',x+14,843,20,13,white,750)
    p.text(heads[i],x+3,871,16,51,gold,720,true)
    for(let row=0;row<14;row++){
      p.box(x+4,885+row*7,row%4===3?29:45,3,row<2?'#ef5242':white)
    }
  }
  p.text('Listen for announcements.',522,1001,15,225,white,650,true)
  return p.ops
}
