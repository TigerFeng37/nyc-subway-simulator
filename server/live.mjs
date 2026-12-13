import { groups, lineInfo, matchLine, parentCode, runSeconds, stationIndex, stationName, stopDir, stops } from './rail.mjs'
import { estimate, servedNear, serviceStart } from './timetable.mjs'
import { makeSources, routeAlerts } from './feeds.mjs'

const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const groupOfRoute = new Map(Object.entries(groups).flatMap(([name, g]) => g.routes.map(r => [r, name])))
// Lines are keyed by GTFS route; branches (A_2, A_3) share their route's feed and alerts.
const routeOf = key => lineInfo[key].route

const safeNumber = text => typeof text === 'string'
  ? text.replace(/[^A-Za-z0-9 /+.-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24) : ''

// The origin departure: start_time when published, else the NYCT trip id
// prefix, in hundredths of a minute. Ids sometimes count from the day
// before start_date (144700 for a 00:07 train), so wrap at 24 hours.
function departsAt(trip) {
  if (!/^\d{8}$/.test(trip.startDate ?? '')) return -Infinity
  const time = /^(\d{2}):(\d{2}):(\d{2})$/.exec(trip.startTime ?? '')
  const prefix = /^(\d{6})_/.exec(trip.tripId ?? '')?.[1]
  const seconds = time ? +time[1] * 3600 + +time[2] * 60 + +time[3] : prefix ? (+prefix % 144000) * 0.6 : null
  return seconds == null ? -Infinity : serviceStart(trip.startDate) + seconds * 1000
}

// Place one GTFS-realtime trip on a game line. The subway feeds publish the
// remaining calls with predicted times and, usually, the stop the train is
// at or heading to. Between stations we interpolate with typical run times.
function place(update, vehicle, now, feedAt, history) {
  const trip = update.trip
  if (!trip.assigned || !update.stops.length || typeof trip.routeId !== 'string') return null
  const calls = update.stops.filter(s => typeof s.stopId === 'string')
    .map(s => ({ code: parentCode(s.stopId), stopId: s.stopId, time: (s.arrival ?? s.departure ?? 0) * 1000 }))
  if (!calls.length) return null
  const id = 'live-' + trip.routeId + '-' + (trip.startDate ?? '') + '-' + trip.tripId.replace(/[^A-Za-z0-9._-]/g, '').slice(0, 40)
  const previous = history.get(id)
  const atStop = vehicle?.status === 1 ? parentCode(vehicle.stopId) : null
  const codes = atStop ? [atStop, ...calls.map(c => c.code)] : calls.map(c => c.code)
  const key = matchLine(trip.routeId, codes, previous?.key)
  if (!key) return null
  const dir = stopDir(calls[0].stopId) || stopDir(vehicle?.stopId) || (/\.\.N/.test(trip.tripId) ? 1 : -1)
  const list = stops[key]
  const updatedAt = Math.min(now, 1000 * (vehicle?.timestamp ?? update.timestamp ?? feedAt / 1000))
  // A train whose last report is long gone is laid up or lost: do not show it.
  if (updatedAt < now - 15 * 60_000) return null

  // Remaining calls on this pattern, in travel order.
  const ahead = []
  for (const c of calls) {
    const i = stationIndex(key, c.code)
    if (i < 0 || (ahead.length && (i - ahead.at(-1).i) * dir <= 0)) continue
    ahead.push({ ...c, i })
  }
  let from, to = null, progress = 0, segmentSeconds = 0, departure = null
  const stoppedAt = atStop ? stationIndex(key, atStop) : -1
  if (stoppedAt >= 0) {
    from = stoppedAt
  } else {
    const next = ahead.find(c => c.time >= now - 20_000) ?? ahead.at(-1)
    if (!next) return null
    to = next.i
    from = to - dir
    const waiting = next === ahead[0] && stoppedAt < 0 && departsAt(trip) > now
    if (!list[from] || waiting) {
      // Not yet departed from its origin: show it at the platform shortly
      // before departure only, so layovers do not stack up at terminals.
      if (next.time > now + 180_000) return null
      from = next.i
      to = null
    } else {
      const run = runSeconds(key, from, to)
      const eta = (next.time - now) / 1000
      departure = now - clamp(1 - eta / run, 0, 0.97) * run * 1000
      // Predictions move around; never let a train jump back within a block.
      if (previous?.from === from && previous?.to === to && previous.departure != null) {
        departure = Math.min(previous.departure, departure)
      }
      progress = clamp((now - departure) / (run * 1000), 0, 0.97)
      segmentSeconds = run
    }
  }
  history.set(id, { key, from, to, departure, seenAt: now })

  const stopIndices = [from, ...ahead.map(c => c.i).filter(i => (i - from) * dir > 0)]
  const destinationIndex = stopIndices.at(-1)
  const terminal = calls.at(-1).code
  // Extra calls at stations the pattern skips mean the train runs local.
  const extra = calls.some(c => stationIndex(key, c.code) < 0)
  return {
    id, line: key, number: safeNumber(trip.trainId) || safeNumber(trip.tripId), from, to, dir,
    delay: null, updatedAt, destinationIndex, stopIndices,
    destination: stationName(terminal) || list[destinationIndex].name,
    type: !extra && lineInfo[key].express ? 'Express' : 'Local',
    basis: 'live', progress, segmentSeconds,
  }
}

function observations(realtime, now, history) {
  const trains = []
  for (const [id, last] of history) if (now - last.seenAt >= 10 * 60_000) history.delete(id)
  for (const feed of Object.values(realtime)) {
    if (!feed) continue
    const vehicles = new Map(feed.vehicles.map(v => [v.trip.tripId + '|' + v.trip.startDate, v]))
    for (const update of feed.trips) {
      const train = place(update, vehicles.get(update.trip.tripId + '|' + update.trip.startDate), now, feed.timestamp * 1000, history)
      if (train) trains.push(train)
    }
  }
  const seen = new Set()
  return trains.filter(t => !seen.has(t.id) && seen.add(t.id))
}

export function makeLive({ fetcher = (url, init) => globalThis.fetch(url, init), clock = Date.now } = {}) {
  const sources = makeSources(fetcher, clock)
  const history = new Map()
  return async function readLive() {
    const snapshot = await sources()
    const now = clock()
    const trains = observations(snapshot.realtime, now, history)
    const alerts = routeAlerts(snapshot.alerts, now)
    const scheduled = estimate(now)
    const served = servedNear(now)
    const liveRoutes = new Set(trains.map(t => routeOf(t.line)))
    const lines = {}
    const estimates = []
    for (const key of Object.keys(stops)) {
      const route = routeOf(key)
      const feed = snapshot.feeds['trains-' + groupOfRoute.get(route)]
      const alert = alerts[route]
      const suspended = !!alert && [...alert.types].some(t => /(^|- )Suspended$/.test(t))
      const trainsAvailable = trains.some(t => t.line === key)
      const planned = scheduled[key] ?? []
      const closed = !trainsAvailable && !planned.length && !served.has(key)
      const known = snapshot.alertState !== 'unavailable'
      lines[key] = {
        status: closed || !known ? 'unknown' : alert ? 'disrupted' : 'normal',
        text: closed ? 'No scheduled service now' : !known ? 'Service status unavailable'
          : alert ? [...alert.types].join(', ') : 'Good service',
        updatedAt: alert?.updatedAt ?? snapshot.feeds.alerts.sourceAt,
        source: null, stale: snapshot.alertState === 'stale', trainsAvailable, closed,
      }
      // Use the timetable only where the route has no live picture at all.
      if (feed?.state === 'ok' && liveRoutes.has(route)) continue
      if (feed?.state === 'ok' && suspended) continue
      estimates.push(...planned)
    }
    return { now, lines, trains, estimates, feeds: snapshot.feeds }
  }
}

// No user/session input or credentials. Reuse only decoded public data and
// the previous public train observations within this isolate.
export const getLive = makeLive()
