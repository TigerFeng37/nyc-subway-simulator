// Offline audition of the production mixer, driven by the same vehicle physics.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { RailMixer } from '../../public/audio/rail.js'
import { acousticFrame, acousticEvent, soundVehicle } from '../../src/audio.ts'
import { unionJourney, unionTracks } from '../../src/union.ts'
import { selectStock } from '../../src/rolling-stock.ts'
import { Course } from '../../src/course.ts'
import { Simulation } from '../../src/simulation.ts'

const root = new URL('../../', import.meta.url)
const file = path => readFileSync(new URL('public/' + path, root))
const index = JSON.parse(file('audio/regions.json'))
const buf = file('audio/field.wav')
const pcm = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)

const banks = new Map()
function loadBank(path) {
  if (!banks.has(path)) {
    const index = JSON.parse(readFileSync(new URL(path+'.json', root)))
    const buffer = readFileSync(new URL(path+'.wav', root))
    banks.set(path, {index, pcm:buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength)})
  }
  return banks.get(path)
}

export function mixer(code, hz, recorded=false) {
  const line = typeof code !== 'string' ? code : unionJourney(code.replace(/^NYC/,''),1,false,true).line
  const vehicle = soundVehicle(line)
  const city = vehicle.route ? loadBank('public/audio/nyc') : undefined
  const mix = new RailMixer(hz, { ...vehicle, index, pcm, city })
  if (vehicle.route && vehicle.motor !== 'cam') {
    const bank = loadBank(recorded ? 'artifacts/audio/recorded/pa' : 'public/audio/pa')
    mix.receive({ type:'pa', bank })
  }
  return mix
}

export function ride({ code = 'NYC6', station, dir = 1, camera = 'passenger',
  series, dwell, recorded=false, announcements=true,
  hz = 48000, rate = 1, volume = .74, seconds = 180, car = 0, passing = () => Infinity } = {}) {
  const line = unionJourney(code.replace(/^NYC/,''),dir,true,true).line
  if (series && !selectStock({[code]:line},line,series)) throw Error('Unavailable train: '+series)
  const course = new Course(line, dir, unionTracks(line))
  const start = typeof station === 'string' ? line.stops.findIndex(s=>s.code===station) : station ?? line.home
  if (start < 0) throw Error('Unknown station: '+station)
  const sim = new Simulation(course, { line, start, dir }, 'ride')
  if (dwell !== undefined) sim.dwell = dwell
  const mix = mixer(line,hz,recorded)
  const size = Math.ceil(hz*seconds)
  const l = new Float32Array(size), r = new Float32Array(size)
  const events = []
  const markers = []
  let end = size, ix = 0, frame = 0, previous = 0
  sim.events = name => {
    events.push([name, +(ix / hz).toFixed(3)])
    mix.receive(acousticEvent(name,sim))
    if (name === 'opened') end = Math.min(size, ix + Math.round(hz*Math.min(8, 8/rate)))
  }
  while (ix < end) {
    if (ix * 60 >= frame * hz) {
      const time = ix / hz
      sim.step((time - previous) * rate)
      const listener = typeof camera === 'function' ? camera(sim) : camera
      mix.receive(acousticFrame(sim, listener, false, volume, rate, car, passing(sim), {announcements}))
      if (frame % 60 === 0) markers.push([frame/60, +sim.velocity.toFixed(2), sim.notch])
      previous = time
      frame++
    }
    const block = Math.min(end-ix, 128)
    mix.render(l, r, ix, block)
    ix += block
  }
  return { l:l.subarray(0,end), r:r.subarray(0,end), hz, events, markers }
}

export function writeWav(path, { l, r, hz }) {
  const wav = Buffer.alloc(44 + l.length * 4)
  wav.write('RIFF',0)
  wav.writeUInt32LE(wav.length-8,4)
  wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16)
  wav.writeUInt16LE(1,20)
  wav.writeUInt16LE(2,22)
  wav.writeUInt32LE(hz,24)
  wav.writeUInt32LE(hz*4,28)
  wav.writeUInt16LE(4,32)
  wav.writeUInt16LE(16,34)
  wav.write('data',36)
  wav.writeUInt32LE(l.length*4,40)
  for (let i=0; i<l.length; i++) {
    const fade = Math.min(1, (l.length - 1 - i) / (.4 * hz))
    wav.writeInt16LE(Math.round(l[i]*32767*fade), 44 + i*4)
    wav.writeInt16LE(Math.round(r[i]*32767*fade), 46 + i*4)
  }
  writeFileSync(path,wav)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv[2] === 'meet') {
  // An illustrative encounter on G09–G10. No recorded timetable is implied.
  const result = ride({ code:'G', station:8,
    passing:sim => Math.abs(sim.distanceTravelled - 390 + 13.8 * (sim.elapsed-40)) })
  const { hz } = result
  mkdirSync(new URL('./artifacts/audio/', root), { recursive:true })
  writeWav(new URL('./artifacts/audio/meet.wav', root),
    { l:result.l.subarray(30*hz,50*hz), r:result.r.subarray(30*hz,50*hz), hz })
} else if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const code = process.argv[2] || 'M'
  const station = code.startsWith('NYC') ? process.argv[3] : +(process.argv[3] ?? 7)
  const camera = process.argv[4] || 'passenger'
  const rate = +(process.argv[5] ?? 1)
  mkdirSync(new URL('./artifacts/audio/', root), { recursive:true })
  const result = ride({ code, station, camera, rate, series:process.argv[7], recorded:process.env.VITE_RECORDED_PA==='1' })
  const dest = process.argv[6] || fileURLToPath(new URL('./artifacts/audio/demo.wav', root))
  writeWav(dest, result)
  console.log(dest, result.l.length/result.hz)
  console.log(JSON.stringify(result.events))
  console.log(JSON.stringify(result.markers.filter(([i]) => i%3===0)))
}
