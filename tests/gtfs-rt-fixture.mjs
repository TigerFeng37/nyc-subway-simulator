// Test helper: encode the GTFS-realtime subset read by server/protobuf.mjs.
const varint = n => { const out = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; out.push(b) } while (n); return out }
const tag = (field, wire) => varint(field * 8 + wire)
const num = (field, n) => n == null ? [] : [...tag(field, 0), ...varint(n)]
const bytes = (field, data) => data == null ? [] : [...tag(field, 2), ...varint(data.length), ...data]
const str = (field, s) => s == null ? [] : bytes(field, [...new TextEncoder().encode(s)])

const trip = t => [
  ...str(1, t.tripId), ...str(2, t.startTime), ...str(3, t.startDate), ...str(5, t.routeId),
  ...bytes(1001, t.assigned === undefined && t.trainId === undefined ? null
    : [...str(1, t.trainId), ...num(2, t.assigned ? 1 : null), ...num(3, t.direction)]),
]
const stopTime = s => [...bytes(2, s.arrival == null ? null : num(2, s.arrival)), ...bytes(3, s.departure == null ? null : num(2, s.departure)), ...str(4, s.stopId)]

export function encodeFeed({ timestamp, entities }) {
  const out = [...bytes(1, [...str(1, '2.0'), ...num(3, timestamp)])]
  for (const e of entities) {
    const body = [...str(1, e.id)]
    if (e.update) body.push(...bytes(3, [...bytes(1, trip(e.update.trip)), ...e.update.stops.flatMap(s => bytes(2, stopTime(s)))]))
    if (e.vehicle) body.push(...bytes(4, [...bytes(1, trip(e.vehicle.trip)), ...num(4, e.vehicle.status), ...num(5, e.vehicle.timestamp), ...str(7, e.vehicle.stopId)]))
    out.push(...bytes(2, body))
  }
  return Uint8Array.from(out)
}
