// CDP connection to the dedicated browser (browser, port and profile: config.js).
// Normal use: require('./lib').run(async ({ page, ctx }) => { ... }, opts) — exits the process on its own.
// opts is mandatory: { launch: true } | { port, newPage: true, keepTab? } | { port, tab: '<id>' } | { port, urlFilter: 'text' | /re/ }.
// newPage opens the tab in a window of its own, in the background: several sessions share one Chrome/Edge
// without switching each other's (or the user's) visible tab. ctx.newPage() opened a foreground tab in the
// shared window (Target.createTarget with neither newWindow nor background), and every new script took it over.
const fs = require('fs')
const os = require('os')
const path = require('path')
const config = require('./config')

// Safety net, not a licence to dump credential pages: masks unambiguous token prefixes in printed text,
// and every value passed to fillSecret, by value (raw and JSON-escaped, as Playwright's call log quotes it).
const secretValues = new Set()
function redactSecrets(text) {
  let out = String(text)
  for (const v of [...secretValues].sort((a, b) => b.length - a.length)) out = out.split(v).join('[secret]')
  return out
    .replace(/(glpat-|glft-)[A-Za-z0-9_-]{20,}/g, '$1[redacted]')
    .replace(/\bAKIA[0-9A-Z]{16}\b/g, 'AKIA[redacted]')
}

// fill() for passwords and tokens: the value is masked in everything the script prints (run()'s e.stack
// included), and a failed fill is rethrown as a new error whose message and stack no longer hold it.
async function fillSecret(locator, value, opts) {
  value = String(value)
  if (value) {
    secretValues.add(value)
    const quoted = JSON.stringify(value).slice(1, -1)
    if (quoted !== value) secretValues.add(quoted)
  }
  try {
    await locator.fill(value, opts)
  } catch (e) {
    const clean = new Error(redactSecrets((e && e.message) || e))
    clean.stack = redactSecrets((e && e.stack) || clean.stack)
    throw clean
  }
}

// Routes every stdout/stderr write (console.log/error included) through redactSecrets; returns the restorer.
function redactOutput() {
  const orig = [process.stdout, process.stderr].map(s => [s, s.write])
  for (const [s, write] of orig) {
    s.write = function (chunk, ...rest) {
      if (typeof chunk === 'string') chunk = redactSecrets(chunk)
      else if (Buffer.isBuffer(chunk)) {
        const t = chunk.toString('utf8'), r = redactSecrets(t)
        if (r !== t) chunk = r
      }
      return write.call(s, chunk, ...rest)
    }
  }
  return () => orig.forEach(([s, write]) => { s.write = write })
}

async function connect(opts = {}) {
  const { chromium } = require('playwright-core') // lazy: redactSecrets loads and tests without it
  if (typeof opts === 'string' || opts instanceof RegExp) opts = { urlFilter: opts }
  if (opts.launch) {
    // Throwaway Chrome with no profile: local/public pages that need no session.
    const browser = await chromium.launch({ channel: config.browser === 'edge' ? 'msedge' : 'chrome', headless: true })
    const ctx = await browser.newContext()
    return { browser, ctx, page: await ctx.newPage() }
  }
  // Never the first tab by default: the browser is shared, another session may be using it.
  if (!opts.urlFilter && !opts.newPage && !opts.tab) {
    throw new Error('pass { launch: true } for pages without a session, or { newPage: true } / { tab } / { urlFilter } for the dedicated browser')
  }
  const port = opts.port || config.port
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 30000 })
  const ctx = browser.contexts()[0]
  if (opts.newPage) {
    await sweepOrphans(browser, port)
    const page = await openOwnWindow(browser, ctx)
    track(port, await tabId(page))
    return { browser, ctx, page, opened: true, port }
  }
  let page
  if (opts.tab) {
    for (const p of ctx.pages()) if (await tabId(p).catch(() => null) === opts.tab) { page = p; break }
  } else {
    const f = opts.urlFilter
    page = ctx.pages().find(p => (f instanceof RegExp ? f.test(p.url()) : p.url().includes(f)))
  }
  if (!page) {
    await browser.close().catch(() => {})
    throw new Error(`no open tab matches ${opts.tab ? 'tab ' + opts.tab : 'urlFilter ' + opts.urlFilter}; pass { newPage: true } to open one`)
  }
  return { browser, ctx, page }
}

// The CDP target id of a tab: stable across scripts, unlike its URL, which another session's tab may share.
async function tabId(page) {
  const c = await page.context().newCDPSession(page)
  try { return (await c.send('Target.getTargetInfo')).targetInfo.targetId } finally { await c.detach().catch(() => {}) }
}

// New window, not activated (background): it neither comes to the front nor takes the shared window's tab.
async function openOwnWindow(browser, ctx) {
  const before = new Set(ctx.pages()), checked = new Set()
  const s = await browser.newBrowserCDPSession()
  const { targetId } = await s.send('Target.createTarget', { url: 'about:blank', newWindow: true, background: true })
  try {
    for (const deadline = Date.now() + 10000; Date.now() < deadline; await new Promise(r => setTimeout(r, 100))) {
      for (const p of ctx.pages()) {
        if (before.has(p) || checked.has(p)) continue
        checked.add(p)
        if (await tabId(p).catch(() => null) === targetId) return p
      }
    }
    await s.send('Target.closeTarget', { targetId }).catch(() => {}) // never leave the window behind
    throw new Error(`tab ${targetId} was opened but never reached playwright`)
  } finally { await s.detach().catch(() => {}) }
}

// Windows opened by newPage are registered as <dir>/<targetId> holding the script's pid. A script killed
// from outside (tool timeout, TerminateProcess, its own process.exit) never reaches run()'s close, and
// Windows delivers no signal to catch: the next newPage on the same port closes the windows of dead pids.
const trackDir = port => path.join(process.env.LOCALAPPDATA || os.tmpdir(), 'browser-cdp', `windows-${port}`)
function track(port, id) {
  fs.mkdirSync(trackDir(port), { recursive: true })
  fs.writeFileSync(path.join(trackDir(port), id), String(process.pid))
}
function untrack(port, id) { try { fs.unlinkSync(path.join(trackDir(port), id)) } catch {} }
const pidAlive = pid => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }
async function sweepOrphans(browser, port) {
  let ids
  try { ids = fs.readdirSync(trackDir(port)) } catch { return }
  const dead = ids.filter(id => {
    let pid = 0
    try { pid = Number(fs.readFileSync(path.join(trackDir(port), id), 'utf8')) } catch { return false } // swept meanwhile
    return !(pid > 0 && pidAlive(pid))
  })
  if (!dead.length) return
  const s = await browser.newBrowserCDPSession()
  for (const targetId of dead) {
    await s.send('Target.closeTarget', { targetId }).catch(() => {}) // already gone, or another Chrome since
    untrack(port, targetId)
  }
  await s.detach().catch(() => {})
}

// The CDP connection keeps node alive: without process.exit the script hangs until the timeout.
// A tab opened with newPage (and its window) is closed at the end unless opts.keepTab: then its id is
// printed and a later step finds exactly that tab with { tab: '<id>' }.
async function run(fn, opts) {
  let code = 0
  let c
  const restore = redactOutput()
  try {
    c = await connect(opts)
    await fn(c)
  } catch (e) {
    console.error((e && e.stack) || e)
    code = 1
  }
  if (c && c.opened) {
    const id = await tabId(c.page).catch(() => null)
    if (!(opts && opts.keepTab)) await c.page.close().catch(() => {})
    else console.log(`tab kept: { tab: '${id || '?'}' }`)
    if (id) untrack(c.port, id) // a kept tab belongs to the session now, not to this pid
  }
  restore()
  process.exit(code)
}

// Captcha or anti-bot wall: bring this script's tab (and its own window) to the front and say which one it is.
async function captcha(page, what = 'captcha') {
  await page.bringToFront()
  console.log(`${what}: solve it in the tab in front — ${page.url()}`)
}

// Viewport emulation over CDP. Default = QA mobile (390x844 @2).
// Store (Play 1080x1920) = { w: 360, h: 640, dsf: 3 }. Desktop = { w: 1440, h: 900, dsf: 1, mobile: false }.
async function emulate(page, { w = 390, h = 844, dsf = 2, mobile = true } = {}) {
  w = Math.round(w); h = Math.round(h) // CDP rejects non-integer sizes ("Invalid parameters")
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dsf, mobile })
  await page.waitForTimeout(300)
  return cdp
}

// Raw CDP capture: page.screenshot() hangs on "waiting for fonts" over CDP and ignores the DSF.
// Without fullPage: the viewport as it is now (keeps the scroll and fixed bars; no clip, which came
// out blank after a scroll and hung on the real Chrome). fullPage: the whole document from the top.
async function shot(page, path, { fullPage = false, ...viewport } = {}) {
  const cdp = await emulate(page, viewport)
  let params = { format: 'png' }
  if (fullPage) {
    const w = Math.round(viewport.w ?? 390)
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    params = { ...params, captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height, scale: 1 } } // scale:1 — the DSF already multiplies
  }
  const { data } = await cdp.send('Page.captureScreenshot', params)
  fs.writeFileSync(path, Buffer.from(data, 'base64'))
}

module.exports = { connect, run, captcha, emulate, shot, redactSecrets, fillSecret, tabId }
