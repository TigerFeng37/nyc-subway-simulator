import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { home, routeName } from '../src/lines.ts'
import { displayCode, displayLine } from '../src/identity.ts'
import { lineName, operatorName, stationName } from '../src/i18n.ts'
import { services, routeLabel } from '../src/nyc-services.ts'
import { nycNetwork } from '../src/trip-planner.ts'
import { badge, basis } from '../src/ui.ts'

const net = nycNetwork()
const before = JSON.stringify(net)
const japanese = /[\u3041-\u3093\u30A1-\u30F6\u4E00-\u9FAF]/

test('the hosted build has no real-name switch or URL override', async () => {
  const api = await import('../src/identity.ts')
  assert.equal('setPhotoMode' in api, false)
  assert.equal('photoMode' in api, false)
  const source = ['identity.ts','dialogs.ts','main.ts','ui.ts'].map(path => readFileSync(new URL('../src/'+path,import.meta.url),'utf8')).join('\n')
  assert.doesNotMatch(source, /ts:photo:v1|photo-toggle|normal-toggle|setPhotoMode|data-do="photo"/)
})

test('every NYC service has an English identity, bullet and operator', () => {
  assert.equal(Object.keys(net).length, Object.keys(services).length)
  for (const [key,[en]] of Object.entries(services)) {
    const code = 'NYC'+key, line = net[code]
    assert.ok(line, code)
    assert.equal(line.code, code)
    assert.equal(displayCode(code), routeLabel(key))
    assert.equal(displayLine(code).en, en)
    assert.equal(lineName(code), line.en)
    assert.equal(routeName(line), lineName(code))
    assert.equal(operatorName(code), key==='SIR' ? 'Staten Island Railway' : 'New York City Subway')
    assert.equal(home(line).line.code, code)
    const bullet = routeLabel(key).replace(/X$/,'')
    assert.match(badge(line), /class="route-bullet"/)
    assert.ok(badge(line).includes('>'+bullet+'</text>'), code)
    assert.equal(badge(line).includes('M50 0 100 50 50 100 0 50Z'), key.endsWith('X'), code)
    assert.doesNotMatch(lineName(code)+operatorName(code), japanese)
    for (const stop of line.stops) {
      assert.equal(stationName(stop), stop.en)
      assert.doesNotMatch(stationName(stop), japanese)
      assert.equal(displayCode(stop.code), stop.code)
    }
  }
  assert.equal(displayCode('NYC6X'), '6X')
  assert.equal(displayCode('NYCSIR'), 'SIR')
  assert.equal(JSON.stringify(net), before)
})

test('unknown codes fall back to themselves and train data basis reads in English', () => {
  assert.equal(displayCode('ZZ9'), 'ZZ9')
  assert.deepEqual(displayLine('ZZ9'), { name:'ZZ9', en:'ZZ9', operator:'', operatorEn:'', short:'ZZ9' })
  assert.equal(basis({ basis:'live' }), 'Live (interpolated)')
  assert.equal(basis({ basis:'timetable' }), 'Timetable estimate')
  assert.equal(basis({ basis:'pattern' }), 'Frequency estimate')
})
