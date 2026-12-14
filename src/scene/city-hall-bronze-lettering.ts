import {random,type Batch} from './geometry.ts'
import {field} from './nyc-terminal-faience.ts'
import type {Point,Relief} from './city-hall-bronze-relief.ts'

// Chased Roman capitals. Stand the large headings in relief, including the
// sloping shoulder below each stroke. Fine roster type uses the bump map.
const capitals:Record<string,Point[][]>={
  A:[[[0,0],[4,10],[8,0]],[[1.5,4],[6.5,4]]],
  B:[[[0,0],[0,10],[5,10],[7,9],[7,6.5],[5,5],[0,5]],[[5,5],[7.5,3.7],[7.5,1.5],[5,0],[0,0]]],
  C:[[[8,8],[6.5,9.6],[4,10],[1.5,9.5],[0,7.3],[0,2.7],[1.5,.5],[4,0],[6.5,.4],[8,2]]],
  D:[[[0,0],[0,10],[5,10],[7.4,8.3],[8,6.5],[8,3.5],[7.4,1.7],[5,0],[0,0]]],
  E:[[[7,10],[0,10],[0,0],[7,0]],[[0,5],[6,5]]],
  F:[[[7,10],[0,10],[0,0]],[[0,5],[6,5]]],
  G:[[[8,8],[6,10],[2,10],[0,8],[0,2],[2,0],[6,0],[8,1],[8,4.6],[4.5,4.6]]],
  H:[[[0,0],[0,10]],[[0,5],[8,5]],[[8,0],[8,10]]],
  I:[[[0,10],[0,0]]],
  K:[[[0,0],[0,10]],[[0,3],[7,10]],[[2.7,5.7],[7.5,0]]],
  L:[[[0,10],[0,0],[7,0]]],
  M:[[[0,0],[0,10],[4.5,2],[9,10],[9,0]]],
  N:[[[0,0],[0,10],[8,0],[8,10]]],
  O:[[[4,0],[1.45,.62],[0,3.12],[0,6.88],[1.45,9.38],[4,10],[6.55,9.38],
    [8,6.88],[8,3.12],[6.55,.62],[4,0]]],
  P:[[[0,0],[0,10],[5.5,10],[7.5,8.5],[7.5,6],[5.5,4.5],[0,4.5]]],
  R:[[[0,0],[0,10],[5.5,10],[7.5,8.5],[7.5,6.5],[5.5,5],[0,5]],[[3.5,5],[8,0]]],
  S:[[[7.5,8.5],[6,10],[2,10],[0,8.5],[.3,6.6],[7,4],[7.5,1.5],[6,0],[1.8,0],[0,1.5]]],
  T:[[[0,10],[8,10]],[[4,10],[4,0]]],
  U:[[[0,10],[0,2.5],[2,0],[6,0],[8,2.5],[8,10]]],
  W:[[[0,10],[2.6,0],[5.5,8],[8.4,0],[11,10]]],
  Y:[[[0,10],[4,5],[8,10]],[[4,5],[4,0]]],
  Z:[[[0,10],[8,10],[0,0],[8,0]]]
}
function heading(r:Relief,line:string,y:number,width:number,h:number){
  const advance=(s:string)=>s===' '?5:s==='I'?4:s==='W'?14:s==='M'?12:11
  const scale=width/([...line].reduce((w,s)=>w+advance(s),0)-3)
  let x=-width/2
  for(const letter of line){
    for(const stroke of capitals[letter]??[]){
      const w=Math.min(1.06*scale,h*.091)
      r.profile(stroke.map(([u,v])=>[x+u*scale,y+v*h/10]),[
        [-1.48*w,8.04,.13],[-.94*w,9.06,.19],[.87*w,9.06,.61],[1.44*w,8.04,.22]])
    }
    x+=scale*advance(letter)
  }
}

export function inscriptions(b:Batch,r:Relief,index:number){
  const center=index===1
  if(center){
    heading(r,'THIS FIRST MUNICIPAL RAPID TRANSIT RAILROAD',118,245,7.3)
    heading(r,'OF THE CITY OF NEW YORK',108,143,7)
    heading(r,'SUGGESTED BY THE CHAMBER OF COMMERCE',98,213,6.8)
    heading(r,'AUTHORIZED BY THE STATE',88,142,6.8)
    heading(r,'CONSTRUCTED BY THE CITY',78,145,6.8)
  }else heading(r,index===0?'STAFF OF THE CHIEF ENGINEER':'RAPID TRANSIT SUBWAY CONSTRUCTION CO',100,235,8.3)
  // Each casting retains a distinct water stain, pits and traces of
  // turquoise oxide. The same material follows every chased contour.
  return field(b,'bronze-'+index,center?1024:704,center?512:384,(p,w,h)=>{
    const rng=random(1904+index)
    const patina=p.createLinearGradient(0,0,w,h)
    for(const [i,c] of ['#6a5242','#a18a6c','#856d54','#9d8666','#534d3c'].entries())patina.addColorStop(i/4,c)
    p.fillStyle=patina;p.fillRect(0,0,w,h)
    for(let i=0;i<140;i++){
      const x=rng()*w,y=rng()*h,s=7+rng()*51
      const cloud=p.createRadialGradient(x,y,0,x,y,s)
      cloud.addColorStop(0,i%4?'#331f152e':'#38645a5c')
      cloud.addColorStop(1,'#4c664200');p.fillStyle=cloud;p.fillRect(x-s,y-s,2*s,2*s)
    }
    for(let i=0;i<12000;i++){
      p.fillStyle=i%3?'#331a162c':'#ffdda633';p.fillRect(rng()*w,rng()*h,1.17,1.17)
    }
    p.scale(w/r.width,h/r.height)
    p.translate(r.width/2,r.height+r.base)
    p.textAlign='center';p.textBaseline='middle'
    function line(text:string,x:number,y:number,size:number,max:number){
      p.font='bold '+size+'px "Times New Roman",serif'
      p.fillStyle='#49331c';p.fillText(text,x,-y+.58,max)
      p.fillStyle='#f4d6a4';p.fillText(text,x-.3,-y-.39,max)
      p.fillStyle='#271c14';p.fillText(text,x,-y+.17,max)
    }
    function names(lines:string[],x:number,y:number,size:number,step:number,width:number){
      for(const [i,s] of lines.entries())line(s,x,y-i*step,size,width)
    }
    if(center){
      line('1900',-109,155.7,8.2,23)
      line('1904',109,155.7,8.2,23)
      names(['COMMISSIONERS','ALEXANDER E. ORR','JOHN H. STARIN','JOHN CLAFLIN',
        'WOODBURY LANGDON','MORRIS K. JESUP','CHARLES STEWART SMITH'], -123,69,6.26,6.32,100)
      names(['MAYORS','ROBERT A. VAN WYCK','SETH LOW','GEORGE B. McCLELLAN',
        'COMPTROLLERS','BIRD S. COLER','EDWARD M. GROUT'],0,69,6.26,6.32,105)
      names(['CHIEF ENGINEER','WM. BARCLAY PARSONS','COUNSEL','EDWARD M. SHEPARD',
        'ALBERT B. BOARDMAN','SECRETARY','BION L. BURROWS'],123,69,6.26,6.32,100)
      line('CONTRACTOR    JOHN B. McDONALD',0,23,6.03,168)
      line('RAPID TRANSIT SUBWAY CONSTRUCTION CO.            AUGUST BELMONT   PRESIDENT',0,16.5,6.1,320)
    }else if(!index){
      line('DEPUTY CHIEF ENGINEER               GEORGE S. RICE',0,92,8.3,220)
      line('DIVISION     ENGINEERS',0,83,8.4,140)
      names(['ALBERT CARR','BEVERLY R. VALUE','EUGENE KLAPP','ST. JOHN CLARKE'], -60,73,8.9,9.7,112)
      names(['ALFRED CRAVEN','C. V. V. POWERS','CALVIN W. HENDRICK','W. A. AIKEN'],60,73,8.9,9.7,112)
      names(['CONSULTING  ARCHITECTS','HEINS  &  LA FARGE'],-64,31,8.5,9.7,119)
      names(['CONSULTING ELECTRICAL ENG’RS','DUNCAN  &  HUTCHINSON'],63,31,8.5,9.7,120)
    }else{
      line('DIRECTORS',0,93,7.3,100)
      line('AUGUST  BELMONT   PRESIDENT',0,86,8,145)
      names(['E. P. BRYAN','ANDREW FREEDMAN','JAMES JOURDAN','GARDINER M. LANE','WALTHER LUTTGEN',
        'JOHN B. McDONALD'],-61,79,7.07,6.35,108)
      names(['WALTER G. OAKMAN','JOHN PIERCE','MORTON F. PLANT','WILLIAM A. READ','CORNELIUS VANDERBILT',
        'GEORGE W. YOUNG'],61,79,7.07,6.35,108)
      line('ENGINEERS',0,41,7.2,70)
      names(['S. L. F. DEYO  CHIEF','H. T. DOUGLAS  PRIN. ASSISTANT','A. E. OLMSTED  DIVISION'],-63,34,7.1,6.5,118)
      names(['L. B. STILLWELL  ELECT. DIRECTOR','GEORGE GIBBS  CONSULTING','J. VAN VLECK  MECHANICAL'],63,34,7.1,6.5,118)
    }
  },.23,.52,.0085)
}
