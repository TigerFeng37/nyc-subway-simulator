// Ceramic lettering is separate from modern enamel IDs. Retain selected
// earlier spellings where the extant tile walls predate the line names.
import type {AtlasStop} from '../nyc-atlas.ts'
import {atlasPalette} from '../nyc-palette.ts'
import {type Batch,random} from './geometry.ts'
import {diamond,frame,mosaic,serif} from './bmt-ceramic.ts'
import {canvasMap} from './materials.ts'

const white='#fff4da',black='#181920',navy='#263956',gold='#d3ab63'
const hex=(value:number)=>'#'+value.toString(16).padStart(6,'0')
const inverse=(field:string)=>parseInt(field.slice(1,3),16)+parseInt(field.slice(3,5),16)*1.4+
  parseInt(field.slice(5),16)*.3>405?'#1e2832':white
const initials:Record<string,string>={
  '113':'157','117':'116','118':'110','124':'LC','125':'59','127':'T','128':'P','129':'28',
  '133':'C','134':'H','136':'F','137':'C','139':'R','142':'SF','230':'W','235':'A','237':'P',
  '238':'E','239':'F','241':'P','242':'S','243':'W','244':'C','245':'B','246':'N','247':'F',
  '416':'MH','418':'F','419':'W','423':'BH','615':'149','616':'143','619':'3',
  '701':'M','720':'HP','721':'VJ','723':'GC','725':'TS','901':'GC','902':'TS',
  R24:'CH',R25:'C',R27:'W',R28:'C',R30:'D',R33:'9',D24:'A',M19:'B',M21:'C',M22:'F',M23:'B',
  L11:'G',L12:'G',L13:'M',L14:'M',L15:'J',L16:'D',L17:'M',L19:'H',L20:'W',L21:'B'
}
const tablets:Record<string,string>={
  A03:'DYCKMAN – 200TH ST.',A05:'190',A06:'181',A10:'163RD STREET|AMSTERDAM AVE.',A17:'110TH STREET|CATHEDRAL P’KWAY.',
  A21:'81ST ST.–MUSEUM OF|NATURAL HISTORY',A27:'42ND ST.',A33:'SPRING ST.',A44:'CLINTON – WASHINGTON AV.',
  A47:'KINGSTON AV.|THROOP AV.',D01:'205TH ST.',D03:'BEDFORD PARK BLVD.',D06:'182ND – 183RD STS.',D08:'174TH – 175TH STS.',D12:'155TH ST. – 8TH AVE.',
  D19:'14TH STREET',F05:'VAN WYCK BLVD.',F09:'23RD ST. – ELY AVE.',F12:'FIFTH AVE.',F26:'FT. HAMILTON P’KWAY.',
  G10:'63RD DRIVE',G11:'WOODHAVEN BLVD.|SLATTERY PLAZA',G12:'GRAND AVE. – NEWTOWN',
  G32:'MYRTLE AV.|WILLOUGHBY AV.',G35:'CLINTON AV.|WASHINGTON AV.',
  '110':'191','112':'168TH STREET','115':'137TH STREET|CITY COLLEGE','117':'COLUMBIA UNIVERSITY',
  '118':'CATHEDRAL PARKWAY','125':'COLUMBUS CIRCLE','128':'PENNSYLVANIA','133':'CHRISTOPHER ST.',
  '135':'CANAL STREET','235':'ATLANTIC AVENUE','238':'EASTERN PARKWAY|BROOKLYN MUSEUM',
  '239':'FRANKLIN AVE.','241':'PRESIDENT ST.','246':'NEWKIRK AVE.','247':'FLATBUSH AVENUE',
  '416':'MOTT HAVEN','615':'E. 149TH STREET','616':'E. 143RD STREET','617':'CYPRESS AVE.',
  '701':'MAIN STREET','720':'HUNTERS POINT AVE.','721':'VERNON – JACKSON',
  R28:'COURT ST.',R29:'LAWRENCE ST.',R30:'DE KALB AV.',R45:'95TH STREET',
  D24:'ATLANTIC AVENUE',D25:'SEVENTH AVE.',M18:'ESSEX STREET',M21:'CHAMBERS STREET',M23:'BROAD ST.',
  L11:'GRAHAM AVE.',L12:'GRAND ST.',L13:'MONTROSE AVE.',L14:'MORGAN AVE.',
  L15:'JEFFERSON ST.',L16:'DE KALB AVE.',L19:'HALSEY ST.',L21:'BUSHWICK – ABERDEEN'
}

const blocks:Record<string,string>={
  A02:'207',A03:'200',A17:'110',A21:'81',A24:'59',A31:'14TH',A32:'WEST 4',A34:'CANAL',A36:'CHAMBERS',
  E01:'WTC',A38:'FULTON',A40:'HIGH',A41:'JAY',A42:'HOYT',A44:'CLINTON|WASHINGTON',A46:'NOSTRAND',
  A47:'KINGSTON|THROOP',A51:'JUNCTION',A53:'VAN SICLEN',A57:'GRANT',
  D01:'205',D04:'KINGSBRIDGE',D05:'FORDHAM',D06:'182|183',D08:'174|175',D15:'47|50',D20:'WEST 4',D21:'BROADWAY',
  F04:'SUTPHIN',F05:'VAN WYCK',F06:'UNION TURNPIKE',F07:'75TH AVE',F09:'23RD|ELY',F12:'FIFTH AVE',F14:'2ND AVE',
  F15:'DELANCEY',F16:'E BWAY',F24:'7TH AVE',F25:'15TH ST',F26:'FT HAMILTON PKWAY',
  G08:'71',G09:'67TH AVE',G10:'63RD DRIVE',G12:'GRAND',G14:'ROOSEVELT',G15:'65TH ST',
  G16:'N BLVD',G18:'46TH ST',G20:'36TH ST',G21:'QUEENS PLAZA',G22:'COURT SQ',
  G26:'GREENPT',G29:'METROPOLITAN',G31:'FLUSHING',G32:'MYRTLE|WILLOUGHBY',G33:'BEDFORD|NOSTRAND',
  G35:'CLINTON|WASHINGTON'
}
const root=(stop:AtlasStop)=>stop.name.toUpperCase().replace(/[-–(].*/,'').trim()
function ordinal(n:string){
  const suffix=/1[123]$/.test(n)?'TH':({1:'ST',2:'ND',3:'RD'} as Record<number,string>)[Number(n)%10]??'TH'
  return n+suffix
}
export function legend(stop:AtlasStop){
  return tablets[stop.gtfs]??root(stop)
    .replace(/^(\d+) (?=ST|AV)/,(_,n:string)=>ordinal(n)+' ')
    .replace(/ STS?$/,' ST.').replace(/ AV$/,' AVE.').replace(/ BLVD$/,' BLVD.').replace(/ RD$/,' RD.')
}
export function initial(stop:AtlasStop){
  return initials[stop.gtfs]??root(stop).match(/^\d+|^[A-Z]/)?.[0]??'NY'
}
export function marker(stop:AtlasStop,slot:number){
  const id=stop.gtfs
  const labels=(blocks[id]??root(stop).replace(/ (?:STS?|AV|PKWY|PL|BLVD|RD|SQ|DR)$/,'')).split('|')
  if(id==='D06'||id==='D08'||id==='D15')return labels[slot<0?0:1]
  return labels[Math.abs(slot)%labels.length]
}

export function isOld(stop:AtlasStop){
  return ['113','114','115','117','118','119','120','121','122','123','124','125','126',
    '224','225','226','227','235','302','418','419','423'].includes(stop.gtfs)
}

// Each letter of an IND block occupies a discrete dark tile. Keep this
// flat even on glossy walls so the narrowest strokes survive mipmapping.
export function blockTile(b:Batch,stop:AtlasStop,text:string,light=false){
  const key='atlas-'+stop.gtfs+'-block-'+text+'-'+Number(light)
  b.ownSign(key)
  if(b.kit.has(key))return key
  const size=Math.min(96,Math.floor(1376/text.length))
  return b.kit.sign(key,canvasMap(size*text.length,size,(p,w,h)=>{
    p.fillStyle=light?'#f7f3e7':'#131416';p.fillRect(0,0,w,h)
    p.textAlign='center';p.textBaseline='middle'
    p.font='bold '+size*.77+'px Helvetica,Arial,sans-serif'
    Array.from(text).forEach((c,i)=>{
      p.fillStyle=light?'#6d645a':'#8c8477';p.fillRect(i*size,0,1.3,h)
      p.fillStyle=light?'#232524':'#f9f9ea';p.fillText(c,(i+.5)*size,h*.566,size*.82)
    })
  }),.82)
}

// IND number tablets use raised, underlined ordinal suffixes. Keep the
// suffix aligned to the left number when the entire line is compressed.
function independentLine(p:CanvasRenderingContext2D,line:string,cx:number,cy:number,size:number,max:number){
  const runs=line.split(/(\d+(?:TH|ST|RD|ND))(?= |–|$)/g).flatMap((word,i)=>
    i%2?[{text:word.slice(0,-2),small:false},{text:word.slice(-2),small:true}]:[{text:word,small:false}])
  const font=(small:boolean)=>'bold '+size*(small?.557:1)+'px Helvetica,Arial,sans-serif'
  const lengths=runs.map(({text,small})=>{
    p.font=font(small)
    return (Number(p.measureText(text).width)||size*text.length*.59)+(small?size*.077:0)
  })
  const length=lengths.reduce((x,y)=>x+y,0)
  p.save()
  p.translate(cx,cy)
  p.scale(Math.min(max/length,1.23),1)
  p.textAlign='left';p.textBaseline='middle'
  let x=-length/2
  for(const [i,{text,small}] of runs.entries()){
    p.font=font(small)
    p.fillText(text,x+(small?size*.035:0),small?-size*.16:0)
    if(small)p.fillRect(x+size*.035,size*.117,lengths[i]-size*.066,size*.093)
    x+=lengths[i]
  }
  p.restore()
}

export function ceramicName(b:Batch,stop:AtlasStop){
  const id=stop.gtfs,ind=stop.division==='IND',lines=legend(stop).split('|')
  const {band,border}=atlasPalette(stop)
  const blue=hex(border),tint=hex(band)
  const warm=['115','120','121','130','242','245','626','L12'].includes(id)
  const inverseField=ind&&stop.band&&!['A21','A46','A47','D05','D19','F15','F20'].includes(id)
  const field=ind?(inverseField?(border===0x17181b?black:blue):tint):
    id==='M23'?'#2c5d58':id==='L14'?'#635946':warm?'#703737':
    ['112','118','119','122','125','224','423','139'].includes(id)?'#2e5143':navy
  const accent=ind?(id==='D10'?white:inverseField?tint:blue):warm?'#cc7462':tint
  const width=1200,height=lines.length>1?316:252
  return mosaic(b,id+'-tablet',width,height,(p,w,h)=>{
    const nameColor=ind?inverse(field):['134','236','248','249','720','L11','L19'].includes(id)?'#f9d97a':white
    frame(p,w,h,ind?[[0,accent],[25,field]]:[[0,blue],[14,accent],[25,gold],[31,field],[36,white],[41,field]])
    if(isOld(stop)||id==='111'||id==='112'){
      for(const y of [15,h-15])for(let x=31;x<w-15;x+=48){
        diamond(p,x,y,14,12,'#4d6c4e');diamond(p,x,y,6,8,gold)
      }
    }
    for(const [i,line] of lines.entries()){
      const cy=lines.length===2?h*(i?.689:.316):h*.545
      const size=lines.length===2?105:ind?162:153
      if(ind){
        p.fillStyle=nameColor
        independentLine(p,line,w/2,cy,size,w-74)
      }else serif(p,line,w/2,cy,size,w-121,nameColor)
    }
  },ind?10:8,'atlas-')
}

export function monogram(b:Batch,stop:AtlasStop){
  const id=stop.gtfs,mark=initial(stop),old=isOld(stop),canarsie=stop.line==='Canarsie'
  const {band,border}=atlasPalette(stop)
  const tone=hex(band),accent=hex(border)
  const face=canarsie?navy:id==='M23'?'#1c5a58':inverse(tone)===white?tone:accent
  return mosaic(b,id+'-insert',288,288,(p,w,h)=>{
    if(old){
      frame(p,w,h,[[0,'#92724b'],[9,'#e8d7b4'],[16,accent],[23,'#d9c29b']])
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16
        p.fillStyle=j%2?accent:'#7d9562'
        p.beginPath();p.ellipse(144+110*Math.cos(a),144+110*Math.sin(a),15,7,a+.88,0,2*Math.PI);p.fill()
      }
      p.fillStyle=face;p.beginPath();p.arc(144,144,95,0,2*Math.PI);p.fill()
      serif(p,mark,144,154,mark.length===1?165:134,168,inverse(face))
    }else if(canarsie){
      for(let j=0;j<4;j++){
        const r=141-j*9
        p.beginPath()
        for(let k=0;k<6;k++)p.lineTo(144+r*Math.sin(k*Math.PI/3),144+r*Math.cos(k*Math.PI/3))
        p.fillStyle=[accent,gold,white,face][j];p.fill()
      }
      serif(p,mark,144,153,166,151,white)
    }else{
      frame(p,w,h,[[0,accent],[12,gold],[25,tone],[29,white],[34,face]])
      serif(p,mark,144,156,mark.length===1?192:169,194,inverse(face))
    }
  },9,'atlas-')
}

// A complete five-foot panel except for the wide diamond and hexagon
// repeats used on the Canarsie line. Pigment is shared with the tablet.
export function ornament(b:Batch,stop:AtlasStop){
  const id=stop.gtfs,old=isOld(stop),canarsie=stop.line==='Canarsie'
  const {band,border}=atlasPalette(stop)
  const base=hex(band),rim=hex(border)
  return mosaic(b,id+'-course',canarsie?1440:672,156,(p,w,h)=>{
    p.fillStyle=rim;p.fillRect(0,0,w,h)
    p.fillStyle=gold;p.fillRect(0,12,w,h-24)
    p.fillStyle=base;p.fillRect(0,19,w,h-38)
    if(canarsie){
      const rng=random(id.charCodeAt(2)*719)
      const chips=[base,rim,gold,white,'#947a56','#7d9b96','#667256',id==='L13'?'#d39391':'#976757']
      for(let i=0;i<48;i++)for(let j=0;j<4;j++){
        const x=i*30,y=j*28+22
        p.fillStyle=chips[Math.floor(rng()*chips.length)];p.fillRect(x,y,30,28)
        if(rng()<.5){
          p.beginPath();p.moveTo(x,y);p.lineTo(x+30,y+28);p.lineTo(x,y+28)
          p.fillStyle=chips[Math.floor(rng()*chips.length)];p.fill()
        }
      }
      for(let i=0;i<=8;i++){
        const x=i*w/8
        p.fillStyle=gold;p.fillRect(x-17,0,34,h)
        p.fillStyle=rim;p.fillRect(x-11,19,22,h-38)
        diamond(p,x,79,10,28,white)
      }
    }else if(old){
      for(let i=0;i<6;i++){
        const x=56+i*112
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4
          p.fillStyle=j%2?rim:'#82624e'
          p.beginPath();p.ellipse(x+31*Math.cos(a),78+31*Math.sin(a),18,8,a+.86,0,Math.PI*2);p.fill()
        }
        diamond(p,x,78,18,22,white)
        diamond(p,x,78,9,13,gold)
      }
    }else if(id==='M22'){
      p.strokeStyle=white;p.lineWidth=12
      for(let x=0;x<w;x+=112){
        p.beginPath();p.moveTo(x,126);p.lineTo(x,34);p.lineTo(x+89,34)
        p.lineTo(x+89,89);p.lineTo(x+42,89);p.lineTo(x+42,62);p.stroke()
      }
    }else{
      for(let i=0;i<=4;i++){
        const x=i*w/4
        diamond(p,x,78,59,57,rim);diamond(p,x,78,47,45,white)
        diamond(p,x,78,38,37,base);diamond(p,x,78,21,22,rim)
        p.fillStyle=gold;p.fillRect(x-8,70,16,16)
      }
    }
  },7,'atlas-')
}
