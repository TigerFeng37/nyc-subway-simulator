import {services,routeLabel} from './nyc-services.ts'

/** Display identities only. Never use these strings as routing keys. */
type Label = { name:string; en:string; operator:string; operatorEn:string; short:string }
const nyc = new Map<string,Label>()
for(const [key,[en]] of Object.entries(services)){
  const operatorEn=key==='SIR'?'Staten Island Railway':'New York City Subway'
  nyc.set('NYC'+key,{short:routeLabel(key),name:en,en,operator:operatorEn,operatorEn})
}

export function displayLine(code:string):Label {
  return nyc.get(code) ?? { name:code, en:code, operator:'', operatorEn:'', short:code }
}
export function displayCode(code:string) {
  return nyc.get(code)?.short ?? code
}
