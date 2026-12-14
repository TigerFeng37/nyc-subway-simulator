// An indexed, mono G.711 µ-law WAV. Decode just the two neighbouring
// samples at the playhead, even when the browser is rendering at 96 kHz.
const linear = new Float32Array(256)
for (let i = 0; i < 256; i++) {
  const u = ~i & 255
  const magnitude = ((132 + ((u & 15) << 3)) << ((u >> 4) & 7)) - 132
  linear[i] = (u & 128 ? -magnitude : magnitude) / 32768
}

// One speaker channel. Scheduling in real samples keeps speech intelligible
// at 2x, and lets a closing warning interrupt an unfinished platform call.
export class Announcements {
  constructor(rate, route, index, samples) {
    this.rate = rate
    this.route = route
    this.hz = index.rate
    this.regions = index.regions
    // The full recording should finish about 100 ms into the closing
    // cycle, before its two-note signal. Never speed up the original PA.
    this.warningLead = Math.max(0, (this.regions.close?.[1] ?? 0)/this.hz - .1)
    this.samples = samples
    this.step = this.hz / this.rate
    this.queue = []
    this.part = this.cursor = this.wait = 0
    this.duck = this.tail = this.last = 0
    this.decay = Math.exp(-1/(.002*rate))
    this.announced = this.pending = undefined
    this.warned = false
  }

  stop() {
    this.queue.length = 0
    this.pending = undefined
    this.tail += this.last
    this.last = 0
  }

  duration(keys) {
    let duration = 0
    for (const key of keys) {
      const region = this.regions[key]
      if (!region) return Infinity
      duration += region[1] / this.hz + .12
    }
    return duration
  }

  say(keys, delay, next) {
    this.stop()
    if (!Number.isFinite(this.duration(keys))) return false
    this.queue = keys
    this.pending = next
    this.wait = Math.round(delay*this.rate)
    this.cursor = this.part = 0
    return true
  }

  frame(g, previous) {
    if (!g) return
    if (g.announcements === false || g.rate >= 4 || (g.rate !== 1 && this.queue[0] === 'close')) {
      this.stop()
      return
    }
    // A late download can join a run, but must not replay "next stop"
    // once the train has already called out the arrival.
    if (!previous && g.phase === 'driving') {
      if (!g.approaching) this.depart(g)
      return
    }
    if (g.phase !== 'open') return
    if (previous?.phase !== 'open') {
      this.warned = false
      this.board(g)
    }
    // A shortened dwell can catch an in-progress station name. Let it
    // finish if possible. An actual close command always takes priority.
    const speaking = this.queue.length && (this.part > 0 || this.cursor > 0)
    if (g.rate === 1 && g.closeIn <= this.warningLead && !this.warned && !speaking) this.close(g)
  }

  board(g) {
    const reserve = g.rate === 1 && Number.isFinite(g.closeIn) ? this.warningLead : 0
    const available = g.dwell / g.rate - reserve
    const short = ['next', g.next]
    const full = [this.route, g.destination, ...short]
    const words = this.duration(full) + .57 < available ? full : short
    if (this.duration(words) + .5 < available) this.say(words, .42, g.next)
  }

  depart(g) {
    if (g.announcements !== false && g.rate < 4 && g.next !== this.announced && g.next !== this.pending)
      this.say(['next', g.next], 1.1, g.next)
  }

  approach(g) {
    if (g.announcements === false || g.rate >= 4) return
    const words = ['here', g.next]
    if (g.next === g.destination) words.push('last')
    this.say(words, .17)
  }

  close(g) {
    if (!g || g.announcements === false || g.rate !== 1) {
      this.stop()
      return 0
    }
    if (!this.warned) this.warned = this.say(['close'], 0)
    return this.queue[0] === 'close' ? (this.regions.close[1] - this.cursor)/this.hz : 0
  }

  mix(l, r, offset, size, level) {
    if (!this.queue.length && this.duck < .0001 && Math.abs(this.tail) < .00001) return
    const target = this.queue.length && this.wait < .07*this.rate ? Math.min(1,level*1.6) : 0
    const step = (1-Math.exp(-size / (this.rate*(target ? .035 : .24)))) * (target-this.duck) / size
    for (let i = offset; i < offset+size; i++) {
      let value = 0
      if (this.queue.length) {
        if (this.wait > 0) this.wait--
        else {
          const key = this.queue[this.part]
          const region = this.regions[key]
          const n = this.cursor | 0
          const j = region[0] + n
          const a = linear[this.samples[j]]
          const b = n+1 < region[1] ? linear[this.samples[j+1]] : 0
          value = a + (this.cursor-n)*(b-a)
          this.cursor += this.step
          if (this.cursor >= region[1]) {
            this.cursor = 0
            this.part++
            if (this.part === this.queue.length) {
              if (this.pending) this.announced = this.pending
              this.queue.length = 0
              this.pending = undefined
            } else {
              this.wait = Math.round(this.rate * (key === 'here' || key === 'next' || key === this.route ? .058 : .33))
            }
          }
        }
      }
      this.last = value
      const voice = level * (value + (this.tail *= this.decay))
      const bed = 1 - .39*(this.duck += step)
      l[i] = bed*l[i] + voice
      r[i] = bed*r[i] + voice*.97
    }
  }
}
