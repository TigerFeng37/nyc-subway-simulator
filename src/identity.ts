/** Display identities only. Never use these strings as routing or feed keys. */
// Route bullets follow the public look of New York subway signage: a circle in
// the trunk line colour, a diamond for express variants. No agency name or logo.
type Label = { name:string; en:string; operator:string; operatorEn:string; short:string }
type Service = Label & { color:string; ink:string; express:boolean; diamond:boolean }

/** The only place the transit agency is named. Shown in the UI and credits, never in link previews. */
export const DISCLAIMER = 'Not affiliated with the MTA. Non-commercial.'

const services = new Map<string, Service>()
/** Called by the network loader for each New York line pattern (A, A_2, 6X, ...). */
export function registerLine(code:string, short:string, name:string, color='#808183', ink='#ffffff', express=false) {
  // GTFS marks peak-direction express variants with an X suffix (6X, 7X, FX).
  const diamond = /X$/.test(code.split('_')[0])
  const kind = express ? 'Express' : 'Local'
  services.set(code, { name, en:name, operator:kind, operatorEn:kind, short, color, ink, express, diamond })
}
const lookup = (code:string) => services.get(code) ?? services.get(code.split('_')[0])
export function displayLine(code:string):Label {
  return lookup(code) ?? { name:code, en:code, operator:'', operatorEn:'', short:code }
}
export const isDiamond = (code:string) => !!lookup(code)?.diamond
/** Express or Local, from the GTFS route description. */
export const serviceKind = (code:string) => lookup(code)?.operatorEn ?? ''
export function displayCode(code:string) {
  const service = services.get(code)
  if (service) return service.short
  // New York station ids (G35, 127) are shown as they are.
  return code
}
/** Kept for callers from the original game. Live text is passed through unchanged. */
export const displayText = (text:string) => text

const font = '"Inter Variable","Helvetica Neue",Arial,sans-serif'
const dark = '#0b1521'
function markInk(color:string) {
  const rgb = /^#([0-9a-f]{6})$/i.exec(color)
  if (!rgb) return dark
  const value = parseInt(rgb[1],16)
  const luma = .213 * (value >> 16) + .715 * (value >> 8 & 255) + .072 * (value & 255)
  return luma < 160 ? '#fff' : dark
}
/** Yellow N Q R W bullets use black type. */
const inkFor = (code:string, color:string) => lookup(code)?.ink ?? markInk(color)

function bulletPath(c:CanvasRenderingContext2D, diamond:boolean) {
  c.beginPath()
  if (diamond) { c.moveTo(0,-1.12); c.lineTo(1.12,0); c.lineTo(0,1.12); c.lineTo(-1.12,0); c.closePath() }
  else c.arc(0,0,1,0,Math.PI*2)
}

/** Draw a route bullet of radius r centred on x, y. `code` is a line key or a station id. */
export function drawMark(c:CanvasRenderingContext2D, code:string, x:number, y:number,
  r:number, color:string, led = false) {
  const service = lookup(code)
  const short = service?.short ?? displayCode(code), diamond = !!service?.diamond
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  bulletPath(c, diamond)
  c.fillStyle = led ? '#090f15' : color
  c.fill()
  if (led) {
    c.lineWidth = .1
    c.strokeStyle = color
    c.stroke()
  }
  c.fillStyle = led ? color : inkFor(code, color)
  const size = short.length > 2 ? .62 : short.length > 1 ? .9 : 1.32
  c.font = `700 ${size}px ` + font
  c.fillText(short,0,.06,1.6)
  c.restore()
}

function bulletSvg(code:string, size:number) {
  const s = lookup(code), color = s?.color ?? '#808183', ink = inkFor(code, color)
  const short = s?.short ?? code, fs = short.length > 2 ? 30 : short.length > 1 ? 44 : 64
  const shape = s?.diamond ? `<path d="M50 2L98 50L50 98L2 50Z" fill="${color}"/>` : `<circle cx="50" cy="50" r="48" fill="${color}"/>`
  return `<svg class="operator-symbol" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 100 100">${shape}<text x="50" y="53" fill="${ink}" font-family='Inter Variable,Helvetica Neue,Arial,sans-serif' font-weight="700" font-size="${fs}" text-anchor="middle" dominant-baseline="middle">${short}</text></svg>`
}
/** Small bullet used where the original game showed an operator emblem. */
export function operatorSvg(code:string) { return bulletSvg(code, 18) }
/** Canvas counterpart of operatorSvg for printed signs. */
export function drawOperator(c:CanvasRenderingContext2D, code:string, x:number, y:number, halfSize:number) {
  const s = lookup(code)
  drawMark(c, code, x, y, halfSize*.92, s?.color ?? '#808183')
}
