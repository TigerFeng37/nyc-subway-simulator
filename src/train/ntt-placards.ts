// One sheet of printed inserts. The car sides, walkway and desk use whole
// cells. The underframe shares space between the small legends.
import {placardArt} from './smee-placards.ts'

export function nttPlacardArt(series:string){
  // The 51-foot cars use the crew window stickers in place of passage labels.
  const irt=/^R(142A?|188)$/.test(series)
  const statenIsland=series==='R211S'
  const shapes:ReturnType<typeof placardArt>=irt?placardArt():[]
  const ink='#19212c',paper='#fffdf4',blue='#12328a',yellow='#f7c540'
  let x=0,y=0
  function box(u:number,v:number,w:number,h:number,c:string){
    shapes.push(['box',x+u,y+v,w,h,c])
  }
  function tile(i:number,c:string){
    x=(i%3)*384
    y=Math.floor(i/3)*384
    box(0,0,384,384,c)
  }
  function label(s:string,u:number,v:number,h:number,w:number,c=paper,left=false){
    shapes.push(['label',s,x+u,y+v,h,w,c,700,left])
  }
  const black='#201e1b',white='#f8ecd4'
  function hazard(u:number,v:number){
    const a=x+u,b=y+v
    shapes.push(['path',[a-27,b+21,a,b-25,a+27,b+21],black])
    shapes.push(['path',[a-21,b+18,a,b-19,a+21,b+18],yellow])
    shapes.push(['path',[a,b-11,a+5,b-11,a+1,b,a+7,b,a-3,b+15,a,b+4,a-6,b+4],black])
  }
  function apparatus(first:number){
    // Stencilled contact covers. Keep a gutter on both sides of the UV cut.
    tile(first,'#a25722')
    for(const v of [0,192]){
      box(0,v,384,192,v?'#973027':'#ad5e26')
      label('MAIN SWITCH',192,v+36,40,271,white)
      box(72,v+66,240,4,white)
      label('DANGER',192,v+105,47,207,white)
      label('HIGH VOLTAGE',192,v+152,33,216,white)
      hazard(337,v+139)
    }
    tile(first+1,'#222427')
    for(const u of [0,192]){
      box(u,0,192,192,'#aaa99e')
      label('APU',u+96,29,43,153,black)
      label(u?'LVPS':'AUX INV',u+96,74,38,163,black)
      box(u+9,103,174,5,black)
      for(let i=0;i<4;i++){
        box(u+18,120+i*14,20,6,black)
        box(u+51,120+i*14,i===2?80:116,6,'#525253')
      }
    }
    hazard(47,241)
    box(98,211,265,153,'#54688c')
    label('HIGH VOLTAGE',230,239,29,239,white)
    for(let i=0;i<6;i++)box(111,272+i*13,224-i%3*22,6,'#bfc5cc')
    label('!',49,323,82,30,white)
  }
  if(irt){
    apparatus(3)
    return shapes
  }

  // R211T slip-resistant warning patch and recessed brake handle.
  if(series.startsWith('R211')){
    tile(0,yellow)
    for(let i=0;i<12;i++)for(const v of [0,345]){
      const u=i*32
      shapes.push(['path',[u,v,u+14,v,u+31,v+39,u+17,v+39],ink])
    }
    label('CAUTION',192,136,184,324,ink)
    label('Watch Your Step',192,269,110,328,ink)
    tile(1,ink)
    box(15,20,354,7,paper)
    label('Emergency Brake',16,78,77,352,paper,true)
    label('Use only in case',16,158,69,341,paper,true)
    label('of emergency.',16,229,69,321,paper,true)
    label('Pull handle down.',16,305,69,353,paper,true)
  }else{
    apparatus(0)
  }

  tile(2,paper)
  label(statenIsland?'Staten Island':'New York City',9,108,191,366,blue,true)
  label(statenIsland?'Railway':'Subway',9,284,190,213,blue,true)
  for(let i=1;i<=2;i++){
    tile(i+2,'#141516')
    label(String(i),192,205,328,266)
  }

  if(series.startsWith('R211')){
    // Underframe fitting labels, arranged as on 4049. Reserve a narrow
    // gutter at the cuts through the cell, especially around the red.
    tile(5,'#a6a59d')
    box(0,0,384,192,'#bb2536')
    label('CAUTION',192,26,25,116,white)
    label('EXTERNAL POWER',192,57,24,171,white)
    label('CONNECTION',192,82,24,171,white)
    label('DANGER',192,130,24,99,white)
    label('HIGH VOLTAGE',192,156,22,145,white)
    hazard(294,136)
    hazard(38,229)
    label('CAUTION',122,221,22,100,black)
    label('HIGH VOLTAGE',122,241,17,110,black)
    box(9,258,174,91,'#22457a')
    label('!',32,302,63,17)
    for(let i=0;i<6;i++)box(54,270+12*i,119-i%3*14,5,'#c8d6e2')
    box(17,363,145,4,ink)
    label('PROPULSION',288,221,31,162,ink)
    label('INVERTER',288,261,31,139,ink)
    box(192,288,192,96,'#303134')
    hazard(230,336)
    for(let i=0;i<5;i++)box(259,310+11*i,106-i%3*12,5,'#a6a59d')
    return shapes
  }

  tile(5,ink)
  box(11,18,362,4,paper)
  label('MASTER CONTROLLER',192,79,71,340)
  label('BRAKE       N       POWER',192,178,60,343)
  box(30,230,324,8,paper)
  for(let i=0;i<=8;i++)box(30+i*40,230,3,i%4?30:50,paper)
  label('EMER.       COAST        P4',192,325,52,347)
  return shapes
}
