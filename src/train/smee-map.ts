// A printed wall map for the SMEE cars. The station names, corridors and
// interchanges follow docs/nyc-stations/NYC-Station-Atlas.json. Positions
// are drawn for this square frame, with extra space in central Manhattan.
import { routeColor } from '../nyc-brand.ts'
import type { placardArt } from './smee-placards.ts'

type Shape = ReturnType<typeof placardArt>[number]
  | ['line',number[],string,number]
  | ['logo',number,number,number]

export function mapArt(){
  const sheet:Shape[]=[]
  const ink='#151719', paper='#fffef7', land='#f4f2e9', sea='#acd9ed', park='#b4d5a3'
  const coast='#83b7cd',muted='#545d60',green='#40743f',water='#386f88'
  function box(x:number,y:number,w:number,h:number,c:string){
    sheet.push(['box',x,y,w,h,c])
  }
  function dot(x:number,y:number,r:number,c:string){
    sheet.push(['dot',x,y,r,c])
  }
  function line(c:string,w:number,...points:number[]){
    sheet.push(['line',points,c,w])
  }
  function path(c:string,...points:number[]){
    sheet.push(['path',points,c])
  }
  function label(str:string,x:number,y:number,size:number,w:number,c=ink,bold=true,left=false){
    sheet.push(['label',str,x,y,size,w,c,bold?700:500,left])
  }
  function shore(c:string,...points:number[]){
    line(coast,2,...points,points[0],points[1])
    path(c,...points)
  }

  box(0,0,1024,1024,sea)
  // The Hudson, Harlem and East rivers frame the island. Keep the Narrows
  // and Jamaica Bay open so the southern branches retain their silhouette.
  shore('#e1e2dd',0,64,316,64,294,141,254,235,243,296,211,363,185,449,
    156,486,142,517,128,573,148,591,140,639,109,683,69,695,34,758,0,759)
  shore('#e1e2dd',0,839,32,849,79,825,135,818,185,862,145,931,89,964,58,1024,0,1024)
  shore(land,395,194,420,203,404,238,413,261,402,284,416,305,452,327,
    471,356,466,420,445,456,445,483,428,516,423,546,403,584,371,604,
    357,634,326,679,279,698,237,691,220,664,225,637,219,626,221,584,
    209,565,205,499,211,464,233,421,243,378,262,344,264,314,295,275,
    325,250,352,211,367,188)
  shore(land,364,64,1024,64,1024,280,954,253,926,234,903,249,863,248,
    842,229,830,260,806,257,793,288,767,288,751,269,742,303,692,312,
    680,289,656,304,643,320,610,299,607,324,587,327,557,313,524,317,
    494,305,470,318,428,298,420,278,428,258,421,238,438,205,420,179,
    380,173,351,151)
  shore(land,487,365,516,336,551,338,571,311,593,332,650,336,680,322,
    694,350,730,359,749,346,761,330,795,322,810,331,828,306,870,303,
    888,326,918,310,940,338,971,309,1024,304,1024,785,1000,808,981,802,
    955,832,939,810,922,835,894,812,906,788,858,778,850,759,834,774,
    808,757,787,772,767,760,754,788,732,781,708,800,689,816,703,854,
    678,856,657,878,665,898,622,929,609,924,615,896,582,897,562,935,
    527,946,517,925,503,948,481,970,422,976,389,970,382,943,330,907,
    302,870,255,844,252,810,265,774,280,750,319,718,316,693,336,676,
    359,658,372,634,392,618,414,589,442,571,456,541,479,515,477,467,
    500,424,482,387)
  shore(land,1024,829,1003,832,984,858,950,882,896,908,812,939,752,946,
    679,965,651,988,683,993,773,977,842,966,905,949,964,921,1024,912)
  shore(land,469,322,483,321,499,335,482,350,464,340)
  shore(land,467,408,470,412,454,450,451,450)
  shore(land,237,727,253,714,262,730,242,745)
  shore(park,747,835,776,832,791,865,772,889,751,876)
  shore(park,808,806,829,800,840,833,820,852,805,830)
  shore(park,848,862,871,813,889,835,895,881,878,887)
  shore(land,862,750,900,725,988,755,978,799,929,804,905,775)

  // Street grid, shore parks and larger open spaces.
  for(let y=355;y<555;y+=10)line('#e1dfd5',1,264,y,410,y)
  for(let x=264;x<=410;x+=12)line('#e1dfd5',1,x,355,x,550)
  for(let i=0;i<10;i++){
    line('#e4e1d7',1,342+9*i,763,391+9*i,898)
    line('#e4e1d7',1,349,773+11*i,449,737+11*i)
  }
  // The street grid changes orientation at the borough boundaries.
  function streets(x:number,y:number,w:number,h:number,slope:number){
    const street='#e6e4dc'
    for(let i=0;i<=w;i+=12)line(street,1,x+i,y+slope*i,x+i-slope*h,y+slope*i+h)
    for(let i=0;i<=h;i+=10)line(street,1,x-slope*i,y+i,x+w-slope*i,y+i+slope*w)
  }
  streets(501,117,201,130,.14)
  streets(766,134,195,84,.03)
  streets(540,449,241,109,-.17)
  streets(772,405,201,193,.12)
  streets(565,564,172,184,-.13)
  streets(457,692,126,166,.01)
  path(park,409,81,528,81,528,116,486,155,446,155,436,130,410,130)
  path(park,709,93,837,93,849,154,811,190,797,173,759,151,719,154)
  path(park,556,166,596,166,607,212,585,236,562,219)
  path(park,286,294,272,334,262,337,263,309)
  path(park,354,211,367,191,385,198,363,220)
  box(332,330,61,74,park)
  path(sea,342,335,370,340,367,348,344,345)
  path(park,698,359,746,371,753,422,728,450,711,407)
  path(park,880,375,926,393,925,417,895,424,876,401)
  path(park,762,546,782,531,837,546,822,571,772,566)
  path(park,641,521,678,506,705,519,693,544,653,552)
  path(park,442,746,463,737,493,751,485,786,462,799,442,789)
  path(park,361,799,398,771,417,800,380,825)
  path(park,612,697,629,697,633,743,625,772,609,761)
  path(park,651,838,680,817,690,846,679,856,658,873)
  path(park,285,817,297,816,303,844,271,846)
  path(park,753,801,773,802,793,819,763,823)

  // The airports and harbour are visual landmarks on the printed map.
  function airport(x:number,y:number){
    dot(x,y,14,paper)
    dot(x,y,12,water)
    path(paper,x,y-10,x+1.5,y-8,x+1.5,y-3,x+9,y+2,x+9,y+4,x+1.5,y+2,
      x+1,y+6,x+4,y+8,x+4,y+9,x,y+8,x-4,y+9,x-4,y+8,x-1,y+6,x-1.5,y+2,
      x-9,y+4,x-9,y+2,x-1.5,y-3,x-1.5,y-8)
  }
  shore('#d5d9d7',695,329,717,315,746,319,751,337,733,347,695,343)
  airport(719,331)
  label('LaGuardia Airport',792,332,12,109,water)
  path('#d5d9d7',865,747,900,725,988,755,978,799,929,804,905,775)
  line(paper,4,885,749,975,780)
  line(paper,4,907,737,980,764)
  line(paper,4,945,792,966,752)
  line(paper,4,920,776,939,743)
  airport(927,757)
  label('JFK Airport',963,738,14,96,water)
  line(water,2,892,548,892,580,906,594,995,594,995,661,916,740,916,746)
  line(water,2,784,719,807,742,851,742,866,757,913,757)
  label('AirTrain JFK',930,679,11,66,water,false)
  // Liberty Island, Governors Island and the Staten Island ferry.
  for(let i=0;i<13;i++)line(water,2,232-i*6,695+i*11,228-i*6,702+i*11)
  path(park,238,727,253,715,261,730,243,743)
  shore(park,107,727,129,710,157,716,164,731,145,744,119,738)
  box(124,720,24,7,water)
  box(128,713,16,7,water)
  path(water,126,713,131,690,124,673,128,672,135,685,134,681,132,679,
    135,679,137,674,139,679,144,678,141,682,140,686,146,690,150,688,
    148,697,144,700,146,713)
  path(water,123,675,121,669,125,663,129,669,127,675)
  label('Statue of Liberty',134,755,13,119,water)
  label('Staten Island Ferry',204,838,12,111,water,false)
  label('Staten Island',93,853,15,120,muted)
  label('New Jersey',78,543,17,124,muted)
  label('N',68,431,16,24,ink)
  path(ink,68,444,82,495,68,485,54,495)
  path(paper,68,454,78,490,68,483)

  // Each coloured segment follows a trunk. The narrow light casings keep
  // bridges and parallel tracks distinct at the size of an in-car print.
  function track(route:string,...p:number[]){
    line(land,8,...p)
    line(routeColor(route),5.8,...p)
  }
  // IRT Broadway, Lenox and Eastern Parkway.
  track('1',409,135,409,175,295,289,295,566,251,610,251,672)
  track('2',654,119,654,192,607,239,607,255,564,298,459,298,415,342,
    396,342,374,320,327,320,307,340,307,385,295,397)
  track('3',374,276,374,320)
  track('2',251,610,283,642,336,642,377,683,405,683,458,736,541,736,566,761,566,834)
  track('3',541,736,653,736,680,710,727,710)
  // Lexington and Jerome Avenue, White Plains Road, Dyre and Pelham.
  track('4',530,122,530,212,486,256,486,299,410,375,410,482,355,537,
    355,598,311,642,311,673,332,694,399,694,450,745,642,745)
  track('5',723,161,723,190,658,255,615,255,564,306,486,306,486,299)
  track('5',536,745,557,766,557,834)
  track('6',773,263,735,301,668,301,644,325,460,325)
  // The IND 8 Avenue and 6 Avenue trunks share Central Park West.
  track('A',375,184,375,225,317,283,317,370,269,418,269,549,
    285,565,285,616,311,642,381,642,412,673,412,694,446,694,
    464,712,525,712,556,681,688,681,735,634,852,634,885,601)
  track('A',808,634,808,695,784,719,784,896,812,924,850,924,902,905,969,905)
  track('S',784,896,784,936,758,962,704,962)
  track('E',285,616,285,634)
  track('D',568,140,568,203,515,256,474,256,443,287,325,287,325,373,
    277,421,329,473,329,549,371,591,371,622,449,700,423,726,
    371,778,371,848,353,866,353,885,423,955)
  track('B',449,700,503,754,503,915,523,935)
  track('F',371,591,397,591,397,634,412,649,412,673,373,712,373,753,
    424,804,424,870,464,910,464,955,423,955)
  // Nassau St, Broadway, Astoria and the Brighton, Sea Beach and Bay Ridge branches.
  track('J',319,652,319,581,339,561,397,561,427,591,521,591,
    595,665,672,665,807,530,910,530,928,548)
  track('M',329,549,353,573,417,573,427,583,525,583,556,614,
    583,614,633,564,672,564)
  track('N',562,351,562,408,528,442,433,442,414,423,400,423,386,409,348,409,303,454,
    303,473,355,525,355,553,300,608,300,670,334,704,413,704,
    434,725,304,855,304,892)
  track('Q',446,360,446,397,420,423,400,423)
  track('Q',322,586,369,633,440,704,495,759,495,924,464,955)
  track('N',341,818,382,859,382,904,433,955)
  track('R',426,435,456,405,570,405,611,364,662,364,797,499)
  // Queens Boulevard and Crosstown.
  track('E',269,439,278,430,415,430,435,450,499,450,534,415,575,415,
    617,373,659,373,777,491,835,491,892,548,928,548)
  track('F',329,473,329,411,357,383,398,383,427,412,535,412,
    566,381,627,381,657,381,775,499,835,499,951,499)
  track('G',499,461,499,501,533,535,533,596,506,623,506,656,
    468,694,431,694,381,744,381,753,432,804)
  track('7',222,495,222,477,238,461,538,461,636,363,714,363,
    744,393,812,393,837,368)
  track('L',269,537,571,537,651,617,651,681,682,712,682,793)
  track('S',295,468,410,468)
  track('S',501,712,501,756)

  // The white centres are shared concourses. A short bar joins platforms
  // in one complex even where the schematic separates the lines.
  function transfer(x:number,y:number,u=x,v=y){
    if(x===u&&v===y){
      dot(x,y,6.5,ink)
      dot(x,y,4.3,paper)
    }else{
      line(ink,11,x,y,u,v)
      line(paper,7,x,y,u,v)
    }
  }
  function stop(x:number,y:number){
    dot(x,y,3.2,ink)
  }
  for(const [x,y] of [
    [319,652],[311,673],[784,719],[892,548],
    [409,157],[389,195],[365,219],[375,205],[295,302],[295,328],[295,353],[307,369],
    [295,444],[295,513],[275,586],[251,629],[374,303],[340,320],
    [317,329],[317,352],[302,385],[269,488],[269,515],[285,592],[410,395],
    [410,410],[410,446],[397,495],[376,516],[355,574],[446,378],[446,396],
    [530,165],[530,199],[513,229],[568,175],[568,195],[654,152],[654,174],
    [642,204],[625,221],[723,183],[707,206],[684,229],[743,293],[699,301],
    [668,301],[613,325],[579,325],[546,325],[492,325],[550,298],[524,298],
    [562,374],[562,394],[522,427],[549,415],[597,393],[701,415],[727,441],
    [755,469],[824,499],[878,499],[915,499],[868,524],[445,461],[511,461],
    [561,438],[582,417],[604,395],[621,378],[705,363],[746,393],[797,393],
    [499,489],[519,521],[533,565],[511,618],[506,645],[439,537],[476,537],
    [563,537],[597,563],[639,605],[651,650],[682,731],[682,760],
    [469,591],[493,591],[526,596],[558,628],[576,646],[613,665],
    [702,635],[725,612],[752,585],[784,553],[825,530],[864,530],
    [464,712],[525,712],[574,681],[611,681],[714,655],[757,634],[838,634],
    [808,668],[801,702],[784,772],[784,855],[745,962],[829,924],[878,914],
    [923,905],[946,905],[474,736],[518,736],[585,736],[705,710],
    [566,782],[566,805],[503,801],[503,830],[503,864],[503,900],
    [424,831],[424,848],[434,880],[453,899],[464,928],[373,727],
    [371,823],[353,876],[360,892],[391,923],[382,879],[394,916],[304,873],
    [323,836],[360,799],[398,751],[410,739],[443,287]
  ])stop(x,y)
  for(const [x,y,u,v] of [
    [348,236,364,236],[317,287,325,287],[317,312,325,312],[295,397],[374,320],
    [486,256,515,256],[486,298,486,306],[607,255,615,255],[410,375],
    [269,418,295,418],[410,422,410,430],[269,461,303,461],[410,461,410,468],
    [329,492,312,482],[269,537],[329,537,295,537],[355,537],[285,565,329,549],[319,590],
    [285,616],[311,642,319,642],[397,561,397,591],[499,450,499,461],
    [528,442,528,461],[657,363,657,381],[797,491,797,499],[928,548],
    [808,634],[533,537],[556,614,555,625],[633,564,605,571],
    [651,665,651,681],[784,896],[377,683,377,694],[412,673],[446,694],
    [425,703,446,703],[501,712],[501,736,501,746],[536,736,536,745],[642,736,642,745],
    [557,834,566,834],[373,751,381,751],[424,804,432,804],[495,759,503,759],
    [341,818],[371,848],[388,771],[423,955,464,955]
  ])transfer(x,y,u,v)

  // Station labels use the same condensed, horizontal setting as the
  // plates beside the doors. Ends and transfer points carry heavier type.
  const names:[string,number,number,number][]=[
    ['Van Cortlandt Park',326,126,141],['242 St',370,144,54],
    ['Inwood–207 St',302,188,115],['168 St',307,230,58],
    ['145 St',266,285,38],['125 St',266,312,38],['Harlem–148 St',408,254,82],
    ['96 St',254,397,55],['Columbus Circle',199,416,116],
    ['Times Sq–42 St',169,460,133],['Penn Station',173,482,79],
    ['Hudson Yards',161,511,108],['14 St',235,537,47],['W 4 St',235,558,53],
    ['Canal St',215,607,55],['World Trade Center',176,636,127],
    ['South Ferry',191,675,91],['Grand Central',454,481,73],
    ['Herald Sq',361,485,48],['Union Sq',395,549,60],['East Broadway',455,614,91],
    ['Woodlawn',522,103,83],['Norwood',605,136,52],['205 St',606,153,49],
    ['Wakefield–241 St',665,99,133],['Eastchester–Dyre Av',810,160,135],
    ['Pelham Bay Park',852,249,136],['E 180 St',649,272,69],
    ['Yankee Stadium',536,271,76],['149 St',417,304,51],
    ['Astoria–Ditmars Blvd',566,337,121],['96 St',472,354,32],
    ['Queensboro Plaza',594,476,112],['Court Sq',540,494,69],
    ['Jackson Hts',679,349,76],['Woodside',637,421,80],
    ['Flushing–Main St',872,350,144],['Mets–Willets Point',801,411,121],
    ['Forest Hills–71 Av',843,474,109],['Jamaica–179 St',956,480,99],
    ['Jamaica Center',953,567,95],['Middle Village',709,547,97],
    ['Lefferts Blvd',941,613,111],['Rockaway Blvd',865,653,91],
    ['Howard Beach',851,720,99],['Broad Channel',854,890,113],
    ['Far Rockaway',950,925,118],['Rockaway Park',706,942,110],
    ['Bedford Av',480,552,74],['Myrtle Av',606,630,55],
    ['Broadway Jct',605,696,83],['Myrtle–Wyckoff',687,581,102],
    ['Canarsie',677,812,77],['New Lots Av',735,691,78],
    ['Flatbush Av',567,853,89],['Brighton Beach',574,953,110],
    ['Coney Island',447,981,119],['Bay Ridge–95 St',245,903,89],
    ['Church Av',460,818,55],['Atlantic Av',456,657,62],
    ['36 St',316,791,51],['59 St',285,836,48]
  ]
  for(const [str,x,y,w] of names)label(str,x,y,14,w)
  label('Fulton St',276,654,12,34)
  label('THE BRONX',908,110,23,156,muted)
  label('MANHATTAN',169,576,18,122,muted)
  label('QUEENS',869,447,25,214,muted)
  label('BROOKLYN',589,886,23,146,muted)
  label('Central',367,359,11,44,green)
  label('Park',367,372,11,42,green)
  label('Prospect',466,771,11,44,green)
  label('Park',466,783,11,41,green)
  label('Pelham Bay',781,127,12,78,green)
  label('Park',781,140,12,49,green)
  label('Hudson River',182,442,14,108,water,false)
  label('East River',460,513,12,68,water,false)
  label('Upper Bay',115,799,16,115,water,false)
  label('Jamaica Bay',879,851,16,121,water,false)
  label('Atlantic Ocean',790,1002,17,188,water,false)

  for(const [str,x,y,w] of [
    ['Riverdale',452,169,65],['Kingsbridge',456,205,67],['Fordham',581,227,45],['Bronx Zoo',604,188,53],
    ['Pelham Pkwy',781,207,88],['Throgs Neck',914,221,78],['Soundview',723,267,54],['Harlem',349,304,33],['Upper',270,361,37],['West Side',270,375,41],
    ['Long Island City',580,508,77],['Sunnyside',624,455,76],
    ['Elmhurst',687,454,65],['Rego Park',701,478,66],['Corona',773,435,43],['Kew Gardens',810,515,68],
    ['Bayside',959,392,65],['Jamaica',945,583,68],['Ozone Park',846,678,77],
    ['Bushwick',694,605,63],['Williamsburg',482,570,87],['Greenpoint',477,526,65],
    ['Bed-Stuy',538,655,48],['Crown Heights',599,721,87],
    ['East New York',760,669,73],['Brownsville',729,749,79],['Sheepshead Bay',586,918,108],
    ['Gravesend',458,861,51],['Flatlands',612,808,60],
    ['Sunset Park',330,773,69],['Red Hook',343,724,48],['DUMBO',443,638,49]
  ] as const)label(str,x,y,11,w,muted,false)

  // A terminal disc picks out the principal service on each branch.
  function bullet(route:string,x:number,y:number,r:number){
    dot(x,y,r,routeColor(route))
    label(route,x,y+.4,r*1.48,r*1.7,'NQRW'.includes(route)?ink:paper)
  }
  for(const [route,x,y] of [
    ['1',409,135],['A',375,184],['4',530,122],['D',568,140],['2',654,119],
    ['5',723,161],['6',773,263],['3',374,276],['Q',446,360],['N',562,351],
    ['7',837,368],['F',951,499],['A',885,601],['S',704,962],['A',969,905],
    ['L',682,793],['3',727,710],['R',304,892],['M',672,564],['7',222,495],
    ['B',523,935],['1',251,672],['E',285,634]
  ] as const){
    dot(x,y,10,paper)
    bullet(route,x,y,8.5)
  }

  // A route key on the west bank leaves the Manhattan approach clear.
  box(17,99,225,285,ink)
  box(19,101,221,281,paper)
  label('Subway routes',30,122,22,198,ink,true,true)
  box(30,139,198,2,ink)
  let y=157
  for(const [routes,desc] of [
    ['123','Broadway–7 Av'],['456','Lexington Av'],['7','Flushing'],
    ['ACE','8 Avenue'],['BDFM','6 Avenue'],['G','Crosstown'],
    ['JZ','Nassau Street'],['L','14 St–Canarsie'],['NQRW','Broadway'],['S','Shuttle']
  ]){
    for(let i=0;i<routes.length;i++)bullet(routes[i],39+21*i,y,9.6)
    label(desc,121,y,14,106,ink,true,true)
    y+=23
  }
  box(20,872,174,122,ink)
  box(22,874,170,118,paper)
  label('Map key',33,893,18,121,ink,true,true)
  box(33,908,146,1.4,ink)
  line(routeColor('A'),5,35,929,65,929)
  stop(50,929)
  label('Selected stop',78,929,13,103,ink,true,true)
  line(routeColor('1'),5,35,954,65,954)
  transfer(47,954,54,954)
  label('Transfer',78,954,13,103,ink,true,true)
  label('Diagram • Not to scale',33,979,12,147,muted,false,true)

  // Title band, printer's rule and the same roundel as the car body.
  box(0,0,1024,77,ink)
  box(22,11,980,3,paper)
  label('New York City Subway',22,46,45,570,paper,true,true)
  label('Major stations and transfers',807,47,21,267,paper)
  sheet.push(['logo',973,45,24])
  return sheet
}
