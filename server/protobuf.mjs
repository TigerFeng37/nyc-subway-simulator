// Minimal GTFS-realtime decoder for the fields this server reads. No
// dependencies, so it runs unchanged in Node and in a Cloudflare Worker.
// Field numbers: https://gtfs.org/documentation/realtime/proto/ plus the
// public NYCT extension (field 1001 on TripDescriptor).

const utf8 = new TextDecoder()

function reader(bytes) {
  let pos = 0
  function varint() {
    let result = 0, shift = 0, b
    do {
      if (pos >= bytes.length) throw Error('Truncated protobuf')
      b = bytes[pos++]
      // Avoid 32-bit bitwise overflow: timestamps fit in 53 bits.
      result += (b & 0x7f) * 2 ** shift
      shift += 7
    } while (b & 0x80 && shift < 70)
    return result
  }
  function* fields(end = bytes.length) {
    while (pos < end) {
      const tag = varint()
      const field = Math.floor(tag / 8), wire = tag & 7
      if (wire === 0) yield [field, varint()]
      else if (wire === 2) {
        const length = varint()
        if (pos + length > end) throw Error('Truncated protobuf')
        const start = pos
        pos += length
        yield [field, { start, end: pos }]
      } else if (wire === 1) { pos += 8; yield [field, null] }
      else if (wire === 5) { pos += 4; yield [field, null] }
      else throw Error('Unsupported protobuf wire type ' + wire)
    }
  }
  return {
    // Iterate a nested message given its byte range.
    message(range) {
      const saved = pos
      pos = range.start
      const out = [...fields(range.end)]
      pos = saved
      return out
    },
    root() { pos = 0; return [...fields()] },
    text: range => utf8.decode(bytes.subarray(range.start, range.end)),
  }
}

function tripDescriptor(r, range) {
  const trip = {}
  for (const [f, v] of r.message(range)) {
    if (f === 1) trip.tripId = r.text(v)
    else if (f === 5) trip.routeId = r.text(v)
    else if (f === 2) trip.startTime = r.text(v)
    else if (f === 3) trip.startDate = r.text(v)
    else if (f === 1001) {
      for (const [g, w] of r.message(v)) {
        if (g === 1) trip.trainId = r.text(w)
        else if (g === 2) trip.assigned = !!w
        else if (g === 3) trip.direction = w // 1 north, 2 east, 3 south, 4 west
      }
    }
  }
  return trip
}

function stopTime(r, range) {
  const call = {}
  for (const [f, v] of r.message(range)) {
    if (f === 4) call.stopId = r.text(v)
    else if (f === 2 || f === 3) {
      for (const [g, w] of r.message(v)) if (g === 2) call[f === 2 ? 'arrival' : 'departure'] = w
    }
  }
  return call
}

export function decodeFeed(bytes) {
  const r = reader(bytes)
  const feed = { timestamp: null, trips: [], vehicles: [], alerts: [] }
  for (const [f, v] of r.root()) {
    if (f === 1) {
      for (const [g, w] of r.message(v)) if (g === 3) feed.timestamp = w
    } else if (f === 2) {
      let id = ''
      for (const [g, w] of r.message(v)) {
        if (g === 1) id = r.text(w)
        else if (g === 3) {
          const update = { id, trip: {}, stops: [] }
          for (const [h, x] of r.message(w)) {
            if (h === 1) update.trip = tripDescriptor(r, x)
            else if (h === 2) update.stops.push(stopTime(r, x))
            else if (h === 4) update.timestamp = x
          }
          feed.trips.push(update)
        } else if (g === 4) {
          const vehicle = { id, trip: {} }
          for (const [h, x] of r.message(w)) {
            if (h === 1) vehicle.trip = tripDescriptor(r, x)
            else if (h === 3) vehicle.stopSequence = x
            else if (h === 4) vehicle.status = x // 0 incoming, 1 stopped, 2 in transit
            else if (h === 5) vehicle.timestamp = x
            else if (h === 7) vehicle.stopId = r.text(x)
          }
          feed.vehicles.push(vehicle)
        }
      }
    }
  }
  return feed
}
