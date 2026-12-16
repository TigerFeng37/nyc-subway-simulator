// Vehicle sound, shared by the worklet, the fallback and the offline mixer.
export const TAU = 2 * Math.PI
const wave = new Float32Array(16384)
for (let i = 0; i < wave.length; i++) wave[i] = Math.sin(TAU * i / wave.length)
export const sin = phase => wave[(phase * 16384) & 16383]
export const unit = x => x <= 0 ? 0 : x >= 1 ? 1 : x
export const ramp = (a, b, x) => { const t = unit((x-a)/(b-a)); return t*t*(3-2*t) }
export const smooth = (a, b, t) => a + (b-a)*t

// Approximate audible resistance cuts and transition, in m/s. The order
// controls the rate of rise of the most audible armature tone.
const ge = {order:70, steps:[1.07,2.21,3.54,5.14,7.32,8.19,10.62,12.85]}
const wh = {order:48, steps:[1.29,2.57,4.18,6.04,6.73,8.64,11.68]}

// The wheel diameter follows the model rig. Ratios, armature orders,
// resonance and gain are listening fits, not workshop specifications.
// Cars with the same equipment retain the same electrical signature.
const stock = {
  R46:   {gear:4.74, dc:ge, body:1.12, mesh:.83, voice:1.03},
  R62:   {gear:5.06, dc:ge, body:.83,  mesh:.96, voice:1.12},
  R62A:  {gear:5.06, dc:wh, body:.91,  mesh:1.1, voice:.94},
  R68:   {gear:4.90, dc:wh, body:1.21, mesh:1.2, voice:1.04},
  R68A:  {gear:4.90, dc:wh, body:1.07, mesh:1,   voice:.91},
  R142:  {gear:6.58, body:.9,  mesh:.81, voice:.97},
  R160:  {gear:6.58, body:1,   mesh:.93, voice:1.04},
  siemens:{gear:6.31,body:1.1, mesh:.9,  voice:1.02},
  R142A: {gear:6.42, body:.92, mesh:.93, voice:1.01, octave:.18},
  R143:  {gear:6.42, body:1,   mesh:1,   voice:1.13, octave:.28, onset:878, overtone:1756, until:1.25},
  R188:  {gear:6.42, body:.95, mesh:.86, voice:.97, octave:.82, onset:935, overtone:2090, until:.41},
  R179:  {gear:7.50, body:.96, mesh:1.1, voice:1.12},
  R211A: {gear:6.66, body:.92, mesh:.84, voice:.92},
  R211T: {gear:6.66, body:1.03,mesh:.91, voice:.97},
  R211S: {gear:6.66, body:.94, mesh:.88, voice:.95},
}

// A whole car doesn't radiate a single perfect sine. Put a narrow skirt
// around each line by filtering independent in-phase and quadrature noise.
// Unlike a bank of slightly detuned oscillators this has no repeating beat.
class MotorBand {
  constructor(rate, seed, pan) {
    this.rate = rate
    this.seed = seed
    this.pan = pan
    this.phase = this.gain = this.real = this.imag = 0
  }
  mix(left, right, offset, size, hz, level, width, clarity = .46) {
    if (!level && !this.gain) return
    const step = hz/this.rate
    const decay = 1 - Math.exp(-Math.PI * width / this.rate)
    const scale = Math.sqrt(3*decay*(2-decay))
    const delta = (level - this.gain) / size
    let phase = this.phase, gain = this.gain, seed = this.seed
    let x = this.real, y = this.imag
    for (let i=offset, end=offset+size; i<end; i++) {
      seed = Math.imul(seed,1664525) + 1013904223 | 0
      x += scale*(seed/2147483648) - decay*x
      seed = Math.imul(seed,1664525) + 1013904223 | 0
      y += scale*(seed/2147483648) - decay*y
      phase += step
      if (phase >= 1) phase--
      gain += delta
      const inPhase = sin(phase) * (clarity + .56*x)
      const quadrature = sin(phase+.25) * .56*y
      left[i] += gain * (inPhase + quadrature) * (1-this.pan)
      right[i] += gain * (inPhase + .81*quadrature) * (1+this.pan)
    }
    this.real = x
    this.imag = y
    this.phase = phase
    this.seed = seed
    this.gain = level
  }
}

export class Traction {
  constructor(rate, series, motor) {
    this.motor = motor
    this.stock = motor === 'siemens' ? stock.siemens :
      series?.startsWith('R160') ? stock.R160 : stock[series] ?? stock.R62
    this.primary = new MotorBand(rate, 2693, -.08)
    this.upper = new MotorBand(rate, 13171, .11)
    this.lower = new MotorBand(rate, 7109, .04)
    this.harmonic = new MotorBand(rate, 3533, -.16)
  }

  crossedStep(from, to) {
    if (!this.stock.dc || to <= from) return false
    for (const step of this.stock.dc.steps) if (from < step && to >= step) return true
    return false
  }

  // Give the rotor, gear mesh and the two PWM sidebands separate paths.
  // All thresholds below are in m/s. A phase survives a change of pulse
  // pattern, so a step in pitch doesn't produce a step in the waveform.
  mix(left, right, offset, size, speed, rotor, electric, power, regen, gain) {
    const {dc,voice} = this.stock
    const braking = regen > power
    const torque = unit(power + .84*regen)
    // The command smoother approaches zero asymptotically. Finish the
    // last fade, then skip all bands while the train is coasting or idle.
    const load = torque < .0001 ? 0 : gain * voice * torque
    if (!load && !this.primary.gain && !this.lower.gain) return
    if (dc) {
      // The GE 1257E1 comes through strongly from 245 to 350 Hz, dips,
      // then rings again around 410 Hz. The Westinghouse 1447J has a
      // slower, rougher rise, with more of the second harmonic.
      const hz = rotor * dc.order
      if (dc === ge) {
        const crest = ramp(201,263,hz) * (1-ramp(347,389,hz))
        const echo = 1-ramp(0,57,Math.abs(hz-412))
        const level = load * ramp(128,218,hz) * (1-ramp(685,1130,hz))
          * (.012 + .065*crest + .022*echo)
        this.primary.mix(left,right,offset,size,hz,level,8,.99)
        this.upper.mix(left,right,offset,size,hz*2,level*.14,32)
        this.lower.mix(left,right,offset,size,rotor*12,load*ramp(1.3,5,speed)*.017,20)
      } else {
        // The 6 cab recording has a long low growl, a crest around
        // 8 mph and a weaker return as the armature passes 560 Hz.
        const stand = ramp(83,156,hz) * (1-ramp(578,795,hz))
        const crest = 1-ramp(0,121,Math.abs(hz-325))
        const tail = 1-ramp(0,112,Math.abs(hz-560))
        const level = load * stand * (.01 + .014*(1-ramp(281,412,hz)) + .023*crest + .014*tail)
        this.primary.mix(left,right,offset,size,hz,level,14,.9)
        this.upper.mix(left,right,offset,size,hz*2,level*.24,48)
        this.lower.mix(left,right,offset,size,rotor*16,load*ramp(1.3,5,speed)*.012,20)
      }
      return
    }

    let main, upper, lower, body = 1, top = .32, bottom = .28
    let harmonic, edge = .2, clarity = .46
    let width = 11 + 18*ramp(1,11,speed)
    switch (this.motor) {
      case 'onix': {
        // ONIX 800. The 760 Hz line builds from a faint hum, followed
        // by a much shorter step at 1330 Hz. Braking skips the low step.
        if (speed < 3.04) {
          const first = !braking && speed < 1.88
          main = first ? 380 : 665
          upper = 2*main
          lower = first ? 3*upper : upper - 2*electric
          harmonic = 2*upper
          width = 7
          top = first ? .32 + 1.02*ramp(.05,1.62,speed) : 1.17
          body = .32
          bottom = first ? .31 : .27
          edge = first ? .3 : .44
        } else {
          // The three audible lines cluster around twice the switching
          // frequency. Their spacing opens up as the rotors speed up.
          if (speed < 5.5) main = 1290
          else main = speed < 6.9 || (speed >= 10.2 && speed < 12.7) ? 1430 : 1237.5
          upper = 2*main
          lower = upper - 2*electric
          harmonic = upper + 2*electric
          const strength = 1 - .54*ramp(5.7,11.4,speed)
          top = .91*strength
          bottom = .61*strength
          edge = .59*strength
          body = (speed < 5.5 ? .51 : .24)*strength
        }
        break
      }
      case 'adtranz': {
        // R142A / R143 / R188. The audible double carrier climbs from
        // 500 Hz, catches briefly, holds 1 kHz, then drops twice. The
        // last part of braking dips from 1 kHz to about 810 Hz just
        // before the handover to the friction brakes.
        const first = braking ? 6.38 : 6.73
        const second = braking ? 8.15 : 8.56
        if (speed < first) {
          // The L has a conspicuous pair on take-up. On the 7 the
          // 2 kHz octave is strongest just as the rising note levels off.
          const {onset,overtone,until,octave} = this.stock
          const catchTone = !braking && onset && speed < until
          main = braking ? 810 + 190*unit((speed-2.05)/.52) : 500 + 500*unit((speed-.08)/1.32)
          lower = main/2
          upper = catchTone ? onset : main*2
          harmonic = catchTone ? overtone : main + 3*electric
          if (catchTone) top = .77
          else if (braking) top = .2
          else top = .11 + (octave-.11)*ramp(.65,1.3,speed)*(1-ramp(1.95,3.85,speed))
          edge = catchTone ? .48 : .15
          body = braking ? 1 : .18 + .82*ramp(.035,.16,Math.abs(speed-1.04))
        } else {
          main = electric * (speed < second ? 18 : speed < 13.5 ? 12 : 6)
          upper = main * 2
          lower = electric * 6
          harmonic = main + 3*electric
          body = .9
          top = .28
        }
        break
      }
      case 'siemens': {
        // SITRAC. The double carrier holds at 800 Hz, then climbs toward
        // 1.2 kHz and falls to about 730 Hz. Follow the electrical rate
        // so that the return to the plateau shifts under braking.
        const order = electric < 41 ? 15 : electric < 56 ? 9 : electric < 76 ? 6 : electric < 95 ? 5 : 3
        main = electric < 26.67 ? 400 : electric*order
        lower = main - 3*electric
        upper = main + 3*electric
        harmonic = main*2
        body = .64
        top = .45
        bottom = .44
        edge = 1.14
        break
      }
      case 'mitrac': {
        // R179 car 3266. The broad, split launch band gives way to
        // a narrow 1–1.5 kHz sweep, then a second sweep from 900 Hz.
        // On braking the same changes occur in reverse with negative slip.
        if (electric < 33.5) {
          main = 1305 - 1.85*electric
          upper = 1370 + 1.28*electric
          lower = main/2
          harmonic = 2*upper
          width = 36
          clarity = .18
          body = .85
          top = .38 + .43*ramp(1,11,electric)
          bottom = .16
          edge = .47 - .26*ramp(14,32,electric)
        } else {
          const first = electric < 50
          main = electric * (first ? 30 : electric < 76 ? 18 : 12)
          upper = first ? 26*electric : main + 6*electric
          lower = main - 6*electric
          harmonic = main*2
          width = first ? 8 : 12
          clarity = .84
          body = (first ? 1.04 : .72) + .36*(1-ramp(0,145,Math.abs(main-1220)))
          top = first ? .26 : .76-.56*ramp(51,58,electric)
          bottom = .14
          edge = .22
        }
        break
      }
      case 'optonix':
        // R211. At launch the 840 Hz line builds over two moving
        // sidebands around 420 Hz. Its third harmonic fades first.
        if (speed < 3.97) {
          main = 840
          upper = 420 + 3*electric
          lower = 420 - 3*electric
          harmonic = 2520
          width = 7
          clarity = .81
          body = .54 + .67*ramp(.25,2.05,speed)
          top = .51
          bottom = .62
          edge = .24 - .14*ramp(1.1,3.97,speed)
        } else {
          const pulses = speed < 5.55 ? 21 : speed < 7.6 ? 15 : speed < 10.55 ? 11 : speed < 14.6 ? 7 : 5
          main = 2*pulses*electric
          upper = (pulses+3)*electric
          lower = (pulses-3)*electric
          harmonic = pulses*electric
          // The first two sweeps stand out. After the second drop the
          // more diffuse sound of the lower bands comes to the fore.
          if (pulses >= 15) {
            body = 1.02
            width = 12
            clarity = .74
          } else body = .57
          top = .48
          bottom = .91
        }
        break
      default: return
    }
    const level = .023 * load * (1-.8*ramp(8,19,speed))
    this.primary.mix(left,right,offset,size,main,level*body,width,clarity)
    this.upper.mix(left,right,offset,size,upper,level*top,width*1.35)
    this.lower.mix(left,right,offset,size,lower,level*bottom,width*1.2)
    this.harmonic.mix(left,right,offset,size,harmonic,level*edge,width*1.6)
  }
}
