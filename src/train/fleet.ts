/**
 * Metres. Pitch is the nominal space per car, width the bodyshell (excluding
 * marker lights), height the roof (excluding HVAC housings and pantographs).
 * See scripts/train/README.md for rolling stock references and approximations.
 */
export interface TrainSpec {
  code:string
  series:string
  count:number
  length:number
  width:number
  height:number
  floor:number
  gauge:number
  wire:number
  doors:number[]
  doorWidth:number
  /** Enamel, waist band, secondary stripe, seats, backrest, deck, grab handles. */
  body:number
  band:number
  accent:number
  seat:number
  back:number
  deck:number
  grip:number
  number:string
}

const fleet:Record<string,TrainSpec>={}
const silver=0xc8d0d4
function car(code:string, series:string, number:string, count:number, length:number, width:number,height:number,floor:number,gauge:number,
             doorCount:number,doorWidth:number,body:number,band:number,accent:number,seat:number,back:number,deck:number,grip:number){
  // The same door stations are used on every car, including the two end cars.
  const pitch=code==='E'?5.11:code==='S'?4.82:doorCount===4?4.72:length===18?6:5.18
  const doors=Array.from({length:doorCount},(_,i)=>(i-(doorCount-1)/2)*pitch)
  const wire=code==='M'||code==='G'?0:code==='E'?3.60:4.60
  fleet[code]={code,series,number,count,length,width,height,floor,gauge,wire,doors,doorWidth,body,band,accent,seat,back,deck,grip}
}

car('G','1000','1025',6,16,2.598,3.465,1.06,1.435,3,1.30,0xffbf17,0xb12828,0xfcf8e9,0xd99334,0xe5a341,0xd9bd97,0xf1ebe1)
car('M','2000','2026',6,18,2.78,3.48,1.065,1.435,3,1.40,0xe00d27,0xf3f3ed,0x61212a,0x343338,0xd72146,0xb16a74,0x282326)
car('H','13000','13111',7,20,2.78,3.585,1.14,1.067,4,1.30,silver,0xbccbd4,0x7b9aab,0x4c596e,0x617284,0x38476b,0xf0edeb)
car('T','15000','15001',10,20,2.80,3.635,1.14,1.067,4,1.80,silver,0x079edc,0x143c76,0x21448d,0x294fa5,0x827f76,0xece7db)
car('C','16000','16030',10,20,2.80,3.635,1.14,1.067,4,1.30,silver,0x00a582,0xb7df64,0x204886,0x254e96,0x465477,0xe1e3e3)
car('Y','17000','17105',10,20,2.80,3.585,1.14,1.067,4,1.30,silver,0xc95c2d,0xedd02d,0x35313a,0xffce12,0x4f5053,0x9d3b23)
car('F','17000','17188',8,20,2.80,3.585,1.14,1.067,4,1.30,silver,0xc95c2d,0xedd02d,0x35313a,0xffce12,0x4f5053,0x9d3b23)
car('Z','18000','18007',10,20,2.78,3.585,1.14,1.067,4,1.30,silver,0xb9a8e0,0x6d499b,0x623b87,0x92469a,0x67598b,0x5f4099)
car('N','9000','9803',8,20,2.78,3.635,1.14,1.067,4,1.30,silver,0x00acb2,0x008e7a,0x2d8987,0x389986,0x77847e,0xf2eee9)
car('A','5500','5503-8',8,18,2.76,3.62,1.13,1.435,3,1.30,0xf2efe5,0xe64a43,0xcfaa6a,0x9a3549,0xb13f53,0x757374,0xedece9)
car('I','6500','6510-8',8,20,2.78,3.63,1.13,1.067,4,1.30,silver,0x0068e8,0x124ea7,0x2858a0,0x3664aa,0x676d77,0xededeb)
car('S','10-300','10-450',10,20,2.77,3.64,1.13,1.372,4,1.30,silver,0x7ebc31,0x285d93,0x467e77,0x519171,0x777c77,0xe9e8dd)
car('E','12-600','12-691',8,16.5,2.49,3.138,.80,1.435,3,1.30,silver,0xb82c61,0xd87192,0x972b53,0xb63968,0x444b60,0xefede2)

// New York. Public dimensions (car body, rounded): A division (numbered
// services) R142, 51 ft 4 in long, 8 ft 9.5 in wide, three 54 in doors a side;
// B division (lettered services) R160, 60 ft 2.5 in long, 10 ft wide, four
// 50 in doors a side; Staten Island Railway R211S, 60 ft, four 58 in doors.
// Standard gauge, 625 V third rail, so no overhead wire. Door positions are
// evenly spaced estimates.
function nyc(code:string, series:string, number:string, length:number, width:number, height:number,
  doorCount:number, pitch:number, doorWidth:number, band:number, seat:number) {
  const doors=Array.from({length:doorCount},(_,i)=>(i-(doorCount-1)/2)*pitch)
  fleet[code]={code,series,number,count:10,length,width,height,floor:1.13,gauge:1.435,wire:0,doors,doorWidth,
    body:silver,band,accent:0x2b2f36,seat,back:seat,deck:0x5d6166,grip:0xe8e8e4}
}
nyc('NA','R142','6301',15.65,2.68,3.62,3,4.9,1.37,0x1d1f24,0x3f6fb2)
nyc('NB','R160','8713',18.35,3.05,3.70,4,4.6,1.27,0x1d1f24,0x3f6fb2)
nyc('NS','R211S','6001',18.35,3.05,3.70,4,4.6,1.47,0x1f4b8f,0x2f5f9e)

export function nycTrain(division:'A'|'B'|'S', cars:number):TrainSpec {
  const spec=fleet[division==='A'?'NA':division==='B'?'NB':'NS']
  return {...spec,count:cars,doors:spec.doors.slice()}
}

export function getTrainSpec(code:string):TrainSpec {
  const spec=fleet[code==='Mb'?'M':code]
  if(!spec) throw new RangeError('Unknown metro line '+code)
  return {...spec,doors:spec.doors.slice()}
}
