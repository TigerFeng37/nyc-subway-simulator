import { clamp, type Line } from './lines.ts'
import type { Simulation, EventName } from './simulation.ts'
import { spanAt } from './nyc-land.ts'

type Listener = 'cab' | 'passenger' | 'window' | 'exterior' | 'front' | 'platform'
type Perspective = { ear?:number; walked?:number; separation?:number; announcements?:boolean }
type Bank = { index:{rate:number; regions:Record<string,[number,number]>}; pcm:ArrayBuffer }
type Command = ReturnType<typeof acousticFrame> | ReturnType<typeof acousticEvent> |
  { type:'vehicle'; vehicle:ReturnType<typeof soundVehicle> } | { type:'pa'; bank:Bank } | { type:'dispose' }
type Fallback = {
  receive:(command:Command)=>void
  render:(left:Float32Array, right:Float32Array, offset:number, size:number)=>void
}

// Sample both trucks of each car. At a platform the loudest pair changes
// as the train passes. Opposite bends in a crossover cancel pan, not sound.
function wheelContact(sim:Simulation, ear:number) {
  const { course, position } = sim
  const { lengthOfCar:length, halfTrain:half } = course
  const { count = 1, truckSpacing = length * .68 } = course.line.train
  // Separation from the whole train is already applied by the mixer.
  const listener = clamp(ear, position-half, position+half)
  let weight = 0, signed = 0, energy = 0
  for (let i = 0; i < count; i++) {
    const centre = position + half - length * (i+.5)
    for (let side = -1; side <= 1; side += 2) {
      const truck = centre + side * truckSpacing * .5
      const near = 1 / (1 + ((truck-listener) / 9) ** 2)
      const bend = clamp(course.curvature(truck), -.016, .016)
      weight += near
      signed += near * bend
      energy += near * bend * bend
    }
  }
  return {curve:signed / weight, wheelCurve:Math.sqrt(energy / weight)}
}

// The simulation tracks the centre of the whole formation. Position acoustic
// changes at the selected car, particularly when passing a tunnel portal.
export function acousticFrame(sim:Simulation, camera:Listener, paused:boolean, volume:number, rate:number,
  car = 0, passing = Infinity, perspective:Perspective = {}) {
  const { course } = sim
  const index = Math.max(0, Math.min(car, (course.line.train.count ?? 1)-1))
  const centre = sim.position + course.halfTrain - course.lengthOfCar * (index+.5)
  const ear = perspective.ear ?? (centre + (camera === 'cab' || camera === 'front' ? course.lengthOfCar * .4
    : camera === 'window' ? -(course.line.train.doors.at(-1) ?? 0) : 0))
  const nearest = course.nearestScenery?.(ear) ?? course.nearest(ear)
  const room=sim.cityHall?.room(ear)
  const clearance = room?.clearance ?? Math.abs(ear - nearest.d) - nearest.half
  const station = Math.max(0, Math.min(1, (25 - clearance) / 36))
  const drive = sim.mode === 'drive' && (sim.phase === 'driving' || sim.phase === 'closed')
  const traction = sim.autoBraking ? 0 : Math.max(0, drive ? sim.notch / 5 : sim.accel * 3.6 / course.line.accel)
  const braking = Math.max(0, drive ? -sim.notch / 8 : -sim.accel * 3.6 / course.line.brake)
  return {
    type:'frame' as const, at:sim.elapsed, speed:sim.speed, position:centre, camera,
    half:course.halfTrain, earOffset:ear - sim.position, passing,
    rate, paused, volume, station, clearance, tunnel:Number(course.tunnel(ear)), ...wheelContact(sim, ear),
    bridge:Number(!!course.line.nyc && !!spanAt(course,ear)),
    walked:perspective.walked ?? 0, separation:perspective.separation ?? 0,
    phase:sim.phase, dwell:sim.dwell, closeIn:sim.autoCloseIn, approaching:sim.approaching,
    next:sim.target===sim.current ? undefined : sim.target?.stop.code, destination:sim.final?.stop.code,
    announcements:perspective.announcements ?? true,
    power:Math.min(1, traction), brake:Math.min(1.3, Math.max(braking, sim.autoBraking ? -sim.accel : 0)),
    side:room?.old?1:nearest.side, doors:sim.doors, drive, notch:sim.notch,
  }
}

export function acousticEvent(name:EventName, sim:Simulation) {
  return { type:'event' as const, name, at:sim.elapsed, side:sim.current.side,
    manual:sim.mode==='drive', movingEdge:sim.current.nyc?.id==='635'&&sim.course.dir>0 }
}

// Model keys such as E and G can also be route names. Route identity
// selects the city, while the current car series selects the propulsion.
function propulsion(series:string, number:number) {
  if (series === 'R142') return 'onix'
  if (series === 'R142A' || series === 'R143' || series === 'R188') return 'adtranz'
  if (series.startsWith('R160')) return number >= 8843 && number <= 9102 ? 'siemens' : 'onix'
  if (series === 'R179') return 'mitrac'
  if (series.startsWith('R211')) return 'optonix'
  return 'cam' // R46, R62/A and R68/A. SMEE cars have chimes and no automated PA.
}

export function soundVehicle(line:Line) {
  const {code,length,series,number,truckSpacing} = line.train
  const motor = propulsion(series,Number(number))
  return {code,length,series,truckSpacing,route:line.code,motor}
}

const workletModules = new WeakMap<BaseAudioContext, Promise<void>>()

/** One mixer per ride. Context ownership remains with the game. */
export class RailAudio {
  private ctx?:AudioContext
  private line:Line
  private resource:(path:string)=>string
  private connected?:AudioWorkletNode | ScriptProcessorNode
  private post?: (msg:Command, transfer?:ArrayBuffer[])=>void
  private readonly abort = new AbortController()
  private pending?:Promise<void>
  private latest?:ReturnType<typeof acousticFrame>
  private cues:Command[]=[]
  private loadSpeech?:()=>void

  constructor(context:AudioContext | undefined, line:Line, resource:(path:string)=>string = path=>path) {
    this.ctx = context
    this.line = line
    this.resource = resource
  }
  get ready() { return !!this.connected }
  prepareTrain(train:Line['train']){
    if(this.loadSpeech&&propulsion(train.series,Number(train.number))!=='cam')this.loadSpeech()
  }
  changeLine(line:Line){
    this.line=line
    const vehicle=soundVehicle(line)
    this.post?.({type:'vehicle',vehicle})
    if(vehicle.route&&vehicle.motor!=='cam')this.loadSpeech?.()
  }
  init():Promise<void> {
    return this.pending ??= this.start().catch(error => {
      if (!this.abort.signal.aborted) console.warn('Could not initialize train audio', error)
    })
  }
  private async start() {
    const ctx = this.ctx
    if (!ctx || this.abort.signal.aborted || ctx.state === 'closed') return
    const signal = this.abort.signal
    const load = async (file:string) => {
      const response = await fetch(this.resource(file), { signal })
      if (!response.ok) throw Error(file + ' HTTP ' + response.status)
      return response
    }
    const bank = async (base:string, regions=base):Promise<Bank> => {
      const [index, pcm] = await Promise.all([
        load(regions+'.json').then(r=>r.json()), load(base+'.wav').then(r=>r.arrayBuffer()),
      ])
      return {index,pcm}
    }
    const optional = (base:string) => bank(base).catch(error => {
      if (!signal.aborted) console.warn('Optional train audio unavailable', base, error)
      return undefined
    })
    const vehicle = soundVehicle(this.line)
    // Both banks use the 50th Street closing call. Only the recorded
    // R160 terminal announcement is specific to the local preview.
    const paPath = import.meta.env?.DEV && import.meta.env.VITE_RECORDED_PA==='1'
      ? '/artifacts/audio/recorded/pa' : '/audio/pa'
    // If the PA arrives first, install it before replaying a close button
    // press made during startup. Slow speech downloads never block effects.
    let pendingSpeech:Bank | undefined
    const installSpeech = (bank:Bank) => this.post!({type:'pa',bank}, [bank.pcm])
    this.loadSpeech=()=>{
      this.loadSpeech=undefined
      void optional(paPath).then(bank => {
        if (!bank || signal.aborted) return
        if (this.post) installSpeech(bank)
        else pendingSpeech = bank
      })
    }
    if (vehicle.route && vehicle.motor !== 'cam') this.loadSpeech()
    const [field, city] = await Promise.all([
      bank('/audio/field','/audio/regions'), vehicle.route ? optional('/audio/nyc') : undefined,
    ])
    if (signal.aborted) return
    const banks = {...field, city}
    const moduleUrl = this.resource('/audio/rail.js')
    if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      try {
        let loaded = workletModules.get(ctx)
        if (!loaded) {
          loaded = ctx.audioWorklet.addModule(moduleUrl)
          workletModules.set(ctx, loaded)
        }
        await loaded
        if (signal.aborted) return
        const node = new AudioWorkletNode(ctx, 'nyc-rail', {
          numberOfInputs:0, numberOfOutputs:1, outputChannelCount:[2],
          // A transfer can finish while the shared banks are downloading.
          processorOptions:soundVehicle(this.line),
        })
        node.port.postMessage({ type:'bank', ...banks }, city ? [field.pcm,city.pcm] : [field.pcm])
        this.connected = node
        this.post = (msg,transfer=[]) => node.port.postMessage(msg,transfer)
      } catch (error) {
        if (signal.aborted) return
        console.warn('AudioWorklet unavailable. Using fallback audio.', error)
      }
    }
    if (!this.connected) {
      // For browsers without AudioWorklet, run exactly the same DSP at a
      // larger buffer size. No alternate set of sounds or third-party URL.
      // An absolute URL also keeps Vite from appending ?import to a
      // public worklet module that must run without source transforms.
      const absolute = new URL(moduleUrl, location.href).href
      const { RailMixer } = await import(/* @vite-ignore */ absolute)
      if (signal.aborted) return
      const engine:Fallback = new RailMixer(ctx.sampleRate, {...soundVehicle(this.line),...banks})
      const node = ctx.createScriptProcessor(2048, 0, 2)
      node.onaudioprocess = event => {
        const left = event.outputBuffer.getChannelData(0), right = event.outputBuffer.getChannelData(1)
        for (let i = 0; i < left.length; i += 128) engine.render(left, right, i, 128)
      }
      this.connected = node
      this.post = msg => engine.receive(msg)
    }
    if (pendingSpeech) installSpeech(pendingSpeech)
    if (this.latest) this.post!(this.latest)
    for (const cue of this.cues) this.post!(cue)
    this.cues.length = 0
    this.connected.connect(ctx.destination)
  }
  update(sim:Simulation, camera:Listener, paused:boolean, volume:number, rate:number, car = 0, passing = Infinity,
    perspective?:Perspective) {
    if (!this.ctx || this.abort.signal.aborted) return
    this.latest = acousticFrame(sim, camera, paused, volume, rate, car, passing, perspective)
    this.post?.(this.latest)
  }
  event(name:EventName, sim:Simulation) {
    if (!this.ctx || this.abort.signal.aborted) return
    const msg = acousticEvent(name, sim)
    if (this.post) this.post(msg)
    else if (this.cues.length < 12) this.cues.push(msg)
  }
  dispose() {
    if (this.abort.signal.aborted) return
    this.abort.abort()
    this.post?.({ type:'dispose' })
    if (this.connected && 'onaudioprocess' in this.connected) this.connected.onaudioprocess = null
    if (this.connected && 'port' in this.connected) this.connected.port.close()
    this.connected?.disconnect()
    this.connected = undefined
    this.post = undefined
    this.ctx = undefined
    this.cues.length = 0
  }
}
