// Build-time only. No Node built-ins are imported by the Worker.
// Turns the public subway static GTFS into the compact inputs the live
// server bundles: server/data/stops.json and server/data/timetable.json.
//
// Usage: node scripts/prepare-feed.mjs [--gtfs path/to/gtfs_subway.zip]
// Without --gtfs the zip is downloaded to .cache/nyc/ (shared with
// scripts/nyc/build_network.py). Run it after public/data/rail.json changes.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'

const GTFS_URL = 'https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip'
const root = new URL('../', import.meta.url)
const data = new URL('server/data/', root)
const arg = process.argv.indexOf('--gtfs')
const zipPath = arg > 0 ? process.argv[arg + 1] : new URL('.cache/nyc/gtfs_subway.zip', root)

if (!existsSync(zipPath)) {
  mkdirSync(new URL('.cache/nyc/', root), { recursive: true })
  const r = await fetch(GTFS_URL, { signal: AbortSignal.timeout(120_000) })
  if (!r.ok) throw Error('GTFS download failed: HTTP ' + r.status)
  writeFileSync(zipPath, Buffer.from(await r.arrayBuffer()))
}

// Minimal zip reader: the central directory lists every entry with its
// compressed size, so no streaming or data descriptors are needed.
function unzip(buffer) {
  let eocd = buffer.length - 22
  while (eocd >= 0 && buffer.readUInt32LE(eocd) !== 0x06054b50) eocd--
  if (eocd < 0) throw Error('Not a zip file')
  const count = buffer.readUInt16LE(eocd + 10)
  let p = buffer.readUInt32LE(eocd + 16)
  const files = {}
  for (let i = 0; i < count; i++) {
    if (buffer.readUInt32LE(p) !== 0x02014b50) throw Error('Bad zip directory')
    const method = buffer.readUInt16LE(p + 10)
    const size = buffer.readUInt32LE(p + 20)
    const nameLength = buffer.readUInt16LE(p + 28)
    const extra = buffer.readUInt16LE(p + 30)
    const comment = buffer.readUInt16LE(p + 32)
    const local = buffer.readUInt32LE(p + 42)
    const name = buffer.toString('utf8', p + 46, p + 46 + nameLength)
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28)
    const body = buffer.subarray(start, start + size)
    files[name.split('/').at(-1)] = () => method === 0 ? body : inflateRawSync(body)
    p += 46 + nameLength + extra + comment
  }
  return files
}

function csv(bytes) {
  const text = bytes.toString('utf8').replace(/^﻿/, '')
  const rows = text.split(/\r?\n/).filter(Boolean)
  // The subway feed has no quoted commas in the columns read here.
  const header = rows[0].split(',')
  return rows.slice(1).map(line => {
    const cells = line.split(',')
    return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? '']))
  })
}

const files = unzip(readFileSync(zipPath))
const table = name => csv(files[name + '.txt']())
const [feedInfo] = table('feed_info')
const map = JSON.parse(readFileSync(new URL('public/data/rail.json', root), 'utf8'))
const lines = map.lines

// ---------------------------------------------------------------- stops
const parentOf = new Map()
const names = {}
for (const s of table('stops')) {
  parentOf.set(s.stop_id, s.parent_station || s.stop_id)
  if (!s.parent_station) names[s.stop_id] = s.stop_name
}
const stops = {}
for (const [key, line] of Object.entries(lines)) {
  stops[key] = {
    route: line.route, express: !!line.express,
    stops: line.stops.map(({ name, code, id, d }) => ({ name, code, id, d })),
  }
}

// --------------------------------------------------------------- matching
// One trip maps to the line (stopping pattern) of its route that contains
// the most of its stations, in order. Calls at stations missing from that
// pattern, such as late-night local stops on an express pattern, are passed
// through without stopping in the game.
const codeIndex = Object.fromEntries(Object.entries(stops).map(([key, line]) =>
  [key, new Map(line.stops.map((s, i) => [s.code, i]))]))
const byRoute = {}
for (const [key, line] of Object.entries(stops)) (byRoute[line.route] ??= []).push(key)

function matchTrip(route, codes) {
  let best = null
  for (const key of byRoute[route] ?? []) {
    const index = codeIndex[key]
    const hits = codes.filter(c => index.has(c)).length
    const spare = stops[key].stops.length - hits
    if (!best || hits > best.hits || (hits === best.hits && spare < best.spare)) best = { key, hits, spare }
  }
  return best && best.hits >= 2 ? best.key : null
}

// ------------------------------------------------------------- timetable
const trips = new Map()
for (const t of table('trips')) trips.set(t.trip_id, { route: t.route_id, service: t.service_id, dir: t.direction_id === '0' ? 1 : -1, calls: [] })
const seconds = text => { const [h, m, s] = text.split(':').map(Number); return h * 3600 + m * 60 + s }
for (const st of table('stop_times')) {
  const trip = trips.get(st.trip_id)
  if (trip) trip.calls.push([+st.stop_sequence, parentOf.get(st.stop_id) ?? st.stop_id, seconds(st.arrival_time || st.departure_time), seconds(st.departure_time || st.arrival_time)])
}

const services = [...new Set([...trips.values()].map(t => t.service))].sort()
const patterns = []
const patternIds = new Map()
const rows = []
const runs = {} // key -> adjacent index -> list of run seconds
let unmatched = 0, dropped = 0
for (const trip of trips.values()) {
  trip.calls.sort((a, b) => a[0] - b[0])
  const key = matchTrip(trip.route, trip.calls.map(c => c[1]))
  if (!key) { unmatched++; continue }
  const index = codeIndex[key]
  const calls = []
  for (const [, code, a, d] of trip.calls) {
    const i = index.get(code)
    if (i == null) { dropped++; continue }
    if (calls.length && (i - calls.at(-1).i) * trip.dir <= 0) { dropped++; continue }
    calls.push({ i, a, d })
  }
  if (calls.length < 2) { unmatched++; continue }
  const start = calls[0].d
  // Offsets are whole seconds from the first departure: [arrival, departure] per call.
  const offsets = calls.flatMap(c => [c.a - start, c.d - start])
  const indices = calls.map(c => c.i)
  const id = key + '|' + indices.join(',') + '|' + offsets.join(',')
  if (!patternIds.has(id)) { patternIds.set(id, patterns.length); patterns.push([key, indices, offsets]) }
  rows.push([patternIds.get(id), start, services.indexOf(trip.service), trip.calls.at(-1)[1]])
  for (let k = 1; k < calls.length; k++) {
    if (Math.abs(calls[k].i - calls[k - 1].i) !== 1) continue
    const lo = Math.min(calls[k].i, calls[k - 1].i)
    ;((runs[key] ??= {})[lo] ??= []).push(calls[k].a - calls[k - 1].d)
  }
}
rows.sort((a, b) => a[1] - b[1] || a[0] - b[0])

// Typical running time between adjacent stations of each pattern, used to
// place live trains between their last and next station.
const median = list => { const s = list.slice().sort((a, b) => a - b); return s[s.length >> 1] }
const travel = {}
for (const [key, line] of Object.entries(stops)) {
  travel[key] = line.stops.slice(1).map((s, i) => {
    const list = runs[key]?.[i]
    return list?.length ? Math.max(30, median(list)) : Math.round(Math.abs(s.d - line.stops[i].d) / 14 + 25)
  })
}

// Destinations are named by station, including terminals off the pattern.
const terminals = [...new Set(rows.map(r => r[3]))].sort()
for (const r of rows) r[3] = terminals.indexOf(r[3])

const calendar = table('calendar').map(c => ({
  service: c.service_id,
  days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(d => +c[d]),
  start: c.start_date, end: c.end_date,
}))
const exceptions = table('calendar_dates').map(c => [c.service_id, c.date, +c.exception_type])

// Patterns and trips are packed into base-36 strings: a bundler would
// otherwise print every number of a JSON array on its own line.
const b36 = n => n.toString(36)
const deltas = list => list.map((v, i) => b36(i ? v - list[i - 1] : v)).join(',')
const timetable = {
  version: feedInfo.feed_version, services, calendar, exceptions,
  terminals: terminals.map(code => names[code] ?? code),
  // key;stop indices;offsets, both as deltas
  patterns: patterns.map(([key, indices, offsets]) => key + ';' + indices.map(b36).join(',') + ';' + deltas(offsets)).join('|'),
  // pattern,start-delta,service,terminal per trip, sorted by start
  trips: rows.map((r, i) => [r[0], i ? r[1] - rows[i - 1][1] : r[1], r[2], r[3]].map(b36).join(',')).join('|'),
}
const out = { stops, names, travel }
for (const [file, entry] of [['stops.json', out], ['timetable.json', timetable]]) {
  const json = JSON.stringify(entry) + '\n'
  writeFileSync(new URL(file, data), json)
  console.log(file, new TextEncoder().encode(json).byteLength, 'bytes')
}
console.log('feed', feedInfo.feed_version, 'trips', rows.length, 'patterns', patterns.length,
  'unmatched', unmatched, 'calls passed through', dropped)
if (map.meta?.feedVersion && map.meta.feedVersion !== feedInfo.feed_version) {
  console.warn('rail.json was built from', map.meta.feedVersion, '- consider rebuilding the map too')
}
