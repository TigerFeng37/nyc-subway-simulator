import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {previewShell,previewMeta,SITE_NAME} from '../worker/preview.js'
import {pageMeta} from '../src/page-meta.ts'

const shell=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const html=previewShell(shell,pageMeta)('https://example.workers.dev')
const meta=previewMeta(pageMeta)
const content=key=>[...html.matchAll(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)">`,'g'))].map(m=>m[1])
const japanese=/[ぁ-んァ-ヶ一-龯]/

test('served shell is English with one set of preview tags', () => {
  assert.match(html,/<html lang="en"/)
  assert.equal(html.match(/<title>([^<]*)<\/title>/)[1],meta.title)
  assert.doesNotMatch(html,japanese)
  for(const key of ['description','og:title','og:description','og:locale','og:url','og:site_name','twitter:card'])
    assert.equal(content(key).length,1,key)
  assert.deepEqual(content('og:url'),['https://example.workers.dev/'])
  assert.deepEqual(content('og:site_name'),[SITE_NAME])
  assert.match(html,/<script type="module"/)
})

test('link previews never name the transit agency', () => {
  const agency=/\bMTA\b|Metropolitan Transportation|New York City Transit/i
  for(const text of [SITE_NAME,meta.title,meta.description,meta.social])assert.doesNotMatch(text,agency)
})

test('flat page metadata and unsafe text are handled', () => {
  const out=previewShell(shell,{title:'A "B" <C>',description:'D & E'})('https://x.test')
  assert.match(out,/<title>A &quot;B&quot; &lt;C&gt;<\/title>/)
  assert.match(out,/<meta name="description" content="D &amp; E">/)
  assert.throws(()=>previewShell(shell,{}))
})
