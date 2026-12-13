// Generated from public/data/rail.json and the static GTFS by scripts/prepare-feed.mjs.
import data from './data/stops.json' with { type: 'json' }

// KEY -> [{name, code, id, d}] in game order (GTFS direction 0, dir +1).
export const stops = Object.fromEntries(Object.entries(data.stops).map(([key, line]) => [key, line.stops]))
export const lineInfo = data.stops
// Typical seconds between adjacent stations: travel[KEY][i] runs from i to i + 1.
export const travel = data.travel
// Parent stop id -> station name, for terminals that are not on a pattern.
export const stationNames = data.names

const codeIndex = Object.fromEntries(Object.entries(stops).map(([key, list]) =>
  [key, new Map(list.map((s, i) => [s.code, i]))]))
export const keysByRoute = {}
for (const [key, line] of Object.entries(lineInfo)) (keysByRoute[line.route] ??= []).push(key)

// Realtime groups and the routes each one carries.
export const groups = {
  '1234567S': { path: 'nyct%2Fgtfs', routes: ['1', '2', '3', '4', '5', '5X', '6', '6X', '7', '7X', 'GS'] },
  ACE: { path: 'nyct%2Fgtfs-ace', routes: ['A', 'C', 'E', 'H', 'FS'] },
  BDFM: { path: 'nyct%2Fgtfs-bdfm', routes: ['B', 'D', 'F', 'FX', 'M', 'FS'] },
  G: { path: 'nyct%2Fgtfs-g', routes: ['G'] },
  JZ: { path: 'nyct%2Fgtfs-jz', routes: ['J', 'Z'] },
  NQRW: { path: 'nyct%2Fgtfs-nqrw', routes: ['N', 'Q', 'R', 'W'] },
  L: { path: 'nyct%2Fgtfs-l', routes: ['L'] },
  SIR: { path: 'nyct%2Fgtfs-si', routes: ['SI', 'SS'] },
}
// Feed route ids that differ from the static GTFS route of a pattern.
const routeAliases = { '5X': '5', SS: 'SI', S: 'GS' }

export const parentCode = stopId => typeof stopId === 'string' ? stopId.replace(/[NS]$/, '') : ''
export const stopDir = stopId => /N$/.test(stopId) ? 1 : /S$/.test(stopId) ? -1 : 0

export function stationIndex(key, code) {
  return codeIndex[key]?.get(code) ?? -1
}

// Pick the pattern of a route that serves the most of these stations.
// Prefer the previous choice for the same trip on a tie, then the shorter
// pattern so that a short-turn train does not claim a longer branch.
export function matchLine(route, codes, previous) {
  const keys = keysByRoute[route] ?? keysByRoute[routeAliases[route]] ?? []
  let best = null
  for (const key of keys) {
    const index = codeIndex[key]
    let hits = 0
    for (const c of codes) if (index.has(c)) hits++
    const score = hits * 1000 - stops[key].length + (key === previous ? 500 : 0)
    if (hits && (!best || score > best.score)) best = { key, score }
  }
  return best?.key ?? null
}

// Seconds between two stations of one pattern, summing the adjacent runs.
export function runSeconds(key, from, to) {
  const lo = Math.min(from, to), hi = Math.max(from, to)
  let total = 0
  for (let i = lo; i < hi; i++) total += travel[key][i] ?? 90
  return total
}

export function stationName(code) {
  return Object.hasOwn(stationNames, code) ? stationNames[code] : ''
}
