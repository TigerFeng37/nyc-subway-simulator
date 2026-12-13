// Optional, networked smoke test. The regular test suite is entirely local.
import assert from 'node:assert/strict'
import { getLive } from '../../server/live.mjs'
import { stops } from '../../server/rail.mjs'

const result = await getLive()
const ny = ms => ms ? new Date(ms).toLocaleString('en-US', { timeZone: 'America/New_York' }) : '-'
console.log('New York', ny(result.now))
console.table(Object.entries(result.feeds).map(([source, feed]) => ({
  source, state: feed.state, fetched: ny(feed.fetchedAt), observed: ny(feed.sourceAt),
})))
const vehicles = [...result.trains, ...result.estimates]
assert.equal(new Set(vehicles.map(t => t.id)).size, vehicles.length)
for (const t of vehicles) {
  assert.ok(stops[t.line][t.from] && stops[t.line][t.destinationIndex], t.id)
  assert.ok(t.to == null || t.to - t.from === t.dir, t.id)
  assert.ok((t.destinationIndex - t.from) * t.dir >= 0, t.id)
  assert.ok(t.progress >= 0 && t.progress <= 1, t.id)
}
console.table(Object.entries(result.lines).map(([line, state]) => {
  const count = basis => vehicles.filter(t => t.line === line && t.basis === basis).length
  return { line, status: state.status, text: state.text, live: count('live'), timetable: count('timetable') }
}))
if (Object.values(result.feeds).some(feed => feed.state !== 'ok')) {
  console.error('Some feeds are not current. Lines without positions fall back to the timetable.')
  process.exitCode = 1
}
