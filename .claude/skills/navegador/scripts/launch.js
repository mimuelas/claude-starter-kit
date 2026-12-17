// Opens the dedicated browser, detached from the Claude session, and waits until it answers.
//   node launch.js [url]     with a url, also opens it in a visible window (to log in by hand)
const fs = require('fs')
const path = require('path')
const { spawn } = require('child_process')
const { browser, port, profile } = require('./config')

const pf = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean)
const PATHS = {
  chrome: {
    win32: pf.map(d => path.join(d, 'Google/Chrome/Application/chrome.exe')),
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable'],
  },
  edge: {
    win32: pf.map(d => path.join(d, 'Microsoft/Edge/Application/msedge.exe')),
    darwin: ['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
    linux: ['/usr/bin/microsoft-edge', '/usr/bin/microsoft-edge-stable'],
  },
}
const base = `http://127.0.0.1:${port}`
const alive = () => fetch(`${base}/json/version`).then(r => r.ok, () => false)

async function main() {
  if (await alive()) console.log(`already running on ${port}`)
  else {
    const exe = ((PATHS[browser] || {})[process.platform] || []).find(p => fs.existsSync(p))
    if (!exe) throw new Error(`${browser} not found; check "browser" in config.local.json`)
    spawn(exe, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
      '--no-default-browser-check', '--no-startup-window', '--mute-audio'], { detached: true, stdio: 'ignore' }).unref()
    const deadline = Date.now() + 15000
    while (!(await alive())) {
      if (Date.now() > deadline) throw new Error(`${browser} did not answer on ${port} in 15 s`)
      await new Promise(r => setTimeout(r, 500))
    }
    console.log(`${browser} ready on ${port}, profile ${profile}`)
  }
  const url = process.argv[2]
  if (url) {
    await fetch(`${base}/json/new?${url}`, { method: 'PUT' })
    console.log(`opened ${url}`)
  }
}
main().catch(e => { console.error(e.message); process.exitCode = 1 })
