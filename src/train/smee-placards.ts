// Artwork for the small, fixed printed inserts on the SMEE cars. Six
// square cells share one material, including the narrow wordmark and the
// tall storm-door notice. The offline print proofs replay the same artwork.
type Shape = ['box',number,number,number,number,string]
  | ['dot',number,number,number,string]
  | ['path',number[],string]
  | ['label',string,number,number,number,number,string,number,boolean]

export function placardArt(){
  const sheet:Shape[]=[]
  const dark='#191818',yellow='#f7c86e',white='#fffdf4',blue='#12328a'
  let x=0,y=0
  function box(u:number,v:number,w:number,h:number,c:string){
    sheet.push(['box',x+u,y+v,w,h,c])
  }
  function dot(u:number,v:number,r:number,c:string){
    sheet.push(['dot',x+u,y+v,r,c])
  }
  function path(c:string,...coords:number[]){
    sheet.push(['path',coords.map((v,i)=>v+(i%2?y:x)),c])
  }
  function label(str:string,u:number,v:number,size:number,w:number,c=dark,weight=700,left=false){
    sheet.push(['label',str,x+u,y+v,size,w,c,weight,left])
  }
  function tile(i:number,c:string){
    x=(i%3)*384
    y=Math.floor(i/3)*384
    box(0,0,384,384,c)
  }

  // Operator silhouette in the yellow crew-window decal.
  tile(0,dark)
  box(12,12,360,360,yellow)
  label("Train Crew’s Cab",192,43,38,321)
  box(113,75,158,208,dark)
  box(119,81,146,196,yellow)
  dot(207,147,54,dark)
  path(dark,208,169,239,169,260,215,261,277,154,277,151,226,174,202,201,198)
  path(yellow,162,270,164,222,180,210,200,242,216,210,240,224,250,271)
  path(yellow,146,156,197,130,214,152,209,192,179,204,153,184)
  path(dark,129,149,178,117,215,124,230,146,190,142,147,155)
  dot(168,163,5,dark)
  path(dark,139,178,159,166,189,178,214,153,187,193,158,200)
  path(white,145,179,159,170,185,181,178,190,158,195)
  path(dark,169,212,195,262,219,216,204,271,191,271)
  label('Please keep a',30,313,30,308,dark,700,true)
  label('safe social distance',30,343,30,313,dark,700,true)
  dot(345,309,14,dark)
  label('MTA',344,309,10,23,yellow,800)

  // Two short notices by the crew window, set on a single black sticker.
  tile(1,dark)
  box(20,21,344,6,white)
  label('Video',27,60,51,329,white,700,true)
  label('surveillance cameras',27,100,29,329,white,600,true)
  label('may be in use.',27,130,29,329,white,600,true)
  label('Assaulting',27,179,50,329,white,700,true)
  label('an MTA New York City Transit',27,219,26,329,white,600,true)
  label('employee is a felony.',27,249,29,329,white,600,true)
  label('Punishable by up to',27,290,26,328,white,600,true)
  label('7',27,338,64,47,'#df2529',800,true)
  label('years in prison.',79,338,34,265,white,700,true)

  // The lettering uses a wide insert under the blue medallion.
  tile(2,white)
  label('New York City',9,108,191,366,blue,700,true)
  label('Subway',9,284,190,213,blue,700,true)

  // Figures are inset within the separate raised minute and major tick
  // marks. Pointers and spindle are real meshes above this face.
  tile(3,'#ccc4ab')
  for(let i=0;i<=10;i++){
    const a=(i-5)*.476
    label(String(i*15),192+147*Math.sin(a),192-147*Math.cos(a),27,49,dark,600)
  }
  label('PSI',192,110,25,69)
  label('BRAKE',192,264,21,101,'#a0271e')
  label('RESERVOIR',192,289,19,121)

  tile(4,'#282827')
  label('1',187,198,338,223,white)

  // Narrow warning strip on the inner face of the storm-door stile.
  tile(5,'#141516')
  label('Riding between',192,33,27,341,white,600)
  label('cars prohibited',192,60,27,341,white,600)
  box(0,85,384,215,white)
  for(const u of [50,267]){
    box(u,130,67,121,dark)
    box(u+9,136,49,108,white)
    box(u+9,147,49,41,dark)
    box(u+15,152,37,31,white)
  }
  box(101,244,182,7,dark)
  dot(192,147,15,dark)
  box(172,165,40,43,dark)
  for(const u of [155,217])box(u,169,12,43,dark)
  for(const u of [172,198])box(u,206,14,38,dark)
  const red='#c71f25'
  // The artwork is printed at about half the atlas cell's width.
  function oval(rx:number,ry:number){
    const points=[]
    for(let i=0;i<60;i++)points.push(192+rx*Math.cos(Math.PI*i/30),192+ry*Math.sin(Math.PI*i/30))
    return points
  }
  const outer=oval(175,100),inner=oval(146,84)
  for(let i=0;i<120;i+=2){
    const j=(i+2)%120
    path(red,outer[i],outer[i+1],outer[j],outer[j+1],inner[j],inner[j+1],inner[i],inner[i+1])
  }
  path(red,55,132,80,119,331,253,305,266)
  label('Keep door closed',192,339,28,344,white,600)
  return sheet
}
