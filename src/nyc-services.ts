// Each key is a selectable service pattern. Subway names and lettering stay
// separate from the model library keys, which predate the New York routes.
type Schedule=[name:string,stock:string,cars:number,origin:string]
export const services={
  '1':['Broadway–7 Av Local','Mb',10,'127'],
  '2':['7 Avenue Express','Y',10,'127'],
  '3':['7 Avenue Express','H',10,'127'],
  '4':['Lexington Av Express','N',10,'635'],
  '5':['Lexington Av Express','Y',10,'635'],
  '6':['Lexington Av Local','Mb',10,'635'],
  '6X':['Pelham Bay Park Express','Mb',10,'613'],
  '7':['Flushing Local','T',11,'725'],
  '7X':['Flushing Express','T',11,'701'],
  A:['8 Avenue Express · Far Rockaway','A',10,'A27'],
  A2:['8 Avenue Express · Lefferts Blvd','A',10,'A27'],
  C:['8 Avenue Local','C',10,'A27'],
  E:['8 Avenue Local','E',10,'A27'],
  B:['6 Avenue Express','R68A',8,'D17'],
  D:['6 Avenue Express','Z',8,'D17'],
  F:['Queens Blvd Express / 6 Av Local','F',10,'D17'],
  FX:['Brooklyn F Express','F',10,'F24'],
  M:['Queens Blvd Local / 6 Av Local','M',8,'D17'],
  G:['Brooklyn–Queens Crosstown','G',5,'G29'],
  J:['Nassau Street Local','R179',8,'M11'],
  Z:['Nassau Street Express','R179',8,'M11'],
  L:['14 St–Canarsie Local','I',8,'L03'],
  N:['Broadway Express','R46',8,'R20'],
  Q:['Broadway Express','R46',8,'R20'],
  R:['Broadway Local','R',10,'R20'],
  W:['Broadway Local','R46',8,'R20'],
  S:['42 Street Shuttle','Mb',6,'902'],
  SF:['Franklin Avenue Shuttle','Z',2,'S01'],
  SR:['Rockaway Park Shuttle','R179',4,'H04'],
  SIR:['Staten Island Railway','S',5,'S31']
} as const satisfies Record<string,Schedule>
export type Service=keyof typeof services
export const routes=Object.keys(services) as Service[]

// Public bullets are shared across branches and shuttle routes.
export function routeLabel(code:string){
  const k=code.replace(/^NYC/,'')
  return k==='SF'||k==='SR'?'S':k==='A2'?'A':k
}

export function lexingtonLocal(route:string){return route==='6'||route==='6X'}
export function lexingtonExpress(route:string){return route==='4'||route==='5'}
export function broadwayLocal(route:string){return route==='R'||route==='W'}
export function broadwayExpress(route:string){return route==='N'||route==='Q'}

export function isExpress(code:string){
  return /^(?:2|3|4|5|6X|7X|A2?|B|D|E|F|FX|N|Q|Z)$/.test(code.replace(/^NYC/,''))
}
