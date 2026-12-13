import { decodeFeed } from './protobuf.mjs'
import { groups } from './rail.mjs'

// Public subway GTFS-realtime. No API key is required for these feeds.
// User-facing credit avoids the operator's name: see public/licenses/live.md.
const base = 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/'
const alertsPath = 'camsys%2Fsubway-alerts.json'

export async function requestBytes(fetcher, url, limit = 4_000_000, accept = 'application/x-protobuf') {
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(limit > 2_000_000 ? 12_000 : 6_000),
    // Use the redirect mode supported by the hosted Worker. Reject all
    // non-2xx responses below without ever following a Location header.
    redirect: 'manual', headers: { Accept: accept },
  })
  if (!response.ok) {
    await response.body?.cancel()
    throw Object.assign(Error('Data source unavailable'), { status: response.status })
  }
  if (!response.body) throw Error('Missing data source body')
  const reader = response.body.getReader()
  const chunks = []
  let bytes = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > limit) {
        await reader.cancel()
        throw Error('Data source exceeded size limit')
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const body = new Uint8Array(bytes)
  let offset = 0
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength }
  return { body, date: Date.parse(response.headers.get('date')) }
}

export async function requestJSON(fetcher, url, limit = 2_000_000) {
  const { body, date } = await requestBytes(fetcher, url, limit, 'application/json')
  return { json: JSON.parse(new TextDecoder().decode(body)), date }
}

// Only decoded public records can cross Worker requests. Reserve the next
// refresh slot before fetching. Other viewers see the last fresh record, or
// a labelled estimate on a cold start, without awaiting another request's I/O.
function source(fetcher, clock, { url, credit, interval, maxAge, decode, limit, json }) {
  let entry, failed = false, next = 0, generation = 0
  async function refresh(ticket) {
    try {
      const { body, date } = await requestBytes(fetcher, url, limit, json ? 'application/json' : 'application/x-protobuf')
      if (ticket !== generation) return
      const fetchedAt = clock()
      const parsed = decode(json ? JSON.parse(new TextDecoder().decode(body)) : body, Number.isFinite(date) ? date : fetchedAt)
      entry = { ...parsed, fetchedAt }
      failed = false
    } catch (error) {
      if (ticket !== generation) return
      failed = true
      // Aggregate failure category only. Never log a feed body or request.
      console.warn('Rail feed unavailable', credit, error?.status ?? error?.name ?? 'unknown')
      if (error?.status === 429) next = clock() + 5 * 60_000
    }
  }
  return async () => {
    const started = clock()
    if (started >= next) {
      next = started + interval
      await refresh(++generation)
    }
    const now = clock()
    const sourceAt = entry?.sourceAt ?? null
    const fetchedAt = entry?.fetchedAt ?? null
    const stale = failed || sourceAt == null || sourceAt <= now - maxAge || sourceAt > now + 30_000
    const state = !entry ? 'unavailable' : stale ? 'stale' : 'ok'
    return { meta: { state, fetchedAt, sourceAt, url: credit }, data: state === 'ok' ? entry.data : null }
  }
}

function decodeTrains(bytes) {
  const feed = decodeFeed(bytes)
  if (!feed.timestamp) throw Error('Missing feed timestamp')
  return { data: feed, sourceAt: feed.timestamp * 1000 }
}

function decodeAlerts(json, date) {
  if (!Array.isArray(json?.entity)) throw Error('Alert schema changed')
  // The alert feed only changes when an alert does. The HTTP Date is the
  // time the current set was confirmed.
  return { data: json.entity, sourceAt: date }
}

// Clients link here for sources and terms; it names no operator.
export const feedCredit = '/licenses/live.md'

export function makeSources(fetcher, clock) {
  const trains = Object.fromEntries(Object.entries(groups).map(([name, { path }]) => [name, source(fetcher, clock, {
    url: base + path, credit: 'trains-' + name, interval: 30_000, maxAge: 180_000,
    decode: decodeTrains, limit: 3_000_000,
  })]))
  const alerts = source(fetcher, clock, {
    url: base + alertsPath, credit: 'alerts', interval: 60_000, maxAge: 360_000,
    decode: decodeAlerts, limit: 6_000_000, json: true,
  })
  return async () => {
    const names = Object.keys(trains)
    const [status, ...results] = await Promise.all([alerts(), ...names.map(n => trains[n]())])
    const feeds = { alerts: { ...status.meta, url: feedCredit } }
    const realtime = {}
    names.forEach((name, i) => {
      feeds['trains-' + name] = { ...results[i].meta, url: feedCredit }
      realtime[name] = results[i].data
    })
    // Aggregate state for clients that only check whether positions exist.
    const states = names.map(n => feeds['trains-' + n].state)
    feeds.trains = {
      state: states.every(s => s === 'ok') ? 'ok' : states.some(s => s === 'ok') ? 'stale' : 'unavailable',
      fetchedAt: Math.max(0, ...names.map(n => feeds['trains-' + n].fetchedAt ?? 0)) || null,
      sourceAt: Math.max(0, ...names.map(n => feeds['trains-' + n].sourceAt ?? 0)) || null,
      url: feedCredit,
    }
    return { realtime, alerts: status.data ?? [], alertState: status.meta.state, feeds }
  }
}

// Report the category of each active alert, never the published prose.
const ignored = new Set(['Station Notice', 'Boarding Change', 'Extra Service', 'Information Outage'])
export function routeAlerts(entities, now) {
  const result = {}
  const seconds = now / 1000
  for (const entity of entities) {
    const alert = entity?.alert
    const type = alert?.['transit_realtime.mercury_alert']?.alert_type
    if (typeof type !== 'string' || ignored.has(type)) continue
    const periods = Array.isArray(alert.active_period) ? alert.active_period : []
    if (!periods.some(p => (p.start ?? 0) <= seconds && seconds < (p.end || Infinity))) continue
    const label = type.replace(/[^A-Za-z -]/g, '').trim().slice(0, 40)
    const updated = alert['transit_realtime.mercury_alert']?.updated_at
    for (const target of alert.informed_entity ?? []) {
      const route = target?.route_id
      if (typeof route !== 'string') continue
      const entry = result[route] ??= { types: new Set(), updatedAt: null }
      entry.types.add(label)
      if (Number.isFinite(updated)) entry.updatedAt = Math.max(entry.updatedAt ?? 0, updated * 1000)
    }
  }
  return result
}
