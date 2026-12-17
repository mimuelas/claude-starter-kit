// Defaults. Your own values go in config.local.json (never overwritten by an update, never in git), e.g.
//   { "browser": "edge", "port": 9222, "profile": "D:/browser-profile" }
// The environment variables CDP_BROWSER, CDP_PORT and CDP_PROFILE win over both.
const fs = require('fs')
const os = require('os')
const path = require('path')

const file = path.join(__dirname, 'config.local.json')
const local = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}

module.exports = {
  browser: process.env.CDP_BROWSER || local.browser || 'chrome', // 'chrome' or 'edge'
  port: Number(process.env.CDP_PORT || local.port || 9222),
  // A profile of its own, never the everyday one: Chrome and Edge refuse to be automated on their default profile.
  profile: process.env.CDP_PROFILE || local.profile || path.join(os.homedir(), '.claude-browser-profile'),
}
