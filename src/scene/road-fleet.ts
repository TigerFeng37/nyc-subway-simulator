// Dimensions in metres. The two pairs of glass stations describe the
// feet of the windscreens and the ends of the roof along the local Z axis.
// The axle stations and rolling radius also drive the wheel animation.
function chassis(length:number,width:number,belt:number,roof:number,front:number,rake:number,
  crown:number,back:number,axle:number,rear:number,radius:number){
  return {end:length/2,w:width/2,belt,roof,front,rake,crown,back,axle,rear,radius}
}
// Roof is the highest point of the sheet metal, excluding bars / equipment.
const saloon=chassis(4.88,1.84,.948,1.445,-1.344,-.515,.756,1.808,-1.477,1.348,.337)
const utility=chassis(4.63,1.86,1.025,1.69,-1.384,-.637,1.491,1.985,-1.404,1.296,.361)
const panelVan=chassis(4.97,1.96,1.122,2.194,-1.84,-1.213,2.217,2.345,-1.61,1.513,.364)
const pickup=chassis(5.35,1.99,1.157,1.852,-1.514,-.818,.658,.788,-1.653,1.635,.394)
const work=chassis(5.68,2.02,1.211,1.931,-1.604,-.924,.165,.264,-1.771,1.72,.413)
export const models={
  sedan:saloon,
  hatch:chassis(4.16,1.77,.929,1.475,-1.294,-.522,1.23,1.783,-1.287,1.293,.319),
  suv:utility,
  taxi:saloon,
  pickup,
  van:panelVan,
  truck:chassis(6.78,2.134,1.239,2.25,-2.69,-2.28,-.988,-.916,-2.49,2.25,.447),
  tanker:chassis(8.16,2.134,1.239,2.25,-3.38,-2.97,-1.678,-1.606,-3.18,2.94,.447),
  patrol:chassis(5.01,1.991,1.067,1.762,-1.562,-.751,1.766,2.199,-1.555,1.47,.382),
  ambulance:chassis(6.41,2.12,1.28,2.187,-2.12,-1.573,-.612,-.532,-2.218,1.746,.421),
  coned:work,
  verizon:panelVan,
  mta:pickup
}
export type Kind=keyof typeof models
export const halfLength=(kind:Kind)=>models[kind].end
export const warning=(kind:Kind)=>kind==='patrol'?1:kind==='ambulance'?2:
  kind==='coned'||kind==='verizon'||kind==='mta'?3:0
export const white=0xf1f2ee
const paints=[
  0xf5f4ee,0xc6c9c9,0x202329,0x606c75,0xececea,0x272b2b,0x285686,0x5f2630,0x7f8794,
  0x536366,0x4f585d,0xe6e0d7,0x91212b,0x39444b,0x223852,0x959993,0x353239,0x364c41,
  0xd2d6da,0x46494c,0x121722,0xebecee,0x9a7660,0x878f95
]
export function finishColor(kind:Kind,color:number){
  if(kind==='taxi')return 0xffb512
  if(kind==='ambulance')return 0xc52520
  return warning(kind)?white:color
}

// Mix map coordinates before drawing from the fleet. Adjacent curb spaces
// must not form a run of identical work vans, even on perfectly straight roads.
export function streetSeed(x:number,z:number){
  let v=Math.imul(Math.round(4*x),0x9e3779b1)^Math.imul(Math.round(4*z),0x85ebca77)
  v=Math.imul(v^(v>>>16),0x7feb352d)
  v=Math.imul(v^(v>>>15),0x846ca68b)
  return (v^(v>>>16))>>>0
}

type Road='avenue'|'curb'|'local'|'highway'
export function roadCar(seed:number,road:Road){
  const n=(seed>>>0)/4294967296
  const moving=road==='avenue'||road==='highway'
  // Local curb segments reserve a 5.12 m space. Longer trucks stay in
  // the more generously spaced avenue bays and on the through roads.
  const special:Kind[]=road==='local'?['patrol','verizon']:
    ['patrol','ambulance','coned','verizon','mta']
  const chance=road==='local'?.005:road==='curb'?.056:road==='avenue'?.026:.015
  let kind:Kind
  if(n<chance)kind=special[Math.floor(n/chance*special.length)]
  else if(road==='highway'&&n<.082)kind=n<.033?'tanker':'truck'
  else if(n<.166)kind=moving?'taxi':'hatch'
  else if(n<.249)kind='van'
  else if(n<.313&&road!=='local')kind='pickup'
  else if(n<.382)kind='hatch'
  else if(n<.674)kind='suv'
  else kind='sedan'
  const paint=kind==='van'&&seed%3!==0?white:paints[seed%paints.length]
  return {kind,paint:finishColor(kind,paint),variation:(seed&65535)/65536}
}
