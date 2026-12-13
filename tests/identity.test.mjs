import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { branches, lines, home, networkFrom, optionsAt, routeName, stationKey } from '../src/lines.ts'
import { DISCLAIMER, displayCode, displayLine, displayText, isDiamond, serviceKind } from '../src/identity.ts'
import { badge, identityNotice } from '../src/ui.ts'
import { lineList, stationRows, trainRows } from '../src/dialogs.ts'
import { pageMeta } from '../src/page-meta.ts'

const data = JSON.parse(readFileSync(new URL('../public/data/rail.json',import.meta.url)))
const net = networkFrom(data)
const before = JSON.stringify(net)
const src = path => readFileSync(new URL('../'+path,import.meta.url),'utf8')

test('route bullets use GTFS short names, express variants are diamonds', () => {
  for (const code of branches) {
    const d = data.lines[code]
    assert.equal(displayCode(code), d.short)
    assert.equal(displayLine(code).en, d.name)
    assert.equal(routeName(net[code]), d.name)
    assert.equal(serviceKind(code), d.express ? 'Express' : 'Local')
    assert.equal(home(net[code]).line.code, code)
    assert.ok(badge(net[code]).includes('>'+d.short+'<'))
  }
  for (const code of ['6X','7X','FX']) {
    assert.ok(isDiamond(code), code)
    assert.match(badge(net[code]), /bullet diamond/)
  }
  for (const code of ['6','7','F','A','A_2','GS','SI']) assert.equal(isDiamond(code), false, code)
  assert.equal(displayCode('GS'), 'S')
  assert.equal(displayCode('SI'), 'SIR')
  assert.equal(displayCode('A_2'), 'A')
  // Station ids are shown as they are, and the station tag is not a bullet.
  assert.equal(displayCode('G09'), 'G09')
  assert.match(badge(net.A, 'A65', 'num'), /class="badge stop num"/)
  assert.equal(displayText('Delays · A C E'), 'Delays · A C E')
  assert.equal(JSON.stringify(net), before)
})

test('stations shared by several services are matched by complex, not by name', () => {
  // Several stations are called 86 St; they are different places.
  const named = Object.values(net).flatMap(l => l.stops).filter(s => s.name === '86 St')
  assert.ok(new Set(named.map(stationKey)).size > 3)
  const times = net['1'].stops.find(s => s.name.startsWith('Times Sq'))
  const here = optionsAt(net, stationKey(times)).map(p => p.line.code)
  for (const code of ['1','2','3','7','N','Q','R','W','GS']) assert.ok(here.includes(code), code)
  const rows = stationRows(net,'1',[net['1'].stops.indexOf(times)])
  assert.ok(rows.includes('>7<') && rows.includes('>Q<'))
})

test('lists group numbered, lettered and shuttle services and show the disclaimer', () => {
  const all = lineList(net)
  assert.ok(all.indexOf('Numbered lines') < all.indexOf('Lettered lines'))
  assert.ok(all.indexOf('Lettered lines') < all.indexOf('Shuttles and Staten Island Railway'))
  for (const code of branches) assert.ok(all.includes('data-line="'+code+'"'), code)
  assert.equal(DISCLAIMER, 'Not affiliated with the MTA. Non-commercial.')
  assert.ok(identityNotice().includes(DISCLAIMER))
  assert.equal(lines.length, 29)
  const vehicle = { id:'live-A-1', line:'A', number:'01 0006 242/SFT', type:'Express', basis:'live',
    destination:'Inwood-207 St', from:8, to:9, destinationIndex:net.A.stops.length-1, delay:null, dir:1 }
  const html = trainRows(net,[vehicle])
  assert.match(html, /To Inwood-207 St <em>Express<\/em>/)
  assert.match(html, /data-vehicle="live-A-1"/)
})

test('the agency is named only in the disclaimer, never in previews or the Tokyo brands', () => {
  const agency = /\bMTA\b|Metropolitan Transportation|New York City Transit/i
  for (const text of Object.values(pageMeta.en)) assert.doesNotMatch(text, agency)
  assert.doesNotMatch(src('index.html'), agency)
  const code = ['src/identity.ts','src/ui.ts','src/main.ts','src/shell.ts','src/dialogs.ts','src/i18n.ts'].map(src).join('\n')
  assert.equal(code.match(/\bMTA\b/g).length, 1)
  assert.doesNotMatch(code, /Tokyo Metro|Toei|Aoyama|Toshin|Musashi|武蔵|都心高速/)
})
