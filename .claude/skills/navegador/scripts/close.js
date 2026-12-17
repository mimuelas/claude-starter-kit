// Closes the dedicated browser (only the one on the configured port) and checks that the port is free.
const { port } = require('./config')
const alive = () => fetch(`http://127.0.0.1:${port}/json/version`).then(r => r.ok, () => false)

async function main() {
  if (!(await alive())) return console.log(`nothing running on ${port}`)
  const browser = await require('playwright-core').chromium.connectOverCDP(`http://127.0.0.1:${port}`)
  const cdp = await browser.newBrowserCDPSession()
  await cdp.send('Browser.close').catch(() => {}) // the connection drops as it closes
  for (let i = 0; i < 20 && await alive(); i++) await new Promise(r => setTimeout(r, 500))
  if (await alive()) throw new Error(`still running on ${port}`)
  console.log(`closed, ${port} is free`)
}
main().then(() => process.exit(0), e => { console.error(e.message); process.exit(1) })
