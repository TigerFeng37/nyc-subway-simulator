import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tr, isEnglish, stationName, lineName, operatorName, modelName, place, serviceType, statusMessage } from '../src/i18n.ts'
import { branches, networkFrom, routeName } from '../src/lines.ts'
import { lineList, stationRows } from '../src/dialogs.ts'
import { basis, jstatus, rowText } from '../src/ui.ts'
const net = networkFrom(JSON.parse(readFileSync(new URL('../public/data/rail.json',import.meta.url))))
const japanese = /[ぁ-んァ-ヶ一-龯]/

test('the New York build is English only', () => {
  assert.equal(isEnglish(), true)
  assert.equal(tr('日本語','English'), 'English')
  const html = readFileSync(new URL('../index.html',import.meta.url),'utf8')
  assert.match(html, /<html lang="en"/)
  assert.doesNotMatch(html, japanese)
  const shell = readFileSync(new URL('../src/shell.ts',import.meta.url),'utf8')
  assert.doesNotMatch(shell, /data-lang|日本語/)
})

test('every line, station, model and list is English', () => {
  const list = lineList(net)
  assert.doesNotMatch(list, japanese)
  let n = 0
  for (const code of branches) {
    const line = net[code]
    assert.equal(routeName(line), lineName(code))
    assert.ok(list.includes(lineName(code)))
    assert.match(operatorName(code), /^(Express|Local)$/)
    assert.match(modelName(line), /^R\d+/)
    for (const stop of line.stops) {
      assert.equal(stationName(stop), stop.en)
      assert.equal(place(stop.name), stop.en)
      assert.doesNotMatch(stop.en, japanese)
      n++
    }
    assert.doesNotMatch(stationRows(net, code, line.stops.map((_,i) => i)), japanese)
  }
  assert.ok(n > 800)
})

test('train rows and service notices are passenger-facing English', () => {
  const v = { line:'A', id:'live-A-1', from:8, to:9, number:'01 0006 242/SFT', basis:'live', delay:120,
    type:'Express', destination:'Far Rockaway-Mott Av', destinationIndex:20, dir:-1 }
  assert.ok(rowText(v, net.A).includes(net.A.stops[8].en))
  assert.equal(serviceType('Local'), 'Local')
  assert.match(basis(v), /Live/)
  assert.match(basis({ ...v, basis:'timetable' }), /Timetable estimate/)
  assert.match(statusMessage(), /No service/)
  assert.match(statusMessage({ stale:true, text:'', status:'normal' }), /out of date/)
  assert.match(statusMessage({ closed:true, text:'', status:'unknown' }), /No scheduled service/)
  assert.match(statusMessage({ status:'normal', text:'' }), /Good service/)
  assert.equal(statusMessage({ status:'disrupted', text:'Delays' }), 'Delays')
  assert.match(statusMessage({ status:'disrupted', text:'' }), /alert/)
  assert.match(jstatus({ stale:true }), /Stale/)
})
