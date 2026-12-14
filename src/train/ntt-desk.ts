// The same design coordinates drive the runtime canvases and the static
// Blender / GLB proofs. Number plates use the existing per-car notice sheet.
type Art = (['label',string,number,number,number,number,string,number,boolean]
  | ['box',number,number,number,number,string])[]

export function deskLegends(series:string,number=''){
  const film:Art=[]
  const black='#171a1b', white='#f5f2e9'
  const builder=series==='R179'||series==='R142'?'BOMBARDIER':
    series==='R160A'||series==='R160'&&Number(number)<8713?'ALSTOM':'Kawasaki'
  const legends=[series.startsWith('R160')?'R160':series,'New York City Transit',builder,
    'SPEEDOMETER','LAMP TEST','HORN','DOOR BYPASS','DOOR CLOSE','SIGNAL','ACTIVATE',
    'RELEASE','BUZZER','CONDUCTOR','TRAIN OPERATOR','SELECTOR','RESET','LAMP TEST',
    'HIGH','LOW','DIM','BRIGHT','WIPER     WASHER','DOOR ENABLE',
    'P.A.        SIGNAL        LIGHTS        BUZZER        WIPER        RESET        CAB',
    'KEY','AIR PRESSURE','CAB LIGHTS','CLOSE       OPEN        TEST','LIGHTS    CAB','CONTROLLER']
  film.push(['box',0,0,1024,512,black])
  for(const [i,value] of legends.entries()){
    const x=(i%4)*256, y=Math.floor(i/4)*64
    const silver=i===1||(i===2&&builder==='ALSTOM')||i===3
    if(silver||i===24)film.push(['box',x,y,256,64,silver?'#bfc3be':'#037250'])
    const ink=silver?black:i===2&&builder==='Kawasaki'?'#f04b2f':white
    film.push(['label',value,x+128,y+33,i===0?52:i===1?22:40,236,ink,700,false])
  }
  return film
}

/** A legible simulation of the train status page. The car rectangles and
 * door bands follow this run's actual consist and both banks of leaves. */
export function trainStatus(series:string,number:string,count:number,notch=0,left=false,right=false){
  const panel:Art=[]
  const modern=series.startsWith('R211'), active=left||right
  const white=modern?'#e0f2ff':'#eeecd7', amber=modern?'#ffc355':'#f8cf58'
  const green=modern?'#5fe8ba':'#b7e985', muted=modern?'#8eafce':'#a0adac'
  const bg=modern?'#091725':'#1a2025', bar=modern?'#1f405f':'#3a444b'
  const accent=modern?'#5dafe9':'#e8c77b'
  function box(x:number,y:number,w:number,h:number,c:string){panel.push(['box',x,y,w,h,c])}
  function text(s:string,x:number,y:number,h:number,w:number,c=white){
    panel.push(['label',s,x,y,h,w,c,600,false])
  }
  box(0,0,512,320,bg)
  box(0,0,512,38,bar)
  text('TRAIN STATUS',108,20,22,190,accent)
  text(series+'   '+number,394,20,23,201)
  text('L',18,65,18,14,muted)
  text('R',18,118,18,14,muted)
  box(35,91,443,3,muted)
  const step=Math.min(77,451/count)
  for(let i=0;i<count;i++){
    const x=256+step*(i-count/2)
    box(x+2,71,step-4,40,i?bar:accent)
    box(x+2,60,step-4,7,left?amber:green)
    box(x+2,115,step-4,7,right?amber:green)
    text(String(i+1),x+step/2,92,21,step-8,i?white:bg)
  }
  box(0,139,512,2,bar)
  for(const [i,[key,value,color]] of [
    ['FORMATION',count+' CARS',white],
    ['SIDE DOORS',left&&right?'L + R OPEN':left?'LEFT OPEN':right?'RIGHT OPEN':'ALL CLOSED',active?amber:green],
    ['CONTROLLER',notch<=-9?'EMERGENCY':notch<0?'BRAKE '+(-notch):notch>0?'POWER '+notch:'NEUTRAL',
      notch<0?amber:notch>0?green:white],
  ].entries()){
    const y=147+38*i
    box(10,y,492,35,i%2===0?bar:bg)
    text(key,131,y+18,19,202,white)
    text(value,390,y+18,21,203,color)
  }
  for(const [i,key] of ['TRAIN','CARS','DOORS','PROP','AIR'].entries()){
    box(i*101+6,275,96,38,i?bar:accent)
    text(key,54+i*101,295,18,90,i?white:bg)
  }
  return panel
}
