import assert from 'node:assert/strict'
// Run: node tests/analytics-exclusion.test.mjs  (every page must leave out previews, tests and browsers that declined)
import { readFileSync, readdirSync } from 'node:fs'
import vm from 'node:vm'

const root = new URL('../', import.meta.url)
const pages = readdirSync(root, { recursive: true }).filter(f => f.endsWith('.html') && !/node_modules|^\.git/.test(f))
const KEY = 'ga-disable-G-PMX1SWHYSB'

function disabledWhen(script, { host, consent = null, webdriver = false, blocked = false }) {
  const window = {}
  const localStorage = { getItem: () => { if (blocked) throw new Error('blocked'); return consent } }
  let offAtFirstCall
  const dataLayer = { push: () => { offAtFirstCall ??= window[KEY] === true } }
  window.dataLayer = dataLayer
  vm.runInNewContext(script, { window, dataLayer, localStorage, navigator: { webdriver }, location: { hostname: host } })
  return offAtFirstCall
}

assert.ok(pages.length >= 30)
for (const page of pages) {
  const html = readFileSync(new URL(page, root), 'utf8')
  if (!html.includes('googletagmanager.com/gtag/js')) continue
  const script = html.match(/gtag\/js\?id=G-PMX1SWHYSB"><\/script>\s*<script>([\s\S]*?)<\/script>/)[1]
  const off = o => disabledWhen(script, o)
  assert.equal(off({ host: 'prestigeand.co' }), false, `${page}: a new visitor is unchanged`)
  assert.equal(off({ host: 'www.prestigeand.co', consent: 'granted' }), false, `${page}: accepted is counted`)
  assert.equal(off({ host: 'prestigeand.co', blocked: true }), false, `${page}: blocked storage does not break the tag`)
  assert.equal(off({ host: 'prestigeand.co', consent: 'denied' }), true, `${page}: declined is left out`)
  assert.equal(off({ host: 'prestigeand.co', webdriver: true }), true, `${page}: automated browser is left out`)
  assert.equal(off({ host: 'deploy-preview-1--candid-rolypoly-aa1131.netlify.app', consent: 'granted' }), true, `${page}: preview is left out`)
  assert.equal(off({ host: 'localhost', consent: 'granted' }), true, `${page}: local test is left out`)
}
console.log(`ok: ${pages.length} pages`)
