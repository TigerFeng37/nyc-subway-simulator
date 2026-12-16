import type {AtlasStop} from './nyc-atlas.ts'

// Chart names preserved in the atlas, including the mismatched edging on
// individual lines. RGB values approximate glaze under white tube light.
// See https://www.nycsubway.org/wiki/IND_Station_Tile_Colors
export const indGlaze:Record<string,number>={
  'Black':0x17181b,'Black Grape':0x472641,'Blue Violet':0x554178,'Blueberry':0x434774,
  'Bottle Green':0x255448,'Brown':0x694334,'Burgundy':0x822c38,'Campus Green':0x25674d,
  'Carmine Red':0xb03f3c,'Cerulean Blue':0x3691c4,'Chrome Green':0x296843,'Claret Red':0x952f40,
  'Cloud Blue':0xa9bbd1,'Cobalt Blue':0x283e84,'Concord Grape':0x534065,'Corn Yellow':0xebbf4f,
  'Cornflower Blue':0x697eb9,'Crimson':0x811937,'Dark Brown':0x482826,'Deep Yellow':0xd69a2b,
  'Delft Blue':0x2a4380,'Grape':0x69476e,'Grass Green':0x538a4e,'Hunter Green':0x286044,
  'Ice Green':0xb1d1be,'Jasmine':0xe9bd52,'Lavender Blue':0x776baa,'Lawn Green':0x69a756,
  'Light Green':0x89b882,'Lilac':0x9385a9,'Maize':0xdba340,'Marine Green':0x286753,
  'Maroon':0x60262a,'Mauve':0x84658c,'Medium Light Green':0x6fa56a,'Medium Violet':0x684e83,
  'Midnight Blue':0x253965,'Mustard Yellow':0xc69633,'Nile Green':0x8eb686,'Orange Yellow':0xe3a933,
  'Orchid':0x845e91,'Pearl Grey':0xa6a49c,'Periwinkle Blue':0x6c7eab,'Plum':0x482b4c,
  'Royal Blue':0x354e9a,'Royal Purple':0x654277,'Saddle Brown':0x79523d,'Scarlet Lake':0xc14a3a,
  'Scarlet Red':0xbf4031,'Sky Blue':0x679dbe,'Spanish Orange':0xdd872d,'Sunshine Yellow':0xecbe35,
  'Terra Cotta Brown':0x91503b,'True Blue':0x3269a1,'True Green':0x246d48,'Tuscan Red':0x963931,
  'Ultramarine Blue':0x395aa6,'Violet':0x655188,'Violet Blue':0x4a4d90
}

// Some IND local stops have ONLY tablets. These colors never imply the
// presence of a continuous stripe. The old IRT and BMT have no IND chart.
const ceramic:Record<string,[number,number]>={}
function scheme(stops:string,field:number,trim:number){
  for(const id of stops.split(' '))ceramic[id]=[field,trim]
}
scheme('A03 A05 A06 A07',0x782939,0x27191f)
scheme('A10 A11 A30',0xc69329,0x211d19)
scheme('A14',0x235445,0x1b1c1d)
scheme('A16 A17 A18 A19 A20 A22',0x294478,0x181a20)
scheme('A25 D14',0x534268,0x21202a)
scheme('D17',0xa5997d,0x78503f)
scheme('D22',0x295c8a,0x1c304f)
scheme('F01',0x385d85,0xcf672e)
scheme('G05 B04',0xaf5d38,0x7b3b2b)
scheme('G06 G07 B08',0xd77937,0x862f24)
scheme('B06 726',0x848986,0x353b3c)
scheme('Q03 Q04 Q05',0xd4d1be,0x55585b)
scheme('110 111 112 113 114 117 119 122 125 227 423',0x376357,0xac8951)
scheme('115 120 225 235 245',0xb1656d,0x453743)
scheme('118 221 130 626 627',0x964c47,0x48604c)
scheme('121 224',0x72547c,0xc4a453)
scheme('123 124 126 127 129 132 302 226 724 725 721 615 616 617 628',0x384c74,0xc1a467)
scheme('128 131 134 244 248 249 720 618 619',0xb39157,0x374b68)
scheme('133 139 236 242 243 246 418 419 614 136',0x456c59,0xa58151)
scheme('420',0xb7512c,0x8c3730)
scheme('613 234 137',0x78909f,0xcdad7c)
scheme('R24 R25 D24 D25',0xc39858,0x354768)
scheme('R26 R42',0x33638e,0x1d364a)
scheme('R27 R28 R29 R36 R41 R44 R45',0xc09959,0x365047)
scheme('R30 M18',0x4884a5,0x394760)
scheme('R31',0x467451,0xdca836)
scheme('R32 R39',0x858780,0x33383b)
scheme('R33',0xe5bb32,0x403326)
scheme('R34 R40',0x2a2b2b,0x343936)
scheme('R35 R43',0xb8562d,0x6b3f2b)
scheme('M19 M20 M21 M22 M23',0xb69156,0x753e3b)
scheme('L11 L19 L20',0x376e71,0xc0a359)
scheme('L12 L17',0xd3975e,0x694351)
scheme('L13 L15 L16',0x3c5974,0xbba265)
scheme('L14 L21',0xad7556,0x795560)

// Reported paint, taking the first color mentioned so that repainting
// notes do not accidentally restore the old color.
const paints:Record<string,number>={
  emerald:0x18674f,green:0x29614b,'hunter green':0x215340,'forest green':0x21533b,
  'light green':0x789d76,'pale green':0xafc3a7,'lime green':0x78a659,'dark green':0x204d3d,
  'deep green':0x194936,teal:0x235d59,'dark teal':0x245457,blue:0x2c5683,
  'dark blue-grey':0x46555f,'dark gray-blue':0x374b58,'midnight blue':0x233954,
  'light blue':0x6695b2,'pale blue':0x7e9fb0,'dark blue':0x233f66,'deep blue':0x274976,
  'slate blue':0x435f78,'dark slate-blue':0x344657,'prussian blue':0x204569,
  'slate-purple':0x4f485e,indigo:0x3d4268,'deep violet':0x47395c,blueberry:0x414773,
  'royal purple':0x604876,red:0x983732,maroon:0x6d2c36,'gamboge yellow':0xc18c29,
  'yellow-orange':0xc4822b,'dark yellow':0xac7628,yellow:0xc49639,cream:0xd2c5a4,
  beige:0xbfae91,white:0xd5cdb9,gray:0x747979,'dark grey':0x474e51,black:0x262729,
  silver:0x999991
}
const paintPattern=new RegExp('\\b('+Object.keys(paints).sort((a,b)=>b.length-a.length).join('|')+')\\b','i')
const localPaint:Record<string,number>={
  F09:0x31353a,
  G09:0x254475,G10:0x3c5c6f,G11:0x294d7e,G12:0x28588d,G13:0xc18a35,
  G08:0x519e83,F07:0x78aa88,F06:0x25447c,
  '236':0x275845,'237':0xc49230,'238':0x275944,'241':0x235096,
  '124':0x2c513a,'126':0x265555,
  '119':0x275041,'121':0x264462,'122':0x913832,
  '120':0x933932,'123':0x983732,'701':0xc39239,'128':0x25363b,A28:0xa12b2c,'222':0x304661,'415':0x204a86,'423':0x2a5847,L17:0x394e52,
  A10:0x6b7073,A11:0xb68b33,A14:0x24503f,A16:0x254779,A17:0x4e5c66,
  A27:0x365361,A24:0x345373,D14:0x324572,F12:0x82353e,
  R11:0x386451,R13:0xbb8339,R14:0xccc3aa,R16:0x28545b,R17:0x993b35,R18:0x33587b,
  M19:0x8a332d,M20:0xd9d3bf,M21:0xd2c7ae,L03:0xbda354,L14:0xd8d6c6,A41:0x325787,A55:0xcfc9b1,A57:0xaec1ab,
  R24:0xc58d39,
  Q03:0x4d5458,Q04:0x4d5458,Q05:0x4d5458,'726':0x484849,
  B04:0x66544c,B06:0x8f2b31,B08:0x7e6a53,G05:0x9c6549,G06:0x96887d,
  '110':0x918276,'111':0xbaab91,'127':0x335644,'902':0x3f464b,
  '232':0x315466,'249':0xbf8b2b,'621':0x49626c,M22:0x364d6c,L20:0x416e5c
}
export function atlasPalette(stop:AtlasStop){
  const id=stop.gtfs
  const [field,edge]=ceramic[id]??[0xbca46a,0x3a535c]
  const band=indGlaze[stop.band??'']??field
  const border=indGlaze[stop.border??'']??edge
  const column=stop.column??''
  const match=column.match(paintPattern)?.[1].toLowerCase()
  const post=localPaint[id]??(match?paints[match]:undefined)??
    (stop.structure!=='Subway'?0x32594a:stop.division==='IND'&&stop.band?band:0x415a50)
  const noPosts=/column-free(?! west)|no platform columns|without posts|no freestanding canopy posts/i.test(column)||
    ['R15','R22','A49','F11','L05','L06'].includes(id)
  return {post,noPosts,band,border}
}
