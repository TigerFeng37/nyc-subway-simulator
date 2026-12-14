// New Jersey lies outside the NYC footprint survey. Coordinates are on the
// same east/south grid. Heights are above lot grade in metres. The survey
// checks and limits of the shoreline approximation are in Jersey-City.md.
import {type Envelope,type Point2,skin} from './nyc-envelope.ts'

type Tower=[east:number,south:number,height:number,width:number,depth:number,floors:number,finish:number]
const {glass,smoke,bronze,ribbon,apartment,limestone,porcelain}=skin
function begin(e:Envelope,[east,south,h,w,l,storeys,finish]:Tower,base=3,yaw=-.137){
  const seed=(Math.imul(east,3317)^Math.imul(south,9199))>>>0
  e.begin({east,south,x:east,z:south,base,w,l,yaw,h,seed,year:0,storeys,kind:'',pitch:h/storeys,finish})
}

function hudson(e:Envelope){
  // 99 Hudson. The crown narrows from the west while the long glass
  // return runs up the southeast corner past the limestone belt.
  begin(e,[-3781,2192,271,39,48,76,glass])
  e.box(0,29,105,62,limestone,-32,0)
  const face=(plan:Point2[])=>plan.map(([x,z])=>e.local(x,z))
  const stem=face([[-18,-21],[10,-24],[20,-13],[20,7],[3,24],[-11,23],[-19,15]])
  const neck=face([[-11,-21],[7,-24],[20,-14],[20,7],[-3,24],[-12,15]])
  const crown=face([[-9,-19],[-6,-22],[4,-23],[18,-14],[18,6],[0,21],[-9,12]])
  e.layer(29,161,stem,glass)
  e.layer(161,171,stem,limestone)
  e.layer(171,242,stem,glass)
  e.layer(242,249,neck,glass)
  e.layer(249,271,crown,porcelain)
  e.box(271,274.8,13,11,skin.louver,7,-6)

  // 30 Hudson. The blue curtain wall rounds off at the corners and
  // steps back in stages above its two dark mechanical bands.
  begin(e,[-3697,2447,238.1,65,60,42,glass])
  e.box(0,28,117,72,ribbon,-20,0)
  function corners(w:number,d:number){
    const x=w/2,z=d/2
    return face([[-.51*x,-z],[.51*x,-z],[.89*x,-.83*z],[x,-.35*z],[x,.35*z],
      [.89*x,.83*z],[.51*x,z],[-.51*x,z],[-.89*x,.83*z],[-x,.35*z],[-x,-.35*z],[-.89*x,-.83*z]])
  }
  const plate=corners(65,60)
  e.layer(28,60,plate,glass)
  e.layer(60,74,plate,skin.louver)
  e.layer(74,151,plate,glass)
  e.layer(151,156,plate,skin.louver)
  e.layer(156,184,corners(61,57),glass)
  e.layer(184,204,corners(58,54),glass)
  e.layer(204,225,corners(54,51),glass,corners(52,49))
  e.layer(225,238.1,corners(50,46),smoke,corners(48,45))
  e.box(238.1,240.7,35,10,skin.steel,3,-1)
}

function exchange(e:Envelope){
  // 101 Hudson's dark, stepped piers and the recessed cap above the
  // asymmetrical shoulders of Exchange Place Centre.
  begin(e,[-3794,2099,167,75,43,42,bronze])
  e.box(0,58,97,60)
  e.box(58,146)
  e.box(146,154,71,41)
  e.box(154,163,63,34)
  e.box(163,167,55,25)
  e.box(167,170,39,19,skin.louver)
  begin(e,[-3652,2037,157.1,78,38,32,ribbon])
  e.box(0,92,68,38,ribbon,-4)
  e.box(92,106,61,38,ribbon,-.5)
  e.box(106,116,48,38,glass,6)
  e.box(116,130,23,19,smoke,-8)
  e.box(130,133,23,19,skin.louver,-8)
  // The east bay extends past each setback to a triangular fin.
  const bay=(w:number)=>[e.local(24,-w),e.local(38,-w),e.local(42,0),e.local(38,w),e.local(24,w)]
  e.layer(0,93,bay(16),glass)
  e.layer(93,106,bay(12),glass)
  e.layer(106,119,bay(9),glass)
  e.layer(119,132,bay(6),glass)
  e.layer(132,157.1,[e.local(34,-3),e.local(41,0),e.local(34,3)],skin.steel,
    [e.local(38,-.35),e.local(39,0),e.local(38,.35)])
  // Sable at Harborside, formerly Jersey City Urby. Projecting
  // apartments offset the edges of successive groups of floors.
  begin(e,[-3777,1627,217.3,32,39,69,smoke])
  e.box(0,18,71,53,ribbon,8,0)
  for(let i=0;i<7;i++)e.box(18+i*28,46+i*28,32,39,smoke,i%2?-2:2,i%3===0?2:-1)
  e.box(214,217.3,29,37,skin.crown)
  // Ellipse, at the end of a pier in Newport.
  begin(e,[-3386,458,135.5,36,57,43,glass])
  const oval=Array.from({length:14},(_,i)=>{
    const a=i*Math.PI/7
    return e.local(18*Math.cos(a),28.5*Math.sin(a))
  })
  e.layer(0,132,oval,glass)
  e.box(132,135.5,21,27,skin.louver)
}

const shore:Tower[]=[
  // Liberty View, 55 and 50 Hudson, 70 Greene and 77 Hudson
  [-3878,2418,115.8,26,54,38,apartment],[-3812,2428,115.8,26,54,36,apartment],
  [-3830,2347,197.8,49,48,58,smoke],[-3692,2359,121.9,52,51,40,glass],
  [-3857,2261,152.8,24,49,48,smoke],[-3795,2269,155.1,34,51,48,glass],
  // Harborside, Washington Street, Bay Street and the piers
  [-3772,1803,146.3,54,60,34,glass],[-3910,1695,162.2,38,29,55,apartment],
  [-3839,1681,147.5,37,29,50,smoke],[-3527,1493,132.9,31,43,42,glass],
  [-3632,1472,78,67,24,25,apartment],[-3541,1574,94,71,47,19,ribbon],
  [-3944,1360,130.2,49,28,40,apartment],[-3950,1434,130,41,27,38,smoke],
  [-3947,1495,111.3,26,48,33,apartment],[-3809,1523,82,56,24,27,ribbon],
  [-3909,1204,155.1,31,24,47,apartment],[-3951,1220,155.1,19,45,47,apartment],
  [-3772,1128,140.5,96,46,32,glass],[-3849,901,161.9,64,75,37,ribbon],
  // Newport and the northern side of the marina
  [-3661,457,126.2,39,52,37,porcelain],[-3554,314,106.7,48,36,33,apartment],
  [-3517,844,105.5,29,46,36,limestone],[-3444,934,104.8,45,29,35,apartment],
  [-3507,533,100.6,37,44,33,glass],[-3822,692,100,96,57,21,ribbon],
  [-3454,816,97.5,37,39,32,apartment],[-3525,933,97,40,28,32,limestone],
  [-3664,751,95.1,48,36,34,apartment],[-3805,804,113,83,62,21,ribbon],
  // Marin Boulevard, Columbus and the Morris Canal basin
  [-4089,1937,190.8,61,37,57,glass],[-4211,1216,193.2,40,49,60,apartment],
  [-4250,1778,161.4,36,53,50,smoke],[-4293,1727,161.4,36,53,50,smoke],
  [-4595,2167,163.7,42,44,45,glass],[-4605,2387,134.1,46,36,44,glass],
  [-4518,2397,134.1,46,36,44,glass],[-4134,1812,125.9,43,53,36,apartment],
  [-4334,1528,122.1,37,46,38,porcelain],[-4030,1193,118.6,32,37,35,apartment],
  [-4004,1285,118.6,32,37,35,apartment],[-4219,1614,117,44,32,33,limestone],
  [-4278,1641,116.7,46,35,38,glass],[-4040,1490,114.3,26,59,35,glass],
  [-4350,1706,93,56,44,29,apartment],[-4393,1805,92.4,73,52,19,ribbon],
]

// West of the waterfront, the three Journal Squared buildings,
// The Journal's matching pair and the towers along Summit Avenue.
const journal:Tower[]=[
  [-6007,276,175,41,39,53,porcelain],[-5968,317,229.8,44,39,68,porcelain],
  [-5916,291,193,35,42,60,porcelain],[-6190,449,216.4,44,38,64,smoke],
  [-6206,390,216.4,44,38,64,smoke],[-5982,407,173.5,36,48,53,glass],
  [-6059,549,93,55,32,26,apartment],
]

// Former medical centre on the rise above the rail cut. At this range
// the stepped stone roofs read as one short group south of Journal Square.
function beacon(e:Envelope){
  const blocks:Tower[]=[
    [-6246,1552,97.5,38,21,22,skin.deco],[-6231,1495,90,39,23,20,skin.deco],
    [-6277,1438,88,45,22,20,skin.deco],[-6246,1371,87,44,24,20,skin.deco],
    [-6216,1413,83,43,25,19,skin.deco],[-6158,1389,79,29,37,18,limestone],
  ]
  begin(e,[-6215,1464,8.6,390,508,1,skin.roof],0,-.52)
  e.box(0,8.6,390,508,skin.roof,0,0,245,406)
  for(const tower of blocks){
    begin(e,tower,8.6,-.52)
    const {w,l,h}=e.site
    e.box(-2,h-13)
    e.box(h-13,h-6,w*.79,l*.93)
    e.box(h-6,h,w*.57,l*.82)
  }
}

function waterfront(e:Envelope){
  // Short quays and a subgrade skirt close the horizon where the NYC
  // terrain ends. The Journal Square plateau sits above the floodplain.
  const bank:Point2[]=[
    [-6900,-1160],[-3290,-1160],[-3350,40],[-3474,147],[-3502,400],
    [-3206,436],[-3213,506],[-3501,470],[-3534,767],[-3401,792],
    [-3420,978],[-3683,946],[-3702,1082],[-3342,1134],[-3354,1202],
    [-3709,1151],[-3724,1406],[-3495,1447],[-3518,1631],[-3592,1625],
    [-3635,1960],[-3397,1998],[-3403,2024],[-3633,1993],[-3654,2187],
    [-3610,2194],[-3648,2490],[-3739,2532],[-4143,2513],[-4794,2415],[-6900,2064],
  ]
  begin(e,[-4500,1200,2,3000,3000,1,skin.roof],0,0)
  e.layer(-145,2,bank.map(([x,z])=>[x-e.site.x,z-e.site.z]),skin.roof)
  begin(e,[-6110,350,27.4,1200,1700,1,skin.roof],0,0)
  e.box(0,27.4,1200,1700,skin.roof,0,0,840,1450)
  // Group the lower roofs bordering the PATH cut. From Smith–9 Sts a
  // curb-to-curb street here is only a few pixels wide at maximum zoom.
  const upland:Tower[]=[
    [-6321,267,25,95,82,7,limestone],[-6289,409,41,88,97,10,skin.brick],
    [-6212,571,24,105,110,6,apartment],[-6079,382,34,79,65,8,limestone],
    [-6025,635,28,107,79,7,apartment],[-5810,449,15,113,80,4,skin.brick],
    [-5862,604,18,122,86,5,skin.brick],[-5929,796,13,113,106,4,apartment],
    [-5860,972,15,132,89,4,skin.brick],[-5768,778,24,56,62,6,limestone],
  ]
  for(const lot of upland){
    begin(e,lot,27.4,-.15)
    e.box(-2,e.site.h)
  }
  // Lower brick and concrete volumes on the Colgate, Harborside,
  // Avalon Cove and Newport blocks, grouped where detail disappears.
  const low:Tower[]=[
    [-3920,2317,30,84,87,8,skin.brick],[-4024,2427,45,85,74,13,limestone],
    [-3691,2192,48,76,79,11,limestone],[-3685,2128,61,49,48,13,ribbon],
    [-4036,1986,67,51,26,19,apartment],[-3901,1908,49,94,52,13,limestone],
    [-3883,2072,73,29,26,19,ribbon],[-3820,2012,68,42,45,17,limestone],
    [-3690,1936,45,42,38,12,apartment],[-4020,1833,77,39,36,22,apartment],
    [-3635,1779,52,76,228,11,limestone],[-3690,1321,24,97,129,7,apartment],
    [-3609,926,67,45,94,22,apartment],[-3689,968,74,26,26,24,limestone],
    [-3684,641,61,50,79,19,apartment],[-3594,515,39,62,74,12,apartment],
    [-3774,387,43,72,83,11,skin.brick],[-3873,523,29,113,103,8,limestone],
    [-4426,2362,42,85,74,12,skin.brick],[-4321,2337,51,85,70,15,ribbon],
    [-4470,2081,51,73,79,14,apartment],[-4602,2079,37,75,80,11,skin.brick],
    [-4795,2075,34,63,73,10,apartment],[-4871,2074,43,65,76,12,skin.brick],
    [-4941,2054,56,60,91,17,apartment],[-4543,2353,17,148,75,5,limestone],
    [-5204,1846,23,121,78,6,skin.brick],[-5116,1943,28,104,71,8,apartment],
    [-5152,2071,29,99,80,8,apartment],[-5227,2162,18,94,69,5,skin.brick],
    [-4943,1820,21,112,86,6,skin.brick],[-4700,2041,29,94,84,8,apartment],
  ]
  for(const lot of low){
    begin(e,lot)
    e.box(-2,e.site.h)
  }
}

export function jerseyCity(e:Envelope){
  waterfront(e)
  beacon(e)
  hudson(e)
  exchange(e)
  for(const group of [shore,journal])for(const tower of group){
    begin(e,tower,group===journal?27.4:3,group===journal?-.15:-.137)
    const {w,l,h,seed}=e.site
    const ledge=h-3-seed%6
    e.box(-2,ledge)
    e.box(ledge,h,w*(.38+.11*(seed%5)),l*(.44+.14*(seed%4)),skin.louver,0,(seed%3-1)*l*.06)
  }
}
