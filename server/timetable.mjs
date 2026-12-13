import timetable from './data/timetable.json' with { type: 'json' }
import { lineInfo, stops } from './rail.mjs'

const ZONE = 'America/New_York'
const DAY = 86400
const parts = new Intl.DateTimeFormat('en-US', {
  timeZone: ZONE, hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

// New York wall-clock fields for an instant, and the UTC offset in ms.
export function localTime(ms) {
  const p = Object.fromEntries(parts.formatToParts(new Date(ms)).map(x => [x.type, x.value]))
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  return { year: +p.year, month: +p.month, day: +p.day, offset: wall - Math.floor(ms / 1000) * 1000 }
}

const pad = n => String(n).padStart(2, '0')
const dateText = (y, m, d) => y + pad(m) + pad(d)

// GTFS measures stop times from "noon minus 12 hours" of the service day,
// which is midnight except on DST change days. Times past 24:00 belong to
// the previous service day, so both days are checked: the subway runs 24/7.
export function serviceStart(date) {
  const y = +date.slice(0, 4), m = +date.slice(4, 6), d = +date.slice(6, 8)
  const guess = Date.UTC(y, m - 1, d, 12)
  // 17:00 UTC is noon or 1 PM in New York, clear of the 2 AM DST change.
  const noon = guess - localTime(guess + 5 * 3600_000).offset
  return noon - 12 * 3600_000
}

export function serviceDays(ms) {
  const { year, month, day } = localTime(ms)
  const today = dateText(year, month, day)
  const back = new Date(Date.UTC(year, month - 1, day - 1))
  const yesterday = dateText(back.getUTCFullYear(), back.getUTCMonth() + 1, back.getUTCDate())
  return [today, yesterday].map(date => ({ date, seconds: (ms - serviceStart(date)) / 1000 }))
}

// Service ids running on a YYYYMMDD date, from calendar.txt and its exceptions.
export function activeServices(date) {
  const weekday = (new Date(Date.UTC(+date.slice(0, 4), +date.slice(4, 6) - 1, +date.slice(6, 8))).getUTCDay() + 6) % 7
  const active = new Set()
  for (const c of timetable.calendar) {
    if (c.days[weekday] && c.start <= date && date <= c.end) active.add(c.service)
  }
  for (const [service, day, type] of timetable.exceptions) {
    if (day !== date) continue
    if (type === 1) active.add(service)
    else active.delete(service)
  }
  // Past the end of the bundled feed, keep running the regular week.
  if (!active.size && timetable.calendar.every(c => c.end < date)) {
    for (const c of timetable.calendar) if (c.days[weekday]) active.add(c.service)
  }
  return active
}

// Unpack the base-36 strings written by scripts/prepare-feed.mjs.
const n36 = text => parseInt(text, 36)
const sums = list => { let total = 0; return list.map(v => (total += v)) }
const patterns = timetable.patterns.split('|').map(entry => {
  const [key, indices, offsets] = entry.split(';')
  const times = sums(offsets.split(',').map(n36))
  return { key, indices: indices.split(',').map(n36), offsets: times, span: times.at(-1) }
})
const longest = Math.max(...patterns.map(p => p.span))
let previousStart = 0
const rows = timetable.trips.split('|').map(entry => { // [pattern, start, service, terminal], sorted by start
  const [p, delta, service, terminal] = entry.split(',').map(n36)
  previousStart += delta
  return [p, previousStart, service, terminal]
})
export const feedVersion = timetable.version

function firstStartingAfter(seconds) {
  let lo = 0, hi = rows.length
  while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid][1] < seconds) lo = mid + 1; else hi = mid }
  return lo
}

// Compute a position between *adjacent* stations, even for express trains.
// stopIndices retains the actual stopping pattern for the next-stop HUD.
export function tripPosition(key, indices, times, seconds) {
  if (seconds < times[0] || seconds >= times.at(-1)) return null
  const dir = Math.sign(indices.at(-1) - indices[0])
  const list = stops[key]
  for (let i = 0; i < indices.length; i++) {
    const start = indices[i]
    const departure = times[2 * i + 1]
    if (seconds < departure) return { from: start, to: null, dir, progress: 0, segmentSeconds: 0 }
    const arrival = times[2 * i + 2]
    if (seconds >= arrival) continue
    const end = indices[i + 1]
    const distance = list[end].d - list[start].d
    const metres = list[start].d + distance * (seconds - departure) / Math.max(1, arrival - departure)
    let from = start
    while (from + dir !== end && (metres - list[from + dir].d) * dir >= 0) from += dir
    const to = from + dir
    const segment = list[to].d - list[from].d
    return {
      from, to, dir, progress: segment ? (metres - list[from].d) / segment : 0,
      segmentSeconds: (arrival - departure) * Math.abs(segment / (distance || 1)),
    }
  }
  return null
}

const clock = seconds => {
  const s = ((Math.round(seconds) % DAY) + DAY) % DAY
  return pad(Math.floor(s / 3600)) + pad(Math.floor(s / 60) % 60)
}

// Scheduled trains running at `now`, keyed by line. Train numbers are the
// scheduled departure time plus origin, stable across refreshes.
export function estimate(now) {
  const byLine = {}
  for (const { date, seconds } of serviceDays(now)) {
    const services = activeServices(date)
    const ids = new Set(timetable.services.flatMap((s, i) => services.has(s) ? [i] : []))
    for (let r = firstStartingAfter(seconds - longest); r < rows.length && rows[r][1] <= seconds + 120; r++) {
      const [p, start, service, terminal] = rows[r]
      if (!ids.has(service)) continue
      const { key, indices, offsets, span } = patterns[p]
      if (seconds >= start + span) continue
      const times = offsets.map(t => t + start)
      // Show the train at its origin platform for two minutes before it leaves.
      times[0] = Math.min(times[0], times[1] - 120)
      const position = tripPosition(key, indices, times, seconds)
      if (!position) continue
      const origin = stops[key][indices[0]]
      const number = clock(start) + ' ' + origin.code
      ;(byLine[key] ??= []).push({
        id: 'timetable-' + key + '-' + date + '-' + r,
        line: key, number, ...position, basis: 'timetable', updatedAt: now, delay: null,
        type: lineInfo[key].express ? 'Express' : 'Local', destination: timetable.terminals[terminal] ?? stops[key][indices.at(-1)].name,
        destinationIndex: indices.at(-1), stopIndices: indices,
      })
    }
  }
  return byLine
}

// Lines with any scheduled train within `window` ms of now. Night shuttles
// can leave 20-minute gaps, which are not closures.
export function servedNear(now, window = 30 * 60_000) {
  const keys = new Set()
  const w = window / 1000
  for (const { date, seconds } of serviceDays(now)) {
    const services = activeServices(date)
    const ids = new Set(timetable.services.flatMap((s, i) => services.has(s) ? [i] : []))
    for (let r = firstStartingAfter(seconds - w - longest); r < rows.length && rows[r][1] <= seconds + w; r++) {
      const [p, start, service] = rows[r]
      if (ids.has(service) && start + patterns[p].span >= seconds - w) keys.add(patterns[p].key)
    }
  }
  return keys
}
