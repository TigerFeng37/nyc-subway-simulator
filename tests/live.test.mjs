import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setImmediate } from 'node:timers/promises'
import { makeLive } from '../server/live.mjs'
import { requestJSON, routeAlerts } from '../server/feeds.mjs'
import { decodeFeed } from '../server/protobuf.mjs'
import { groups, matchLine, stops } from '../server/rail.mjs'
import { activeServices, estimate, serviceDays, serviceStart, servedNear } from '../server/timetable.mjs'
import { encodeFeed } from './gtfs-rt-fixture.mjs'

const network = JSON.parse(readFileSync(new URL('../public/data/rail.json', import.meta.url))).lines
const at = text => Date.parse(text)

test('generated server stops match the map, line by line', () => {
  assert.deepEqual(Object.keys(stops).sort(), Object.keys(network).sort())
  for (const [key, line] of Object.entries(network)) {
    assert.deepEqual(stops[key].map(s => [s.code, s.d]), line.stops.map(s => [s.code, s.d]), key)
  }
})

test('service days follow New York time through both DST changes', () => {
  // GTFS counts from noon minus 12 hours, which is 23:00 or 01:00 on change days.
  assert.equal(new Date(serviceStart('20261213')).toISOString(), '2026-12-13T05:00:00.000Z')
  assert.equal(new Date(serviceStart('20260614')).toISOString(), '2026-06-14T04:00:00.000Z')
  assert.equal(new Date(serviceStart('20261101')).toISOString(), '2026-11-01T05:00:00.000Z')
  assert.equal(new Date(serviceStart('20270314')).toISOString(), '2027-03-14T04:00:00.000Z')
  // 00:30 New York on Sunday is 00:30 of Sunday and 24:30 of Saturday.
  assert.deepEqual(serviceDays(at('2026-12-13T05:30:00Z')), [
    { date: '20261213', seconds: 1800 }, { date: '20261212', seconds: 88200 },
  ])
  // After either change, GTFS seconds equal the New York wall clock again.
  assert.equal(serviceDays(at('2027-03-14T07:30:00Z'))[0].seconds, 3.5 * 3600) // 03:30 EDT
  assert.equal(serviceDays(at('2026-11-01T07:30:00Z'))[0].seconds, 2.5 * 3600) // 02:30 EST
})

test('calendar exceptions run holidays on the Sunday timetable', () => {
  assert.deepEqual([...activeServices('20261214')], ['Weekday'])
  assert.deepEqual([...activeServices('20261126')], ['Sunday'])
  assert.deepEqual([...activeServices('20261225')], ['Sunday'])
  assert.deepEqual([...activeServices('20261219')], ['Saturday'])
})

function checkVehicle(t) {
  const list = stops[t.line]
  assert.ok(list[t.from] && list[t.destinationIndex], t.id)
  assert.ok(t.to == null || t.to - t.from === t.dir, t.id)
  assert.ok((t.destinationIndex - t.from) * t.dir >= 0, t.id)
  assert.ok(t.progress >= 0 && t.progress <= 1, t.id)
  assert.ok(t.stopIndices.every((s, i) => !i || (s - t.stopIndices[i - 1]) * t.dir > 0), t.id)
}

test('timetable runs 24/7 with valid positions on every line', () => {
  for (const time of ['2026-12-14T08:30:00Z', '2026-12-14T13:00:00Z', '2026-12-14T22:00:00Z', '2026-12-13T08:30:00Z']) {
    const byLine = estimate(at(time))
    const all = Object.values(byLine).flat()
    assert.ok(all.length > 40, time + ' ' + all.length)
    assert.equal(new Set(all.map(t => t.id)).size, all.length)
    all.forEach(checkVehicle)
  }
  // Weekday rush hour: every service with weekday trips is running.
  const rush = estimate(at('2026-12-14T13:30:00Z'))
  for (const key of Object.keys(stops)) {
    if (['FX', 'A_3'].includes(key)) continue // peak-only or rare patterns
    assert.ok(rush[key]?.length, key)
  }
  // 3:30 AM Sunday: the B, W and 42 St Shuttle do not run overnight.
  const night = servedNear(at('2026-12-13T08:30:00Z'))
  for (const key of ['B', 'W', 'GS']) assert.ok(!night.has(key), key)
  for (const key of ['1', 'A', 'L', 'SI']) assert.ok(night.has(key), key)
})

test('patterns are chosen by the stations a trip serves', () => {
  assert.equal(matchLine('A', ['A61', 'A63', 'A64', 'A65']), 'A')
  assert.equal(matchLine('A', ['H03', 'H04', 'H06', 'H11']), 'A_2')
  assert.equal(matchLine('6X', ['601', '606', '613']), '6X')
  assert.equal(matchLine('5X', ['501', '502']), '5')
  assert.equal(matchLine('Q', ['XYZ']), null)
})

test('protobuf decoder reads trips, NYCT trip details and vehicles', () => {
  const bytes = encodeFeed({ timestamp: 1797138800, entities: [
    { id: '1', update: { trip: { tripId: '000600_1..S03R', startDate: '20261213', routeId: '1', trainId: '01 0006 242/SFT', assigned: true, direction: 3 },
      stops: [{ stopId: '109S', arrival: 1797138872, departure: 1797138872 }] } },
    { id: '2', vehicle: { trip: { tripId: '000600_1..S03R', routeId: '1' }, status: 1, timestamp: 1797138802, stopId: '108S' } },
  ] })
  const feed = decodeFeed(bytes)
  assert.equal(feed.timestamp, 1797138800)
  assert.deepEqual(feed.trips[0].trip, { tripId: '000600_1..S03R', startDate: '20261213', routeId: '1', trainId: '01 0006 242/SFT', assigned: true, direction: 3 })
  assert.deepEqual(feed.trips[0].stops, [{ stopId: '109S', arrival: 1797138872, departure: 1797138872 }])
  assert.equal(feed.vehicles[0].status, 1)
  assert.equal(feed.vehicles[0].stopId, '108S')
  assert.throws(() => decodeFeed(Uint8Array.of(0x0a, 0x05, 0x01)), /Truncated/)
})

// A fake upstream: per-group protobuf bodies plus the alert JSON.
function upstream(state) {
  return async url => {
    state.calls = (state.calls ?? 0) + 1
    if (url.includes('subway-alerts')) {
      if (state.alertsDown) return new Response(null, { status: 503 })
      return Response.json({ entity: state.alerts ?? [] }, { headers: { date: new Date(state.now).toUTCString() } })
    }
    const group = Object.entries(groups).find(([, g]) => url.endsWith('/' + g.path))?.[0]
    if (!group) throw Error('unexpected ' + url)
    if (state.down?.includes(group)) return new Response(null, { status: 500 })
    const entities = state.feeds?.[group] ?? []
    return new Response(encodeFeed({ timestamp: Math.floor(state.now / 1000) - 5, entities }))
  }
}

const L = (i, dir = 1) => stops.L[i].code + (dir > 0 ? 'N' : 'S')
const lTrip = { tripId: '050000_L..N', startDate: '20261214', routeId: 'L', trainId: '0L 0820 RPY/8AV', assigned: true }

test('a live train sits between its last and next station and never jumps back', async () => {
  const state = { now: at('2026-12-14T13:30:00Z') }
  const s = state.now / 1000
  const feed = eta => ({ L: [
    { id: 'u', update: { trip: lTrip, stops: [{ stopId: L(5), arrival: s + eta }, { stopId: L(6), arrival: s + eta + 90 }, { stopId: L(23), arrival: s + 2400 }] } },
    { id: 'v', vehicle: { trip: lTrip, status: 2, timestamp: s - 10, stopId: L(5) } },
  ] })
  state.feeds = feed(45)
  const read = makeLive({ fetcher: upstream(state), clock: () => state.now })
  let result = await read()
  const train = result.trains.find(t => t.line === 'L')
  assert.ok(train)
  checkVehicle(train)
  assert.equal(train.from, 4)
  assert.equal(train.to, 5)
  assert.equal(train.basis, 'live')
  assert.equal(train.destination, stops.L[23].name)
  assert.equal(train.number, '0L 0820 RPY/8AV')
  assert.deepEqual(train.stopIndices, [4, 5, 6, 23])
  const first = train.progress
  // A later prediction pushes the arrival out: the train holds, never reverses.
  state.now += 30_000
  state.feeds = feed(80 - 30)
  result = await read()
  const later = result.trains.find(t => t.id === train.id)
  assert.ok(later.progress >= first, later.progress + ' < ' + first)
  // L has live trains: no timetable copies of it.
  assert.ok(!result.estimates.some(t => t.line === 'L'))
  assert.ok(result.estimates.some(t => t.line === 'G'))
  assert.equal(result.lines.L.trainsAvailable, true)
})

test('stopped, unassigned, not-yet-departed and stale trips', async () => {
  const state = { now: at('2026-12-14T13:30:00Z') }
  const s = state.now / 1000
  const trip = (id, extra = {}) => ({ ...lTrip, tripId: id, ...extra })
  state.feeds = { L: [
    // Stopped at Atlantic Av.
    { id: 'a', update: { trip: trip('081000_L..N'), stops: [{ stopId: L(5), arrival: s + 60 }] } },
    { id: 'b', vehicle: { trip: trip('081000_L..N'), status: 1, timestamp: s - 5, stopId: L(4) } },
    // Not assigned to a train yet.
    { id: 'c', update: { trip: trip('083000_L..N', { assigned: false }), stops: [{ stopId: L(0), arrival: s + 600 }] } },
    // Leaves the terminal in one minute: shown at the platform.
    { id: 'd', update: { trip: trip('053100_L..N', {}), stops: [{ stopId: L(0), departure: s + 60 }, { stopId: L(1), arrival: s + 150 }] } },
    // Leaves in ten minutes: not shown yet.
    { id: 'e', update: { trip: trip('054000_L..N'), stops: [{ stopId: L(0), departure: s + 600 }] } },
    // Last report 20 minutes ago.
    { id: 'f', update: { trip: trip('070000_L..N'), stops: [{ stopId: L(10), arrival: s - 1200 }] } },
    { id: 'g', vehicle: { trip: trip('070000_L..N'), status: 1, timestamp: s - 1200, stopId: L(9) } },
  ] }
  const result = await makeLive({ fetcher: upstream(state), clock: () => state.now })()
  const ids = result.trains.map(t => t.id.split('-').at(-1))
  assert.deepEqual(ids.sort(), ['053100_L..N', '081000_L..N'])
  const stopped = result.trains.find(t => t.id.endsWith('081000_L..N'))
  assert.equal(stopped.from, 4)
  assert.equal(stopped.to, null)
  const waiting = result.trains.find(t => t.id.endsWith('053100_L..N'))
  assert.equal(waiting.from, 0)
  assert.equal(waiting.to, null)
  result.trains.forEach(checkVehicle)
})

test('a failed feed group falls back to the timetable for its lines only', async () => {
  const state = { now: at('2026-12-14T13:30:00Z'), down: ['ACE'] }
  const s = state.now / 1000
  state.feeds = { L: [{ id: 'u', update: { trip: lTrip, stops: [{ stopId: L(5), arrival: s + 45 }] } }] }
  const result = await makeLive({ fetcher: upstream(state), clock: () => state.now })()
  assert.equal(result.feeds['trains-ACE'].state, 'unavailable')
  assert.equal(result.feeds['trains-L'].state, 'ok')
  assert.equal(result.feeds.trains.state, 'stale')
  for (const key of ['A', 'C', 'E']) assert.ok(result.estimates.some(t => t.line === key && t.basis === 'timetable'), key)
  assert.ok(!result.estimates.some(t => t.line === 'L'))
  for (const t of [...result.trains, ...result.estimates]) checkVehicle(t)
})

test('alerts report categories, never prose, and closures come from the timetable', async () => {
  const state = { now: at('2026-12-13T08:30:00Z') } // 3:30 AM Sunday
  const s = state.now / 1000
  state.alerts = [
    { id: '1', alert: { active_period: [{ start: s - 60 }], informed_entity: [{ route_id: 'N' }],
      header_text: { translation: [{ text: 'Long prose about the operator', language: 'en' }] },
      'transit_realtime.mercury_alert': { alert_type: 'Delays', updated_at: s - 60 } } },
    { id: '2', alert: { active_period: [{ start: s + 3600 }], informed_entity: [{ route_id: 'R' }],
      'transit_realtime.mercury_alert': { alert_type: 'Planned - Suspended' } } },
    { id: '3', alert: { active_period: [{ start: s - 60 }], informed_entity: [{ route_id: 'F', stop_id: 'F20' }],
      'transit_realtime.mercury_alert': { alert_type: 'Station Notice' } } },
  ]
  const result = await makeLive({ fetcher: upstream(state), clock: () => state.now })()
  assert.equal(result.lines.N.status, 'disrupted')
  assert.equal(result.lines.N.text, 'Delays')
  assert.equal(result.lines.R.status, 'normal')
  assert.equal(result.lines.F.status, 'normal')
  assert.equal(result.lines.B.closed, true)
  assert.equal(result.lines.B.status, 'unknown')
  assert.doesNotMatch(JSON.stringify(result), /prose|MTA/)
  const direct = routeAlerts(state.alerts, state.now)
  assert.deepEqual([...direct.N.types], ['Delays'])
  // Alerts down: status unknown, trains still shown.
  state.alertsDown = true
  const down = await makeLive({ fetcher: upstream(state), clock: () => state.now })()
  assert.equal(down.lines.N.status, 'unknown')
})

test('stream reader cancels oversized bodies and rejects redirects without following', async () => {
  let cancelled = false
  const large = async () => new Response(new ReadableStream({
    start(c) { c.enqueue(new Uint8Array(10)) },
    cancel() { cancelled = true },
  }))
  await assert.rejects(requestJSON(large, 'https://example.invalid/', 5), /size limit/)
  assert.ok(cancelled)
  let calls = 0
  const redirect = async (url, init) => {
    calls++
    assert.equal(init.redirect, 'manual')
    return new Response(null, { status: 302, headers: { Location: 'https://other.invalid/' } })
  }
  await assert.rejects(requestJSON(redirect, 'https://example.invalid/'), { status: 302 })
  assert.equal(calls, 1)
})

test('a concurrent request never awaits another invocation’s upstream I/O', async () => {
  const state = { now: at('2026-12-14T13:30:00Z') }
  const gate = Promise.withResolvers()
  const base = upstream(state)
  const read = makeLive({ clock: () => state.now, fetcher: async (url, init) => { await gate.promise; return base(url, init) } })
  const first = read()
  let second
  read().then(value => { second = value })
  await setImmediate()
  assert.ok(second, 'second request stalled behind the first')
  assert.equal(second.trains.length, 0)
  assert.ok(second.estimates.length > 100)
  gate.resolve()
  await first
  // Refresh slots are shared: nine sources, one request each.
  assert.equal(state.calls, 9)
})
